from collections import Counter, defaultdict
from datetime import date, datetime, timedelta

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel, EmailStr
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import current_admin, log, require
from app.api.v1.generic import to_dict
from app.core.database import get_db
from app.core.security import hash_password
from app.models import (ActivityLog, AdminUser, Availability, Booking, BookingPayment, BookingStatus, Enquiry,
                        EnquiryNote, EnquiryStatus, LandProject, Notification, OwnershipType, Permission, PaymentStatus,
                        ProjectMedia, ProjectPlot, Property, PropertyCategory, Role, SiteVisit, VisitStatus,
                        WebsiteSetting)
from app.services import media

router = APIRouter(prefix="/admin", tags=["admin-extra"])
CLOSED = [EnquiryStatus.CLOSED_WON, EnquiryStatus.CLOSED_LOST]


def _count(db, stmt):
    return db.scalar(select(func.count()).select_from(stmt.subquery())) or 0


# ---------- uploads ----------
@router.post("/uploads")
def upload_file(file: UploadFile = File(...), folder: str = "misc", user=Depends(current_admin)):
    safe = "".join(ch for ch in folder if ch.isalnum() or ch in "-_/")[:40] or "misc"
    return media.upload(file, f"aadesh/{safe}")


# ---------- dashboard & reports ----------
@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db), user=Depends(current_admin)):
    P = select(Property).where(~Property.is_archived)
    today = date.today()
    kpis = {
        "total_properties": _count(db, P),
        "active_properties": _count(db, P.where(Property.is_published, Property.availability == Availability.AVAILABLE)),
        "own_projects": _count(db, P.where(Property.ownership_type == OwnershipType.OWN_PROJECT)),
        "commission_properties": _count(db, P.where(Property.ownership_type == OwnershipType.COMMISSION)),
        "total_land_projects": _count(db, select(LandProject)),
        "available_plots": _count(db, select(ProjectPlot).where(ProjectPlot.status == Availability.AVAILABLE)),
        "sold_properties": _count(db, select(Property).where(Property.availability == Availability.SOLD)),
        "total_enquiries": _count(db, select(Enquiry)),
        "pending_follow_ups": _count(db, select(Enquiry).where(Enquiry.next_follow_up <= today, Enquiry.status.notin_(CLOSED))),
        "scheduled_site_visits": _count(db, select(SiteVisit).where(SiteVisit.status == VisitStatus.SCHEDULED)),
        "confirmed_bookings": _count(db, select(Booking).where(Booking.status == BookingStatus.CONFIRMED)),
    }
    since = datetime.utcnow() - timedelta(days=180)
    by_month = Counter(d.strftime("%Y-%m") for d in db.scalars(select(Enquiry.created_at).where(Enquiry.created_at >= since)))
    by_status = {s.value: c for s, c in db.execute(select(Enquiry.status, func.count()).group_by(Enquiry.status))}
    by_cat = {n: c for n, c in db.execute(select(PropertyCategory.name_en, func.count(Property.id))
                                          .join(Property, Property.category_id == PropertyCategory.id, isouter=True)
                                          .group_by(PropertyCategory.name_en))}
    logs = db.scalars(select(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(10)).all()
    recent = db.scalars(select(Enquiry).order_by(Enquiry.created_at.desc()).limit(6)).unique().all()
    return {"kpis": kpis, "enquiries_by_month": sorted(by_month.items()), "enquiries_by_status": by_status,
            "properties_by_category": by_cat,
            "recent_activity": [to_dict(l) for l in logs],
            "recent_enquiries": [{"id": e.id, "name": e.customer.name, "phone": e.customer.phone,
                                  "type": e.enquiry_type.value, "status": e.status.value,
                                  "created_at": e.created_at.isoformat()} for e in recent]}


@router.get("/reports")
def reports(start: date | None = None, end: date | None = None, db: Session = Depends(get_db),
            user=Depends(require("reports.read"))):
    start = start or date.today() - timedelta(days=90)
    end = end or date.today()
    lo, hi = datetime.combine(start, datetime.min.time()), datetime.combine(end, datetime.max.time())
    enq = db.scalars(select(Enquiry).where(Enquiry.created_at.between(lo, hi))).unique().all()
    bookings = db.scalars(select(Booking).where(Booking.created_at.between(lo, hi))).unique().all()
    revenue = sum(float(p.amount) for b in bookings for p in b.payments if p.status == PaymentStatus.VERIFIED)
    plots = {s.value: c for s, c in db.execute(select(ProjectPlot.status, func.count()).group_by(ProjectPlot.status))}
    props = {s.value: c for s, c in db.execute(select(Property.availability, func.count()).group_by(Property.availability))}
    return {"range": [start.isoformat(), end.isoformat()], "enquiries_total": len(enq),
            "enquiries_by_type": dict(Counter(e.enquiry_type.value for e in enq)),
            "enquiries_by_status": dict(Counter(e.status.value for e in enq)),
            "conversion_rate": round(100 * sum(e.status == EnquiryStatus.CLOSED_WON for e in enq) / len(enq), 1) if enq else 0,
            "bookings_total": len(bookings), "bookings_value": sum(float(b.total_amount) for b in bookings),
            "verified_payments": revenue, "plots_by_status": plots, "properties_by_availability": props}


# ---------- enquiries: detail, notes, follow-ups ----------
@router.get("/enquiries/{eid}")
def enquiry_detail(eid: int, db: Session = Depends(get_db), user=Depends(require("enquiries.read"))):
    e = db.get(Enquiry, eid)
    if not e:
        raise HTTPException(404, "Not found")
    d = to_dict(e)
    d["customer"] = to_dict(e.customer)
    d["notes"] = [to_dict(n) for n in e.notes]
    return d


class NoteIn(BaseModel):
    note: str


@router.post("/enquiries/{eid}/notes", status_code=201)
def add_note(eid: int, body: NoteIn, db: Session = Depends(get_db), user=Depends(require("enquiries.write"))):
    if not db.get(Enquiry, eid):
        raise HTTPException(404, "Not found")
    db.add(EnquiryNote(enquiry_id=eid, admin_id=user.id, note=body.note))
    db.commit()
    return {"ok": True}


@router.delete("/enquiries/{eid}", status_code=204)
def delete_enquiry(eid: int, db: Session = Depends(get_db), user=Depends(require("enquiries.delete"))):
    e = db.get(Enquiry, eid)
    if e:
        db.delete(e)
        db.commit()


@router.get("/follow-ups")
def follow_ups(db: Session = Depends(get_db), user=Depends(require("enquiries.read"))):
    rows = db.scalars(select(Enquiry).where(Enquiry.next_follow_up.is_not(None), Enquiry.status.notin_(CLOSED))
                      .order_by(Enquiry.next_follow_up)).unique().all()
    return [{"id": e.id, "name": e.customer.name, "phone": e.customer.phone, "status": e.status.value,
             "next_follow_up": e.next_follow_up.isoformat(), "overdue": e.next_follow_up < date.today(),
             "interest": e.interest} for e in rows]


# ---------- land projects: media / plots ----------
@router.post("/land-projects/{pid}/media", status_code=201)
def project_media(pid: int, files: list[UploadFile] = File(...), db: Session = Depends(get_db),
                  user=Depends(require("land_projects.write"))):
    p = db.get(LandProject, pid)
    if not p:
        raise HTTPException(404, "Not found")
    start = len(p.media)
    for i, f in enumerate(files):
        db.add(ProjectMedia(project_id=pid, sort_order=start + i, **media.upload(f, "aadesh/projects")))
    db.commit()
    return {"ok": True}


@router.delete("/land-projects/{pid}/media/{mid}", status_code=204)
def project_media_delete(pid: int, mid: int, db: Session = Depends(get_db), user=Depends(require("land_projects.write"))):
    m = db.get(ProjectMedia, mid)
    if not m or m.project_id != pid:
        raise HTTPException(404, "Not found")
    media.destroy(m.public_id, m.media_type)
    db.delete(m)
    db.commit()


@router.post("/land-projects/{pid}/master-plan")
def master_plan(pid: int, file: UploadFile = File(...), db: Session = Depends(get_db),
                user=Depends(require("land_projects.write"))):
    p = db.get(LandProject, pid)
    if not p:
        raise HTTPException(404, "Not found")
    p.master_plan_url = media.upload(file, "aadesh/masterplans")["url"]
    db.commit()
    return {"url": p.master_plan_url}


class BulkPlots(BaseModel):
    prefix: str = ""
    start: int
    count: int
    dimensions: str | None = None
    area_sqft: float | None = None
    price: float | None = None
    facing: str | None = None


@router.post("/land-projects/{pid}/plots/bulk", status_code=201)
def bulk_plots(pid: int, body: BulkPlots, db: Session = Depends(get_db), user=Depends(require("plots.write"))):
    if not db.get(LandProject, pid):
        raise HTTPException(404, "Not found")
    if not 1 <= body.count <= 500:
        raise HTTPException(422, "count must be 1-500")
    existing = set(db.scalars(select(ProjectPlot.plot_number).where(ProjectPlot.project_id == pid)))
    made = 0
    for n in range(body.start, body.start + body.count):
        num = f"{body.prefix}{n}"
        if num in existing:
            continue
        db.add(ProjectPlot(project_id=pid, plot_number=num, dimensions=body.dimensions, area_sqft=body.area_sqft,
                           price=body.price, facing=body.facing))
        made += 1
    log(db, user, "bulk_create", "plots", pid)
    db.commit()
    return {"created": made}


# ---------- bookings / payments ----------
class StatusIn(BaseModel):
    status: str


@router.post("/bookings/{bid}/status")
def booking_status(bid: int, body: StatusIn, db: Session = Depends(get_db), user=Depends(require("bookings.write"))):
    b = db.get(Booking, bid)
    if not b:
        raise HTTPException(404, "Not found")
    try:
        b.status = BookingStatus(body.status)
    except ValueError:
        raise HTTPException(422, "Invalid status")
    target = {BookingStatus.CONFIRMED: Availability.BOOKED, BookingStatus.CANCELLED: Availability.AVAILABLE}.get(b.status)
    if target:
        if b.plot_id and (pl := db.get(ProjectPlot, b.plot_id)):
            pl.status = target
        if b.property_id and (pr := db.get(Property, b.property_id)):
            pr.availability = target
    log(db, user, "status", "booking", bid)
    db.commit()
    return {"ok": True}


@router.post("/payments/{pid}/verify")
def verify_payment(pid: int, body: StatusIn, db: Session = Depends(get_db), user=Depends(require("payments.write"))):
    p = db.get(BookingPayment, pid)
    if not p:
        raise HTTPException(404, "Not found")
    try:
        p.status = PaymentStatus(body.status)
    except ValueError:
        raise HTTPException(422, "Invalid status")
    p.verified_by = user.id
    log(db, user, "verify_payment", "payment", pid)
    db.commit()
    return {"ok": True}


# ---------- notifications / activity ----------
@router.get("/notifications")
def notifications(unread: bool = False, db: Session = Depends(get_db), user=Depends(require("notifications.read"))):
    q = select(Notification).order_by(Notification.created_at.desc()).limit(100)
    if unread:
        q = q.where(~Notification.is_read)
    unread_count = _count(db, select(Notification).where(~Notification.is_read))
    return {"items": [to_dict(n) for n in db.scalars(q)], "unread": unread_count}


@router.post("/notifications/{nid}/read")
def read_notification(nid: int, db: Session = Depends(get_db), user=Depends(require("notifications.write"))):
    n = db.get(Notification, nid)
    if n:
        n.is_read = True
        db.commit()
    return {"ok": True}


@router.post("/notifications/read-all")
def read_all(db: Session = Depends(get_db), user=Depends(require("notifications.write"))):
    for n in db.scalars(select(Notification).where(~Notification.is_read)):
        n.is_read = True
    db.commit()
    return {"ok": True}


@router.delete("/notifications/{nid}", status_code=204)
def del_notification(nid: int, db: Session = Depends(get_db), user=Depends(require("notifications.write"))):
    n = db.get(Notification, nid)
    if n:
        db.delete(n)
        db.commit()


@router.get("/activity-logs")
def activity_logs(page: int = 1, size: int = 50, db: Session = Depends(get_db), user=Depends(require("activity_logs.read"))):
    rows = db.scalars(select(ActivityLog).order_by(ActivityLog.created_at.desc()).offset((page - 1) * size).limit(size)).all()
    names = {u.id: u.name for u in db.scalars(select(AdminUser))}
    out = []
    for r in rows:
        d = to_dict(r)
        d["admin_name"] = names.get(r.admin_id, "—")
        out.append(d)
    return {"items": out, "total": _count(db, select(ActivityLog)), "page": page, "size": size}


# ---------- settings (all keys) ----------
@router.get("/settings")
def all_settings(db: Session = Depends(get_db), user=Depends(require("settings.read"))):
    return {s.key: s.value for s in db.scalars(select(WebsiteSetting))}


# ---------- users / roles / permissions / sales ----------
class UserIn(BaseModel):
    name: str
    email: EmailStr
    password: str | None = None
    role_id: int
    is_active: bool = True


def _user(u: AdminUser):
    return {"id": u.id, "name": u.name, "email": u.email, "role_id": u.role_id, "role": u.role.name,
            "is_active": u.is_active, "last_login_at": u.last_login_at.isoformat() if u.last_login_at else None}


@router.get("/users")
def users(role: str | None = None, db: Session = Depends(get_db), user=Depends(require("users.read"))):
    rows = db.scalars(select(AdminUser).order_by(AdminUser.id)).unique().all()
    return {"items": [_user(u) for u in rows if not role or u.role.name == role]}


@router.post("/users", status_code=201)
def create_user(body: UserIn, db: Session = Depends(get_db), user=Depends(require("users.write"))):
    if not body.password or len(body.password) < 8:
        raise HTTPException(422, "Password must be at least 8 characters")
    if db.scalar(select(AdminUser).where(AdminUser.email == body.email)):
        raise HTTPException(409, "Email already exists")
    u = AdminUser(name=body.name, email=body.email, role_id=body.role_id, is_active=body.is_active,
                  password_hash=hash_password(body.password))
    db.add(u)
    db.flush()
    log(db, user, "create", "user", u.id)
    db.commit()
    db.refresh(u)
    return _user(u)


@router.put("/users/{uid}")
def update_user(uid: int, body: UserIn, db: Session = Depends(get_db), user=Depends(require("users.write"))):
    u = db.get(AdminUser, uid)
    if not u:
        raise HTTPException(404, "Not found")
    u.name, u.email, u.role_id, u.is_active = body.name, body.email, body.role_id, body.is_active
    if body.password:
        if len(body.password) < 8:
            raise HTTPException(422, "Password must be at least 8 characters")
        u.password_hash = hash_password(body.password)
    log(db, user, "update", "user", uid)
    db.commit()
    db.refresh(u)
    return _user(u)


@router.delete("/users/{uid}", status_code=204)
def delete_user(uid: int, db: Session = Depends(get_db), user=Depends(require("users.delete"))):
    if uid == user.id:
        raise HTTPException(400, "You cannot delete your own account")
    u = db.get(AdminUser, uid)
    if u:
        db.delete(u)
        log(db, user, "delete", "user", uid)
        db.commit()


@router.get("/sales-team")
def sales_team(db: Session = Depends(get_db), user=Depends(require("sales.read"))):
    members = [u for u in db.scalars(select(AdminUser)).unique() if u.role.name == "sales"]
    counts = dict(db.execute(select(Enquiry.assigned_to, func.count()).group_by(Enquiry.assigned_to)).all())
    return {"items": [{**_user(u), "assigned_enquiries": counts.get(u.id, 0)} for u in members]}


class RoleIn(BaseModel):
    name: str
    permissions: list[str] = []


def _role(r: Role):
    return {"id": r.id, "name": r.name, "permissions": sorted(p.code for p in r.permissions)}


@router.get("/permissions")
def permissions(db: Session = Depends(get_db), user=Depends(require("roles.read"))):
    return sorted(db.scalars(select(Permission.code)))


@router.get("/roles")
def roles(db: Session = Depends(get_db), user=Depends(require("roles.read"))):
    return {"items": [_role(r) for r in db.scalars(select(Role).order_by(Role.id)).unique()]}


def _set_perms(db, role, codes):
    role.permissions = list(db.scalars(select(Permission).where(Permission.code.in_(codes)))) if codes else []


@router.post("/roles", status_code=201)
def create_role(body: RoleIn, db: Session = Depends(get_db), user=Depends(require("roles.write"))):
    if db.scalar(select(Role).where(Role.name == body.name)):
        raise HTTPException(409, "Role exists")
    r = Role(name=body.name)
    _set_perms(db, r, body.permissions)
    db.add(r)
    db.commit()
    db.refresh(r)
    return _role(r)


@router.put("/roles/{rid}")
def update_role(rid: int, body: RoleIn, db: Session = Depends(get_db), user=Depends(require("roles.write"))):
    r = db.get(Role, rid)
    if not r:
        raise HTTPException(404, "Not found")
    if r.name == "super_admin":
        raise HTTPException(400, "super_admin role is locked")
    r.name = body.name
    _set_perms(db, r, body.permissions)
    log(db, user, "update", "role", rid)
    db.commit()
    return _role(r)


@router.delete("/roles/{rid}", status_code=204)
def delete_role(rid: int, db: Session = Depends(get_db), user=Depends(require("roles.delete"))):
    r = db.get(Role, rid)
    if not r:
        return
    if r.name == "super_admin" or db.scalar(select(func.count()).select_from(AdminUser).where(AdminUser.role_id == rid)):
        raise HTTPException(409, "Role is locked or still assigned to users")
    db.delete(r)
    db.commit()
