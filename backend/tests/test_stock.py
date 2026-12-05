def test_buy_out_of_stock(app):
    # d03 has stock=0
    r = app.post("/api/orders", json={
        "customer": {"name": "An", "phone": "0901234567", "email": "a@b.com", "address": "HN"},
        "lines": [{"product_id": "d03", "quantity": 1}]
    })
    assert r.status_code == 409


def test_buy_over_stock(app):
    # d04 has stock=3
    r = app.post("/api/orders", json={
        "customer": {"name": "An", "phone": "0901234567", "email": "a@b.com", "address": "HN"},
        "lines": [{"product_id": "d04", "quantity": 4}]
    })
    assert r.status_code == 409


def test_valid_order_decrements_stock(app):
    # d05 has stock=8
    r = app.post("/api/orders", json={
        "customer": {"name": "An", "phone": "0901234567", "email": "a@b.com", "address": "HN"},
        "lines": [{"product_id": "d05", "quantity": 2}]
    })
    assert r.status_code == 201
    prod = app.get("/api/products/d05").json()
    assert prod["stock"] == 6


def test_duplicate_lines_merged_over_stock(app):
    # d04 stock=3, two lines total 4 → 409
    r = app.post("/api/orders", json={
        "customer": {"name": "An", "phone": "0901234567", "email": "a@b.com", "address": "HN"},
        "lines": [
            {"product_id": "d04", "quantity": 2},
            {"product_id": "d04", "quantity": 2},
        ]
    })
    assert r.status_code == 409
