import enum
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (JSON, Boolean, Date, DateTime, Enum, ForeignKey, Index, Integer,
                        Numeric, String, Text, UniqueConstraint, func)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin


# ---------- enums ----------
class OwnershipType(str, enum.Enum):
    OWN_PROJECT = "OWN_PROJECT"
    COMMISSION = "COMMISSION"


class Availability(str, enum.Enum):
    AVAILABLE = "AVAILABLE"
    UNDER_NEGOTIATION = "UNDER_NEGOTIATION"
    BOOKED = "BOOKED"
    SOLD = "SOLD"


class ProjectStatus(str, enum.Enum):
    UPCOMING = "UPCOMING"
    ONGOING = "ONGOING"
    COMPLETED = "COMPLETED"


class EnquiryType(str, enum.Enum):
    REAL_ESTATE = "REAL_ESTATE"
    LAND_PROMOTION = "LAND_PROMOTION"


class EnquiryStatus(str, enum.Enum):
    NEW = "NEW"
    CONTACTED = "CONTACTED"
    FOLLOW_UP = "FOLLOW_UP"
    SITE_VISIT = "SITE_VISIT"
    CLOSED_WON = "CLOSED_WON"
    CLOSED_LOST = "CLOSED_LOST"


class VisitStatus(str, enum.Enum):
    SCHEDULED = "SCHEDULED"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class BookingStatus(str, enum.Enum):
    PENDING = "PENDING"
    CONFIRMED = "CONFIRMED"
    CANCELLED = "CANCELLED"


class PaymentStatus(str, enum.Enum):
    PENDING = "PENDING"
    VERIFIED = "VERIFIED"
    REJECTED = "REJECTED"


# ---------- auth ----------
class Permission(Base):
    __tablename__ = "permissions"
    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(80), unique=True)
    description: Mapped[str | None] = mapped_column(String(255))


class RolePermission(Base):
    __tablename__ = "role_permissions"
    role_id: Mapped[int] = mapped_column(ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True)
    permission_id: Mapped[int] = mapped_column(ForeignKey("permissions.id", ondelete="CASCADE"), primary_key=True)


class Role(Base):
    __tablename__ = "roles"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(50), unique=True)
    permissions: Mapped[list[Permission]] = relationship(secondary="role_permissions", lazy="selectin")


class AdminUser(Base, TimestampMixin):
    __tablename__ = "admin_users"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(190), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role_id: Mapped[int] = mapped_column(ForeignKey("roles.id"))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime)
    role: Mapped[Role] = relationship(lazy="joined")


class AdminSession(Base):
    __tablename__ = "admin_sessions"
    id: Mapped[int] = mapped_column(primary_key=True)
    admin_id: Mapped[int] = mapped_column(ForeignKey("admin_users.id", ondelete="CASCADE"), index=True)
    ip_address: Mapped[str | None] = mapped_column(String(64))
    user_agent: Mapped[str | None] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


class ActivityLog(Base):
    __tablename__ = "activity_logs"
    id: Mapped[int] = mapped_column(primary_key=True)
    admin_id: Mapped[int | None] = mapped_column(ForeignKey("admin_users.id", ondelete="SET NULL"), index=True)
    action: Mapped[str] = mapped_column(String(60))
    entity: Mapped[str] = mapped_column(String(60))
    entity_id: Mapped[int | None] = mapped_column(Integer)
    details: Mapped[dict | None] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), index=True)


# ---------- properties ----------
class PropertyCategory(Base, TimestampMixin):
    __tablename__ = "property_categories"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True)
    name_en: Mapped[str] = mapped_column(String(120))
    name_ta: Mapped[str | None] = mapped_column(String(160))
    image_url: Mapped[str | None] = mapped_column(String(500))
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class PropertyFeature(Base):
    __tablename__ = "property_features"
    id: Mapped[int] = mapped_column(primary_key=True)
    name_en: Mapped[str] = mapped_column(String(120), unique=True)
    name_ta: Mapped[str | None] = mapped_column(String(160))


class PropertyFeatureMap(Base):
    __tablename__ = "property_feature_map"
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), primary_key=True)
    feature_id: Mapped[int] = mapped_column(ForeignKey("property_features.id", ondelete="CASCADE"), primary_key=True)


