"""Generic, permission-guarded CRUD router factory with auto-generated Pydantic schemas."""
import re
import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.encoders import jsonable_encoder
from pydantic import create_model
from sqlalchemy import JSON, func, inspect as sa_inspect, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import log, require
from app.core.database import get_db

SKIP = {"id", "created_at", "updated_at"}
HIDDEN = {"password_hash"}


def slugify(text: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", (text or "").lower()).strip("-") or "item"
    return f"{base}-{uuid.uuid4().hex[:5]}"


def to_dict(obj, include=()) -> dict:
    d = {c.key: getattr(obj, c.key) for c in sa_inspect(obj).mapper.column_attrs if c.key not in HIDDEN}
    for name in include:
        d[name] = [to_dict(x) for x in getattr(obj, name)]
    return jsonable_encoder(d)


def make_schemas(model, auto_slug=False, exclude=()):
    req, opt = {}, {}
    for c in model.__table__.columns:
        if c.name in SKIP or c.name in exclude or c.name in HIDDEN:
            continue
        t = Any if isinstance(c.type, JSON) else c.type.python_type
        required = (not c.nullable) and c.default is None and c.server_default is None and not (auto_slug and c.name == "slug")
        req[c.name] = (t, ...) if required else (t | None, None)
        opt[c.name] = (t | None, None)
    return req, opt


def crud(model, path: str, module: str, translations: bool = False, include: tuple = (), search: str | list | None = None,
         filters: tuple = (), order=None, auto_slug: str | None = None, child=None, exclude: tuple = (),
         read_only: bool = False):
    """child = (ChildModel,) for translations relationship named 'translations'."""
    router = APIRouter(prefix=f"/admin/{path}", tags=[f"admin-{path}"])
    req, opt = make_schemas(model, bool(auto_slug), exclude)
    extra = {"translations": (list[dict] | None, None)} if translations else {}
    Create = create_model(model.__name__ + "Create", **req, **extra)
    Update = create_model(model.__name__ + "Update", **opt, **extra)
    inc = tuple(include) + (("translations",) if translations else ())
    sort = order if order is not None else model.id.desc()

    def set_translations(obj, rows):
        Child = child
        cols = {c.name for c in Child.__table__.columns} - {"id"}
        fk = {c.name for c in Child.__table__.columns if c.foreign_keys}
        obj.translations = [Child(**{k: v for k, v in r.items() if k in cols and k not in fk}) for r in rows
                            if r.get("lang") in ("en", "ta") and any(v for k, v in r.items() if k not in ("lang", "id") and v)]

    @router.get("")
    def list_(request: Request, q: str | None = None, page: int = Query(1, ge=1), size: int = Query(50, ge=1, le=500),
              db: Session = Depends(get_db), user=Depends(require(f"{module}.read"))):
        stmt = select(model)
        for f in filters:
            v = request.query_params.get(f)
            if v not in (None, ""):
                stmt = stmt.where(getattr(model, f) == v)
        if q and search:
            cols = [search] if isinstance(search, str) else search
            from sqlalchemy import or_
            stmt = stmt.where(or_(*[getattr(model, c).like(f"%{q}%") for c in cols]))
        total = db.scalar(select(func.count()).select_from(stmt.subquery()))
        rows = db.scalars(stmt.order_by(sort).offset((page - 1) * size).limit(size)).unique().all()
        return {"items": [to_dict(r, inc) for r in rows], "total": total, "page": page, "size": size}

    @router.get("/{oid}")
    def get_(oid: int, db: Session = Depends(get_db), user=Depends(require(f"{module}.read"))):
        o = db.get(model, oid)
        if not o:
            raise HTTPException(404, "Not found")
        return to_dict(o, inc)

    if not read_only:
        @router.post("", status_code=201)
        def create_(body: Create, db: Session = Depends(get_db), user=Depends(require(f"{module}.write"))):
            data = body.model_dump(exclude={"translations"})
            o = model(**{k: v for k, v in data.items() if v is not None or k in req})
            if auto_slug and not getattr(o, "slug", None):
                en = next((t.get(auto_slug) for t in (body.translations or []) if t.get("lang") == "en"), "")
                o.slug = slugify(en)
            if translations and body.translations:
                set_translations(o, body.translations)
            db.add(o)
            try:
                db.flush()
            except IntegrityError as e:
                db.rollback()
                raise HTTPException(409, f"Conflict or invalid reference: {e.orig}")
            log(db, user, "create", path, o.id)
            db.commit()
            db.refresh(o)
            return to_dict(o, inc)

        @router.put("/{oid}")
        def update_(oid: int, body: Update, db: Session = Depends(get_db), user=Depends(require(f"{module}.write"))):
            o = db.get(model, oid)
            if not o:
                raise HTTPException(404, "Not found")
            for k, v in body.model_dump(exclude_unset=True, exclude={"translations"}).items():
                setattr(o, k, v)
            if translations and body.translations is not None:
                set_translations(o, body.translations)
            try:
                db.flush()
            except IntegrityError as e:
                db.rollback()
                raise HTTPException(409, f"Conflict or invalid reference: {e.orig}")
            log(db, user, "update", path, oid)
            db.commit()
            db.refresh(o)
            return to_dict(o, inc)

        @router.delete("/{oid}", status_code=204)
        def delete_(oid: int, db: Session = Depends(get_db), user=Depends(require(f"{module}.delete"))):
            o = db.get(model, oid)
            if not o:
                raise HTTPException(404, "Not found")
            try:
                db.delete(o)
                log(db, user, "delete", path, oid)
                db.commit()
            except IntegrityError:
                db.rollback()
                raise HTTPException(409, "Record is in use and cannot be deleted")

    return router
