import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { GradeBadge } from "../src/components/GradeBadge";

describe("GradeBadge", () => {
  it("shows grade A with label", () => {
    render(<GradeBadge grade="A" />);
    expect(screen.getByText(/A · Như mới/)).toBeInTheDocument();
  });

  it("shows grade B with label", () => {
    render(<GradeBadge grade="B" />);
    expect(screen.getByText(/B · Trầy nhẹ/)).toBeInTheDocument();
  });

  it("shows Parts with label", () => {
    render(<GradeBadge grade="Parts" />);
    expect(screen.getByText(/Parts · Lấy linh kiện/)).toBeInTheDocument();
  });
});
