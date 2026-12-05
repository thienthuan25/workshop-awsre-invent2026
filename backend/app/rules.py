from typing import Any

FREE_SHIPPING_THRESHOLD = 500_000
SHIPPING_FEE = 30_000


def shipping_fee(subtotal: int) -> int:
    return 0 if subtotal >= FREE_SHIPPING_THRESHOLD else SHIPPING_FEE


def price_lines(lines: list[dict], product_map: dict[str, Any]):
    """
    lines: list of {product_id, quantity}
    product_map: {product_id: product_row_as_dict}
    Returns: (enriched_lines, subtotal, ship, total)
    """
    enriched = []
    subtotal = 0
    for line in lines:
        pid = line["product_id"]
        qty = line["quantity"]
        p = product_map[pid]
        line_total = p["price"] * qty
        subtotal += line_total
        enriched.append(
            {
                "product_id": pid,
                "name": p["name"],
                "unit_price": p["price"],
                "quantity": qty,
                "line_total": line_total,
                "stock": p["stock"],
            }
        )
    ship = shipping_fee(subtotal)
    return enriched, subtotal, ship, subtotal + ship


def merge_lines(lines: list[dict]) -> list[dict]:
    merged: dict[str, int] = {}
    for line in lines:
        pid = line["product_id"]
        merged[pid] = merged.get(pid, 0) + line["quantity"]
    return [{"product_id": k, "quantity": v} for k, v in merged.items()]


def check_stock(lines: list[dict], product_map: dict[str, Any]) -> list[str]:
    errors = []
    for line in lines:
        pid = line["product_id"]
        qty = line["quantity"]
        if pid not in product_map:
            errors.append(f"Sản phẩm {pid} không tồn tại.")
            continue
        p = product_map[pid]
        if qty < 1:
            errors.append(f"Số lượng phải ≥ 1 cho {p['name']}.")
        elif p["stock"] == 0:
            errors.append(f"{p['name']} đã hết hàng.")
        elif qty > p["stock"]:
            errors.append(f"{p['name']}: chỉ còn {p['stock']} sản phẩm.")
    return errors
