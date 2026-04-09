import Link from "next/link";
import { notFound } from "next/navigation";
import "../lp.css";

const INR_PER_USD = 85;
const GST_RATE = 0.18;
const SERVICE_FEE = 500;

const COUNTRIES = {
  vietnam: { name: "Vietnam", flag: "\u{1F1FB}\u{1F1F3}", govFee: 25, govFeeMulti: 50, currency: "USD", processingDays: "3\u20135", maxStay: "90 days", entryType: "Single / Multiple", validFor: "90 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "2 blank passport pages", "Passport bio page scan", "Passport-size photo (white bg)", "Travel dates & entry port"], ports: ["Hanoi (Noi Bai)", "Ho Chi Minh (Tan Son Nhat)", "Da Nang", "Nha Trang", "Phu Quoc"] },
  thailand: { name: "Thailand", flag: "\u{1F1F9}\u{1F1ED}", govFee: 35, govFeeMulti: null, currency: "USD", processingDays: "1\u20133", maxStay: "60 days", entryType: "Single Entry", validFor: "60 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Recent passport photo", "Hotel booking", "Return flight ticket"], ports: ["Bangkok (Suvarnabhumi)", "Bangkok (Don Mueang)", "Phuket", "Chiang Mai"] },
  qatar: { name: "Qatar", flag: "\u{1F1F6}\u{1F1E6}", govFee: 100, govFeeMulti: null, currency: "QAR", processingDays: "3\u20137", maxStay: "30 days", entryType: "Single Entry", validFor: "90 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Passport scan", "Return flight", "Hotel reservation", "Photo"], ports: ["Doha (Hamad International)"] },
  cambodia: { name: "Cambodia", flag: "\u{1F1F0}\u{1F1ED}", govFee: 36, govFeeMulti: null, currency: "USD", processingDays: "1\u20133", maxStay: "30 days", entryType: "Single Entry", validFor: "90 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Passport-size photo", "Passport bio page scan"], ports: ["Phnom Penh Airport", "Siem Reap Airport"] },
  kenya: { name: "Kenya", flag: "\u{1F1F0}\u{1F1EA}", govFee: 32.5, govFeeMulti: null, currency: "USD", processingDays: "3\u20135", maxStay: "90 days", entryType: "Single Entry", validFor: "90 days", visaType: "eTA", requirements: ["Passport valid 6+ months", "Photo", "Yellow fever vaccination", "Return ticket", "Accommodation proof"], ports: ["Nairobi (Jomo Kenyatta)", "Mombasa (Moi)"] },
  srilanka: { name: "Sri Lanka", flag: "\u{1F1F1}\u{1F1F0}", govFee: 50, govFeeMulti: null, currency: "USD", processingDays: "1\u20132", maxStay: "30 days", entryType: "Single / Double", validFor: "30 days", visaType: "eTA", requirements: ["Passport valid 6+ months", "Passport scan", "Recent photo", "Return ticket"], ports: ["Colombo (Bandaranaike)"] },
  malaysia: { name: "Malaysia", flag: "\u{1F1F2}\u{1F1FE}", govFee: 0, govFeeMulti: null, currency: "MYR", processingDays: "1\u20133", maxStay: "30 days", entryType: "Single Entry", validFor: "30 days", visaType: "Visa-Free", requirements: ["Passport valid 6+ months", "Photo", "Return ticket", "Hotel booking"], ports: ["Kuala Lumpur (KLIA)", "Penang", "Langkawi"] },
  georgia: { name: "Georgia", flag: "\u{1F1EC}\u{1F1EA}", govFee: 35, govFeeMulti: null, currency: "USD", processingDays: "5\u20137", maxStay: "30 days", entryType: "Single Entry", validFor: "120 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Passport scan", "Photo", "Travel insurance", "Bank statement (3 months)"], ports: ["Tbilisi", "Kutaisi", "Batumi"] },
  bahrain: { name: "Bahrain", flag: "\u{1F1E7}\u{1F1ED}", govFee: 9, govFeeMulti: null, currency: "BHD", processingDays: "1\u20133", maxStay: "14 days", entryType: "Single Entry", validFor: "30 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Photo", "Passport scan", "Return ticket", "Hotel booking"], ports: ["Bahrain International Airport"] },
  ethiopia: { name: "Ethiopia", flag: "\u{1F1EA}\u{1F1F9}", govFee: 82, govFeeMulti: null, currency: "USD", processingDays: "3\u20135", maxStay: "30 days", entryType: "Single Entry", validFor: "30 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Photo", "Passport scan", "Accommodation details"], ports: ["Addis Ababa (Bole)"] },
  indonesia: { name: "Indonesia", flag: "\u{1F1EE}\u{1F1E9}", govFee: 32, govFeeMulti: null, currency: "USD", processingDays: "1\u20133", maxStay: "30 days", entryType: "Single Entry", validFor: "30 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Passport photo", "Return ticket", "Proof of accommodation"], ports: ["Jakarta (Soekarno-Hatta)", "Bali (Ngurah Rai)", "Surabaya"] },
  singapore: { name: "Singapore", flag: "\u{1F1F8}\u{1F1EC}", govFee: 22, govFeeMulti: null, currency: "SGD", processingDays: "3\u20135", maxStay: "30 days", entryType: "Single Entry", validFor: "30 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Passport photos", "Return ticket", "Hotel booking", "Cover letter"], ports: ["Changi Airport"] },
  japan: { name: "Japan", flag: "\u{1F1EF}\u{1F1F5}", govFee: 0, govFeeMulti: null, currency: "USD", processingDays: "5\u20137", maxStay: "90 days", entryType: "Single Entry", validFor: "90 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Photo", "Flight booking", "Accommodation proof", "Bank statements", "Employment proof", "Travel insurance"], ports: ["Tokyo (Narita)", "Tokyo (Haneda)", "Osaka (Kansai)"] },
  "south-korea": { name: "South Korea", flag: "\u{1F1F0}\u{1F1F7}", govFee: 7, govFeeMulti: null, currency: "USD", processingDays: "1\u20133", maxStay: "30 days", entryType: "Single Entry", validFor: "1 year", visaType: "K-ETA", requirements: ["Passport", "Passport photo", "Travel itinerary", "Accommodation details"], ports: ["Seoul (Incheon)", "Busan (Gimhae)", "Jeju"] },
  egypt: { name: "Egypt", flag: "\u{1F1EA}\u{1F1EC}", govFee: 25, govFeeMulti: null, currency: "USD", processingDays: "3\u20135", maxStay: "30 days", entryType: "Single Entry", validFor: "30 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Passport photo", "Hotel booking", "Return ticket"], ports: ["Cairo International Airport"] },
  turkey: { name: "Turkey", flag: "\u{1F1F9}\u{1F1F7}", govFee: 50, govFeeMulti: null, currency: "USD", processingDays: "3\u20135", maxStay: "30 days", entryType: "Single / Multiple", validFor: "180 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Valid UK/US/Schengen visa required"], ports: ["Istanbul (IST)", "Ankara (Esenboga)", "Antalya"] },
  oman: { name: "Oman", flag: "\u{1F1F4}\u{1F1F2}", govFee: 13, govFeeMulti: 52, currency: "OMR", processingDays: "1\u20133", maxStay: "10\u201330 days", entryType: "Single Entry", validFor: "30 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Passport photo", "Return ticket", "Hotel booking", "Bank statement"], ports: ["Muscat International Airport"] },
  tanzania: { name: "Tanzania", flag: "\u{1F1F9}\u{1F1FF}", govFee: 50, govFeeMulti: null, currency: "USD", processingDays: "3\u20135", maxStay: "90 days", entryType: "Single Entry", validFor: "90 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Passport photo", "Yellow fever certificate", "Return ticket", "Hotel booking"], ports: ["Dar es Salaam (Julius Nyerere)", "Kilimanjaro"] },
  morocco: { name: "Morocco", flag: "\u{1F1F2}\u{1F1E6}", govFee: 22, govFeeMulti: null, currency: "MAD", processingDays: "3\u20135", maxStay: "30 days", entryType: "Single Entry", validFor: "30 days", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Passport photo", "Hotel booking", "Return ticket", "Bank statement"], ports: ["Casablanca (Mohammed V)", "Marrakech"] },
  azerbaijan: { name: "Azerbaijan", flag: "\u{1F1E6}\u{1F1FF}", govFee: 26, govFeeMulti: null, currency: "USD", processingDays: "3\u20135", maxStay: "30 days", entryType: "Single Entry", validFor: "30 days", visaType: "e-Visa", requirements: ["Passport valid 3+ months beyond stay", "Passport photo"], ports: ["Baku (Heydar Aliyev)"] },
  "new-zealand": { name: "New Zealand", flag: "\u{1F1F3}\u{1F1FF}", govFee: 7, govFeeMulti: null, currency: "NZD", processingDays: "3\u20135", maxStay: "90 days", entryType: "Single Entry", validFor: "90 days", visaType: "NZeTA", requirements: ["Passport valid 3+ months beyond departure", "Passport photo", "Return ticket", "Proof of funds"], ports: ["Auckland", "Wellington", "Christchurch"] },
  australia: { name: "Australia", flag: "\u{1F1E6}\u{1F1FA}", govFee: 125, govFeeMulti: null, currency: "AUD", processingDays: "5\u20137", maxStay: "12 months", entryType: "Single Entry", validFor: "12 months", visaType: "e-Visa", requirements: ["Passport valid 6+ months", "Passport photo", "Proof of funds", "Employment letter", "Travel insurance", "Return ticket", "Accommodation proof"], ports: ["Sydney", "Melbourne", "Brisbane", "Perth"] },
  colombia: { name: "Colombia", flag: "\u{1F1E8}\u{1F1F4}", govFee: 0, govFeeMulti: null, currency: "USD", processingDays: "3\u20135", maxStay: "90 days", entryType: "Single Entry", validFor: "90 days", visaType: "Online Visa", requirements: ["Passport valid 3+ months", "Passport photo", "Travel itinerary", "Bank statement", "Return ticket"], ports: ["Bogota (El Dorado)", "Medellin", "Cartagena"] },
};

