import re
import uuid
from decimal import Decimal

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import log, require
from app.core.database import get_db
from app.models import (Availability, Property, PropertyCategory, PropertyFeature, PropertyMedia,
                        PropertyTranslation)
from app.schemas import AdminPropertyOut, CategoryIn, CategoryOut, PropertyIn, PublicPropertyOut
from app.services import media

public = APIRouter(tags=["public-properties"])
admin = APIRouter(prefix="/admin", tags=["admin-properties"])


def _slug(text: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "property"
    return f"{base}-{uuid.uuid4().hex[:6]}"


def _filters(q, location, category, min_price, max_price, min_area, max_area, availability):
    if location:
        q = q.where(Property.location.like(f"%{location}%"))
    if category:
        q = q.join(PropertyCategory).where(PropertyCategory.slug == category)
    if min_price is not None:
        q = q.where(Property.price >= min_price)
    if max_price is not None:
        q = q.where(Property.price <= max_price)
    if min_area is not None:
        q = q.where(Property.area_sqft >= min_area)
    if max_area is not None:
        q = q.where(Property.area_sqft <= max_area)
    if availability:
        q = q.where(Property.availability == availability)
    return q


# ---------- public ----------
@public.get("/categories", response_model=list[CategoryOut])
def categories(db: Session = Depends(get_db)):
    return db.scalars(select(PropertyCategory).where(PropertyCategory.is_active).order_by(PropertyCategory.sort_order)).all()


@public.get("/properties")
def list_public(location: str | None = None, category: str | None = None, min_price: Decimal | None = None,
                max_price: Decimal | None = None, min_area: Decimal | None = None, max_area: Decimal | None = None,
                availability: Availability | None = None, featured: bool | None = None,
                page: int = Query(1, ge=1), size: int = Query(12, ge=1, le=50), db: Session = Depends(get_db)):
    base = select(Property).where(Property.is_published, ~Property.is_archived, Property.transaction_type == "SALE")
    if featured is not None:
        base = base.where(Property.is_featured == featured)
    base = _filters(base, location, category, min_price, max_price, min_area, max_area, availability)
    total = db.scalar(select(func.count()).select_from(base.subquery()))
    rows = db.scalars(base.order_by(Property.created_at.desc()).offset((page - 1) * size).limit(size)).unique().all()
    return {"items": [PublicPropertyOut.model_validate(r) for r in rows], "total": total, "page": page, "size": size}


@public.get("/properties/{slug}", response_model=PublicPropertyOut)
def detail(slug: str, db: Session = Depends(get_db)):
    p = db.scalar(select(Property).where(Property.slug == slug, Property.is_published, ~Property.is_archived))
    if not p:
        raise HTTPException(404, "Property not found")
    return p


@public.get("/properties/{slug}/similar")
def similar(slug: str, db: Session = Depends(get_db)):
    p = db.scalar(select(Property).where(Property.slug == slug))
    if not p:
        raise HTTPException(404, "Property not found")
    rows = db.scalars(select(Property).where(Property.is_published, ~Property.is_archived, Property.id != p.id,
                                             Property.category_id == p.category_id).limit(4)).unique().all()
    return [PublicPropertyOut.model_validate(r) for r in rows]


# ---------- admin ----------
def _apply(db: Session, p: Property, body: PropertyIn):
    data = body.model_dump(exclude={"translations", "feature_ids", "slug"})
    for k, v in data.items():
        setattr(p, k, v)
    p.translations = [PropertyTranslation(lang=t.lang, title=t.title, description=t.description) for t in body.translations]
    p.features = list(db.scalars(select(PropertyFeature).where(PropertyFeature.id.in_(body.feature_ids))).all()) if body.feature_ids else []


@admin.get("/properties")
def admin_list(search: str | None = None, archived: bool = False, page: int = Query(1, ge=1),
               size: int = Query(20, ge=1, le=100), db: Session = Depends(get_db), user=Depends(require("properties.read"))):
    q = select(Property).where(Property.is_archived == archived)
    if search:
        q = q.where(Property.location.like(f"%{search}%"))
    total = db.scalar(select(func.count()).select_from(q.subquery()))
    rows = db.scalars(q.order_by(Property.created_at.desc()).offset((page - 1) * size).limit(size)).unique().all()
    return {"items": [AdminPropertyOut.model_validate(r) for r in rows], "total": total, "page": page, "size": size}


@admin.get("/properties/{pid}", response_model=AdminPropertyOut)
def admin_get(pid: int, db: Session = Depends(get_db), user=Depends(require("properties.read"))):
    p = db.get(Property, pid)
    if not p:
        raise HTTPException(404, "Not found")
    return p


@admin.post("/properties", response_model=AdminPropertyOut, status_code=201)
def create(body: PropertyIn, db: Session = Depends(get_db), user=Depends(require("properties.write"))):
    en = next((t.title for t in body.translations if t.lang == "en"), body.location)
    p = Property(slug=body.slug or _slug(en), category_id=body.category_id, price=body.price, location=body.location)
    _apply(db, p, body)
    db.add(p)
    db.flush()
    log(db, user, "create", "property", p.id)
    db.commit()
    db.refresh(p)
    return p


@admin.put("/properties/{pid}", response_model=AdminPropertyOut)
def update(pid: int, body: PropertyIn, db: Session = Depends(get_db), user=Depends(require("properties.write"))):
    p = db.get(Property, pid)
    if not p:
        raise HTTPException(404, "Not found")
    _apply(db, p, body)
    log(db, user, "update", "property", pid)
    db.commit()
    db.refresh(p)
    return p


@admin.patch("/properties/{pid}/flags")
def flags(pid: int, is_published: bool | None = None, is_featured: bool | None = None,
          availability: Availability | None = None, is_archived: bool | None = None,
          db: Session = Depends(get_db), user=Depends(require("properties.write"))):
    p = db.get(Property, pid)
    if not p:
        raise HTTPException(404, "Not found")
    for k, v in dict(is_published=is_published, is_featured=is_featured, availability=availability,
                     is_archived=is_archived).items():
        if v is not None:
            setattr(p, k, v)
    log(db, user, "flags", "property", pid)
    db.commit()
    return {"ok": True}


@admin.delete("/properties/{pid}", status_code=204)
def delete(pid: int, db: Session = Depends(get_db), user=Depends(require("properties.delete"))):
    p = db.get(Property, pid)
    if not p:
        raise HTTPException(404, "Not found")
    for m in p.media:
        media.destroy(m.public_id, m.media_type)
    db.delete(p)
    log(db, user, "delete", "property", pid)
    db.commit()


@admin.post("/properties/{pid}/media", status_code=201)
def add_media(pid: int, files: list[UploadFile] = File(...), db: Session = Depends(get_db),
              user=Depends(require("properties.write"))):
    p = db.get(Property, pid)
    if not p:
        raise HTTPException(404, "Not found")
    start = len(p.media)
    for i, f in enumerate(files):
        r = media.upload(f, "aadesh/properties")
        db.add(PropertyMedia(property_id=pid, sort_order=start + i, **r))
    db.commit()
    return {"ok": True}


@admin.delete("/properties/{pid}/media/{mid}", status_code=204)
def del_media(pid: int, mid: int, db: Session = Depends(get_db), user=Depends(require("properties.write"))):
    m = db.get(PropertyMedia, mid)
    if not m or m.property_id != pid:
        raise HTTPException(404, "Not found")
    media.destroy(m.public_id, m.media_type)
    db.delete(m)
    db.commit()


@admin.get("/categories")
def cat_list(db: Session = Depends(get_db), user=Depends(require("categories.read"))):
    rows = db.scalars(select(PropertyCategory).order_by(PropertyCategory.sort_order)).all()
    return [{**CategoryOut.model_validate(c).model_dump(), "sort_order": c.sort_order, "is_active": c.is_active} for c in rows]


@admin.post("/categories", response_model=CategoryOut, status_code=201)
def cat_create(body: CategoryIn, db: Session = Depends(get_db), user=Depends(require("categories.write"))):
    c = PropertyCategory(**body.model_dump())
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


@admin.put("/categories/{cid}", response_model=CategoryOut)
def cat_update(cid: int, body: CategoryIn, db: Session = Depends(get_db), user=Depends(require("categories.write"))):
    c = db.get(PropertyCategory, cid)
    if not c:
        raise HTTPException(404, "Not found")
    for k, v in body.model_dump().items():
        setattr(c, k, v)
    db.commit()
    return c


@admin.delete("/categories/{cid}", status_code=204)
def cat_delete(cid: int, db: Session = Depends(get_db), user=Depends(require("categories.write"))):
    c = db.get(PropertyCategory, cid)
    if not c:
        raise HTTPException(404, "Not found")
    try:
        db.delete(c)
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(409, "Category is in use by properties")
