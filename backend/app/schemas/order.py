from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.enums import PujaType

class OrderCreate(BaseModel):
    event_id: int
    name: str  # Kept to match frontend UI payload format, though unused physically since we track via user identity
    gotra: str
    puja_type: PujaType

class OrderResponseBase(BaseModel):
    id: int
    user_id: int
    pandit_id: int
    event_id: int
    gotra: Optional[str]
    puja_type: Optional[PujaType]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class OrderResponseDetailed(OrderResponseBase):
    user_name: str
    pandit_name: str
    event_name: str
    event_description: Optional[str] = None
    event_date: datetime
    status: str 
