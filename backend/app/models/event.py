from sqlalchemy import Column, String, DateTime, BigInteger, ForeignKey, Text, Enum as SQLEnum, Index
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.enums import EventStatus

class Event(Base):
    __tablename__ = "events"
    __table_args__ = (
        Index('idx_events_pandit_id', 'pandit_id'),
        Index('idx_events_date_of_conduct', 'date_of_conduct'),
    )

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    pandit_id = Column(BigInteger, ForeignKey("pandit_profiles.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    date_of_conduct = Column(DateTime, nullable=False)
    status = Column(SQLEnum(EventStatus, name="event_status"), nullable=False, default=EventStatus.UPCOMING)
    created_at = Column(DateTime, nullable=False, server_default=func.current_timestamp())
    updated_at = Column(DateTime, nullable=False, server_default=func.current_timestamp(), onupdate=func.current_timestamp())

    # Relationships
    pandit = relationship("PanditProfile", back_populates="events")
    orders = relationship("Order", back_populates="event", cascade="all, delete-orphan")
    videos = relationship("Video", back_populates="event", cascade="all, delete-orphan")
