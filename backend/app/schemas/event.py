from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.enums import EventStatus

class EventCreate(BaseModel):
    name: str
    description: Optional[str] = None
    date_of_conduct: datetime

class EventResponse(BaseModel):
    id: int
    pandit_id: int
    name: str
    description: Optional[str] = None
    date_of_conduct: datetime
    status: EventStatus
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
