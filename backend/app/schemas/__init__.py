from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models import Availability, EnquiryType, OwnershipType


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class Translation(BaseModel):
    lang: str = Field(pattern="^(en|ta)$")
    title: str
    description: str | None = None


class PropertyIn(BaseModel):
    slug: str | None = None
    category_id: int
    ownership_type: OwnershipType = OwnershipType.COMMISSION
    price: Decimal = Field(gt=0)
    area_sqft: Decimal | None = None
    dimensions: str | None = None
    bedrooms: int | None = None
    location: str
    district: str | None = None
    latitude: Decimal | None = None
    longitude: Decimal | None = None
    availability: Availability = Availability.AVAILABLE
    is_published: bool = False
    is_featured: bool = False
    owner_name: str | None = None
    owner_phone: str | None = None
    commission_percent: Decimal | None = None
    internal_notes: str | None = None
    translations: list[Translation]
    feature_ids: list[int] = []


class MediaOut(ORM):
    id: int
    url: str
    media_type: str
    sort_order: int


class CategoryOut(ORM):
    id: int
    slug: str
    name_en: str
    name_ta: str | None
    image_url: str | None


class FeatureOut(ORM):
    id: int
    name_en: str
    name_ta: str | None


class TranslationOut(ORM):
    lang: str
    title: str
    description: str | None


class PublicPropertyOut(ORM):
    """Public view: NO owner, commission, ownership type or internal notes."""
    id: int
    slug: str
    category: CategoryOut
    price: Decimal
    area_sqft: Decimal | None
    dimensions: str | None
    bedrooms: int | None
    location: str
    district: str | None
    latitude: Decimal | None
    longitude: Decimal | None
    availability: Availability
    is_featured: bool
    translations: list[TranslationOut]
    media: list[MediaOut]
    features: list[FeatureOut]


class AdminPropertyOut(PublicPropertyOut):
    ownership_type: OwnershipType
    is_published: bool
    is_archived: bool
    owner_name: str | None
    owner_phone: str | None
    commission_percent: Decimal | None
    internal_notes: str | None


class Page(BaseModel):
    items: list
    total: int
    page: int
    size: int


class EnquiryIn(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    phone: str = Field(min_length=7, max_length=30)
    email: EmailStr | None = None
    enquiry_type: EnquiryType = EnquiryType.REAL_ESTATE
    property_id: int | None = None
    project_id: int | None = None
    interest: str | None = None
    message: str | None = Field(default=None, max_length=2000)


class ReelIn(BaseModel):
    title: str
    reel_url: str = Field(pattern=r"^https://(www\.)?instagram\.com/.+")
    thumbnail_url: str | None = None
    sort_order: int = 0
    is_active: bool = True
    show_on_home: bool = True


class ReelOut(ReelIn, ORM):
    id: int


class CategoryIn(BaseModel):
    slug: str
    name_en: str
    name_ta: str | None = None
    image_url: str | None = None
    sort_order: int = 0
    is_active: bool = True
