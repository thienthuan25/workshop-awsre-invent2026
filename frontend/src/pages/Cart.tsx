import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useCart } from "../cart";
import { QuantityPicker } from "../components/QuantityPicker";
import { formatVND } from "../format";

export default function Cart() {
  const { items, updateQty, removeItem } = useCart();
  const navigate = useNavigate();

  const { data: quote, isLoading } = useQuery({
    queryKey: ["quote", items],
    queryFn: () =>
      api.cartQuote(items.map((i) => ({ product_id: i.product_id, quantity: i.quantity }))),
    enabled: items.length > 0,
  });

  if (items.length === 0) {
    return (
      <div className="page-container" style={{ textAlign: "center", paddingTop: 60 }}>
        <p style={{ fontSize: "1.1rem", marginBottom: 16 }}>Giỏ hàng trống</p>
        <Link to="/" className="btn-primary" style={{ padding: "10px 24px" }}>
          Về cửa hàng
        </Link>
      </div>
    );
  }

  const hasErrors = quote?.errors && quote.errors.length > 0;

  // Merge quote lines with cart items for stock info
  const quotedLines = quote?.lines ?? [];
  const getStock = (pid: string) =>
    quotedLines.find((l) => l.product_id === pid)?.stock ?? items.find((i) => i.product_id === pid)?.stock ?? 99;

  return (
    <div className="page-container" style={{ maxWidth: 900 }}>
      <h1 style={{ marginBottom: 20, fontSize: "1.4rem" }}>Giỏ hàng</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 24 }}>
        <div className="panel">
          <table>
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const qLine = quotedLines.find((l) => l.product_id === item.product_id);
                const stockErr = quote?.errors.find((e) => e.includes(item.name));
                return (
                  <tr key={item.product_id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {item.image ? (
                          <img
                            src={"/" + item.image}
                            alt={item.name}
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
                              fontSize: "0.7rem",
                              color: "var(--sea-mist)",
                            }}
                          >
                            N/A
                          </div>
                        )}
                        <div>
                          <Link to={`/products/${item.product_id}`} style={{ fontWeight: 500 }}>
                            {item.name}
                          </Link>
                          {stockErr && <p className="error-text">{stockErr}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="money">{formatVND(item.price)}</td>
                    <td>
                      <QuantityPicker
                        value={item.quantity}
                        max={getStock(item.product_id)}
                        onChange={(n) => updateQty(item.product_id, n)}
                      />
                    </td>
                    <td className="money">{formatVND(item.price * item.quantity)}</td>
                    <td>
                      <button
                        className="btn-danger"
                        style={{ padding: "4px 10px", fontSize: "0.8rem" }}
                        onClick={() => removeItem(item.product_id)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Tóm tắt đơn hàng</h2>
          {isLoading ? (
            <p style={{ opacity: 0.6, fontSize: "0.85rem" }}>Đang tính...</p>
          ) : quote ? (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                <span>Tạm tính</span>
                <span className="money">{formatVND(quote.subtotal)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                <span>Phí vận chuyển</span>
                <span className="money">
                  {quote.shipping_fee === 0 ? "Miễn phí" : formatVND(quote.shipping_fee)}
                </span>
              </div>
              <hr style={{ border: "none", borderTop: "1px solid var(--page)" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                <span>Tổng cộng</span>
                <span className="money">{formatVND(quote.total)}</span>
              </div>
              {quote.shipping_fee > 0 && (
                <p style={{ fontSize: "0.78rem", color: "var(--sea-green-ink)" }}>
                  Miễn phí vận chuyển cho đơn từ 500.000 ₫
                </p>
              )}
            </>
          ) : null}
          <button
            className="btn-primary"
            style={{ marginTop: 8 }}
            disabled={!!hasErrors || isLoading}
            onClick={() => navigate("/checkout")}
          >
            Thanh toán
          </button>
        </div>
      </div>
    </div>
  );
}
