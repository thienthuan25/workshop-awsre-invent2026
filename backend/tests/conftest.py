import os
import importlib
import pytest
from fastapi.testclient import TestClient


@pytest.fixture()
def app(tmp_path):
    db_file = str(tmp_path / "test.db")
    os.environ["TO_DB_PATH"] = db_file
    os.environ["TO_RESET_ON_START"] = "1"

    import backend.app.db as db_mod
    importlib.reload(db_mod)
    db_mod._engine = None

    import backend.app.main as main_mod
    importlib.reload(main_mod)

    from backend.app.main import app as fastapi_app

    with TestClient(fastapi_app, raise_server_exceptions=True) as client:
        yield client

    db_mod._engine = None
    os.environ.pop("TO_DB_PATH", None)
    os.environ.pop("TO_RESET_ON_START", None)
