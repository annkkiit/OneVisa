import Link from "next/link";

export const metadata = {
  title: "About Us | OneVisa",
  description: "OneVisa helps Indian passport holders apply for e-Visas to 45+ countries with a money-back guarantee.",
};

export default function About() {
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
        <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 16 }}>
          We're building the easiest way for Indians to get visas.
        </h1>
        <p style={{ fontSize: 17, color: "var(--ink-soft)", lineHeight: 1.7, marginBottom: 32 }}>
          OneVisa helps Indian passport holders apply for electronic visas to 45+ countries. Our team handles the paperwork, catches errors before they cost you, and gives you the only money-back guarantee in the industry.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 48 }}>
          {[
            { num: "45+", label: "Countries" },
            { num: "98%", label: "Approval Rate" },
            { num: "₹500", label: "Service Fee" },
          ].map((s, i) => (
            <div key={i} style={{ padding: 20, background: "var(--surface-raised)", border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: "var(--accent-vivid)", letterSpacing: "-0.5px" }}>{s.num}</div>
              <div style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12, marginTop: 40 }}>Why we started OneVisa</h2>
        <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.7, marginBottom: 16 }}>
          Applying for visas through the government portals is confusing, stressful, and easy to mess up. Small errors like a wrong date format or the wrong passport page can get your application rejected, costing you the non-refundable government fee plus your travel plans.
        </p>
        <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.7, marginBottom: 16 }}>
          Existing visa agents charge ₹2000-5000 per application and still don't take responsibility when things go wrong. We built OneVisa to fix both problems: charge less (just ₹500), do more (expert document review), and actually stand behind our work with a money-back guarantee.
        </p>

        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12, marginTop: 40 }}>How we're different</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 32 }}>
          {[
            { t: "You pay only after approval", d: "Our ₹500 service fee is charged only if your visa is approved. No visa, no charge from us." },
            { t: "Real humans review your application", d: "Every application is checked by our team before submission. We catch photo size issues, name mismatches, passport scan quality problems before the government does." },
            { t: "Money-back guarantee", d: "If your visa is rejected because of our error, we refund the full government fee. No questions." },
            { t: "Transparent pricing", d: "No hidden fees. No surprise upsells. The price you see is what you pay." },
            { t: "WhatsApp support", d: "Real person on WhatsApp, not a chatbot. Typically reply within 15 minutes during business hours." },
          ].map((item, i) => (
            <div key={i} style={{ padding: 18, background: "var(--surface-raised)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)" }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{item.t}</div>
              <div style={{ fontSize: 14, color: "var(--ink-muted)", lineHeight: 1.6 }}>{item.d}</div>
            </div>
          ))}
        </div>

        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12, marginTop: 40 }}>What we don't do</h2>
        <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.7, marginBottom: 16 }}>
          Transparency matters. Here's what OneVisa doesn't handle:
        </p>
        <ul style={{ paddingLeft: 20, fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.8, marginBottom: 24 }}>
          <li>Traditional embassy visas that require in-person interviews (Schengen interviews, US B1/B2)</li>
          <li>Work permits, residence visas, or PR applications</li>
          <li>Emergency visas (though we can sometimes expedite)</li>
          <li>Visa applications for nationalities other than Indian</li>
        </ul>
        <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.7, marginBottom: 32 }}>
          We specialise in e-Visas, Visa-on-Arrival, and Electronic Travel Authorizations. If you need something else, we'll honestly tell you where to go.
        </p>

        <div style={{ padding: 24, background: "var(--accent-vivid)", color: "#fff", borderRadius: "var(--radius-xl)", textAlign: "center" }}>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Ready to apply?</div>
          <div style={{ fontSize: 14, opacity: 0.9, marginBottom: 16 }}>Pick your destination and start your application in 5 minutes.</div>
          <Link href="/" style={{ display: "inline-block", padding: "12px 24px", background: "#fff", color: "var(--accent-vivid)", borderRadius: "var(--radius)", textDecoration: "none", fontWeight: 700, fontSize: 14 }}>
            Browse Destinations →
          </Link>
        </div>
      </div>

      <footer className="footer">© 2026 OneVisa · For Indian Passport Holders</footer>
    </div>
  );
}
