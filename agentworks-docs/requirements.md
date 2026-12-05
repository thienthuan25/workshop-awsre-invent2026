# Requirements — Take Ownership Web Shop (Lean)

## Intent
Build a local web shop for refurbished devices: a store (browse, cart, checkout) and an admin area (manage products, view orders).

## Functional Requirements
- FR1: Home page with product grid, search by name (case-insensitive), filter by category and grade; sold-out badge.
- FR2: Product page with grade, battery, quantity picker, add-to-cart.
- FR3: Cart with quantity change, line removal, subtotal/shipping/total from backend quote API.
- FR4: Checkout with 4 required fields; confirmation page with order code.
- FR5: Admin products table; add and edit products (name, category, grade, battery, price, stock, description, image).
- FR6: Admin orders table (newest first): code, customer, total, status.
- FR7: Shipping rule: free ≥ 500 000 VND, else 30 000 VND. Backend enforces.
- FR8: Stock rule: cannot buy sold-out or over-stock. Placing order decrements stock.
- FR9: Seed: 10 products from seed-products.json; `npm run seed` resets data.
- FR10: First-run auto-seed when products table is empty.

## Non-Functional (stack-fixed)
- Node 22.12 + TypeScript + React + Vite (frontend). Python 3.12 + uv + FastAPI + SQLAlchemy Core (backend). SQLite. No raw SQL.

## Scope
Tier 1 only. No auth, no payment, no dark mode, no phone layout.

## Source
docs/requirements.md, BUILD_SPEC.md sections 3–6.