class Property(Base, TimestampMixin):
    __tablename__ = "properties"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(190), unique=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("property_categories.id", ondelete="RESTRICT"))
    ownership_type: Mapped[OwnershipType] = mapped_column(Enum(OwnershipType), default=OwnershipType.COMMISSION)
    transaction_type: Mapped[str] = mapped_column(String(10), default="SALE")  # SALE only
    price: Mapped[Decimal] = mapped_column(Numeric(14, 2))
    area_sqft: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))
    dimensions: Mapped[str | None] = mapped_column(String(80))
    bedrooms: Mapped[int | None] = mapped_column(Integer)
    location: Mapped[str] = mapped_column(String(190), index=True)
    district: Mapped[str | None] = mapped_column(String(100))
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(10, 7))
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(10, 7))
    availability: Mapped[Availability] = mapped_column(Enum(Availability), default=Availability.AVAILABLE, index=True)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False)
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False)
    # PRIVATE — never exposed by public schemas
    owner_name: Mapped[str | None] = mapped_column(String(150))
    owner_phone: Mapped[str | None] = mapped_column(String(30))
    commission_percent: Mapped[Decimal | None] = mapped_column(Numeric(5, 2))
    internal_notes: Mapped[str | None] = mapped_column(Text)

    category: Mapped[PropertyCategory] = relationship(lazy="joined")
    translations: Mapped[list["PropertyTranslation"]] = relationship(cascade="all, delete-orphan", lazy="selectin")
    media: Mapped[list["PropertyMedia"]] = relationship(cascade="all, delete-orphan", lazy="selectin",
                                                        order_by="PropertyMedia.sort_order")
    features: Mapped[list[PropertyFeature]] = relationship(secondary="property_feature_map", lazy="selectin")
    __table_args__ = (Index("ix_prop_price", "price"),)


class PropertyTranslation(Base):
    __tablename__ = "property_translations"
    id: Mapped[int] = mapped_column(primary_key=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"))
    lang: Mapped[str] = mapped_column(String(5))
    title: Mapped[str] = mapped_column(String(220))
    description: Mapped[str | None] = mapped_column(Text)
    __table_args__ = (UniqueConstraint("property_id", "lang"),)


class PropertyMedia(Base):
    __tablename__ = "property_media"
    id: Mapped[int] = mapped_column(primary_key=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True)
    url: Mapped[str] = mapped_column(String(500))
    public_id: Mapped[str | None] = mapped_column(String(255))
    media_type: Mapped[str] = mapped_column(String(10), default="image")
    sort_order: Mapped[int] = mapped_column(Integer, default=0)


# ---------- land projects ----------
class LandProject(Base, TimestampMixin):
    __tablename__ = "land_projects"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(190), unique=True)
    location: Mapped[str] = mapped_column(String(190))
    status: Mapped[ProjectStatus] = mapped_column(Enum(ProjectStatus), default=ProjectStatus.ONGOING)
    master_plan_url: Mapped[str | None] = mapped_column(String(500))
    cover_image_url: Mapped[str | None] = mapped_column(String(500))
    approval_details: Mapped[str | None] = mapped_column(String(255))
    approval_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    amenities: Mapped[list | None] = mapped_column(JSON)
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(10, 7))
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(10, 7))
    is_published: Mapped[bool] = mapped_column(Boolean, default=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False)
    translations: Mapped[list["LandProjectTranslation"]] = relationship(cascade="all, delete-orphan", lazy="selectin")
    plots: Mapped[list["ProjectPlot"]] = relationship(cascade="all, delete-orphan", lazy="selectin",
                                                      order_by="ProjectPlot.plot_number")
    media: Mapped[list["ProjectMedia"]] = relationship(cascade="all, delete-orphan", lazy="selectin")


class LandProjectTranslation(Base):
    __tablename__ = "land_project_translations"
    id: Mapped[int] = mapped_column(primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("land_projects.id", ondelete="CASCADE"))
    lang: Mapped[str] = mapped_column(String(5))
    name: Mapped[str] = mapped_column(String(220))
    description: Mapped[str | None] = mapped_column(Text)
    __table_args__ = (UniqueConstraint("project_id", "lang"),)


class ProjectPlot(Base, TimestampMixin):
    __tablename__ = "project_plots"
    id: Mapped[int] = mapped_column(primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("land_projects.id", ondelete="CASCADE"), index=True)
    plot_number: Mapped[str] = mapped_column(String(20))
    dimensions: Mapped[str | None] = mapped_column(String(60))
    area_sqft: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))
    price: Mapped[Decimal | None] = mapped_column(Numeric(14, 2))
    facing: Mapped[str | None] = mapped_column(String(20))
    status: Mapped[Availability] = mapped_column(Enum(Availability), default=Availability.AVAILABLE, index=True)
    __table_args__ = (UniqueConstraint("project_id", "plot_number"),)


class ProjectMedia(Base):
    __tablename__ = "project_media"
    id: Mapped[int] = mapped_column(primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("land_projects.id", ondelete="CASCADE"), index=True)
    url: Mapped[str] = mapped_column(String(500))
    public_id: Mapped[str | None] = mapped_column(String(255))
    media_type: Mapped[str] = mapped_column(String(10), default="image")
    sort_order: Mapped[int] = mapped_column(Integer, default=0)


