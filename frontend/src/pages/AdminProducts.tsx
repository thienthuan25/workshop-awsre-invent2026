import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "../api";
import { formatVND, categoryName } from "../format";
import { GradeBadge } from "../components/GradeBadge";

export default function AdminProducts() {
  const qc = useQueryClient();
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: () => api.products(),
  });

  return (
    <div className="page-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h1 style={{ fontSize: "1.4rem" }}>Quản lý sản phẩm</h1>
        <Link to="/admin/products/new" className="btn-primary" style={{ padding: "10px 20px" }}>
          + Thêm sản phẩm
        </Link>
      </div>
      {isLoading ? (
        <p>Đang tải...</p>
      ) : (
        <div className="panel">
          <table>
            <thead>
              <tr>
                <th>Ảnh</th>
                <th>Tên sản phẩm</th>
                <th>Danh mục</th>
                <th>Hạng</th>
                <th>Pin</th>
                <th>Giá</th>
                <th>Tồn kho</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.image ? (
                      <img
                        src={"/" + p.image}
                        alt={p.name}
                        style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 6 }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          background: "var(--page)",
                          borderRadius: 6,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.65rem",
                          color: "var(--sea-mist)",
                        }}
                      >
                        N/A
                      </div>
                    )}
                  </td>
                  <td style={{ fontWeight: 500 }}>{p.name}</td>
                  <td>{categoryName(p.category)}</td>
                  <td><GradeBadge grade={p.grade} /></td>
                  <td style={{ fontFamily: "var(--font-mono)" }}>
                    {p.battery !== null ? `${p.battery}%` : "—"}
                  </td>
                  <td className="money">{formatVND(p.price)}</td>
                  <td style={{ fontFamily: "var(--font-mono)" }}>
                    {p.stock === 0 ? (
                      <span className="sold-out-badge">Sold out</span>
                    ) : (
                      p.stock
                    )}
                  </td>
                  <td>
                    <Link
                      to={`/admin/products/${p.id}/edit`}
                      className="btn-secondary"
                      style={{ display: "inline-block" }}
                    >
                      Sửa
                    </Link>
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
