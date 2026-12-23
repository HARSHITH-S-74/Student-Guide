import os
import pytest
from fastapi.testclient import TestClient

from app.core.database import Base, engine, SessionLocal, get_db
from app.main import app
from app.fixtures.seed_data import seed_database

@pytest.fixture(scope="session")
def db_session():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_database(db)
    yield db
    db.close()

@pytest.fixture(scope="session")
def client(db_session):
    return TestClient(app)
