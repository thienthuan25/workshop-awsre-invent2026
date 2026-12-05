import { Link } from "react-router-dom";
import type { Product } from "../api";
import { formatVND, categoryName } from "../format";
import { GradeBadge } from "./GradeBadge";

export function ProductCard({ product }: { product: Product }) {
  const sold = product.stock === 0;
  return (
    <Link
      to={`/products/${product.id}`}
      style={{ textDecoration: "none", color: "inherit" }}
    >
      <div
        className="panel"
        style={{
          opacity: sold ? 0.6 : 1,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          cursor: "pointer",
          transition: "box-shadow 0.15s",
          padding: 16,
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.1)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.boxShadow = "";
        }}
      >
        <div
          style={{
            aspectRatio: "4/3",
            background: "var(--page)",
            borderRadius: 8,
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {product.image ? (
            <img
              src={"/" + product.image}
              alt={product.name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <span style={{ color: "var(--sea-mist)", fontSize: "0.85rem" }}>Chưa có ảnh</span>
          )}
          {sold && (
            <span
              className="sold-out-badge"
              style={{ position: "absolute", top: 8, right: 8 }}
            >
              Sold out
            </span>
          )}
        </div>
        <div style={{ fontSize: "0.82rem", color: "var(--sea-green-ink)" }}>{categoryName(product.category)}</div>
        <div style={{ fontWeight: 600, fontSize: "0.95rem", lineHeight: 1.3 }}>{product.name}</div>
        <GradeBadge grade={product.grade} />
        {product.battery !== null ? (
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.82rem" }}>Pin {product.battery}%</span>
        ) : (
          <span style={{ fontSize: "0.82rem", opacity: 0.5 }}>Không có pin</span>
        )}
        <div className="money" style={{ fontSize: "1.05rem", fontWeight: 700 }}>
          {formatVND(product.price)}
        </div>
      </div>
    </Link>
  );
}
