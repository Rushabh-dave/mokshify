from sqlalchemy import Column, DateTime, BigInteger, ForeignKey, Text, String, Enum as SQLEnum, CheckConstraint, Index
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.enums import VideoType

class Video(Base):
    __tablename__ = "videos"
    __table_args__ = (
        CheckConstraint(
            "(video_type = 'COMMON' AND event_id IS NOT NULL AND order_id IS NULL) OR "
            "(video_type IN ('PERSONALIZED', 'MERGED') AND order_id IS NOT NULL)",
            name='chk_video_association'
        ),
        Index('idx_videos_event_id', 'event_id'),
        Index('idx_videos_order_id', 'order_id'),
        Index('idx_videos_video_type', 'video_type'),
    )

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    event_id = Column(BigInteger, ForeignKey("events.id", ondelete="CASCADE"), nullable=True)
    order_id = Column(BigInteger, ForeignKey("orders.id", ondelete="CASCADE"), nullable=True)
    uploaded_by_user_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    video_type = Column(SQLEnum(VideoType, name="video_type", values_callable=lambda obj: [e.value for e in obj]), nullable=False)
    video_link = Column(Text, nullable=False)
    public_id = Column(String(500), nullable=True)  # Cloudinary public_id for merge lookups
    created_at = Column(DateTime, nullable=False, server_default=func.current_timestamp())

    # Relationships
    event = relationship("Event", back_populates="videos")
    order = relationship("Order", back_populates="videos")
    uploader = relationship("User", back_populates="uploaded_videos")
