def test_seed_has_10_products(app):
    r = app.get("/api/products")
    assert len(r.json()) == 10


def test_search_iphone(app):
    r = app.get("/api/products?q=iphone")
    results = r.json()
    assert len(results) == 1
    assert results[0]["id"] == "d04"


def test_filter_category_laptop(app):
    r = app.get("/api/products?category=laptop")
    results = r.json()
    assert len(results) == 3
    assert all(p["category"] == "laptop" for p in results)


def test_filter_grade_parts(app):
    r = app.get("/api/products?grade=Parts")
    results = r.json()
    assert len(results) == 1
    assert results[0]["id"] == "d06"


def test_create_product(app):
    r = app.post("/api/products", json={
        "name": "Test Phone",
        "category": "dien-thoai",
        "grade": "B",
        "battery": 75,
        "price": 3000000,
        "stock": 5,
        "description": "Test",
    })
    assert r.status_code == 201
    data = r.json()
    assert data["name"] == "Test Phone"
    assert data["id"].startswith("p")


def test_update_product(app):
    r = app.put("/api/products/d01", json={
        "name": "MacBook Air M1 Updated",
        "category": "laptop",
        "grade": "A",
        "battery": 90,
        "price": 15000000,
        "stock": 3,
        "description": "Updated",
    })
    assert r.status_code == 200
    assert r.json()["name"] == "MacBook Air M1 Updated"


def test_accessory_no_battery(app):
    r = app.post("/api/products", json={
        "name": "Cable",
        "category": "phu-kien",
        "grade": "A",
        "price": 100000,
        "stock": 10,
    })
    assert r.status_code == 201
    assert r.json()["battery"] is None


def test_laptop_missing_battery_422(app):
    r = app.post("/api/products", json={
        "name": "No Battery Laptop",
        "category": "laptop",
        "grade": "A",
        "price": 5000000,
        "stock": 1,
    })
    assert r.status_code == 422
