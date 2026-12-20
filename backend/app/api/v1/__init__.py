from fastapi import APIRouter

from app.api.v1 import admin_extra, auth, crm_content, properties, public_content
from app.api.v1.generic import crud
from app.models import (Blog, BlogCategory, BlogTranslation, Booking, BookingPayment, Customer, GalleryItem,
                        LandProject, LandProjectTranslation, Page, PageTranslation, ProjectPlot, PropertyFeature,
                        SeoMetadata, Service, ServiceTranslation, SiteVisit, Testimonial)

api = APIRouter(prefix="/api/v1")
api.include_router(auth.router)
api.include_router(properties.public)
api.include_router(public_content.router)
api.include_router(crm_content.public)
api.include_router(properties.admin)
api.include_router(crm_content.admin)
api.include_router(admin_extra.router)

# generic CRUD modules (path, model, permission module, options)
api.include_router(crud(LandProject, "land-projects", "land_projects", translations=True, child=LandProjectTranslation,
                        include=("plots", "media"), auto_slug="name", search="location"))
api.include_router(crud(ProjectPlot, "plots", "plots", filters=("project_id", "status"), search="plot_number",
                        order=ProjectPlot.plot_number))
api.include_router(crud(Customer, "customers", "customers", search=["name", "phone", "email"]))
api.include_router(crud(SiteVisit, "site-visits", "site_visits", filters=("status", "customer_id"), order=SiteVisit.scheduled_at.desc()))
api.include_router(crud(Booking, "bookings", "bookings", include=("payments",), filters=("status",)))
api.include_router(crud(BookingPayment, "payments", "payments", filters=("booking_id", "status")))
api.include_router(crud(GalleryItem, "gallery", "gallery", order=GalleryItem.sort_order))
api.include_router(crud(Testimonial, "testimonials", "testimonials", order=Testimonial.sort_order))
api.include_router(crud(Service, "services", "services", translations=True, child=ServiceTranslation, auto_slug="title",
                        order=Service.sort_order))
api.include_router(crud(BlogCategory, "blog-categories", "blogs"))
api.include_router(crud(Blog, "blogs", "blogs", translations=True, child=BlogTranslation, auto_slug="title"))
api.include_router(crud(Page, "pages", "pages", translations=True, child=PageTranslation))
api.include_router(crud(SeoMetadata, "seo", "seo", search="path"))
api.include_router(crud(PropertyFeature, "property-features", "properties"))
