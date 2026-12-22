import sqlite3

from alembic.config import Config

from alembic import command
from app.core.config import settings


def test_initial_migration_creates_application_schema(tmp_path, monkeypatch):
    database_path = tmp_path / "migration.db"
    monkeypatch.setattr(
        settings,
        "DATABASE_URL",
        f"sqlite+aiosqlite:///{database_path.as_posix()}",
    )

    command.upgrade(Config("alembic.ini"), "head")

    with sqlite3.connect(database_path) as connection:
        tables = {
            row[0]
            for row in connection.execute(
                "SELECT name FROM sqlite_master WHERE type = 'table'"
            )
        }

    assert {
        "alembic_version",
        "patients",
        "encounters",
        "report_versions",
    } <= tables
