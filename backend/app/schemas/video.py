from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.enums import VideoType

class VideoResponse(BaseModel):
    id: int
    event_id: Optional[int] = None
    order_id: Optional[int] = None
    uploaded_by_user_id: int
    video_type: VideoType
    video_link: str
    public_id: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class EventVideoSummaryOrder(BaseModel):
    id: int
    user_name: str
    status: str
    personalizedVideo: Optional[VideoResponse] = None
    mergedVideo: Optional[VideoResponse] = None

class EventVideoSummary(BaseModel):
    commonVideo: Optional[VideoResponse] = None
    orders: list[EventVideoSummaryOrder] = []
    totalOrders: int = 0
    personalizedUploaded: int = 0

class OrderVideos(BaseModel):
    personalized: Optional[VideoResponse] = None
    merged: Optional[VideoResponse] = None
