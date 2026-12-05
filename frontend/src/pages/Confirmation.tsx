import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { formatVND } from "../format";

export default function Confirmation() {
  const { code } = useParams<{ code: string }>();
  const { data: order, isLoading } = useQuery({
    queryKey: ["order", code],
    queryFn: () => api.order(code!),
    enabled: !!code,
  });

  if (isLoading) return <div className="page-container"><p>Đang tải...</p></div>;
  if (!order) return <div className="page-container"><p>Không tìm thấy đơn hàng.</p></div>;

  return (
    <div className="page-container" style={{ maxWidth: 600, textAlign: "center" }}>
      <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
        <div
          style={{
            width: 64,
            height: 64,
            background: "var(--sea-green)",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.8rem",
          }}
        >
          ✓
        </div>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Đặt hàng thành công</h1>
        <p style={{ fontSize: "0.9rem", color: "var(--midnight)", opacity: 0.7 }}>
          Cảm ơn bạn, đơn hàng của bạn đã được tiếp nhận.
        </p>
        <div
          style={{
            background: "var(--page)",
            padding: "12px 24px",
            borderRadius: 8,
            fontFamily: "var(--font-mono)",
            fontSize: "1.2rem",
            fontWeight: 600,
            letterSpacing: 2,
          }}
        >
          {order.code}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%", fontSize: "0.9rem" }}>
          <span>Phí vận chuyển</span>
          <span className="money">{order.shipping_fee === 0 ? "Miễn phí" : formatVND(order.shipping_fee)}</span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
            fontWeight: 700,
            fontSize: "1rem",
          }}
        >
          <span>Tổng cộng</span>
          <span className="money">{formatVND(order.total)}</span>
        </div>
        <Link to="/" className="btn-primary" style={{ marginTop: 8 }}>
          Tiếp tục mua hàng
        </Link>
      </div>
    </div>
  );
}
