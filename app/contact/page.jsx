import Link from "next/link";

export const metadata = {
  title: "Contact Us | OneVisa",
  description: "Get in touch with OneVisa. WhatsApp, email, and support hours for Indian passport visa applications.",
};

export default function Contact() {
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

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px 64px" }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 8 }}>Contact Us</h1>
        <p style={{ fontSize: 15, color: "var(--ink-muted)", marginBottom: 32 }}>
          Got questions about your visa application? We're here to help.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 32 }}>
          <a href="https://wa.me/918448555475?text=Hi%2C%20I%20have%20a%20question%20about%20my%20visa%20application"
            target="_blank" rel="noopener noreferrer"
            style={{
              padding: 24, borderRadius: "var(--radius-xl)",
              background: "#25D366", color: "#fff", textDecoration: "none",
              display: "flex", flexDirection: "column", gap: 8,
            }}>
            <div style={{ fontSize: 28 }}>💬</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>WhatsApp (Fastest)</div>
            <div style={{ fontSize: 13, opacity: 0.9 }}>+91 84485 55475</div>
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>Usually reply within 15 mins</div>
          </a>

          <a href="mailto:support@getonevisa.com"
            style={{
              padding: 24, borderRadius: "var(--radius-xl)",
              background: "var(--surface-raised)", border: "1px solid var(--border)",
              color: "var(--ink)", textDecoration: "none",
              display: "flex", flexDirection: "column", gap: 8,
            }}>
            <div style={{ fontSize: 28 }}>✉️</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Email</div>
            <div style={{ fontSize: 13, color: "var(--ink-muted)" }}>support@getonevisa.com</div>
            <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 4 }}>Reply within 24 hours</div>
          </a>
        </div>

        <div style={{ background: "var(--surface-raised)", border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Different Queries, Different Inboxes</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-muted)", textTransform: "uppercase", letterSpacing: ".5px" }}>General Support</div>
              <a href="mailto:support@getonevisa.com" style={{ color: "var(--accent-vivid)", textDecoration: "none", fontSize: 15 }}>support@getonevisa.com</a>
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-muted)", textTransform: "uppercase", letterSpacing: ".5px" }}>Refunds</div>
              <a href="mailto:refunds@getonevisa.com" style={{ color: "var(--accent-vivid)", textDecoration: "none", fontSize: 15 }}>refunds@getonevisa.com</a>
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-muted)", textTransform: "uppercase", letterSpacing: ".5px" }}>Partnerships</div>
              <a href="mailto:partners@getonevisa.com" style={{ color: "var(--accent-vivid)", textDecoration: "none", fontSize: 15 }}>partners@getonevisa.com</a>
            </div>
          </div>
        </div>

        <div style={{ background: "var(--surface-raised)", border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Support Hours</h2>
          <p style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.7 }}>
            <strong>WhatsApp:</strong> 9:00 AM to 9:00 PM IST, all 7 days<br />
            <strong>Email:</strong> 24/7, replies within 24 hours on business days
          </p>
        </div>

        <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "var(--radius-xl)", padding: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: "#1e3a5f" }}>Before You Reach Out</h2>
          <p style={{ fontSize: 14, color: "#1e40af", lineHeight: 1.6 }}>
            Most common questions are answered on our country pages and in our blog. Check your destination page or our
            {" "}<Link href="/blog" style={{ color: "#1e3a5f", textDecoration: "underline" }}>visa guides</Link>{" "}
            before sending us a message. For application status, sign in and check
            {" "}<Link href="/" style={{ color: "#1e3a5f", textDecoration: "underline" }}>My Applications</Link>.
          </p>
        </div>
      </div>

      <footer className="footer">© 2026 OneVisa · For Indian Passport Holders</footer>
    </div>
  );
}
