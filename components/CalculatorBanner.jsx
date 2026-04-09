import Link from "next/link";

export default function CalculatorBanner() {
  return (
    <div style={{
      maxWidth: 1120, margin: "0 auto", padding: "0 32px",
    }}>
      <Link href="/calculator/vietnam" style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        gap: 16, padding: "18px 24px",
        background: "linear-gradient(135deg, #192839 0%, #305eff 100%)",
        borderRadius: "var(--radius-xl)", textDecoration: "none",
        color: "#fff", transition: "transform 150ms ease, box-shadow 150ms ease",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
          <span style={{ fontSize: 28, flexShrink: 0 }}>🧮</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.2px" }}>
              Will your visa get approved?
            </div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,.65)", marginTop: 2 }}>
              Free calculator — check before you apply
            </div>
          </div>
        </div>
        <span style={{
          fontSize: 13, fontWeight: 600, padding: "8px 18px",
          background: "rgba(255,255,255,.15)", borderRadius: 8,
          whiteSpace: "nowrap", flexShrink: 0,
        }}>
          Check Now →
        </span>
      </Link>
    </div>
  );
}
