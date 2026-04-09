import Link from "next/link";

export default function Footer() {
  return (
    <footer style={{
      marginTop: "auto",
      background: "var(--surface-sunken)",
      borderTop: "1px solid var(--border)",
      padding: "48px 32px 24px",
      fontFamily: "var(--font)",
    }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr 1fr 1fr",
          gap: 32,
          marginBottom: 32,
        }} className="footer-grid">
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px", color: "var(--accent)", marginBottom: 12 }}>
              One<span style={{ color: "var(--accent-vivid)" }}>Visa</span>
            </div>
            <p style={{ fontSize: 13, color: "var(--ink-muted)", lineHeight: 1.6, maxWidth: 320 }}>
              Apply for e-Visas to 45+ countries with confidence. Expert-verified, error-free, backed by our money-back guarantee.
            </p>
            <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
              <a href="https://wa.me/918448555475" target="_blank" rel="noopener noreferrer"
                style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: "var(--radius)", background: "#25D366", color: "#fff", textDecoration: "none", fontSize: 12, fontWeight: 600 }}>
                💬 WhatsApp
              </a>
              <a href="mailto:support@getonevisa.com"
                style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: "var(--radius)", background: "var(--surface-raised)", color: "var(--ink-soft)", textDecoration: "none", fontSize: 12, fontWeight: 600, border: "1px solid var(--border)" }}>
                ✉️ Email
              </a>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink)", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 12 }}>Product</div>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
              <li><Link href="/" style={{ fontSize: 13, color: "var(--ink-muted)", textDecoration: "none" }}>Destinations</Link></li>
              <li><Link href="/calculator" style={{ fontSize: 13, color: "var(--ink-muted)", textDecoration: "none" }}>Visa Calculator</Link></li>
              <li><Link href="/blog" style={{ fontSize: 13, color: "var(--ink-muted)", textDecoration: "none" }}>Blog & Guides</Link></li>
            </ul>
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink)", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 12 }}>Company</div>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
              <li><Link href="/about" style={{ fontSize: 13, color: "var(--ink-muted)", textDecoration: "none" }}>About Us</Link></li>
              <li><Link href="/contact" style={{ fontSize: 13, color: "var(--ink-muted)", textDecoration: "none" }}>Contact</Link></li>
            </ul>
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink)", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 12 }}>Legal</div>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
              <li><Link href="/privacy-policy" style={{ fontSize: 13, color: "var(--ink-muted)", textDecoration: "none" }}>Privacy Policy</Link></li>
              <li><Link href="/terms" style={{ fontSize: 13, color: "var(--ink-muted)", textDecoration: "none" }}>Terms of Service</Link></li>
              <li><Link href="/refund-policy" style={{ fontSize: 13, color: "var(--ink-muted)", textDecoration: "none" }}>Refund Policy</Link></li>
              <li><Link href="/cancellation-policy" style={{ fontSize: 13, color: "var(--ink-muted)", textDecoration: "none" }}>Cancellation</Link></li>
              <li><Link href="/shipping-policy" style={{ fontSize: 13, color: "var(--ink-muted)", textDecoration: "none" }}>Service Delivery</Link></li>
            </ul>
          </div>
        </div>

        {/* Trust badges */}
        <div style={{
          borderTop: "1px solid var(--border)",
          paddingTop: 20, paddingBottom: 16,
          display: "flex", alignItems: "center", justifyContent: "center",
          gap: 24, flexWrap: "wrap",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--ink-muted)", fontWeight: 500 }}>
            🔒 256-bit SSL Encrypted
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--ink-muted)", fontWeight: 500 }}>
            💳 Secured by Razorpay
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--ink-muted)", fontWeight: 500 }}>
            🛡️ Money-Back Guarantee
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--ink-muted)", fontWeight: 500 }}>
            ⚡ Hosted on Vercel & Firebase
          </div>
        </div>

        <div style={{
          borderTop: "1px solid var(--border)",
          paddingTop: 20,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}>
          <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>
            © 2026 OneVisa. All rights reserved.
          </div>
          <div style={{ fontSize: 11, color: "var(--ink-muted)", maxWidth: 520, textAlign: "right" }}>
            Not affiliated with any government entity. Visa fees and processing times are indicative and subject to change by issuing authorities.
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .footer-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: 24px !important;
          }
        }
        @media (max-width: 480px) {
          .footer-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
}
