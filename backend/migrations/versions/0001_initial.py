"""initial schema (creates all tables from the current models)

Revision ID: 0001
"""
from alembic import op

import app.models  # noqa: F401
from app.core.database import Base

revision = "0001"
down_revision = None


def upgrade():
    Base.metadata.create_all(bind=op.get_bind())


def downgrade():
    Base.metadata.drop_all(bind=op.get_bind())
