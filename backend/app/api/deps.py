from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_token
from app.models import AdminUser, ActivityLog

bearer = HTTPBearer(auto_error=False)


def current_admin(cred: HTTPAuthorizationCredentials | None = Depends(bearer),
                  db: Session = Depends(get_db)) -> AdminUser:
    uid = decode_token(cred.credentials) if cred else None
    user = db.get(AdminUser, uid) if uid else None
    if not user or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    return user


def require(perm: str):
    def checker(user: AdminUser = Depends(current_admin)) -> AdminUser:
        codes = {p.code for p in user.role.permissions}
        if "*" not in codes and perm not in codes:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Permission denied")
        return user
    return checker


def log(db: Session, user: AdminUser, action: str, entity: str, entity_id: int | None = None):
    db.add(ActivityLog(admin_id=user.id, action=action, entity=entity, entity_id=entity_id))
