from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import current_admin
from app.core.database import get_db
from app.core.security import create_token, verify_password
from app.models import AdminUser
from app.schemas import LoginIn, TokenOut

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenOut)
def login(body: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(AdminUser).where(AdminUser.email == body.email))
    if not user or not user.is_active or not verify_password(body.password, user.password_hash):
        raise HTTPException(401, "Invalid email or password")
    user.last_login_at = datetime.utcnow()
    db.commit()
    return TokenOut(access_token=create_token(user.id))


@router.get("/me")
def me(user: AdminUser = Depends(current_admin)):
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role.name,
            "permissions": [p.code for p in user.role.permissions]}
