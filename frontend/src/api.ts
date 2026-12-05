export interface Product {
  id: string;
  name: string;
  category: string;
  grade: string;
  battery: number | null;
  price: number;
  stock: number;
  image: string | null;
  description: string;
}

export interface CartLine {
  product_id: string;
  quantity: number;
}

export interface QuoteResult {
  lines: Array<{
    product_id: string;
    name: string;
    unit_price: number;
    quantity: number;
    line_total: number;
    stock: number;
  }>;
  subtotal: number;
  shipping_fee: number;
  total: number;
  errors: string[];
}

export interface Order {
  id: number;
  code: string;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: string;
  created_at: string;
  lines: Array<{
    product_id: string;
    product_name: string;
    quantity: number;
    unit_price: number;
    line_total: number;
  }>;
}

export interface OrderSummary {
  id?: number;
  code: string;
  customer_name: string;
  phone: string;
  total: number;
  status: string;
  created_at: string;
}

export interface Meta {
  categories: Array<{ slug: string; name: string }>;
  grades: Array<{ code: string; name: string; meaning: string }>;
  shipping: { threshold: number; fee: number };
  statuses: string[];
}

const BASE = "/api";

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(BASE + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw Object.assign(new Error(JSON.stringify(err.detail ?? err)), { status: res.status, data: err });
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  meta: () => req<Meta>("GET", "/meta"),
  products: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return req<Product[]>("GET", `/products${qs}`);
  },
  product: (id: string) => req<Product>("GET", `/products/${id}`),
  createProduct: (data: unknown) => req<Product>("POST", "/products", data),
  updateProduct: (id: string, data: unknown) => req<Product>("PUT", `/products/${id}`, data),
  deleteProduct: (id: string) => req<void>("DELETE", `/products/${id}`),
  images: () => req<string[]>("GET", "/images"),
  cartQuote: (lines: CartLine[]) => req<QuoteResult>("POST", "/cart/quote", { lines }),
  createOrder: (data: unknown) => req<Order>("POST", "/orders", data),
  orders: () => req<OrderSummary[]>("GET", "/orders"),
  order: (code: string) => req<Order>("GET", `/orders/${code}`),
  updateOrderStatus: (code: string, status: string) =>
    req<Order>("PATCH", `/orders/${code}/status`, { status }),
};
