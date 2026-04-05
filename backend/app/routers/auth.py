from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.pandit_profile import PanditProfile
from app.models.enums import UserRole
from app.schemas.auth import UserCreate, UserLogin, TokenResponse
from app.auth import get_password_hash, verify_password, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES
from datetime import timedelta

router = APIRouter(prefix="/api/auth", tags=["auth"])

def construct_user_response(user: User):
    user_data = {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "created_at": user.created_at.isoformat()
    }
    if user.role == UserRole.PANDIT and user.pandit_profile:
        user_data["experience_years"] = user.pandit_profile.experience_years
        user_data["bio"] = user.pandit_profile.bio
    return user_data

@router.post("/signup", response_model=TokenResponse)
def signup(data: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == data.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(data.password)
    
    new_user = User(
        full_name=data.full_name,
        email=data.email,
        password_hash=hashed_password,
        role=data.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    if data.role == UserRole.PANDIT:
        pandit_profile = PanditProfile(
            user_id=new_user.id,
            experience_years=data.experience_years or 0,
            bio=data.bio
        )
        db.add(pandit_profile)
        db.commit()
        db.refresh(new_user)
        
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(new_user.id), "role": new_user.role}, expires_delta=access_token_expires
    )
    
    return {
        "user": construct_user_response(new_user),
        "token": access_token
    }

@router.post("/login", response_model=TokenResponse)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.role}, expires_delta=access_token_expires
    )
    
    return {
        "user": construct_user_response(user),
        "token": access_token
    }
