export function BatteryBar({ battery }: { battery: number | null }) {
  if (battery === null) return <span style={{ color: "var(--midnight)", opacity: 0.5 }}>Không có pin</span>;

  const color =
    battery >= 80
      ? "var(--sea-green)"
      : battery >= 50
      ? "var(--marigold)"
      : "var(--raspberry)";

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div
        style={{
          width: 80,
          height: 10,
          background: "var(--sea-mist)",
          borderRadius: 5,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${battery}%`,
            height: "100%",
            background: color,
            borderRadius: 5,
            transition: "width 0.3s",
          }}
        />
      </div>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem", fontWeight: 500 }}>
        Pin {battery}%
      </span>
    </div>
  );
}
