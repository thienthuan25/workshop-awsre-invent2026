from typing import Optional
from pydantic import BaseModel, field_validator, model_validator


VALID_CATEGORIES = {"laptop", "dien-thoai", "may-tinh-bang", "phu-kien"}
VALID_GRADES = {"A", "B", "C", "Parts"}
VALID_STATUSES = {"New", "Shipping", "Completed", "Cancelled"}


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    description: str = ""
    image: Optional[str] = None

    @model_validator(mode="after")
    def validate_all(self):
        if not self.name.strip():
            raise ValueError("name không được rỗng")
        if self.category not in VALID_CATEGORIES:
            raise ValueError(f"category phải là một trong: {VALID_CATEGORIES}")
        if self.grade not in VALID_GRADES:
            raise ValueError(f"grade phải là một trong: {VALID_GRADES}")
        if self.price < 0:
            raise ValueError("price phải ≥ 0")
        if self.stock < 0:
            raise ValueError("stock phải ≥ 0")
        if self.category != "phu-kien":
            if self.battery is None:
                raise ValueError("battery bắt buộc cho laptop, điện thoại, máy tính bảng")
            if not (0 <= self.battery <= 100):
                raise ValueError("battery phải từ 0 đến 100")
        else:
            self.battery = None
        return self


class CartLineIn(BaseModel):
    product_id: str
    quantity: int


class CartQuoteIn(BaseModel):
    lines: list[CartLineIn]


class CustomerIn(BaseModel):
    name: str
    phone: str
    email: str
    address: str

    @model_validator(mode="after")
    def validate_fields(self):
        for field, val in [("name", self.name), ("phone", self.phone),
                           ("email", self.email), ("address", self.address)]:
            if not val or not val.strip():
                raise ValueError(f"{field} không được rỗng")
        return self


class OrderIn(BaseModel):
    customer: CustomerIn
    lines: list[CartLineIn]


class StatusIn(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def validate_status(cls, v):
        if v not in VALID_STATUSES:
            raise ValueError(f"status phải là một trong: {VALID_STATUSES}")
        return v
