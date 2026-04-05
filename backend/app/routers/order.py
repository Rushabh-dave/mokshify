from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List

from app.database import get_db
from app.models.user import User
from app.models.event import Event
from app.models.order import Order
from app.models.video import Video
from app.models.pandit_profile import PanditProfile
from app.models.enums import UserRole, EventStatus, VideoType
from app.auth import get_current_user
from app.schemas.order import OrderCreate, OrderResponseDetailed

router = APIRouter(prefix="/api/orders", tags=["orders"])

def serialize_order(order: Order) -> dict:
    # Safely convert EventStatus enum into an order UI status string
    ev_status = 'confirmed'
    if order.event and order.event.status == EventStatus.COMPLETED:
        ev_status = 'completed'

    return {
        "id": order.id,
        "user_id": order.user_id,
        "pandit_id": order.pandit_id,
        "event_id": order.event_id,
        "gotra": order.gotra,
        "puja_type": order.puja_type,
        "created_at": order.created_at,
        "updated_at": order.updated_at,
        # Relational joins
        "user_name": order.user.full_name if order.user else "Unknown User",
        "pandit_name": order.pandit.user.full_name if order.pandit and order.pandit.user else "Unknown Pandit",
        "event_name": order.event.name if order.event else "Unknown Event",
        "event_description": order.event.description if order.event else "",
        "event_date": order.event.date_of_conduct if order.event else order.created_at,
        "status": ev_status
    }

def serialize_video(v):
    if not v:
        return None
    return {
        "id": v.id,
        "event_id": v.event_id,
        "order_id": v.order_id,
        "video_type": v.video_type.value,
        "video_link": v.video_link,
        "public_id": v.public_id,
        "created_at": v.created_at.isoformat() if v.created_at else None,
    }

@router.post("", response_model=OrderResponseDetailed)
def create_order(data: OrderCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.USER:
        raise HTTPException(status_code=403, detail="Only plain users can book events")

    event = db.query(Event).filter(Event.id == data.event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
        
    new_order = Order(
        user_id=current_user.id,
        pandit_id=event.pandit_id,
        event_id=event.id,
        gotra=data.gotra,
        puja_type=data.puja_type,
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    
    return serialize_order(new_order)

@router.get("/user", response_model=List[OrderResponseDetailed])
def get_user_orders(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.USER:
        raise HTTPException(status_code=403, detail="Only users can access user orders")
        
    orders = db.query(Order).filter(Order.user_id == current_user.id).order_by(Order.created_at.desc()).all()
    return [serialize_order(o) for o in orders]

@router.get("/pandit", response_model=List[OrderResponseDetailed])
def get_pandit_orders(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.PANDIT:
        raise HTTPException(status_code=403, detail="Only Pandits can access pandit orders")
        
    pandit = db.query(PanditProfile).filter(PanditProfile.user_id == current_user.id).first()
    if not pandit:
        return []
        
    orders = db.query(Order).filter(Order.pandit_id == pandit.id).order_by(Order.created_at.desc()).all()
    return [serialize_order(o) for o in orders]

@router.get("/{order_id}/detail")
def get_order_detail(order_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Returns full order detail with associated videos. Only the owning user can access."""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Only allow the user who owns this order to view it
    if current_user.role == UserRole.USER and order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    # Common video for the event (visible to everyone who booked)
    common_video = db.query(Video).filter(
        Video.event_id == order.event_id,
        Video.video_type == VideoType.COMMON
    ).first()

    # Personalized video (only for this specific order/user)
    personalized_video = db.query(Video).filter(
        Video.order_id == order.id,
        Video.video_type == VideoType.PERSONALIZED
    ).first()

    # Merged video (only for this specific order/user)
    merged_video = db.query(Video).filter(
        Video.order_id == order.id,
        Video.video_type == VideoType.MERGED
    ).first()

    base = serialize_order(order)
    base["commonVideo"] = serialize_video(common_video)
    base["personalizedVideo"] = serialize_video(personalized_video)
    base["mergedVideo"] = serialize_video(merged_video)

    return base


# ── Dashboard Stats ──

@router.get("/stats/pandit")
def get_pandit_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.PANDIT:
        raise HTTPException(status_code=403, detail="Only Pandits can access pandit stats")

    pandit = db.query(PanditProfile).filter(PanditProfile.user_id == current_user.id).first()
    if not pandit:
        return {"totalOrders": 0, "upcomingEvents": 0, "completedEvents": 0}

    total_orders = db.query(Order).filter(Order.pandit_id == pandit.id).count()
    upcoming_events = db.query(Event).filter(
        Event.pandit_id == pandit.id,
        Event.status == EventStatus.UPCOMING
    ).count()
    completed_events = db.query(Event).filter(
        Event.pandit_id == pandit.id,
        Event.status == EventStatus.COMPLETED
    ).count()

    return {
        "totalOrders": total_orders,
        "upcomingEvents": upcoming_events,
        "completedEvents": completed_events,
    }


@router.get("/stats/user")
def get_user_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.USER:
        raise HTTPException(status_code=403, detail="Only users can access user stats")

    user_orders = db.query(Order).filter(Order.user_id == current_user.id).all()

    purchased = 0
    completed = 0
    for o in user_orders:
        if o.event and o.event.status == EventStatus.COMPLETED:
            completed += 1
        else:
            purchased += 1

    return {
        "purchasedBookings": purchased,
        "completedBookings": completed,
    }