# ---------- CRM ----------
class Customer(Base, TimestampMixin):
    __tablename__ = "customers"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(150))
    phone: Mapped[str] = mapped_column(String(30), index=True)
    email: Mapped[str | None] = mapped_column(String(190))
    notes: Mapped[str | None] = mapped_column(Text)


class Enquiry(Base, TimestampMixin):
    __tablename__ = "enquiries"
    id: Mapped[int] = mapped_column(primary_key=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("customers.id", ondelete="CASCADE"), index=True)
    enquiry_type: Mapped[EnquiryType] = mapped_column(Enum(EnquiryType), default=EnquiryType.REAL_ESTATE)
    property_id: Mapped[int | None] = mapped_column(ForeignKey("properties.id", ondelete="SET NULL"))
    project_id: Mapped[int | None] = mapped_column(ForeignKey("land_projects.id", ondelete="SET NULL"))
    interest: Mapped[str | None] = mapped_column(String(120))
    message: Mapped[str | None] = mapped_column(Text)
    status: Mapped[EnquiryStatus] = mapped_column(Enum(EnquiryStatus), default=EnquiryStatus.NEW, index=True)
    assigned_to: Mapped[int | None] = mapped_column(ForeignKey("admin_users.id", ondelete="SET NULL"))
    next_follow_up: Mapped[date | None] = mapped_column(Date)
    customer: Mapped[Customer] = relationship(lazy="joined")
    notes: Mapped[list["EnquiryNote"]] = relationship(cascade="all, delete-orphan", lazy="selectin")


class EnquiryNote(Base):
    __tablename__ = "enquiry_notes"
    id: Mapped[int] = mapped_column(primary_key=True)
    enquiry_id: Mapped[int] = mapped_column(ForeignKey("enquiries.id", ondelete="CASCADE"), index=True)
    admin_id: Mapped[int | None] = mapped_column(ForeignKey("admin_users.id", ondelete="SET NULL"))
    note: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


class SiteVisit(Base, TimestampMixin):
    __tablename__ = "site_visits"
    id: Mapped[int] = mapped_column(primary_key=True)
    enquiry_id: Mapped[int | None] = mapped_column(ForeignKey("enquiries.id", ondelete="SET NULL"))
    customer_id: Mapped[int] = mapped_column(ForeignKey("customers.id", ondelete="CASCADE"))
    property_id: Mapped[int | None] = mapped_column(ForeignKey("properties.id", ondelete="SET NULL"))
    project_id: Mapped[int | None] = mapped_column(ForeignKey("land_projects.id", ondelete="SET NULL"))
    scheduled_at: Mapped[datetime] = mapped_column(DateTime, index=True)
    status: Mapped[VisitStatus] = mapped_column(Enum(VisitStatus), default=VisitStatus.SCHEDULED)
    notes: Mapped[str | None] = mapped_column(Text)


class Booking(Base, TimestampMixin):
    __tablename__ = "bookings"
    id: Mapped[int] = mapped_column(primary_key=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("customers.id", ondelete="RESTRICT"))
    property_id: Mapped[int | None] = mapped_column(ForeignKey("properties.id", ondelete="SET NULL"))
    plot_id: Mapped[int | None] = mapped_column(ForeignKey("project_plots.id", ondelete="SET NULL"))
    total_amount: Mapped[Decimal] = mapped_column(Numeric(14, 2))
    status: Mapped[BookingStatus] = mapped_column(Enum(BookingStatus), default=BookingStatus.PENDING)
    payments: Mapped[list["BookingPayment"]] = relationship(cascade="all, delete-orphan", lazy="selectin")


class BookingPayment(Base, TimestampMixin):
    __tablename__ = "booking_payments"
    id: Mapped[int] = mapped_column(primary_key=True)
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    amount: Mapped[Decimal] = mapped_column(Numeric(14, 2))
    reference: Mapped[str | None] = mapped_column(String(120))
    proof_url: Mapped[str | None] = mapped_column(String(500))
    status: Mapped[PaymentStatus] = mapped_column(Enum(PaymentStatus), default=PaymentStatus.PENDING)
    verified_by: Mapped[int | None] = mapped_column(ForeignKey("admin_users.id", ondelete="SET NULL"))


# ---------- website content ----------
class WebsiteSetting(Base):
    __tablename__ = "website_settings"
    key: Mapped[str] = mapped_column(String(80), primary_key=True)
    value: Mapped[str | None] = mapped_column(Text)
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())


