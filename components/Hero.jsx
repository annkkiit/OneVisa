"use client";

import { useSourceCountry } from "../lib/SourceCountryContext";

export default function Hero({ countryCount }) {
  const { current } = useSourceCountry();
  const demonym = current?.demonym || "Indian";
  return (
    <section className="hero">
      <div className="hero-badge">{current?.flag || "\u{1F1EE}\u{1F1F3}"} Built for {demonym} Passport Holders</div>
      <h1>Your Visa, Assured.<br />Or Your Money Back.</h1>
      <p>
        We handle your entire e-Visa application. Expert-verified, error-free, backed by our
        100% refund guarantee. Pay our fee only after approval.
      </p>
      <a href="#destinations" className="hero-cta">Explore Destinations →</a>
      <div className="hero-stats">
        <div><div className="hero-stat-num">{countryCount || "45"}+</div><div className="hero-stat-label">Countries</div></div>
        <div><div className="hero-stat-num">98%</div><div className="hero-stat-label">Approval Rate</div></div>
        <div><div className="hero-stat-num">100%</div><div className="hero-stat-label">Refund if Rejected</div></div>
      </div>
    </section>
  );
}
