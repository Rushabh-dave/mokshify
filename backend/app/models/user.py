from sqlalchemy import Column, String, DateTime, BigInteger, Enum as SQLEnum, Index
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.enums import UserRole

class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        Index('idx_users_email', 'email'),
    )

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(255), nullable=False, unique=True)
    password_hash = Column(String, nullable=False)
    role = Column(SQLEnum(UserRole, name="user_role"), nullable=False, default=UserRole.USER)
    created_at = Column(DateTime, nullable=False, server_default=func.current_timestamp())
    updated_at = Column(DateTime, nullable=False, server_default=func.current_timestamp(), onupdate=func.current_timestamp())

    # Relationships
    pandit_profile = relationship("PanditProfile", uselist=False, back_populates="user", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="user", cascade="all, delete-orphan")
    uploaded_videos = relationship("Video", back_populates="uploader", cascade="all, delete-orphan")
