from fastapi import APIRouter
from ..rules import FREE_SHIPPING_THRESHOLD, SHIPPING_FEE

router = APIRouter()

CATEGORIES = [
    {"slug": "laptop", "name": "Laptop"},
    {"slug": "dien-thoai", "name": "Điện thoại"},
    {"slug": "may-tinh-bang", "name": "Máy tính bảng"},
    {"slug": "phu-kien", "name": "Phụ kiện"},
]

GRADES = [
    {"code": "A", "name": "Như mới", "meaning": "Gần như không có vết xước"},
    {"code": "B", "name": "Trầy nhẹ", "meaning": "Vài vết xước nhỏ"},
    {"code": "C", "name": "Trầy rõ", "meaning": "Trầy xước rõ ràng"},
    {"code": "Parts", "name": "Lấy linh kiện", "meaning": "Bán để lấy linh kiện"},
]

STATUSES = ["New", "Shipping", "Completed", "Cancelled"]


@router.get("/meta")
def get_meta():
    return {
        "categories": CATEGORIES,
        "grades": GRADES,
        "shipping": {"threshold": FREE_SHIPPING_THRESHOLD, "fee": SHIPPING_FEE},
        "statuses": STATUSES,
    }
