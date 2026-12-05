export function formatVND(n: number): string {
  return new Intl.NumberFormat("vi-VN").format(n) + " ₫";
}

export const GRADE_INFO: Record<string, { label: string; meaning: string; color: string; textColor: string }> = {
  A: { label: "Như mới", meaning: "Gần như không có vết xước", color: "var(--sea-green)", textColor: "var(--midnight)" },
  B: { label: "Trầy nhẹ", meaning: "Vài vết xước nhỏ", color: "var(--marigold)", textColor: "var(--midnight)" },
  C: { label: "Trầy rõ", meaning: "Trầy xước rõ ràng", color: "var(--coral)", textColor: "var(--midnight)" },
  Parts: { label: "Lấy linh kiện", meaning: "Bán để lấy linh kiện", color: "var(--raspberry)", textColor: "#fff" },
};

export function gradeInfo(grade: string) {
  return GRADE_INFO[grade] ?? { label: grade, meaning: "", color: "#ccc", textColor: "#000" };
}

export const CATEGORY_NAMES: Record<string, string> = {
  laptop: "Laptop",
  "dien-thoai": "Điện thoại",
  "may-tinh-bang": "Máy tính bảng",
  "phu-kien": "Phụ kiện",
};

export function categoryName(slug: string): string {
  return CATEGORY_NAMES[slug] ?? slug;
}

export const STATUS_NAMES: Record<string, string> = {
  New: "Mới",
  Shipping: "Đang giao",
  Completed: "Hoàn tất",
  Cancelled: "Đã hủy",
};
