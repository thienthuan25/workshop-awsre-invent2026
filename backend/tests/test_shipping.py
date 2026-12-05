from backend.app.rules import shipping_fee


def test_zero_subtotal():
    assert shipping_fee(0) == 30_000


def test_below_threshold():
    assert shipping_fee(499_999) == 30_000


def test_at_threshold():
    assert shipping_fee(500_000) == 0


def test_above_threshold():
    assert shipping_fee(1_000_000) == 0


def test_total_equals_subtotal_plus_shipping():
    subtotal = 300_000
    ship = shipping_fee(subtotal)
    assert subtotal + ship == 330_000


def test_total_free_shipping():
    subtotal = 600_000
    ship = shipping_fee(subtotal)
    assert subtotal + ship == 600_000
