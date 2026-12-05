import { describe, it, expect } from "vitest";

// Pure function: count total units from cart items
function totalUnits(items: Array<{ quantity: number }>): number {
  return items.reduce((s, i) => s + i.quantity, 0);
}

describe("cart totalUnits", () => {
  it("returns 0 for empty cart", () => {
    expect(totalUnits([])).toBe(0);
  });

  it("sums quantities correctly", () => {
    expect(totalUnits([{ quantity: 2 }, { quantity: 3 }])).toBe(5);
  });

  it("counts single item", () => {
    expect(totalUnits([{ quantity: 7 }])).toBe(7);
  });
});
