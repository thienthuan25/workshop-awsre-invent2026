import os
import secrets
from pathlib import Path

from fastapi import APIRouter, HTTPException
from sqlalchemy import func, select

from ..db import get_engine, products
from ..schemas import VALID_CATEGORIES, VALID_GRADES, ProductIn

router = APIRouter()

SEED_IMAGES_DIR = Path(__file__).parent.parent.parent.parent / "seed" / "images"


def row_to_dict(row) -> dict:
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "grade": row.grade,
        "battery": row.battery,
        "price": row.price,
        "stock": row.stock,
        "image": row.image,
        "description": row.description,
    }


@router.get("/images")
def list_images():
    if not SEED_IMAGES_DIR.exists():
        return []
    return sorted(
        f"images/{f.name}"
        for f in SEED_IMAGES_DIR.iterdir()
        if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")
    )


@router.get("/products")
def list_products(q: str = "", category: str = "", grade: str = "", sort: str = ""):
    engine = get_engine()
    with engine.connect() as conn:
        stmt = select(products)
        if q:
            stmt = stmt.where(func.lower(products.c.name).contains(q.lower()))
        if category and category in VALID_CATEGORIES:
            stmt = stmt.where(products.c.category == category)
        if grade and grade in VALID_GRADES:
            stmt = stmt.where(products.c.grade == grade)
        if sort == "price_asc":
            stmt = stmt.order_by(products.c.price.asc())
        elif sort == "price_desc":
            stmt = stmt.order_by(products.c.price.desc())
        elif sort == "battery_desc":
            stmt = stmt.order_by(products.c.battery.desc().nullslast())
        elif sort == "battery_asc":
            stmt = stmt.order_by(products.c.battery.asc().nullslast())
        else:
            stmt = stmt.order_by(products.c.id)
        rows = conn.execute(stmt).fetchall()
    return [row_to_dict(r) for r in rows]


@router.get("/products/{product_id}")
def get_product(product_id: str):
    engine = get_engine()
    with engine.connect() as conn:
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")
    return row_to_dict(row)


@router.post("/products", status_code=201)
def create_product(data: ProductIn):
    engine = get_engine()
    new_id = "p" + secrets.token_hex(4)
    with engine.begin() as conn:
        conn.execute(
            products.insert().values(
                id=new_id,
                name=data.name.strip(),
                category=data.category,
                grade=data.grade,
                battery=data.battery,
                price=data.price,
                stock=data.stock,
                image=data.image,
                description=data.description,
            )
        )
        row = conn.execute(
            select(products).where(products.c.id == new_id)
        ).fetchone()
    return row_to_dict(row)


@router.put("/products/{product_id}")
def update_product(product_id: str, data: ProductIn):
    engine = get_engine()
    with engine.begin() as conn:
        existing = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")
        conn.execute(
            products.update()
            .where(products.c.id == product_id)
            .values(
                name=data.name.strip(),
                category=data.category,
                grade=data.grade,
                battery=data.battery,
                price=data.price,
                stock=data.stock,
                image=data.image,
                description=data.description,
            )
        )
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
    return row_to_dict(row)


@router.delete("/products/{product_id}", status_code=204)
def delete_product(product_id: str):
    engine = get_engine()
    with engine.begin() as conn:
        existing = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")
        conn.execute(products.delete().where(products.c.id == product_id))
