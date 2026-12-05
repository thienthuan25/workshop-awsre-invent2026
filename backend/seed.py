"""Reset DB to seed data. Run via: uv run python -m backend.seed"""
import json
import os
from pathlib import Path

from sqlalchemy import create_engine

from backend.app.db import SEED_FILE, metadata, order_lines, orders, products

DB_PATH = os.environ.get("TO_DB_PATH", "data/shop.db")
db_path = Path(DB_PATH)
db_path.parent.mkdir(parents=True, exist_ok=True)

engine = create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})
metadata.create_all(engine)

data = json.loads(SEED_FILE.read_text(encoding="utf-8"))

with engine.begin() as conn:
    conn.execute(order_lines.delete())
    conn.execute(orders.delete())
    conn.execute(products.delete())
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

print("Seeded 10 products")
