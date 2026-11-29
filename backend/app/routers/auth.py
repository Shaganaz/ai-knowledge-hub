
from fastapi import APIRouter, HTTPException, status
from sqlmodel import select

from app.dependencies import SessionDep
from app.models.user import User
from app.schemas.users import UserLogin, Token
from app.security import verify_password, create_access_token

router = APIRouter()


@router.post("/login", response_model=Token)
def login(user_data: UserLogin, session: SessionDep):

    # Find user by email
    user = session.exec(
        select(User).where(User.email == user_data.email)
    ).first()

    # Check whether user exists and password is correct
    if not user or not verify_password(
        user_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # Generate JWT access token
    access_token = create_access_token(user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }
