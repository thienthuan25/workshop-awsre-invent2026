import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";

interface FormData {
  name: string;
  category: string;
  grade: string;
  battery: string;
  price: string;
  stock: string;
  description: string;
  image: string;
}

const CATEGORIES = [
  { slug: "laptop", name: "Laptop" },
  { slug: "dien-thoai", name: "Điện thoại" },
  { slug: "may-tinh-bang", name: "Máy tính bảng" },
  { slug: "phu-kien", name: "Phụ kiện" },
];

const GRADES = ["A", "B", "C", "Parts"];

export default function AdminProductForm() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [serverError, setServerError] = useState("");

  const { data: product } = useQuery({
    queryKey: ["product", id],
    queryFn: () => api.product(id!),
    enabled: isEdit,
  });

  const { data: images = [] } = useQuery({
    queryKey: ["images"],
    queryFn: () => api.images(),
  });

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      name: "",
      category: "laptop",
      grade: "A",
      battery: "",
      price: "",
      stock: "",
      description: "",
      image: "",
    },
  });

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        category: product.category,
        grade: product.grade,
        battery: product.battery !== null ? String(product.battery) : "",
        price: String(product.price),
        stock: String(product.stock),
        description: product.description,
        image: product.image ?? "",
      });
    }
  }, [product, reset]);

  const watchCategory = watch("category");
  const watchImage = watch("image");
  const isAccessory = watchCategory === "phu-kien";

  async function onSubmit(data: FormData) {
    setServerError("");
    const payload = {
      name: data.name,
      category: data.category,
      grade: data.grade,
      battery: isAccessory ? null : data.battery ? parseInt(data.battery) : null,
      price: parseInt(data.price),
      stock: parseInt(data.stock),
      description: data.description,
      image: data.image || null,
    };
    try {
      if (isEdit) {
        await api.updateProduct(id!, payload);
      } else {
        await api.createProduct(payload);
      }
      await qc.invalidateQueries({ queryKey: ["products"] });
      navigate("/admin/products");
    } catch (err: unknown) {
      const e = err as { data?: { detail?: unknown } };
      const detail = e?.data?.detail;
      if (Array.isArray(detail)) {
        setServerError(detail.map((d: { msg?: string }) => d.msg ?? JSON.stringify(d)).join("; "));
      } else {
        setServerError(typeof detail === "string" ? detail : "Lỗi không xác định");
      }
    }
  }

  const fieldStyle = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: 8,
    border: "1.5px solid var(--sea-mist)",
    fontSize: "0.9rem",
  };

  return (
    <div className="page-container" style={{ maxWidth: 640 }}>
      <h1 style={{ marginBottom: 24, fontSize: "1.4rem" }}>
        {isEdit ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}
      </h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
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
            <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Tên sản phẩm *</label>
            <input
              style={fieldStyle}
              {...register("name", { required: "Tên không được rỗng" })}
            />
            {errors.name && <p className="error-text">{errors.name.message}</p>}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Danh mục</label>
              <select style={fieldStyle} {...register("category")}>
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Hạng</label>
              <select style={fieldStyle} {...register("grade")}>
                {GRADES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>

          {!isAccessory && (
            <div>
              <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Pin (%) *</label>
              <input
                type="number"
                min={0}
                max={100}
                style={fieldStyle}
                {...register("battery", {
                  required: "Pin bắt buộc cho thiết bị này",
                  min: { value: 0, message: "Pin phải ≥ 0" },
                  max: { value: 100, message: "Pin phải ≤ 100" },
                })}
              />
              {errors.battery && <p className="error-text">{errors.battery.message}</p>}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Giá (VND) *</label>
              <input
                type="number"
                min={0}
                style={fieldStyle}
                {...register("price", { required: "Giá bắt buộc", min: { value: 0, message: "Giá ≥ 0" } })}
              />
              {errors.price && <p className="error-text">{errors.price.message}</p>}
            </div>
            <div>
              <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Tồn kho *</label>
              <input
                type="number"
                min={0}
                style={fieldStyle}
                {...register("stock", { required: "Tồn kho bắt buộc", min: { value: 0, message: "Tồn kho ≥ 0" } })}
              />
              {errors.stock && <p className="error-text">{errors.stock.message}</p>}
            </div>
          </div>

          <div>
            <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Mô tả</label>
            <textarea
              rows={3}
              style={{ ...fieldStyle, resize: "vertical" }}
              {...register("description")}
            />
          </div>

          <div>
            <label style={{ fontWeight: 500, fontSize: "0.9rem" }}>Ảnh</label>
            <select style={fieldStyle} {...register("image")}>
              <option value="">Không có ảnh</option>
              {images.map((img) => (
                <option key={img} value={img}>{img}</option>
              ))}
            </select>
            {watchImage && (
              <img
                src={"/" + watchImage}
                alt="preview"
                style={{ marginTop: 8, width: 120, height: 90, objectFit: "cover", borderRadius: 8 }}
              />
            )}
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 8 }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/admin/products")}
            >
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