export async function generateStaticParams() {
  return Object.keys(COUNTRIES).map(country => ({ country }));
}

export async function generateMetadata({ params }) {
  const { country: slug } = await params;
  const c = COUNTRIES[slug];
  if (!c) return {};
  const govINR = Math.round(c.govFee * INR_PER_USD);
  const total = govINR + SERVICE_FEE + Math.round(SERVICE_FEE * GST_RATE);
  return {
    title: `${c.name} ${c.visaType} for Indians — ₹${total} | Assured or Money Back`,
    description: `Apply for ${c.name} ${c.visaType} online. ${c.processingDays} days processing. ₹${SERVICE_FEE} service fee + govt fee. 98% approval rate. Full refund if rejected.`,
    openGraph: {
      title: `${c.name} Visa for Indians — Assured or Money Back`,
      description: `Get your ${c.name} ${c.visaType} in ${c.processingDays} days. Starting ₹${total}. Money-back guarantee.`,
    },
  };
}

export default async function CountryLandingPage({ params }) {
  const { country: slug } = await params;
  const c = COUNTRIES[slug];
  if (!c) notFound();

  const govINR = Math.round(c.govFee * INR_PER_USD);
  const gst = Math.round(SERVICE_FEE * GST_RATE);
  const total = govINR + SERVICE_FEE + gst;

  return (
    <div className="lp">
      {/* Hero */}
      <section className="lp-hero">
        <div className="lp-badge">{c.flag} {c.visaType} for Indian Passport Holders</div>
        <h1>{c.name} Visa — Approved or Your Money Back</h1>
        <p>Apply online in 5 minutes. Our experts verify & submit. Get your {c.visaType} in {c.processingDays} business days.</p>
        <div className="lp-hero-stats">
          <div><div className="lp-stat-num">{c.processingDays}</div><div className="lp-stat-label">Days</div></div>
          <div><div className="lp-stat-num">98%</div><div className="lp-stat-label">Approval</div></div>
          <div><div className="lp-stat-num">₹{total.toLocaleString("en-IN")}</div><div className="lp-stat-label">Total Cost</div></div>
        </div>
      </section>

      {/* Trust strip */}
      <div className="lp-trust">
        <span className="lp-trust-item">🛡️ Money-Back</span>
        <span className="lp-trust-item">⚡ {c.processingDays} Day Processing</span>
        <span className="lp-trust-item">🔒 Secure</span>
        <span className="lp-trust-item">📞 WhatsApp Support</span>
      </div>

      {/* Visa info grid */}
      <div className="lp-info" style={{ marginTop: 20 }}>
        <div className="lp-info-item"><div className="lp-info-label">Max Stay</div><div className="lp-info-value">{c.maxStay}</div></div>
        <div className="lp-info-item"><div className="lp-info-label">Entry Type</div><div className="lp-info-value">{c.entryType}</div></div>
        <div className="lp-info-item"><div className="lp-info-label">Valid For</div><div className="lp-info-value">{c.validFor}</div></div>
        <div className="lp-info-item"><div className="lp-info-label">Visa Type</div><div className="lp-info-value">{c.visaType}</div></div>
      </div>

      {/* Price breakdown card */}
      <div className="lp-price-card">
        <div className="lp-price-header">
          <div className="lp-price-flag">{c.flag}</div>
          <div>
            <div className="lp-price-country">{c.name} {c.visaType}</div>
            <div className="lp-price-type">{c.entryType} · {c.maxStay} stay</div>
          </div>
        </div>
        <div className="lp-price-body">
          <div className="lp-price-row"><span>Government Fee</span><span>${c.govFee} {c.currency} <span className="lp-sub">(~₹{govINR.toLocaleString("en-IN")})</span></span></div>
          <div className="lp-price-row"><span>OneVisa Service</span><span>₹{SERVICE_FEE}</span></div>
          <div className="lp-price-row"><span>GST (18%)</span><span>₹{gst}</span></div>
          <div className="lp-price-row total"><span>Total</span><span>₹{total.toLocaleString("en-IN")}</span></div>
        </div>
      </div>

      {/* Requirements */}
      <div style={{ padding: "0 16px", marginBottom: 20 }}>
        <div style={{ background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 12, padding: "16px 18px" }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: "#92400e", marginBottom: 8 }}>What You&apos;ll Need</h3>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "#92400e", lineHeight: 1.8 }}>
            {c.requirements.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      </div>

      {/* Ports of entry */}
      <div style={{ padding: "0 16px", marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Accepted Ports of Entry</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {c.ports.map((p, i) => (
            <span key={i} style={{ fontSize: 12, padding: "4px 12px", borderRadius: 999, background: "var(--surface-sunken)", border: "1px solid var(--border)", color: "var(--ink-soft)" }}>{p}</span>
          ))}
        </div>
      </div>

      {/* Steps */}
      <div className="lp-steps">
        <h2>How to Get Your {c.name} Visa</h2>
        {[
          { t: "Fill a 5-Min Form", d: "Enter your passport details and upload your documents" },
          { t: "Pay Securely", d: `₹${total.toLocaleString("en-IN")} via UPI, card, or net banking` },
          { t: "We Handle the Rest", d: "Our experts verify your application and submit it" },
          { t: `Get Your ${c.visaType}`, d: `Approved visa delivered to your email in ${c.processingDays} days` },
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
        <p>If your {c.name} visa is rejected due to our error, we refund the entire service fee + GST. No questions. Zero risk.</p>
      </div>

      {/* Reviews */}
      <div className="lp-reviews">
        <h2>Trusted by Travellers</h2>
        {[
          { text: `Got my ${c.name} visa in just ${c.processingDays} days! The process was incredibly smooth. Highly recommend OneVisa.`, author: "Verified Traveller", stars: 5 },
          { text: "₹500 is nothing compared to the peace of mind. They caught errors in my application that would have got it rejected.", author: "Verified Traveller", stars: 5 },
          { text: "Was scared about applying through government portals. OneVisa made it so simple — just uploaded my passport and done!", author: "Verified Traveller", stars: 5 },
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
        <h2>Questions About {c.name} Visa</h2>
        {[
          { q: `How long does the ${c.name} visa take?`, a: `Processing takes ${c.processingDays} business days. We recommend applying at least 2 weeks before your travel date.` },
          { q: "What if my visa is rejected?", a: "If your visa is rejected due to our error, we refund the full service fee + GST (₹590). Government fees are non-refundable." },
          { q: `How much does the ${c.name} visa cost?`, a: `Total cost is ₹${total.toLocaleString("en-IN")} — this includes the government fee ($${c.govFee} ${c.currency}), our service fee (₹${SERVICE_FEE}), and GST (₹${gst}).` },
          { q: "Do I need to visit an embassy?", a: `No. The ${c.name} ${c.visaType} is applied entirely online. No embassy visit needed.` },
          { q: "How do I receive my visa?", a: `Your approved ${c.visaType} will be sent to your email as a PDF. Print it and carry it while travelling.` },
        ].map((f, i) => (
          <details className="lp-faq-item" key={i}>
            <summary className="lp-faq-q">{f.q} <span>+</span></summary>
            <div className="lp-faq-a">{f.a}</div>
          </details>
        ))}
      </div>

      {/* Sticky bottom CTA */}
      <div className="lp-sticky">
        <Link href="/" className="lp-cta lp-cta-primary">
          Apply for {c.name} Visa →
        </Link>
        <a href={`https://wa.me/918448555475?text=Hi%2C%20I%20need%20help%20with%20${encodeURIComponent(c.name)}%20visa`} target="_blank" rel="noopener noreferrer" className="lp-cta lp-cta-whatsapp" style={{ flex: "0 0 auto", width: 52, padding: 14 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        </a>
      </div>
    </div>
  );
}
