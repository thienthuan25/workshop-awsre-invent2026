def _valid_order(lines=None):
    return {
        "customer": {"name": "Nguyễn An", "phone": "0901234567", "email": "an@example.com", "address": "123 HN"},
        "lines": lines or [{"product_id": "d05", "quantity": 1}],
    }


def test_missing_customer_name(app):
    body = _valid_order()
    body["customer"]["name"] = ""
    r = app.post("/api/orders", json=body)
    assert r.status_code == 422


def test_missing_phone(app):
    body = _valid_order()
    body["customer"]["phone"] = "   "
    r = app.post("/api/orders", json=body)
    assert r.status_code == 422


def test_missing_email(app):
    body = _valid_order()
    body["customer"]["email"] = ""
    r = app.post("/api/orders", json=body)
    assert r.status_code == 422


def test_missing_address(app):
    body = _valid_order()
    body["customer"]["address"] = ""
    r = app.post("/api/orders", json=body)
    assert r.status_code == 422


def test_order_code_returned(app):
    r = app.post("/api/orders", json=_valid_order())
    assert r.status_code == 201
    data = r.json()
    assert data["code"].startswith("TO-")


def test_orders_newest_first(app):
    app.post("/api/orders", json=_valid_order([{"product_id": "d05", "quantity": 1}]))
    app.post("/api/orders", json=_valid_order([{"product_id": "d05", "quantity": 1}]))
    r = app.get("/api/orders")
    orders = r.json()
    assert len(orders) >= 2
    assert orders[0]["created_at"] >= orders[1]["created_at"]
