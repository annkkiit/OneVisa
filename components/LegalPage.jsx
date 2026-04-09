import Link from "next/link";

export default function LegalPage({ title, lastUpdated, children }) {
  return (
    <div style={{ fontFamily: "var(--font)", color: "var(--ink)", background: "var(--surface)", minHeight: "100vh" }}>
      <nav className="nav">
        <Link href="/" style={{ textDecoration: "none" }}>
          <div className="nav-logo">One<span>Visa</span></div>
        </Link>
        <div className="nav-links">
          <Link href="/" className="nav-btn" style={{ textDecoration: "none" }}>Destinations</Link>
        </div>
      </nav>

      <article style={{ maxWidth: 760, margin: "0 auto", padding: "48px 24px 64px" }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 8 }}>{title}</h1>
        {lastUpdated && (
          <div style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 32 }}>
            Last updated: {lastUpdated}
          </div>
        )}
        <div style={{ fontSize: 15, lineHeight: 1.8, color: "var(--ink-soft)" }} className="legal-content">
          {children}
        </div>
      </article>

      <footer className="footer">© 2026 OneVisa · For Indian Passport Holders</footer>

      <style>{`
        .legal-content h2 {
          font-size: 20px;
          font-weight: 700;
          color: var(--ink);
          margin: 32px 0 12px;
          letter-spacing: -0.2px;
        }
        .legal-content h3 {
          font-size: 16px;
          font-weight: 600;
          color: var(--ink);
          margin: 24px 0 8px;
        }
        .legal-content p {
          margin-bottom: 14px;
        }
        .legal-content ul, .legal-content ol {
          margin: 0 0 14px 20px;
        }
        .legal-content li {
          margin-bottom: 6px;
        }
        .legal-content a {
          color: var(--accent-vivid);
          text-decoration: underline;
        }
        .legal-content strong {
          color: var(--ink);
        }
      `}</style>
    </div>
  );
}
