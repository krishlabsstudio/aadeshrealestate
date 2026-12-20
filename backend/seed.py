"""Run once after tables/migrations exist:  python seed.py   (idempotent)"""
from sqlalchemy import select

from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models import (AdminUser, BlogCategory, Page, PageTranslation, Permission, PropertyCategory, PropertyFeature,
                        Role, SeoMetadata, Service, ServiceTranslation, Testimonial, WebsiteSetting)

MODULES = ["properties", "categories", "land_projects", "plots", "customers", "enquiries", "site_visits", "bookings",
           "payments", "sales", "gallery", "reels", "testimonials", "services", "blogs", "pages", "seo", "reports",
           "notifications", "activity_logs", "users", "roles", "settings"]
ACTIONS = ["read", "write", "delete"]
CATS = [("residential", "Residential", "குடியிருப்பு"), ("residential-plots", "Residential Plots", "குடியிருப்பு மனைகள்"),
        ("agricultural-land", "Agricultural Land", "விவசாய நிலம்"), ("houses", "Houses", "வீடுகள்"),
        ("apartments", "Apartments", "அடுக்குமாடி குடியிருப்புகள்"), ("villas", "Villas", "வில்லாக்கள்"),
        ("commercial", "Commercial Properties", "வணிக சொத்துகள்"),
        ("industrial", "Industrial / Warehouse", "தொழிற்சாலை / கிடங்கு")]
SERVICES = [("buy", "Buy Properties", "சொத்துகள் வாங்க", "Find verified homes, plots and land that match your budget.", "உங்கள் பட்ஜெட்டுக்கு ஏற்ற சரிபார்க்கப்பட்ட வீடுகள், மனைகள் மற்றும் நிலங்களைக் கண்டறியுங்கள்.", "Home"),
            ("sell", "Sell Properties", "சொத்துகள் விற்க", "List your property with AADESH and reach genuine buyers.", "உங்கள் சொத்தை ஆதேஷ் மூலம் பட்டியலிட்டு உண்மையான வாங்குபவர்களை அடையுங்கள்.", "Tag"),
            ("land-promotion", "Land Promotion", "நில மேம்பாடு", "Well-planned land development projects with clear plot inventory.", "தெளிவான மனை விவரங்களுடன் திட்டமிடப்பட்ட நில மேம்பாட்டு திட்டங்கள்.", "Map"),
            ("consultation", "Property Consultation", "சொத்து ஆலோசனை", "Honest guidance on pricing, documents and investment.", "விலை, ஆவணங்கள் மற்றும் முதலீடு குறித்த நேர்மையான ஆலோசனை.", "Handshake"),
            ("site-visit", "Site Visit Assistance", "தள பார்வை உதவி", "We arrange and accompany your visits to properties and layouts.", "சொத்துகள் மற்றும் மனை அமைப்புகளுக்கான உங்கள் பார்வைகளை ஏற்பாடு செய்து உடன் வருகிறோம்.", "Car")]
FEATURES = [("Gated Community", "பாதுகாப்பான வளாகம்"), ("Water Supply", "குடிநீர் வசதி"), ("Electricity", "மின் இணைப்பு"),
            ("Tar / Concrete Road", "தார் / கான்கிரீட் சாலை"), ("Car Parking", "கார் நிறுத்துமிடம்"),
            ("Garden", "தோட்டம்"), ("Clear Title", "தெளிவான பட்டா"), ("Near Highway", "நெடுஞ்சாலை அருகில்")]
PAGES = {
    "about": ("About Us", "எங்களைப் பற்றி",
              "AADESH – Real Estate & Land Promoters is based in Alangulam, Tirunelveli. We develop our own land projects and represent selected properties on a commission basis, helping families buy homes, plots, agricultural land and commercial properties with clarity and trust.",
              "ஆதேஷ் – ரியல் எஸ்டேட் & லேண்ட் புரமோட்டர்ஸ் திருநெல்வேலி, ஆலங்குளத்தை மையமாகக் கொண்டது. சொந்த நில மேம்பாட்டுத் திட்டங்களையும், தேர்ந்தெடுக்கப்பட்ட சொத்துகளை கமிஷன் அடிப்படையிலும் வழங்கி, குடும்பங்கள் வீடுகள், மனைகள், விவசாய நிலம் மற்றும் வணிக சொத்துகளை நம்பிக்கையுடன் வாங்க உதவுகிறோம்."),
    "privacy-policy": ("Privacy Policy", "தனியுரிமைக் கொள்கை",
                       "We collect only the details you share through our forms (name, phone, email and message) to respond to your enquiry. We do not sell your information. Contact us to request correction or deletion of your data. Please have this text reviewed and finalised by your legal advisor.",
                       "எங்கள் படிவங்களில் நீங்கள் அளிக்கும் விவரங்களை (பெயர், தொலைபேசி, மின்னஞ்சல், செய்தி) உங்கள் விசாரணைக்குப் பதிலளிக்க மட்டுமே சேகரிக்கிறோம். உங்கள் தகவலை விற்பதில்லை. திருத்த அல்லது நீக்கக் கோர எங்களைத் தொடர்பு கொள்ளுங்கள்."),
    "terms-and-conditions": ("Terms & Conditions", "விதிமுறைகள் மற்றும் நிபந்தனைகள்",
                             "Property details, prices and availability are indicative and may change without notice. All transactions are sale-only and subject to verification of documents. Photographs and layouts are for illustration. Please have this text reviewed and finalised by your legal advisor.",
                             "சொத்து விவரங்கள், விலை மற்றும் கிடைக்கும் தன்மை குறிப்பிற்கானவை; முன்னறிவிப்பின்றி மாறலாம். அனைத்து பரிவர்த்தனைகளும் விற்பனை மட்டுமே; ஆவணங்கள் சரிபார்ப்புக்கு உட்பட்டவை."),
}

