from sqlalchemy import Column, DateTime, BigInteger, ForeignKey, Index, String
from sqlalchemy import Enum as SQLEnum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.enums import PujaType

class Order(Base):
    __tablename__ = "orders"
    __table_args__ = (
        Index('idx_orders_user_id', 'user_id'),
        Index('idx_orders_pandit_id', 'pandit_id'),
        Index('idx_orders_event_id', 'event_id'),
    )

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    pandit_id = Column(BigInteger, ForeignKey("pandit_profiles.id", ondelete="CASCADE"), nullable=False)
    event_id = Column(BigInteger, ForeignKey("events.id", ondelete="CASCADE"), nullable=False)
    gotra = Column(String(100), nullable=True)
    puja_type = Column(SQLEnum(PujaType, name="puja_type", values_callable=lambda obj: [e.value for e in obj]), nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.current_timestamp())
    updated_at = Column(DateTime, nullable=False, server_default=func.current_timestamp(), onupdate=func.current_timestamp())

    # Relationships
    user = relationship("User", back_populates="orders")
    pandit = relationship("PanditProfile", back_populates="orders")
    event = relationship("Event", back_populates="orders")
    videos = relationship("Video", back_populates="order", cascade="all, delete-orphan")
