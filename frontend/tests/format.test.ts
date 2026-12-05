import { describe, it, expect } from "vitest";
import { formatVND } from "../src/format";

describe("formatVND", () => {
  it("formats 190000 as 190.000 ₫", () => {
    expect(formatVND(190000)).toBe("190.000 ₫");
  });

  it("formats 0 as 0 ₫", () => {
    expect(formatVND(0)).toBe("0 ₫");
  });

  it("formats 500000 as 500.000 ₫", () => {
    expect(formatVND(500000)).toBe("500.000 ₫");
  });
});
