import json
import os
from pathlib import Path

from sqlalchemy import (
    Column,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    select,
)

DB_PATH = os.environ.get("TO_DB_PATH", "data/shop.db")
RESET_ON_START = os.environ.get("TO_RESET_ON_START", "") == "1"

SEED_FILE = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"

metadata = MetaData()

products = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False),
    Column("image", String, nullable=True),
    Column("description", Text, nullable=False, default=""),
)

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, unique=True, nullable=False),
    Column("customer_name", String, nullable=False),
    Column("phone", String, nullable=False),
    Column("email", String, nullable=False),
    Column("address", String, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", String, nullable=False),
)

order_lines = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, nullable=False),
    Column("product_id", String, nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)

_engine = None


def get_engine():
    global _engine
    if _engine is None:
        db_path = Path(DB_PATH)
        db_path.parent.mkdir(parents=True, exist_ok=True)
        _engine = create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})
    return _engine


def load_seed(conn):
    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    for p in data["products"]:
        conn.execute(
            products.insert().values(
                id=p["id"],
                name=p["name"],
                category=p["category"],
                grade=p["grade"],
                battery=p.get("battery"),
                price=p["price"],
                stock=p["stock"],
                image=p.get("image"),
                description=p.get("description", ""),
            )
        )


def init_db():
    engine = get_engine()
    if RESET_ON_START:
        metadata.drop_all(engine)
    metadata.create_all(engine)
    with engine.begin() as conn:
        count = conn.execute(select(products)).fetchone()
        if count is None:
            load_seed(conn)
