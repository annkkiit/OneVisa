export default function HowItWorks() {
  const steps = [
    { n: 1, t: "Pick Destination", d: "Choose from 10+ countries that offer e-Visa to Indian passport holders" },
    { n: 2, t: "Fill Your Details", d: "Enter passport and travel info in our guided form — takes 5 minutes" },
    { n: 3, t: "We Handle the Rest", d: "Our experts verify your application, fix errors, and submit to the government portal" },
    { n: 4, t: "Visa or Refund", d: "Get your approved e-Visa by email. If rejected due to our error, get a full refund" },
  ];

  return (
    <div style={{ background: "var(--surface-sunken)", padding: "64px 32px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <h2 className="section-title" style={{ textAlign: "center" }}>How It Works</h2>
        <p className="section-sub" style={{ textAlign: "center", marginBottom: 40 }}>
          Four simple steps — zero risk
        </p>
        <div className="how-grid">
          {steps.map(s => (
            <div className="how-card" key={s.n}>
              <div className="how-num">{s.n}</div>
              <h4>{s.t}</h4>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
