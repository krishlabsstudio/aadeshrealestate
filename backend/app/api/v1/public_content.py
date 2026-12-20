from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.v1.generic import to_dict
from app.core.database import get_db
from app.models import (Availability, Blog, BlogCategory, GalleryItem, LandProject, Page, ProjectPlot, Property,
                        PropertyFeature, SeoMetadata, Service, Testimonial)

router = APIRouter(tags=["public-content"])


def _project(p: LandProject, full=False):
    d = to_dict(p, ("translations", "media") + (("plots",) if full else ()))
    plots = p.plots
    d["total_plots"] = len(plots)
    d["available_plots"] = sum(x.status == Availability.AVAILABLE for x in plots)
    return d


@router.get("/land-projects")
def projects(featured: bool | None = None, db: Session = Depends(get_db)):
    q = select(LandProject).where(LandProject.is_published).order_by(LandProject.created_at.desc())
    if featured is not None:
        q = q.where(LandProject.is_featured == featured)
    return [_project(p) for p in db.scalars(q).unique()]


@router.get("/land-projects/{slug}")
def project_detail(slug: str, db: Session = Depends(get_db)):
    p = db.scalar(select(LandProject).where(LandProject.slug == slug, LandProject.is_published))
    if not p:
        raise HTTPException(404, "Project not found")
    d = _project(p, full=True)
    if not p.approval_verified:
        d["approval_details"] = None  # show approvals only when verified
    return d


@router.get("/services")
def services(db: Session = Depends(get_db)):
    return [to_dict(s, ("translations",)) for s in db.scalars(select(Service).where(Service.is_active).order_by(Service.sort_order)).unique()]


@router.get("/testimonials")
def testimonials(db: Session = Depends(get_db)):
    return [to_dict(t) for t in db.scalars(select(Testimonial).where(Testimonial.is_active).order_by(Testimonial.sort_order))]


@router.get("/gallery")
def gallery(db: Session = Depends(get_db)):
    return [to_dict(g) for g in db.scalars(select(GalleryItem).where(GalleryItem.is_active).order_by(GalleryItem.sort_order, GalleryItem.id.desc()))]


@router.get("/features")
def features(db: Session = Depends(get_db)):
    return [to_dict(f) for f in db.scalars(select(PropertyFeature).order_by(PropertyFeature.name_en))]


@router.get("/blog-categories")
def blog_categories(db: Session = Depends(get_db)):
    return [to_dict(c) for c in db.scalars(select(BlogCategory))]


@router.get("/blogs")
def blogs(category: str | None = None, page: int = Query(1, ge=1), size: int = Query(9, ge=1, le=30), db: Session = Depends(get_db)):
    q = select(Blog).where(Blog.is_published)
    if category:
        q = q.join(BlogCategory, Blog.category_id == BlogCategory.id).where(BlogCategory.slug == category)
    total = db.scalar(select(func.count()).select_from(q.subquery()))
    rows = db.scalars(q.order_by(Blog.published_at.desc(), Blog.id.desc()).offset((page - 1) * size).limit(size)).unique().all()
    items = []
    for b in rows:
        d = to_dict(b, ("translations",))
        for t in d["translations"]:
            t.pop("content", None)
        items.append(d)
    return {"items": items, "total": total, "page": page, "size": size}


@router.get("/blogs/{slug}")
def blog(slug: str, db: Session = Depends(get_db)):
    b = db.scalar(select(Blog).where(Blog.slug == slug, Blog.is_published))
    if not b:
        raise HTTPException(404, "Post not found")
    return to_dict(b, ("translations",))


@router.get("/pages/{slug}")
def page(slug: str, db: Session = Depends(get_db)):
    p = db.scalar(select(Page).where(Page.slug == slug, Page.is_published))
    if not p:
        raise HTTPException(404, "Page not found")
    return to_dict(p, ("translations",))


@router.get("/seo")
def seo(path: str, db: Session = Depends(get_db)):
    s = db.scalar(select(SeoMetadata).where(SeoMetadata.path == path))
    return to_dict(s) if s else {}


@router.get("/stats")
def stats(db: Session = Depends(get_db)):
    c = lambda q: db.scalar(select(func.count()).select_from(q.subquery())) or 0
    return {"properties": c(select(Property).where(Property.is_published, ~Property.is_archived)),
            "projects": c(select(LandProject).where(LandProject.is_published)),
            "plots_available": c(select(ProjectPlot).where(ProjectPlot.status == Availability.AVAILABLE)),
            "sold": c(select(Property).where(Property.availability == Availability.SOLD)) +
                    c(select(ProjectPlot).where(ProjectPlot.status == Availability.SOLD))}
