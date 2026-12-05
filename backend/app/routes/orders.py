import secrets
import string
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from ..db import get_engine, order_lines, orders, products
from ..rules import check_stock, merge_lines, price_lines
from ..schemas import CartQuoteIn, OrderIn

router = APIRouter()


def _order_to_dict(row, lines_rows) -> dict:
    return {
        "id": row.id,
        "code": row.code,
        "customer_name": row.customer_name,
        "phone": row.phone,
        "email": row.email,
        "address": row.address,
        "subtotal": row.subtotal,
        "shipping_fee": row.shipping_fee,
        "total": row.total,
        "status": row.status,
        "created_at": row.created_at,
        "lines": [
            {
                "product_id": ln.product_id,
                "product_name": ln.product_name,
                "quantity": ln.quantity,
                "unit_price": ln.unit_price,
                "line_total": ln.quantity * ln.unit_price,
            }
            for ln in lines_rows
        ],
    }


def _gen_code() -> str:
    chars = string.ascii_uppercase + string.digits
    return "TO-" + "".join(secrets.choice(chars) for _ in range(6))


def _load_product_map(conn, product_ids):
    rows = conn.execute(
        select(products).where(products.c.id.in_(product_ids))
    ).fetchall()
    return {r.id: dict(r._mapping) for r in rows}


@router.post("/cart/quote")
def cart_quote(body: CartQuoteIn):
    if not body.lines:
        return {"lines": [], "subtotal": 0, "shipping_fee": 0, "total": 0, "errors": []}
    merged = merge_lines([ln.model_dump() for ln in body.lines])
    pids = [ln["product_id"] for ln in merged]
    engine = get_engine()
    with engine.connect() as conn:
        pmap = _load_product_map(conn, pids)
    errors = check_stock(merged, pmap)
    enriched, subtotal, ship, total = price_lines(
        [ln for ln in merged if ln["product_id"] in pmap], pmap
    )
    return {
        "lines": enriched,
        "subtotal": subtotal,
        "shipping_fee": ship,
        "total": total,
        "errors": errors,
    }


@router.post("/orders", status_code=201)
def create_order(body: OrderIn):
    if not body.lines:
        raise HTTPException(status_code=422, detail="lines không được rỗng")
    merged = merge_lines([ln.model_dump() for ln in body.lines])
    pids = [ln["product_id"] for ln in merged]
    engine = get_engine()
    with engine.begin() as conn:
        pmap = _load_product_map(conn, pids)
        errors = check_stock(merged, pmap)
        if errors:
            raise HTTPException(status_code=409, detail=errors)
        _, subtotal, ship, total = price_lines(merged, pmap)
        code = _gen_code()
        now = datetime.now(timezone.utc).isoformat()
        result = conn.execute(
            orders.insert().values(
                code=code,
                customer_name=body.customer.name.strip(),
                phone=body.customer.phone.strip(),
                email=body.customer.email.strip(),
                address=body.customer.address.strip(),
                subtotal=subtotal,
                shipping_fee=ship,
                total=total,
                status="New",
                created_at=now,
            )
        )
        order_id = result.inserted_primary_key[0]
        for ln in merged:
            p = pmap[ln["product_id"]]
            conn.execute(
                order_lines.insert().values(
                    order_id=order_id,
                    product_id=ln["product_id"],
                    product_name=p["name"],
                    quantity=ln["quantity"],
                    unit_price=p["price"],
                )
            )
            # atomic stock decrement — rollback if race
            upd = conn.execute(
                products.update()
                .where(
                    products.c.id == ln["product_id"],
                    products.c.stock >= ln["quantity"],
                )
                .values(stock=products.c.stock - ln["quantity"])
            )
            if upd.rowcount == 0:
                raise HTTPException(
                    status_code=409,
                    detail=f"Hết hàng hoặc không đủ số lượng: {p['name']}",
                )
        order_row = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).fetchone()
        lines_rows = conn.execute(
            select(order_lines).where(order_lines.c.order_id == order_id)
        ).fetchall()
    return _order_to_dict(order_row, lines_rows)


@router.get("/orders")
def list_orders():
    engine = get_engine()
    with engine.connect() as conn:
        rows = conn.execute(
            select(orders).order_by(orders.c.created_at.desc())
        ).fetchall()
    return [
        {
            "id": r.id,
            "code": r.code,
            "customer_name": r.customer_name,
            "phone": r.phone,
            "total": r.total,
            "status": r.status,
            "created_at": r.created_at,
        }
        for r in rows
    ]


@router.get("/orders/lookup")
def lookup_orders(phone: str = ""):
    engine = get_engine()
    with engine.connect() as conn:
        rows = conn.execute(
            select(orders)
            .where(orders.c.phone == phone)
            .order_by(orders.c.created_at.desc())
        ).fetchall()
    return [
        {
            "code": r.code,
            "total": r.total,
            "status": r.status,
            "created_at": r.created_at,
        }
        for r in rows
    ]


@router.get("/orders/{code}")
def get_order(code: str):
    engine = get_engine()
    with engine.connect() as conn:
        row = conn.execute(
            select(orders).where(orders.c.code == code)
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")
        lines_rows = conn.execute(
            select(order_lines).where(order_lines.c.order_id == row.id)
        ).fetchall()
    return _order_to_dict(row, lines_rows)


@router.patch("/orders/{code}/status")
def update_order_status(code: str, body: dict):
    new_status = body.get("status", "")
    valid = {"New", "Shipping", "Completed", "Cancelled"}
    if new_status not in valid:
        raise HTTPException(status_code=422, detail=f"status phải là một trong: {valid}")
    engine = get_engine()
    with engine.begin() as conn:
        row = conn.execute(
            select(orders).where(orders.c.code == code)
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")
        if row.status == "Cancelled":
            raise HTTPException(status_code=409, detail="Không thể đổi trạng thái của đơn đã hủy")
        if new_status == "Cancelled":
            # restore stock
            lines_rows = conn.execute(
                select(order_lines).where(order_lines.c.order_id == row.id)
            ).fetchall()
            for ln in lines_rows:
                conn.execute(
                    products.update()
                    .where(products.c.id == ln.product_id)
                    .values(stock=products.c.stock + ln.quantity)
                )
        conn.execute(
            orders.update().where(orders.c.code == code).values(status=new_status)
        )
        updated = conn.execute(select(orders).where(orders.c.code == code)).fetchone()
        lines_rows = conn.execute(
            select(order_lines).where(order_lines.c.order_id == row.id)
        ).fetchall()
    return _order_to_dict(updated, lines_rows)


@router.get("/admin/overview")
def admin_overview():
    engine = get_engine()
    with engine.connect() as conn:
        all_orders = conn.execute(select(orders)).fetchall()
        revenue = sum(r.total for r in all_orders if r.status != "Cancelled")
        order_count = len(all_orders)
        low_stock = conn.execute(
            select(products).where(products.c.stock <= 3).order_by(products.c.stock)
        ).fetchall()
    return {
        "revenue": revenue,
        "order_count": order_count,
        "low_stock": [
            {
                "id": p.id,
                "name": p.name,
                "stock": p.stock,
                "category": p.category,
                "grade": p.grade,
            }
            for p in low_stock
        ],
    }
