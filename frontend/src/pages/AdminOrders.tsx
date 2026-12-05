import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { formatVND, STATUS_NAMES } from "../format";

export default function AdminOrders() {
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: () => api.orders(),
  });

  const statusColor: Record<string, string> = {
    New: "var(--cerulean)",
    Shipping: "var(--marigold-ink)",
    Completed: "var(--sea-green-ink)",
    Cancelled: "var(--raspberry)",
  };

  return (
    <div className="page-container">
      <h1 style={{ marginBottom: 20, fontSize: "1.4rem" }}>Quản lý đơn hàng</h1>
      {isLoading ? (
        <p>Đang tải...</p>
      ) : orders.length === 0 ? (
        <p style={{ opacity: 0.6 }}>Chưa có đơn hàng nào.</p>
      ) : (
        <div className="panel">
          <table>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>SĐT</th>
                <th>Ngày tạo</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.code}>
                  <td style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>{o.code}</td>
                  <td>{o.customer_name}</td>
                  <td style={{ fontFamily: "var(--font-mono)" }}>{o.phone}</td>
                  <td style={{ fontSize: "0.82rem", opacity: 0.7 }}>
                    {new Date(o.created_at).toLocaleString("vi-VN")}
                  </td>
                  <td className="money">{formatVND(o.total)}</td>
                  <td>
                    <span
                      style={{
                        color: statusColor[o.status] ?? "var(--midnight)",
                        fontWeight: 600,
                        fontSize: "0.85rem",
                      }}
                    >
                      {STATUS_NAMES[o.status] ?? o.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
