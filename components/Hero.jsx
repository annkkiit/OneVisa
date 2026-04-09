export default function Hero({ countryCount }) {
  return (
    <section className="hero">
      <div className="hero-badge">{"\u{1F1EE}\u{1F1F3}"} Built for Indian Passport Holders</div>
      <h1>Your Visa, Assured. Or Your Money Back.</h1>
      <p>
        We handle your entire e-Visa application — expert-verified, error-free, and backed by our
        100% refund guarantee. If your visa is rejected due to our error, you pay nothing.
      </p>
      <a href="#destinations" className="hero-cta">Explore Destinations →</a>
      <div className="hero-stats">
        <div><div className="hero-stat-num">{countryCount || "10"}+</div><div className="hero-stat-label">Countries</div></div>
        <div><div className="hero-stat-num">98%</div><div className="hero-stat-label">Approval Rate</div></div>
        <div><div className="hero-stat-num">100%</div><div className="hero-stat-label">Refund if Rejected</div></div>
      </div>
    </section>
  );
}
