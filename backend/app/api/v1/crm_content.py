from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import log, require
from app.core.database import get_db
from app.models import (Customer, Enquiry, EnquiryStatus, InstagramReel, Notification, WebsiteSetting)
from app.schemas import EnquiryIn, ReelIn, ReelOut
from app.services import media

public = APIRouter(tags=["public"])
admin = APIRouter(prefix="/admin", tags=["admin"])

PUBLIC_SETTING_KEYS = {"company_name", "logo_url", "builder_phone", "builder_whatsapp", "land_promoter_phone",
                       "land_promoter_whatsapp", "email", "address", "instagram_url", "facebook_url",
                       "youtube_url", "google_maps_url", "google_maps_embed", "seo_title", "seo_description",
                       "about_image_url", "hero_image_url"}

DEFAULT_SETTINGS = {
    "company_name": "AADESH – Real Estate & Land Promoters",
    "builder_phone": "+91 98655 53084", "builder_whatsapp": "919865553084",
    "land_promoter_phone": "9488146129", "land_promoter_whatsapp": "919488146129",
    "address": "Alangulam, Tirunelveli, Tamil Nadu, India",
    "instagram_url": "https://www.instagram.com/tn_72_76_landpromoter/",
}


# ---------- settings ----------
@public.get("/settings")
def public_settings(db: Session = Depends(get_db)):
    data = dict(DEFAULT_SETTINGS)
    for s in db.scalars(select(WebsiteSetting)).all():
        if s.key in PUBLIC_SETTING_KEYS and s.value is not None:
            data[s.key] = s.value
    return data


@admin.put("/settings")
def save_settings(body: dict[str, str | None], db: Session = Depends(get_db), user=Depends(require("settings.write"))):
    for k, v in body.items():
        row = db.get(WebsiteSetting, k)
        if row:
            row.value = v
        else:
            db.add(WebsiteSetting(key=k, value=v))
    log(db, user, "update", "settings")
    db.commit()
    return {"ok": True}


# ---------- enquiries ----------
@public.post("/enquiries", status_code=201)
def create_enquiry(body: EnquiryIn, db: Session = Depends(get_db)):
    cust = db.scalar(select(Customer).where(Customer.phone == body.phone))
    if not cust:
        cust = Customer(name=body.name, phone=body.phone, email=body.email)
        db.add(cust)
        db.flush()
    db.add(Enquiry(customer_id=cust.id, enquiry_type=body.enquiry_type, property_id=body.property_id,
                   project_id=body.project_id, interest=body.interest, message=body.message))
    db.add(Notification(title=f"New {body.enquiry_type.value.replace('_', ' ').title()} enquiry",
                        body=f"{body.name} ({body.phone})", link="/admin/enquiries"))
    db.commit()
    return {"ok": True}


@admin.get("/enquiries")
def list_enquiries(status: EnquiryStatus | None = None, db: Session = Depends(get_db), user=Depends(require("enquiries.read"))):
    q = select(Enquiry).order_by(Enquiry.created_at.desc()).limit(200)
    if status:
        q = q.where(Enquiry.status == status)
    return [{"id": e.id, "name": e.customer.name, "phone": e.customer.phone, "email": e.customer.email,
             "type": e.enquiry_type, "interest": e.interest, "message": e.message, "status": e.status,
             "next_follow_up": e.next_follow_up, "created_at": e.created_at} for e in db.scalars(q).unique().all()]


@admin.patch("/enquiries/{eid}")
def update_enquiry(eid: int, status: EnquiryStatus | None = None, next_follow_up: str | None = None,
                   db: Session = Depends(get_db), user=Depends(require("enquiries.write"))):
    e = db.get(Enquiry, eid)
    if not e:
        raise HTTPException(404, "Not found")
    if status:
        e.status = status
    if next_follow_up:
        from datetime import date
        e.next_follow_up = date.fromisoformat(next_follow_up)
    log(db, user, "update", "enquiry", eid)
    db.commit()
    return {"ok": True}


# ---------- Instagram reels ----------
@public.get("/reels", response_model=list[ReelOut])
def public_reels(home_only: bool = False, db: Session = Depends(get_db)):
    q = select(InstagramReel).where(InstagramReel.is_active).order_by(InstagramReel.sort_order)
    if home_only:
        q = q.where(InstagramReel.show_on_home)
    return db.scalars(q).all()


@admin.get("/reels", response_model=list[ReelOut])
def admin_reels(db: Session = Depends(get_db), user=Depends(require("reels.read"))):
    return db.scalars(select(InstagramReel).order_by(InstagramReel.sort_order)).all()


@admin.post("/reels", response_model=ReelOut, status_code=201)
def reel_create(body: ReelIn, db: Session = Depends(get_db), user=Depends(require("reels.write"))):
    r = InstagramReel(**body.model_dump())
    db.add(r)
    db.commit()
    db.refresh(r)
    return r


@admin.put("/reels/{rid}", response_model=ReelOut)
def reel_update(rid: int, body: ReelIn, db: Session = Depends(get_db), user=Depends(require("reels.write"))):
    r = db.get(InstagramReel, rid)
    if not r:
        raise HTTPException(404, "Not found")
    for k, v in body.model_dump().items():
        setattr(r, k, v)
    db.commit()
    return r


@admin.post("/reels/{rid}/thumbnail", response_model=ReelOut)
def reel_thumb(rid: int, file: UploadFile = File(...), db: Session = Depends(get_db), user=Depends(require("reels.write"))):
    r = db.get(InstagramReel, rid)
    if not r:
        raise HTTPException(404, "Not found")
    media.destroy(r.thumbnail_public_id)
    res = media.upload(file, "aadesh/reels")
    r.thumbnail_url, r.thumbnail_public_id = res["url"], res["public_id"]
    db.commit()
    return r


@admin.delete("/reels/{rid}", status_code=204)
def reel_delete(rid: int, db: Session = Depends(get_db), user=Depends(require("reels.write"))):
    r = db.get(InstagramReel, rid)
    if r:
        media.destroy(r.thumbnail_public_id)
        db.delete(r)
        db.commit()
