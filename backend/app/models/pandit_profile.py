from sqlalchemy import Column, DateTime, BigInteger, Integer, ForeignKey, Text, CheckConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

class PanditProfile(Base):
    __tablename__ = "pandit_profiles"
    __table_args__ = (
        CheckConstraint('experience_years >= 0', name='pandit_profiles_experience_years_check'),
    )

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    experience_years = Column(Integer, nullable=False, default=0)
    bio = Column(Text, nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.current_timestamp())
    updated_at = Column(DateTime, nullable=False, server_default=func.current_timestamp(), onupdate=func.current_timestamp())

    # Relationships
    user = relationship("User", back_populates="pandit_profile")
    events = relationship("Event", back_populates="pandit", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="pandit", cascade="all, delete-orphan")
