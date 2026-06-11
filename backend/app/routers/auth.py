from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app import crud, schemas, security, dependencies

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/signup", response_model=schemas.Token)
async def signup(user_in: schemas.UserCreate, db: AsyncSession = Depends(get_db)):
    """Register a new customer account and return an access token."""
    existing_user = await crud.get_user_by_email(db, email=user_in.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists."
        )
    
    # Ensure role is set to customer for safety
    user_in.role = "customer"
    user = await crud.create_user(db, user_in=user_in)
    
    # Generate token
    access_token = security.create_access_token(subject=user.id, role=user.role)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/login", response_model=schemas.Token)
async def login(login_data: schemas.UserLogin, db: AsyncSession = Depends(get_db)):
    """Authenticate email/password credentials and return an access token."""
    user = await crud.get_user_by_email(db, email=login_data.email)
    if not user or not security.verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. Please try again."
        )
    
    access_token = security.create_access_token(subject=user.id, role=user.role)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@router.get("/me", response_model=schemas.UserResponse)
async def read_me(current_user: dependencies.User = Depends(dependencies.get_current_user)):
    """Get the profile details of the current authenticated user."""
    return current_user

@router.put("/me", response_model=schemas.UserResponse)
async def update_me(
    user_update: schemas.UserUpdate,
    current_user: dependencies.User = Depends(dependencies.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update profile details for the authenticated user."""
    if user_update.email:
        # Check if the new email is already taken by someone else
        existing_user = await crud.get_user_by_email(db, email=user_update.email)
        if existing_user and existing_user.id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email is already in use by another account."
            )
            
    updated_user = await crud.update_user(db, db_user=current_user, user_in=user_update)
    return updated_user

@router.post("/reset-password")
async def reset_password(req: schemas.ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    """Initiate password recovery flow (simulated confirmation)."""
    user = await crud.get_user_by_email(db, email=req.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account found with this email."
        )
    # Simulated email recovery trigger
    return {
        "success": True,
        "message": "Password reset link sent to your email. (Demo: password unchanged)"
    }
