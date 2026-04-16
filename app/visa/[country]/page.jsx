"use client";

import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import Link from "next/link";
import "../visa.css";

const INR_PER_USD = 85;
const SERVICE_FEE = 500;

function safe(val, fallback) { return val != null ? val : fallback; }

export default function VisaDetailPage({ params }) {
  const [slug, setSlug] = useState(null);
  const [country, setCountry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.resolve(params).then(p => {
      if (p && p.country) setSlug(p.country);
      else setLoading(false);
    });
  }, [params]);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      try {
        const snap = await getDoc(doc(db, "Countries", slug));
        if (snap.exists()) {
          setCountry({ id: snap.id, ...snap.data() });
        }
      } catch (e) {
        console.error("Failed to load country:", e);
        setError(e.message);
      }
      setLoading(false);
    })();
  }, [slug]);

  if (loading) {
    return (
      <div className="visa-page" style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
        <div className="spinner dark" style={{ width: 28, height: 28 }} />
      </div>
    );
  }

  if (error || !country) {
    return (
      <div className="visa-page">
        <nav className="nav">
          <Link href="/" style={{ textDecoration: "none" }}><div className="nav-logo">One<span>Visa</span></div></Link>
        </nav>
        <div style={{ textAlign: "center", padding: "80px 24px" }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>
            {error ? "Failed to load" : "Country not found"}
          </h1>
          {error && <p style={{ color: "var(--ink-muted)", marginBottom: 24, fontSize: 14 }}>{error}</p>}
          <Link href="/" className="btn-primary" style={{ textDecoration: "none" }}>← Back to Home</Link>
        </div>
      </div>
    );
  }

  // All values with safe fallbacks
  const name = safe(country.name, "Unknown");
  const flag = safe(country.flag, "🌍");
  const visaType = safe(country.visaType, "e-Visa");
  const entryType = safe(country.entryType, "Single Entry");
  const maxStay = safe(country.maxStay, "30 days");
  const validFor = safe(country.validFor, maxStay);
  const processingDays = safe(country.processingDays, "3-5");
  const govFee = Number(country.govFee) || 0;
  const currency = safe(country.currency, "USD");
  const govFeeINR = Math.round(govFee * INR_PER_USD);
  const requirements = Array.isArray(country.requirements) ? country.requirements : [];
  const portsOfEntry = Array.isArray(country.portsOfEntry) ? country.portsOfEntry : [];
  const travelAdvisory = country.travelAdvisory || null;
  const embassyContact = country.embassyContact || null;

  const steps = [
    { title: "Choose your visa type", desc: "Select " + entryType + " for " + name + ". We show you exact fees and processing time upfront." },
    { title: "Upload your documents", desc: "Scan your passport front and back pages, upload a recent passport-size photo. Takes 2 minutes." },
    { title: "Fill in your details", desc: "Enter personal info, travel dates, accommodation. We pre-fill what we can from your passport." },
    { title: "Pay the government fee", desc: "Pay \u20B9" + govFeeINR.toLocaleString("en-IN") + " ($" + govFee + ") via UPI, card, or net banking. Our \u20B9" + SERVICE_FEE + " fee is charged only after approval." },
    { title: "We verify and submit", desc: "Our team reviews for errors, fixes formatting, and submits to the government portal within 24 hours." },
    { title: "Get your visa", desc: "Receive your approved " + visaType + " by email in " + processingDays + " business days. Print it and carry it while travelling." },
  ];

  const faqs = [
    {
      q: "How long does it take to get a " + name + " visa?",
      a: "Standard processing takes " + processingDays + " business days. We recommend applying at least 2 weeks before your travel date."
    },
    {
      q: "What documents do I need?",
      a: requirements.length > 0 ? requirements.join(". ") + "." : "A valid passport (6+ months), recent photo, return ticket, and accommodation proof."
    },
    {
      q: "How much does a " + name + " visa cost?",
      a: "Government fee is $" + govFee + " " + currency + " (~\u20B9" + govFeeINR.toLocaleString("en-IN") + "), paid at application. Our \u20B9" + SERVICE_FEE + " service fee is charged only after approval."
    },
    {
      q: "What if my visa gets rejected?",
      a: "If rejected due to our error, we refund the full government fee. Rejections due to personal eligibility are not refundable as the government retains the fee."
    },
    {
      q: "Can I cancel my application?",
      a: "Yes, if we haven't submitted it yet (within 2-4 hours of payment). After submission, it depends on the country's policy."
    },
    {
      q: "Do I need to visit an embassy?",
      a: visaType.toLowerCase().includes("e-visa") || visaType.toLowerCase().includes("eta")
        ? "No. The " + name + " " + visaType + " is processed entirely online. No embassy visit needed."
        : "It depends on the visa type. Contact us for details."
    },
  ];

  return (
    <div className="visa-page">
      <nav className="nav">
        <Link href="/" style={{ textDecoration: "none" }}><div className="nav-logo">One<span>Visa</span></div></Link>
        <div className="nav-links">
          <Link href="/" className="nav-btn" style={{ textDecoration: "none" }}>All Destinations</Link>
          <Link href={"/calculator/" + slug} className="nav-btn" style={{ textDecoration: "none" }}>Check Approval</Link>
        </div>
      </nav>

      <section className="visa-hero">
        <div className="visa-hero-inner">
          <div className="visa-hero-flag">{flag}</div>
          <h1>{name} {visaType} for Indian Citizens</h1>
          <div className="visa-hero-sub">
            Apply online in 5 minutes. Expert-verified. Money-back guarantee if rejected due to our error.
          </div>
          <div className="visa-hero-stats">
            <div className="visa-hero-stat">
              <div className="visa-hero-stat-val">{processingDays}</div>
              <div className="visa-hero-stat-label">Processing Days</div>
            </div>
            <div className="visa-hero-stat">
              <div className="visa-hero-stat-val">{maxStay}</div>
              <div className="visa-hero-stat-label">Max Stay</div>
            </div>
            <div className="visa-hero-stat">
              <div className="visa-hero-stat-val">{"\u20B9"}{govFeeINR > 0 ? govFeeINR.toLocaleString("en-IN") : "0"}</div>
              <div className="visa-hero-stat-label">Govt Fee</div>
            </div>
            <div className="visa-hero-stat">
              <div className="visa-hero-stat-val">98%</div>
              <div className="visa-hero-stat-label">Approval Rate</div>
            </div>
          </div>
        </div>
      </section>

      <div className="visa-body">
        <div className="visa-quick">
          <div className="visa-quick-item"><div className="visa-quick-icon">📋</div><div className="visa-quick-val">{visaType}</div><div className="visa-quick-label">Visa Type</div></div>
          <div className="visa-quick-item"><div className="visa-quick-icon">🚪</div><div className="visa-quick-val">{entryType}</div><div className="visa-quick-label">Entry Type</div></div>
          <div className="visa-quick-item"><div className="visa-quick-icon">📅</div><div className="visa-quick-val">{validFor}</div><div className="visa-quick-label">Valid For</div></div>
          <div className="visa-quick-item"><div className="visa-quick-icon">🛡️</div><div className="visa-quick-val">100%</div><div className="visa-quick-label">Money Back</div></div>
        </div>

        <div className="visa-trust">
          <div className="visa-trust-item"><div className="visa-trust-icon">⚡</div><div className="visa-trust-text">Expert Verified</div></div>
          <div className="visa-trust-item"><div className="visa-trust-icon">🔒</div><div className="visa-trust-text">Bank-Grade Security</div></div>
          <div className="visa-trust-item"><div className="visa-trust-icon">💬</div><div className="visa-trust-text">WhatsApp Support</div></div>
          <div className="visa-trust-item"><div className="visa-trust-icon">🛡️</div><div className="visa-trust-text">Refund Guarantee</div></div>
        </div>

        <div className="visa-section">
          <div className="visa-section-title"><span>📝</span> How to Get Your {name} Visa</div>
          <div className="visa-steps">
            {steps.map(function(s, i) {
              return (
                <div className="visa-step" key={i}>
                  <div className="visa-step-num">{i + 1}</div>
                  <div className="visa-step-content">
                    <h4>{s.title}</h4>
                    <p>{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {requirements.length > 0 && (
          <div className="visa-section">
            <div className="visa-section-title"><span>📄</span> Documents Required</div>
            <ul className="visa-checklist">
              {requirements.map(function(r, i) {
                return <li key={i}><span className="visa-check">✓</span>{r}</li>;
              })}
            </ul>
          </div>
        )}

        <div className="visa-section">
          <div className="visa-section-title"><span>💰</span> Pricing</div>
          <div className="visa-pricing">
            <div className="visa-pricing-header">
              <div className="visa-pricing-title">{flag} {name} {visaType}</div>
              <div className="visa-pricing-badge">{entryType}</div>
            </div>
            <div className="visa-pricing-body">
              <div className="visa-pricing-row">
                <span>Government Fee (pay now)</span>
                <strong>{"\u20B9"}{govFeeINR.toLocaleString("en-IN")}</strong>
              </div>
              <div className="visa-pricing-row" style={{ color: "var(--ink-muted)" }}>
                <span>Govt fee in {currency}</span>
                <span>${govFee}</span>
              </div>
              <div className="visa-pricing-row" style={{ color: "var(--ink-muted)" }}>
                <span>OneVisa Service Fee (after approval)</span>
                <span>{"\u20B9"}{SERVICE_FEE}</span>
              </div>
              <div className="visa-pricing-row total">
                <span>Pay Now</span>
                <span>{"\u20B9"}{govFeeINR.toLocaleString("en-IN")}</span>
              </div>
              <div className="visa-pricing-note">
                💡 You only pay {"\u20B9"}{SERVICE_FEE} after your visa is approved. If rejected due to our error, full refund of government fee.
              </div>
            </div>
          </div>
        </div>

        {portsOfEntry.length > 0 && (
          <div className="visa-section">
            <div className="visa-section-title"><span>✈️</span> Accepted Entry Points</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {portsOfEntry.map(function(p, i) {
                return <span key={i} style={{ fontSize: 13, padding: "6px 14px", borderRadius: 999, background: "var(--surface-sunken)", border: "1px solid var(--border)", color: "var(--ink-soft)" }}>{p}</span>;
              })}
            </div>
          </div>
        )}

        {travelAdvisory && (
          <div className="visa-section">
            <div style={{ padding: "16px 20px", borderRadius: "var(--radius-lg)", background: "#fffbeb", border: "1px solid #fde68a", fontSize: 13, color: "#92400e", lineHeight: 1.7 }}>
              <strong>Travel Advisory:</strong> {travelAdvisory}
            </div>
          </div>
        )}

        <div className="visa-section">
          <Link href={"/calculator/" + slug} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16,
            padding: "18px 24px", borderRadius: "var(--radius-xl)", textDecoration: "none",
            background: "linear-gradient(135deg, #192839, #305eff)", color: "#fff",
          }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>Will your visa get approved?</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,.65)", marginTop: 2 }}>Free approval calculator. Check before you apply.</div>
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, padding: "8px 18px", background: "rgba(255,255,255,.15)", borderRadius: 8, whiteSpace: "nowrap" }}>Check Now →</span>
          </Link>
        </div>

        <div className="visa-section">
          <div className="visa-section-title"><span>❓</span> Frequently Asked Questions</div>
          <div className="visa-faq">
            {faqs.map(function(f, i) {
              return (
                <details className="visa-faq-item" key={i}>
                  <summary className="visa-faq-q">{f.q} <span style={{ fontSize: 18, color: "var(--ink-muted)" }}>+</span></summary>
                  <div className="visa-faq-a">{f.a}</div>
                </details>
              );
            })}
          </div>
        </div>

        {embassyContact && (
          <div className="visa-section">
            <div style={{ padding: "14px 20px", borderRadius: "var(--radius-lg)", background: "var(--surface-sunken)", fontSize: 13, color: "var(--ink-muted)" }}>
              <strong style={{ color: "var(--ink-soft)" }}>Embassy Contact:</strong> {embassyContact}
            </div>
          </div>
        )}
      </div>

      <div className="visa-sticky-cta">
        <div className="visa-sticky-price">
          <strong>{"\u20B9"}{govFeeINR.toLocaleString("en-IN")}</strong> govt fee
        </div>
        <Link href="/" className="btn-primary" style={{ textDecoration: "none", padding: "12px 28px", fontSize: 15 }}>
          Apply for {name} Visa →
        </Link>
        <a href={"https://wa.me/918448555475?text=Hi%2C%20I%20want%20to%20apply%20for%20a%20" + encodeURIComponent(name) + "%20visa"}
          target="_blank" rel="noopener noreferrer"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, borderRadius: "var(--radius)", background: "#25D366", flexShrink: 0 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
        </a>
      </div>

      <footer className="footer" style={{ paddingBottom: 80 }}>© 2026 OneVisa. Not affiliated with any government.</footer>
    </div>
  );
}