db = SessionLocal()
perms = {}
for code in ["*"] + [f"{m}.{a}" for m in MODULES for a in ACTIONS]:
    perms[code] = db.scalar(select(Permission).where(Permission.code == code)) or Permission(code=code)
    db.add(perms[code])
db.flush()


def role(name, codes):
    r = db.scalar(select(Role).where(Role.name == name))
    if not r:
        r = Role(name=name, permissions=[perms[c] for c in codes])
        db.add(r)
    return r


sa = role("super_admin", ["*"])
role("sales", ["properties.read", "plots.read", "customers.read", "customers.write", "enquiries.read", "enquiries.write",
               "site_visits.read", "site_visits.write", "bookings.read", "notifications.read", "notifications.write"])
role("content_editor", [f"{m}.{a}" for m in ("gallery", "reels", "testimonials", "services", "blogs", "pages", "seo")
                        for a in ACTIONS])
db.flush()
if not db.scalar(select(AdminUser).where(AdminUser.email == settings.SEED_ADMIN_EMAIL)):
    db.add(AdminUser(name="Administrator", email=settings.SEED_ADMIN_EMAIL,
                     password_hash=hash_password(settings.SEED_ADMIN_PASSWORD), role_id=sa.id))
for i, (slug, en, ta) in enumerate(CATS):
    if not db.scalar(select(PropertyCategory).where(PropertyCategory.slug == slug)):
        db.add(PropertyCategory(slug=slug, name_en=en, name_ta=ta, sort_order=i))
for i, (slug, en, ta, den, dta, icon) in enumerate(SERVICES):
    if not db.scalar(select(Service).where(Service.slug == slug)):
        db.add(Service(slug=slug, icon=icon, sort_order=i, translations=[
            ServiceTranslation(lang="en", title=en, description=den), ServiceTranslation(lang="ta", title=ta, description=dta)]))
for en, ta in FEATURES:
    if not db.scalar(select(PropertyFeature).where(PropertyFeature.name_en == en)):
        db.add(PropertyFeature(name_en=en, name_ta=ta))
for slug, (ten, tta, cen, cta) in PAGES.items():
    if not db.scalar(select(Page).where(Page.slug == slug)):
        db.add(Page(slug=slug, translations=[PageTranslation(lang="en", title=ten, content=cen),
                                             PageTranslation(lang="ta", title=tta, content=cta)]))
if not db.scalar(select(BlogCategory)):
    db.add_all([BlogCategory(slug="buying-guide", name_en="Buying Guide", name_ta="வாங்கும் வழிகாட்டி"),
                BlogCategory(slug="market-updates", name_en="Market Updates", name_ta="சந்தை நிலவரம்")])
if not db.scalar(select(Testimonial)):
    db.add_all([Testimonial(customer_name="Sample Customer", is_sample=True,
                            quote_en="Sample testimonial – replace with a real customer review from the admin panel.",
                            quote_ta="மாதிரி கருத்து – நிர்வாகப் பகுதியிலிருந்து உண்மையான வாடிக்கையாளர் கருத்தால் மாற்றவும்.")])
if not db.scalar(select(SeoMetadata).where(SeoMetadata.path == "/")):
    db.add(SeoMetadata(path="/", title_en="AADESH – Real Estate & Land Promoters, Alangulam, Tirunelveli",
                       title_ta="ஆதேஷ் – ரியல் எஸ்டேட் & லேண்ட் புரமோட்டர்ஸ், ஆலங்குளம்",
                       description_en="Premium homes, residential plots and approved land projects in Alangulam and Tirunelveli.",
                       description_ta="ஆலங்குளம் மற்றும் திருநெல்வேலியில் பிரீமியம் வீடுகள், மனைகள் மற்றும் நில திட்டங்கள்."))
if not db.get(WebsiteSetting, "company_name"):
    db.add(WebsiteSetting(key="company_name", value="AADESH – Real Estate & Land Promoters"))
db.commit()
print("Seeded. Admin login:", settings.SEED_ADMIN_EMAIL)
