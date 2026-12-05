import { gradeInfo } from "../format";

export function GradeBadge({ grade }: { grade: string }) {
  const info = gradeInfo(grade);
  return (
    <span
      style={{
        background: info.color,
        color: info.textColor,
        padding: "2px 8px",
        borderRadius: 4,
        fontSize: "0.78rem",
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
    >
      {grade} · {info.label}
    </span>
  );
}
