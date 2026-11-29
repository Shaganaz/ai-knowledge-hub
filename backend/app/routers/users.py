
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import select

from app.schemas.users import UserCreate,UserRead, UserUpdate, PasswordChange
from app.models.user import User
from app.dependencies import SessionDep, get_current_user
from app.security import hash_password, verify_password

router = APIRouter()


@router.get("/",response_model=list[UserRead])
def get_users(session: SessionDep):
    users = session.exec(select(User)).all()
    return users


@router.post("/",response_model=UserRead,status_code=status.HTTP_201_CREATED)
def create_user(user: UserCreate, session: SessionDep):

    # Check whether the email already exists
    existing_user = session.exec(
        select(User).where(User.email == user.email)
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    # Hash the password
    hashed_password = hash_password(user.password)

    # Create a User database object
    db_user = User(
        name=user.name,
        email=user.email,
        password_hash=hashed_password
    )

    # Add the user to the database session
    session.add(db_user)

    # Save the user permanently
    session.commit()

    # Retrieve the generated ID
    session.refresh(db_user)

    return {
        "message": "User registered successfully",
        "id": db_user.id,
        "name": db_user.name,
        "email": db_user.email
    }

@router.get("/me", response_model=UserRead)
def get_current_user_details(
    current_user: User = Depends(get_current_user)
):
    return current_user

@router.patch("/me", response_model=UserRead)
def update_user_details(
    user_data: UserUpdate,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
    # Check whether another user already uses this email
    existing_user = session.exec(
        select(User).where(
            User.email == user_data.email,
            User.id != current_user.id
        )
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    current_user.name = user_data.name
    current_user.email = user_data.email

    session.add(current_user)
    session.commit()
    session.refresh(current_user)

    return current_user

@router.patch("/me/password", status_code=status.HTTP_200_OK)
def change_password(
    password_data: PasswordChange,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
    # Verify the current password
    if not verify_password(
        password_data.current_password,
        current_user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )

    # Prevent reusing the current password
    if verify_password(
        password_data.new_password,
        current_user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from current password"
        )

    # Hash the new password
    current_user.password_hash = hash_password(
        password_data.new_password
    )

    session.add(current_user)
    session.commit()

    return {"message": "Password updated successfully"}