class Service(Base):
    __tablename__ = "services"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True)
    icon: Mapped[str | None] = mapped_column(String(60))
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    translations: Mapped[list["ServiceTranslation"]] = relationship(cascade="all, delete-orphan", lazy="selectin")


class ServiceTranslation(Base):
    __tablename__ = "service_translations"
    id: Mapped[int] = mapped_column(primary_key=True)
    service_id: Mapped[int] = mapped_column(ForeignKey("services.id", ondelete="CASCADE"))
    lang: Mapped[str] = mapped_column(String(5))
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str | None] = mapped_column(Text)
    __table_args__ = (UniqueConstraint("service_id", "lang"),)


class GalleryItem(Base, TimestampMixin):
    __tablename__ = "gallery"
    id: Mapped[int] = mapped_column(primary_key=True)
    url: Mapped[str] = mapped_column(String(500))
    public_id: Mapped[str | None] = mapped_column(String(255))
    caption: Mapped[str | None] = mapped_column(String(255))
    media_type: Mapped[str] = mapped_column(String(10), default="image")
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class Testimonial(Base, TimestampMixin):
    __tablename__ = "testimonials"
    id: Mapped[int] = mapped_column(primary_key=True)
    customer_name: Mapped[str] = mapped_column(String(150))
    quote_en: Mapped[str] = mapped_column(Text)
    quote_ta: Mapped[str | None] = mapped_column(Text)
    photo_url: Mapped[str | None] = mapped_column(String(500))
    is_sample: Mapped[bool] = mapped_column(Boolean, default=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)


class InstagramReel(Base, TimestampMixin):
    __tablename__ = "instagram_reels"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(190))
    reel_url: Mapped[str] = mapped_column(String(500))
    thumbnail_url: Mapped[str | None] = mapped_column(String(500))
    thumbnail_public_id: Mapped[str | None] = mapped_column(String(255))
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    show_on_home: Mapped[bool] = mapped_column(Boolean, default=True)


# ---------- blog / pages / seo / notifications ----------
class BlogCategory(Base):
    __tablename__ = "blog_categories"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True)
    name_en: Mapped[str] = mapped_column(String(120))
    name_ta: Mapped[str | None] = mapped_column(String(160))


class Blog(Base, TimestampMixin):
    __tablename__ = "blogs"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(190), unique=True)
    category_id: Mapped[int | None] = mapped_column(ForeignKey("blog_categories.id", ondelete="SET NULL"))
    cover_url: Mapped[str | None] = mapped_column(String(500))
    author: Mapped[str | None] = mapped_column(String(120))
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime)
    translations: Mapped[list["BlogTranslation"]] = relationship(cascade="all, delete-orphan", lazy="selectin")


class BlogTranslation(Base):
    __tablename__ = "blog_translations"
    id: Mapped[int] = mapped_column(primary_key=True)
    blog_id: Mapped[int] = mapped_column(ForeignKey("blogs.id", ondelete="CASCADE"))
    lang: Mapped[str] = mapped_column(String(5))
    title: Mapped[str] = mapped_column(String(250))
    excerpt: Mapped[str | None] = mapped_column(String(500))
    content: Mapped[str | None] = mapped_column(Text)
    __table_args__ = (UniqueConstraint("blog_id", "lang"),)


class Page(Base, TimestampMixin):
    __tablename__ = "pages"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True)
    translations: Mapped[list["PageTranslation"]] = relationship(cascade="all, delete-orphan", lazy="selectin")


class PageTranslation(Base):
    __tablename__ = "page_translations"
    id: Mapped[int] = mapped_column(primary_key=True)
    page_id: Mapped[int] = mapped_column(ForeignKey("pages.id", ondelete="CASCADE"))
    lang: Mapped[str] = mapped_column(String(5))
    title: Mapped[str] = mapped_column(String(220))
    content: Mapped[str | None] = mapped_column(Text)
    __table_args__ = (UniqueConstraint("page_id", "lang"),)


class SeoMetadata(Base, TimestampMixin):
    __tablename__ = "seo_metadata"
    id: Mapped[int] = mapped_column(primary_key=True)
    path: Mapped[str] = mapped_column(String(190), unique=True)
    title_en: Mapped[str | None] = mapped_column(String(200))
    title_ta: Mapped[str | None] = mapped_column(String(250))
    description_en: Mapped[str | None] = mapped_column(String(400))
    description_ta: Mapped[str | None] = mapped_column(String(500))
    og_image: Mapped[str | None] = mapped_column(String(500))


class Notification(Base):
    __tablename__ = "notifications"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    body: Mapped[str | None] = mapped_column(String(500))
    link: Mapped[str | None] = mapped_column(String(200))
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), index=True)
