import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { useCart } from "../cart";
import { BatteryBar } from "../components/BatteryBar";
import { GradeBadge } from "../components/GradeBadge";
import { QuantityPicker } from "../components/QuantityPicker";
import { formatVND, gradeInfo } from "../format";

export default function Product() {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: () => api.product(id!),
    enabled: !!id,
  });
  const { addItem, items } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (isLoading) return <div className="page-container"><p>Đang tải...</p></div>;
  if (!product) return <div className="page-container"><p>Không tìm thấy sản phẩm.</p></div>;

  const sold = product.stock === 0;
  const inCart = items.find((i) => i.product_id === product.id)?.quantity ?? 0;
  const canAdd = !sold && inCart + qty <= product.stock;
  const info = gradeInfo(product.grade);

  function handleAdd() {
    addItem(
      {
        product_id: product!.id,
        name: product!.name,
        price: product!.price,
        image: product!.image,
        stock: product!.stock,
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="page-container" style={{ maxWidth: 900 }}>
      <Link to="/" style={{ fontSize: "0.85rem", color: "var(--sea-green-ink)" }}>
        ← Quay lại cửa hàng
      </Link>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 32,
          marginTop: 20,
        }}
      >
        <div
          style={{
            background: "var(--page)",
            borderRadius: 12,
            overflow: "hidden",
            aspectRatio: "4/3",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {product.image ? (
            <img
              src={"/" + product.image}
              alt={product.name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <span style={{ color: "var(--sea-mist)" }}>Chưa có ảnh</span>
          )}
        </div>
        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 700 }}>{product.name}</h1>
          <div className="money" style={{ fontSize: "1.5rem", fontWeight: 700 }}>
            {formatVND(product.price)}
          </div>
          <div>
            <GradeBadge grade={product.grade} />
            <p style={{ marginTop: 6, fontSize: "0.85rem", color: "var(--midnight)", opacity: 0.7 }}>
              {info.meaning}
            </p>
          </div>
          <BatteryBar battery={product.battery} />
          <p style={{ fontSize: "0.9rem", lineHeight: 1.6 }}>{product.description}</p>
          {sold ? (
            <p className="sold-out-badge" style={{ display: "inline-block" }}>Sold out</p>
          ) : (
            <p style={{ fontSize: "0.85rem", color: "var(--sea-green-ink)" }}>
              Còn {product.stock} sản phẩm
            </p>
          )}
          {!sold && (
            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <QuantityPicker
                value={qty}
                max={Math.max(0, product.stock - inCart)}
                onChange={setQty}
              />
              <button className="btn-primary" onClick={handleAdd} disabled={!canAdd}>
                Thêm vào giỏ
              </button>
            </div>
          )}
          {added && (
            <p style={{ color: "var(--sea-green-ink)", fontSize: "0.85rem" }}>
              Đã thêm vào giỏ ✓
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
