import { Link } from "react-router-dom";
import { useCart } from "../cart";

export function Header() {
  const { totalUnits } = useCart();

  return (
    <header
      style={{
        background: "var(--panel)",
        padding: "0 24px",
        height: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <Link
        to="/"
        style={{
          fontWeight: 700,
          fontSize: "1.15rem",
          color: "var(--midnight)",
          textDecoration: "none",
          letterSpacing: "-0.3px",
        }}
      >
        Take Ownership
      </Link>
      <nav style={{ display: "flex", gap: 24, alignItems: "center", fontSize: "0.9rem" }}>
        <Link to="/" style={{ color: "var(--midnight)", fontWeight: 500 }}>
          Cửa hàng
        </Link>
        <Link to="/admin/products" style={{ color: "var(--midnight)", fontWeight: 500 }}>
          Quản trị
        </Link>
        <Link
          to="/cart"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "var(--sea-green)",
            color: "var(--midnight)",
            padding: "6px 14px",
            borderRadius: 8,
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Giỏ hàng
          {totalUnits > 0 && (
            <span
              style={{
                background: "var(--raspberry)",
                color: "#fff",
                borderRadius: "50%",
                width: 20,
                height: 20,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.72rem",
                fontWeight: 700,
              }}
            >
              {totalUnits}
            </span>
          )}
        </Link>
      </nav>
    </header>
  );
}
