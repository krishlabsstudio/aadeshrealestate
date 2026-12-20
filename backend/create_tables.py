"""Quick start without Alembic: python create_tables.py"""
from app.core.database import Base, engine
import app.models  # noqa
Base.metadata.create_all(engine)
print("Tables created")
