import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../api";
import { ProductCard } from "../components/ProductCard";

const CATEGORIES = [
  { slug: "", name: "Tất cả danh mục" },
  { slug: "laptop", name: "Laptop" },
  { slug: "dien-thoai", name: "Điện thoại" },
  { slug: "may-tinh-bang", name: "Máy tính bảng" },
  { slug: "phu-kien", name: "Phụ kiện" },
];

const GRADES = [
  { code: "", name: "Tất cả hạng" },
  { code: "A", name: "A – Như mới" },
  { code: "B", name: "B – Trầy nhẹ" },
  { code: "C", name: "C – Trầy rõ" },
  { code: "Parts", name: "Parts – Linh kiện" },
];

export default function Home() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [grade, setGrade] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products", debouncedQ, category, grade],
    queryFn: () => {
      const params: Record<string, string> = {};
      if (debouncedQ) params.q = debouncedQ;
      if (category) params.category = category;
      if (grade) params.grade = grade;
      return api.products(params);
    },
  });

  function handleSearch(val: string) {
    setQ(val);
    clearTimeout((handleSearch as unknown as { _t?: ReturnType<typeof setTimeout> })._t);
    (handleSearch as unknown as { _t?: ReturnType<typeof setTimeout> })._t = setTimeout(
      () => setDebouncedQ(val),
      300
    );
  }

  return (
    <div className="page-container">
      <div style={{ marginBottom: 24 }}>
        <p
          style={{
            fontFamily: "var(--font-serif)",
            fontStyle: "italic",
            fontSize: "1.1rem",
            color: "var(--sea-green-ink)",
            marginBottom: 16,
          }}
        >
          Máy tân trang, tình trạng rõ ràng
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Tìm theo tên sản phẩm..."
            value={q}
            onChange={(e) => handleSearch(e.target.value)}
            style={{
              flex: "1 1 220px",
              padding: "10px 14px",
              borderRadius: 8,
              border: "1.5px solid var(--sea-mist)",
              fontSize: "0.9rem",
              outline: "none",
            }}
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              border: "1.5px solid var(--sea-mist)",
              fontSize: "0.9rem",
              background: "var(--panel)",
            }}
          >
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              border: "1.5px solid var(--sea-mist)",
              fontSize: "0.9rem",
              background: "var(--panel)",
            }}
          >
            {GRADES.map((g) => (
              <option key={g.code} value={g.code}>{g.name}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <p style={{ opacity: 0.6 }}>Đang tải...</p>
      ) : products.length === 0 ? (
        <p style={{ opacity: 0.6 }}>Không tìm thấy sản phẩm phù hợp</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: 20,
          }}
        >
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
