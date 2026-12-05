import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { api } from "../api";
import { useCart } from "../cart";
import { formatVND } from "../format";

interface FormData {
  name: string;
  phone: string;
  email: string;
  address: string;
}

export default function Checkout() {
  const { items, clearCart } = useCart();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submitted = React.useRef(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ mode: "onSubmit" });

  if (items.length === 0 && !submitted.current) {
    navigate("/cart");
    return null;
  }

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = subtotal >= 500_000 ? 0 : 30_000;
  const total = subtotal + shipping;

  async function onSubmit(data: FormData) {
    setSubmitting(true);
    setServerError("");
    try {
      const order = await api.createOrder({
        customer: data,
        lines: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      });
      submitted.current = true;
      navigate(`/orders/${order.code}/confirmation`);
      clearCart();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: unknown } };
      const detail = e?.data?.detail;
      if (Array.isArray(detail)) {
        setServerError(detail.join("; "));
      } else if (typeof detail === "string") {
        setServerError(detail);
      } else {
        setServerError("Đặt hàng thất bại. Vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const fieldStyle = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: 8,
    border: "1.5px solid var(--sea-mist)",
    fontSize: "0.9rem",
    outline: "none",
    marginTop: 4,
  };

  return (
    <div className="page-container" style={{ maxWidth: 800 }}>
      <h1 style={{ marginBottom: 24, fontSize: "1.4rem" }}>Thanh toán</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 24 }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Thông tin giao hàng</h2>
            {serverError && (
              <div
                style={{
                  background: "#FFF0F3",
                  border: "1px solid var(--raspberry)",
                  borderRadius: 8,
                  padding: "10px 14px",
                  color: "var(--raspberry)",
                  fontSize: "0.85rem",
                }}
              >
                {serverError}
              </div>
            )}
            <div>
              <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Họ tên *</label>
              <input
                style={fieldStyle}
                placeholder="Nguyễn Văn A"
                {...register("name", { required: "Vui lòng nhập họ tên" })}
              />
              {errors.name && <p className="error-text">{errors.name.message}</p>}
            </div>
            <div>
              <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Số điện thoại *</label>
              <input
                style={fieldStyle}
                placeholder="0901234567"
                {...register("phone", { required: "Vui lòng nhập số điện thoại" })}
              />
              {errors.phone && <p className="error-text">{errors.phone.message}</p>}
            </div>
            <div>
              <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Email *</label>
              <input
                type="email"
                style={fieldStyle}
                placeholder="ten@email.com"
                {...register("email", { required: "Vui lòng nhập email" })}
              />
              {errors.email && <p className="error-text">{errors.email.message}</p>}
            </div>
            <div>
              <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Địa chỉ *</label>
              <input
                style={fieldStyle}
                placeholder="123 Đường ABC, Quận 1, TP.HCM"
                {...register("address", { required: "Vui lòng nhập địa chỉ" })}
              />
              {errors.address && <p className="error-text">{errors.address.message}</p>}
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
              style={{ marginTop: 8, width: "100%" }}
            >
              {submitting ? "Đang xử lý..." : "Đặt hàng"}
            </button>
          </div>
        </form>

        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 12, alignSelf: "start" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Tóm tắt đơn hàng</h2>
          {items.map((i) => (
            <div key={i.product_id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
              <span>
                {i.name} × {i.quantity}
              </span>
              <span className="money">{formatVND(i.price * i.quantity)}</span>
            </div>
          ))}
          <hr style={{ border: "none", borderTop: "1px solid var(--page)" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
            <span>Phí vận chuyển</span>
            <span className="money">{shipping === 0 ? "Miễn phí" : formatVND(shipping)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
            <span>Tổng cộng</span>
            <span className="money">{formatVND(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
