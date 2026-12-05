# SUBMISSION — Take Ownership Web Shop

## 1. Thí sinh
`<HỌ TÊN>` *(điền trước khi nộp)*

## 2. URL mở app
[http://localhost:5173](http://localhost:5173) — sau khi chạy `npm install` rồi `npm run dev`

## 3. Phần làm thêm đã làm
- **Giỏ hàng lưu localStorage**: Tải lại trang, giỏ hàng vẫn còn đủ số lượng (dùng `localStorage` trong `CartContext`).

## 4. Chưa xong
- Xác thực định dạng SĐT và email ở frontend/backend (Tier 2).
- Đổi trạng thái đơn hàng trong admin (Tier 2 — API đã có nhưng UI chưa làm).
- Xóa sản phẩm (Tier 2 — API đã có nhưng UI chưa làm).
- Tổng quan admin và tra cứu đơn theo SĐT (Tier 2).

## 5. Bước cài thêm
Cần có sẵn:
- Node.js ≥ 22.12
- Python uv (`pip install uv` hoặc `curl -LsSf https://astral.sh/uv/install.sh | sh`)
- Google Chrome (cho `npm test`)

Không cần bước nào khác.

## 6. Lệnh

| Lệnh | Tác dụng |
|---|---|
| `npm install` | Cài đặt toàn bộ phụ thuộc (frontend + backend) |
| `npm run dev` | Khởi động backend (cổng 8000) và frontend (cổng 5173) cùng lúc |
| `npm run seed` | Đặt lại dữ liệu về 10 sản phẩm mẫu và xóa hết đơn hàng |
| `npm test` | Chạy toàn bộ test: pytest + Vitest + Playwright |
