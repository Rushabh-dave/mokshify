from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from typing import List

from app.database import get_db
from app.models.user import User
from app.models.event import Event
from app.models.pandit_profile import PanditProfile
from app.models.enums import UserRole, EventStatus
from app.auth import get_current_user
from app.schemas.event import EventCreate, EventResponse

router = APIRouter(prefix="/api/events", tags=["events"])

def get_dynamic_status(date_of_conduct: datetime) -> EventStatus:
    now = datetime.now()
    if date_of_conduct.date() > now.date():
        return EventStatus.UPCOMING
    elif date_of_conduct.date() == now.date():
        return EventStatus.ONGOING
    else:
        return EventStatus.COMPLETED

@router.post("", response_model=EventResponse)
def create_event(data: EventCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.PANDIT:
        raise HTTPException(status_code=403, detail="Only Pandits can create events")
    
    pandit_profile = db.query(PanditProfile).filter(PanditProfile.user_id == current_user.id).first()
    if not pandit_profile:
        raise HTTPException(status_code=400, detail="Pandit profile not found")

    dynamic_status = get_dynamic_status(data.date_of_conduct)

    # Date strings to native python timezone aware/naive formats usually match seamlessly in Pydantic.
    new_event = Event(
        pandit_id=pandit_profile.id,
        name=data.name,
        description=data.description,
        date_of_conduct=data.date_of_conduct,
        status=dynamic_status
    )
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    return new_event

@router.get("", response_model=List[EventResponse])
def get_events(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role == UserRole.PANDIT:
        pandit_profile = db.query(PanditProfile).filter(PanditProfile.user_id == current_user.id).first()
        if not pandit_profile:
            return []
        events = db.query(Event).filter(Event.pandit_id == pandit_profile.id).order_by(Event.date_of_conduct.desc()).all()
    else:
        # User sees all, or restricted depending on queries. We'll return all events in the system for now.
        events = db.query(Event).all()
        
    for event in events:
        correct_status = get_dynamic_status(event.date_of_conduct)
        if event.status != correct_status:
            event.status = correct_status
            db.commit() # Sync DB side logic dynamically
    
    return events

@router.get("/{event_id}", response_model=EventResponse)
def get_single_event(event_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    # Recalculate dynamic status
    correct_status = get_dynamic_status(event.date_of_conduct)
    if event.status != correct_status:
        event.status = correct_status
        db.commit()
    return event

