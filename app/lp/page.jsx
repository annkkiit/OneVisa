import Link from "next/link";
import "./lp.css";

export const metadata = {
  title: "Get Your Visa in 3 Days — Assured or Money Back | VisaBridge",
  description: "Apply for e-Visas to 10+ countries from India. Expert-verified applications, 98% approval rate. Rejected? Full refund. Starting ₹500.",
  openGraph: {
    title: "Get Your Visa in 3 Days — Assured or Money Back",
    description: "e-Visa for Indian passport holders. 10+ countries. ₹500 service fee. 100% refund if rejected.",
  },
};

const COUNTRIES = [
  { id: "vietnam", name: "Vietnam", flag: "\u{1F1FB}\u{1F1F3}", price: "2,715" },
  { id: "thailand", name: "Thailand", flag: "\u{1F1F9}\u{1F1ED}", price: "3,565" },
  { id: "srilanka", name: "Sri Lanka", flag: "\u{1F1F1}\u{1F1F0}", price: "4,840" },
  { id: "malaysia", name: "Malaysia", flag: "\u{1F1F2}\u{1F1FE}", price: "590" },
  { id: "cambodia", name: "Cambodia", flag: "\u{1F1F0}\u{1F1ED}", price: "3,650" },
  { id: "qatar", name: "Qatar", flag: "\u{1F1F6}\u{1F1E6}", price: "9,090" },
  { id: "georgia", name: "Georgia", flag: "\u{1F1EC}\u{1F1EA}", price: "3,565" },
  { id: "kenya", name: "Kenya", flag: "\u{1F1F0}\u{1F1EA}", price: "3,353" },
  { id: "bahrain", name: "Bahrain", flag: "\u{1F1E7}\u{1F1ED}", price: "2,625" },
  { id: "ethiopia", name: "Ethiopia", flag: "\u{1F1EA}\u{1F1F9}", price: "7,560" },
];

export default function LandingPage() {
  return (
    <div className="lp">
      {/* Hero */}
      <section className="lp-hero">
        <div className="lp-badge">{"\u{1F1EE}\u{1F1F3}"} For Indian Passport Holders</div>
        <h1>Get Your Visa Approved — Or Full Money Back</h1>
        <p>Expert-verified e-Visa applications for 10+ countries. We handle everything. You just pack your bags.</p>
        <div className="lp-hero-stats">
          <div><div className="lp-stat-num">10+</div><div className="lp-stat-label">Countries</div></div>
          <div><div className="lp-stat-num">98%</div><div className="lp-stat-label">Approval</div></div>
          <div><div className="lp-stat-num">100%</div><div className="lp-stat-label">Refund</div></div>
        </div>
      </section>

      {/* Trust strip */}
      <div className="lp-trust">
        <span className="lp-trust-item">🛡️ Money-Back</span>
        <span className="lp-trust-item">⚡ 1-5 Day Processing</span>
        <span className="lp-trust-item">🔒 Secure</span>
        <span className="lp-trust-item">📞 WhatsApp Support</span>
      </div>

      {/* Countries grid */}
      <div style={{ padding: "20px 16px 4px" }}>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, textAlign: "center", marginBottom: 4 }}>Choose Your Destination</h2>
        <p style={{ fontSize: 12, color: "var(--ink-muted)", textAlign: "center", marginBottom: 16, fontWeight: 300 }}>Tap a country to apply — takes 5 minutes</p>
      </div>
      <div className="lp-countries">
        {COUNTRIES.map(c => (
          <Link href={`/lp/${c.id}`} key={c.id} className="lp-country-mini">
            <span className="flag">{c.flag}</span>
            <div className="name">{c.name}</div>
            <div className="price">from ₹{c.price}</div>
          </Link>
        ))}
      </div>

      {/* How it works */}
      <div className="lp-steps">
        <h2>How It Works</h2>
        {[
          { t: "Pick Your Country", d: "Choose from 10+ destinations that offer e-Visa to Indians" },
          { t: "Fill a 5-Min Form", d: "Enter your passport details & upload documents" },
          { t: "We Submit & Track", d: "Our experts verify, fix errors, and submit to the govt portal" },
          { t: "Get Visa or Refund", d: "Approved visa delivered by email. Rejected? Full money back." },
        ].map((s, i) => (
          <div className="lp-step" key={i}>
            <div className="lp-step-num">{i + 1}</div>
            <div className="lp-step-text"><h4>{s.t}</h4><p>{s.d}</p></div>
          </div>
        ))}
      </div>

      {/* Guarantee */}
      <div className="lp-guarantee">
        <h3>🛡️ 100% Money-Back Guarantee</h3>
        <p>If your visa is rejected due to our error, we refund the entire service fee + GST. No questions asked. Zero risk for you.</p>
      </div>

      {/* Reviews */}
      <div className="lp-reviews">
        <h2>What Travellers Say</h2>
        {[
          { text: "Applied for Vietnam visa on Monday, got it by Wednesday. Super smooth process. The team even caught a typo in my passport number!", author: "Rahul M., Bangalore", stars: 5 },
          { text: "Was nervous about applying myself on the govt portal. VisaBridge made it dead simple. Just uploaded my passport scan and they handled everything.", author: "Priya S., Mumbai", stars: 5 },
          { text: "₹500 for peace of mind is totally worth it. Got my Thailand visa in 2 days. Will use again for my Cambodia trip.", author: "Arjun K., Delhi", stars: 5 },
        ].map((r, i) => (
          <div className="lp-review" key={i}>
            <div className="lp-review-stars">{"★".repeat(r.stars)}</div>
            <div className="lp-review-text">"{r.text}"</div>
            <div className="lp-review-author">— {r.author}</div>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div className="lp-faq">
        <h2>Common Questions</h2>
        {[
          { q: "How much does it cost?", a: "Our service fee is just ₹500 + 18% GST (₹590 total). Government visa fees vary by country and are charged separately. All fees are shown upfront before you pay." },
          { q: "When do I pay?", a: "You pay the full amount (govt fee + our service fee + GST) at the time of application via Razorpay (UPI, cards, net banking)." },
          { q: "What if my visa is rejected?", a: "If your visa is rejected due to our error, we refund the full service fee + GST. Government fees are non-refundable as they are paid directly to the issuing authority." },
          { q: "How long does it take?", a: "Processing varies by country — from 1 day (Thailand, Cambodia) to 7 days (Georgia). We recommend applying at least 2 weeks before travel." },
          { q: "Is my data safe?", a: "Yes. All data is encrypted with bank-grade 256-bit SSL. Documents are stored securely on Google Cloud and deleted 30 days after visa issuance." },
        ].map((f, i) => (
          <details className="lp-faq-item" key={i}>
            <summary className="lp-faq-q">{f.q} <span>+</span></summary>
            <div className="lp-faq-a">{f.a}</div>
          </details>
        ))}
      </div>

      {/* Sticky bottom CTA */}
      <div className="lp-sticky">
        <Link href="/" className="lp-cta lp-cta-primary">Apply Now →</Link>
        <a href="https://wa.me/918448555475?text=Hi%2C%20I%20need%20help%20with%20my%20visa%20application" target="_blank" rel="noopener noreferrer" className="lp-cta lp-cta-whatsapp" style={{ flex: "0 0 auto", width: 52, padding: 14 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        </a>
      </div>
    </div>
  );
}
