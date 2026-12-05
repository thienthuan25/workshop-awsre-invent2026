interface Props {
  value: number;
  min?: number;
  max: number;
  onChange: (n: number) => void;
}

export function QuantityPicker({ value, min = 1, max, onChange }: Props) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <button
        className="btn-secondary"
        style={{ padding: "4px 12px", fontWeight: 700 }}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
      >
        −
      </button>
      <span style={{ fontFamily: "var(--font-mono)", minWidth: 24, textAlign: "center" }}>{value}</span>
      <button
        className="btn-secondary"
        style={{ padding: "4px 12px", fontWeight: 700 }}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
      >
        +
      </button>
    </div>
  );
}
