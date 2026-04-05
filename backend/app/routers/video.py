from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.models.user import User
from app.models.event import Event
from app.models.order import Order
from app.models.video import Video
from app.models.pandit_profile import PanditProfile
from app.models.enums import UserRole, VideoType
from app.auth import get_current_user
from app.cloudinary_config import upload_video, get_merged_video_url

router = APIRouter(prefix="/api/videos", tags=["videos"])


def _auto_merge(db: Session, event_id: int, order_id: int, uploader_id: int):
    """
    Checks if both a COMMON video (for the event) and a PERSONALIZED video
    (for the order) exist. If so, generates a merged URL via Cloudinary splice
    and upserts a MERGED video record.
    """
    common_video = db.query(Video).filter(
        Video.event_id == event_id,
        Video.video_type == VideoType.COMMON
    ).first()

    personalized_video = db.query(Video).filter(
        Video.order_id == order_id,
        Video.video_type == VideoType.PERSONALIZED
    ).first()

    if not common_video or not personalized_video:
        return  # Cannot merge yet

    if not common_video.public_id or not personalized_video.public_id:
        return  # Need Cloudinary public_ids for splice

    merged_url = get_merged_video_url(common_video.public_id, personalized_video.public_id)

    # Upsert: update existing MERGED record or create new one
    existing_merged = db.query(Video).filter(
        Video.order_id == order_id,
        Video.video_type == VideoType.MERGED
    ).first()

    if existing_merged:
        existing_merged.video_link = merged_url
    else:
        merged_video = Video(
            event_id=event_id,
            order_id=order_id,
            uploaded_by_user_id=uploader_id,
            video_type=VideoType.MERGED,
            video_link=merged_url,
            public_id=None  # Transformation URL, not a real upload
        )
        db.add(merged_video)

    db.commit()


# ─── Upload Common Video ───
@router.post("/common")
def upload_common_video(
    event_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != UserRole.PANDIT:
        raise HTTPException(status_code=403, detail="Only Pandits can upload videos")

    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    # Upload to Cloudinary
    result = upload_video(file.file)

    # Remove any existing common video for this event
    db.query(Video).filter(
        Video.event_id == event_id,
        Video.video_type == VideoType.COMMON
    ).delete()

    new_video = Video(
        event_id=event_id,
        order_id=None,
        uploaded_by_user_id=current_user.id,
        video_type=VideoType.COMMON,
        video_link=result["secure_url"],
        public_id=result["public_id"]
    )
    db.add(new_video)
    db.commit()
    db.refresh(new_video)

    # Auto-merge for all orders of this event that have personalized videos
    orders_for_event = db.query(Order).filter(Order.event_id == event_id).all()
    for order in orders_for_event:
        _auto_merge(db, event_id, order.id, current_user.id)

    return {
        "id": new_video.id,
        "event_id": new_video.event_id,
        "video_type": new_video.video_type.value,
        "video_link": new_video.video_link,
        "public_id": new_video.public_id,
        "created_at": new_video.created_at.isoformat() if new_video.created_at else None,
    }


# ─── Upload Personalized Video ───
@router.post("/personalized")
def upload_personalized_video(
    event_id: int = Form(...),
    order_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != UserRole.PANDIT:
        raise HTTPException(status_code=403, detail="Only Pandits can upload videos")

    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Upload to Cloudinary
    result = upload_video(file.file)

    # Remove existing personalized video for this order
    db.query(Video).filter(
        Video.order_id == order_id,
        Video.video_type == VideoType.PERSONALIZED
    ).delete()

    new_video = Video(
        event_id=event_id,
        order_id=order_id,
        uploaded_by_user_id=current_user.id,
        video_type=VideoType.PERSONALIZED,
        video_link=result["secure_url"],
        public_id=result["public_id"]
    )
    db.add(new_video)
    db.commit()
    db.refresh(new_video)

    # Try auto-merge now that personalized is available
    _auto_merge(db, event_id, order_id, current_user.id)

    return {
        "id": new_video.id,
        "event_id": new_video.event_id,
        "order_id": new_video.order_id,
        "video_type": new_video.video_type.value,
        "video_link": new_video.video_link,
        "public_id": new_video.public_id,
        "created_at": new_video.created_at.isoformat() if new_video.created_at else None,
    }


# ─── Get Common Video for Event ───
@router.get("/event/{event_id}/common")
def get_common_video(event_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    video = db.query(Video).filter(
        Video.event_id == event_id,
        Video.video_type == VideoType.COMMON
    ).first()

    if not video:
        return None

    return {
        "id": video.id,
        "event_id": video.event_id,
        "video_type": video.video_type.value,
        "video_link": video.video_link,
        "public_id": video.public_id,
        "created_at": video.created_at.isoformat() if video.created_at else None,
    }


# ─── Get Videos for an Order (personalized + merged) ───
@router.get("/order/{order_id}")
def get_order_videos(order_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    personalized = db.query(Video).filter(
        Video.order_id == order_id,
        Video.video_type == VideoType.PERSONALIZED
    ).first()

    merged = db.query(Video).filter(
        Video.order_id == order_id,
        Video.video_type == VideoType.MERGED
    ).first()

    def serialize(v):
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

    return {
        "personalized": serialize(personalized),
        "merged": serialize(merged),
    }


# ─── Event Video Summary (Pandit manage videos page) ───
@router.get("/event/{event_id}/summary")
def get_event_video_summary(event_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    common_video = db.query(Video).filter(
        Video.event_id == event_id,
        Video.video_type == VideoType.COMMON
    ).first()

    orders = db.query(Order).filter(Order.event_id == event_id).all()

    orders_with_videos = []
    personalized_count = 0
    for order in orders:
        p_video = db.query(Video).filter(
            Video.order_id == order.id,
            Video.video_type == VideoType.PERSONALIZED
        ).first()

        m_video = db.query(Video).filter(
            Video.order_id == order.id,
            Video.video_type == VideoType.MERGED
        ).first()

        if p_video:
            personalized_count += 1

        def serialize(v):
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

        orders_with_videos.append({
            "id": order.id,
            "user_name": order.user.full_name if order.user else "Unknown",
            "status": "confirmed",
            "personalizedVideo": serialize(p_video),
            "mergedVideo": serialize(m_video),
        })

    def serialize_common(v):
        if not v:
            return None
        return {
            "id": v.id,
            "event_id": v.event_id,
            "video_type": v.video_type.value,
            "video_link": v.video_link,
            "public_id": v.public_id,
            "created_at": v.created_at.isoformat() if v.created_at else None,
        }

    return {
        "commonVideo": serialize_common(common_video),
        "orders": orders_with_videos,
        "totalOrders": len(orders),
        "personalizedUploaded": personalized_count,
    }
