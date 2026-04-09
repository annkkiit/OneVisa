"use client";

import { useState, useEffect, useRef } from "react";
import { doc, getDoc, collection, addDoc } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import Link from "next/link";

// ─── Score Engine ──────────────────────────────────────────────────────────
function evaluateQuestion(q, answer) {
  if (q.type === "date" && q.evaluator) {
    const inputDate = new Date(answer);
    if (isNaN(inputDate)) return { score: 0, label: "Invalid date", detail: "Please enter a valid date." };
    const now = new Date();
    let diff;
    if (q.evaluator === "months_from_now") {
      diff = (inputDate.getFullYear() - now.getFullYear()) * 12 + (inputDate.getMonth() - now.getMonth());
    } else if (q.evaluator === "days_from_now") {
      diff = Math.floor((inputDate - now) / (1000 * 60 * 60 * 24));
    }
    for (const t of q.thresholds) {
      const above = t.min === undefined || diff >= t.min;
      const below = t.max === undefined || diff < t.max;
      if (above && below) return { score: t.score, label: t.label, detail: t.detail };
    }
    return { score: 0, label: "Out of range", detail: "" };
  }
  if (q.type === "select") {
    const idx = q.options.indexOf(answer);
    if (idx === -1) return { score: 0, label: "", detail: "" };
    return { score: q.scores[idx], label: q.labels[idx], detail: q.details[idx] };
  }
  return { score: 0, label: "", detail: "" };
}

function computeOverall(results, questions) {
  let totalWeight = 0, weightedSum = 0, hasZero = false;
  questions.forEach((q, i) => {
    const w = q.weight || 1;
    totalWeight += w;
    weightedSum += (results[i]?.score || 0) * w;
    if (results[i]?.score === 0) hasZero = true;
  });
  const avg = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
  return { score: hasZero ? Math.min(avg, 59) : avg, forcedLow: hasZero };
}

function getBand(score, bands) {
  for (const b of bands) {
    const above = b.min === undefined || score >= b.min;
    const below = b.max === undefined || score < b.max;
    if (above && below) return b;
  }
  return bands[bands.length - 1];
}

function interpolate(str, vars) {
  if (!str) return "";
  return str.replace(/\{(\w+)\}/g, (_, key) => vars[key] || "");
}

// ─── Score Color ───────────────────────────────────────────────────────────
function scoreColor(score) {
  if (score >= 80) return "#10b981";
  if (score >= 50) return "#f59e0b";
  return "#ef4444";
}

// ─── Main Component ────────────────────────────────────────────────────────
export default function CalculatorPage({ params }) {
  const [slug, setSlug] = useState(null);
  const [country, setCountry] = useState(null);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [results, setResults] = useState([]);
  const [done, setDone] = useState(false);
  const [leadForm, setLeadForm] = useState({ name: "", email: "", phone: "", travelDate: "" });
  const [leadSaved, setLeadSaved] = useState(false);
  const questionRef = useRef(null);

  useEffect(() => { Promise.resolve(params).then(p => setSlug(p.country)); }, [params]);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      try {
        const snap = await getDoc(doc(db, "Countries", slug));
        if (snap.exists()) {
          const data = { id: snap.id, ...snap.data() };
          setCountry(data);
          if (data.calculatorConfig?.enabled) {
            setConfig(data.calculatorConfig);
            setAnswers(new Array(data.calculatorConfig.questions.length).fill(null));
            setResults(new Array(data.calculatorConfig.questions.length).fill(null));
          }
        }
      } catch (e) { console.error("Failed to load country:", e); }
      setLoading(false);
    })();
  }, [slug]);

  const vars = {
    country: country?.name || "",
    processingDays: country?.processingDays || "3-5",
    photoSpec: country?.photoSpec || "passport-size photo, white background, front-facing",
  };

  const handleAnswer = (answer) => {
    const q = config.questions[currentQ];
    const result = evaluateQuestion(q, answer);
    result.detail = interpolate(result.detail, vars);

    const newAnswers = [...answers]; newAnswers[currentQ] = answer;
    const newResults = [...results]; newResults[currentQ] = result;
    setAnswers(newAnswers);
    setResults(newResults);

    // Advance immediately — no in-between feedback
    if (currentQ < config.questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      setDone(true);
    }
  };

  const saveLead = async (source) => {
    try {
      const overall = computeOverall(results, config.questions);
      await addDoc(collection(db, "leads"), {
        source,
        countryId: slug,
        countryName: country?.name,
        calculatorScore: overall.score,
        answers: answers.map((a, i) => ({ questionId: config.questions[i].id, answer: a, score: results[i]?.score })),
        ...leadForm,
        createdAt: new Date().toISOString(),
      });
      setLeadSaved(true);
    } catch (e) { console.error("Lead save failed:", e); }
  };

  // ─── Loading / Not Found ────────
  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
      <div className="spinner dark" style={{ width: 28, height: 28 }} />
    </div>
  );

  if (!country || !config) return (
    <div style={{ textAlign: "center", padding: "80px 20px", fontFamily: "var(--font)" }}>
      <nav className="nav"><Link href="/" style={{ textDecoration: "none" }}><div className="nav-logo">One<span>Visa</span></div></Link></nav>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginTop: 40 }}>Calculator coming soon</h1>
      <p style={{ color: "var(--ink-muted)", margin: "12px 0 24px" }}>We're preparing the approval calculator for this country.</p>
      <Link href="/" className="btn-primary" style={{ textDecoration: "none" }}>← Back to Home</Link>
    </div>
  );

  const overall = done ? computeOverall(results, config.questions) : null;
  const band = overall ? getBand(overall.score, config.resultBands) : null;
  const questions = config.questions;
  const progress = done ? 100 : Math.round((currentQ / questions.length) * 100);

  // ─── Structured Data ────────
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      { "@type": "Question", name: `What are the requirements for ${country.name} eVisa for Indians?`, acceptedAnswer: { "@type": "Answer", text: (country.requirements || []).join(", ") || `Valid passport, photo, and supporting documents.` } },
      { "@type": "Question", name: `How long does ${country.name} eVisa take to process?`, acceptedAnswer: { "@type": "Answer", text: `Standard processing takes ${country.processingDays || "3-5"} business days.` } },
      { "@type": "Question", name: `How much does ${country.name} eVisa cost for Indian passport holders?`, acceptedAnswer: { "@type": "Answer", text: `Government fee is $${country.govFee || 0} ${country.currency || "USD"}. OneVisa service fee of ₹500 is charged only after visa approval.` } },
    ],
  };

  return (
    <div style={{ fontFamily: "var(--font)", color: "var(--ink)", background: "var(--surface)", minHeight: "100vh" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Nav */}
      <nav className="nav">
        <Link href="/" style={{ textDecoration: "none" }}><div className="nav-logo">One<span>Visa</span></div></Link>
        <Link href="/" className="nav-btn" style={{ textDecoration: "none" }}>Destinations</Link>
      </nav>

      {/* Progress bar */}
      <div style={{ height: 3, background: "var(--border)" }}>
        <div style={{ height: "100%", width: `${progress}%`, background: "var(--accent-vivid)", transition: "width 400ms ease", borderRadius: "0 2px 2px 0" }} />
      </div>

      <div style={{ maxWidth: 600, margin: "0 auto", padding: "32px 20px" }}>

        {/* SEO intro — only before first answer */}
        {!done && currentQ === 0 && !results[0] && (
          <div style={{ marginBottom: 32, animation: "fadeUp 400ms ease-out" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--accent-vivid)", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 8 }}>
              {country.flag} {country.name}
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px", lineHeight: 1.2, marginBottom: 12 }}>
              {country.name} Visa Approval Calculator for Indian Passport Holders
            </h1>
            <p style={{ fontSize: 15, color: "var(--ink-muted)", lineHeight: 1.6 }}>
              Check your chances of getting a {country.name} eVisa approved before you apply. This calculator checks your passport validity, travel timeline, and document readiness against {country.name}'s actual requirements for Indian citizens.
            </p>
          </div>
        )}

        {/* ─── Questions Flow ─── */}
        {!done && (
          <div ref={questionRef} style={{ animation: "fadeUp 300ms ease-out" }} key={currentQ}>
            <QuestionCard
              question={questions[currentQ]}
              questionNum={currentQ + 1}
              totalQuestions={questions.length}
              onAnswer={handleAnswer}
            />
          </div>
        )}

        {/* ─── Result Screen ─── */}
        {done && overall && band && (
          <div style={{ animation: "fadeUp 500ms ease-out" }}>
            {/* Score gauge */}
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <div style={{
                width: 120, height: 120, borderRadius: "50%", margin: "0 auto 16px",
                border: `6px solid ${band.color}`, display: "flex", alignItems: "center", justifyContent: "center",
                flexDirection: "column", animation: "scaleIn 500ms ease-out",
              }}>
                <div style={{ fontSize: 36, fontWeight: 800, color: band.color }}>{overall.score}</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-muted)" }}>/ 100</div>
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: band.color, marginBottom: 8 }}>
                {band.label} Chance of Approval
              </div>
              <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.6, maxWidth: 480, margin: "0 auto" }}>
                {interpolate(band.message, vars)}
              </p>
            </div>

            {/* Per-question breakdown */}
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Detailed Breakdown</div>
              {questions.map((q, i) => {
                const r = results[i];
                if (!r) return null;
                const isWarning = r.score < 60;
                return (
                  <div key={q.id} style={{
                    padding: "14px 16px", marginBottom: 8, borderRadius: "var(--radius-lg)",
                    background: isWarning ? "#fef2f2" : "var(--surface-raised)",
                    border: `1px solid ${isWarning ? "#fecaca" : "var(--border)"}`,
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{q.question}</div>
                      <div style={{
                        fontSize: 11, fontWeight: 700, padding: "2px 10px", borderRadius: 999,
                        background: `${scoreColor(r.score)}18`, color: scoreColor(r.score),
                      }}>{r.label}</div>
                    </div>
                    <div style={{ fontSize: 13, color: "var(--ink-muted)", lineHeight: 1.5 }}>
                      {r.detail}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* CTA */}
            {overall.score >= 85 && (
              <div style={{ textAlign: "center", padding: 24, background: "var(--success-soft)", borderRadius: "var(--radius-xl)", marginBottom: 24 }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#065f46", marginBottom: 12 }}>Ready to apply?</div>
                <Link href="/" className="btn-primary" style={{ textDecoration: "none", background: "var(--success)" }}>
                  Start Your {country.name} eVisa Application →
                </Link>
              </div>
            )}

            {overall.score >= 60 && overall.score < 85 && !leadSaved && (
              <LeadCaptureForm
                title="We can help fix the flagged issues"
                subtitle="Enter your details and we'll review your case before you apply."
                leadForm={leadForm}
                setLeadForm={setLeadForm}
                onSubmit={() => saveLead("calculator")}
                countryName={country.name}
              />
            )}

            {overall.score < 60 && !leadSaved && (
              <LeadCaptureForm
                title="Don't apply yet. You'll likely be rejected."
                subtitle="Let us review your situation for free. We'll tell you exactly what to fix."
                leadForm={leadForm}
                setLeadForm={setLeadForm}
                onSubmit={() => saveLead("calculator_low")}
                countryName={country.name}
              />
            )}

            {leadSaved && (
              <div style={{ textAlign: "center", padding: 24, background: "var(--success-soft)", borderRadius: "var(--radius-xl)", marginBottom: 24 }}>
                <div style={{ fontSize: 20, marginBottom: 8 }}>✓</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: "#065f46" }}>We've got your details. Our team will reach out shortly.</div>
              </div>
            )}

            {/* Country info summary */}
            <div style={{ padding: 20, background: "var(--surface-raised)", border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", marginTop: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ fontSize: 36 }}>{country.flag}</div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{country.name} eVisa</div>
                  <div style={{ fontSize: 13, color: "var(--ink-muted)" }}>{country.visaType || "e-Visa"} · {country.entryType}</div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, fontSize: 13 }}>
                <div><span style={{ color: "var(--ink-muted)" }}>Processing:</span> <strong>{country.processingDays} days</strong></div>
                <div><span style={{ color: "var(--ink-muted)" }}>Max Stay:</span> <strong>{country.maxStay}</strong></div>
                <div><span style={{ color: "var(--ink-muted)" }}>Govt Fee:</span> <strong>${country.govFee} {country.currency}</strong></div>
                <div><span style={{ color: "var(--ink-muted)" }}>Service Fee:</span> <strong>₹{country.serviceFee || 500}</strong></div>
              </div>
            </div>

            {/* Expert nudge */}
            <div style={{
              marginTop: 24, padding: "18px 20px", borderRadius: "var(--radius-xl)",
              background: "#f0fdf4", border: "1px solid #bbf7d0",
              display: "flex", alignItems: "center", gap: 14,
            }}>
              <div style={{ fontSize: 32, flexShrink: 0 }}>👨‍💼</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#065f46", marginBottom: 2 }}>Need help? Talk to a visa expert</div>
                <div style={{ fontSize: 13, color: "#047857", lineHeight: 1.4 }}>Our team has processed 1000+ applications. Get free guidance on your {country.name} visa.</div>
              </div>
              <a href={`https://wa.me/918448555475?text=Hi%2C%20I%20used%20the%20${encodeURIComponent(country.name)}%20visa%20calculator%20and%20scored%20${overall.score}%25.%20Can%20you%20help%3F`}
                target="_blank" rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "center", gap: 6, flexShrink: 0,
                  padding: "10px 18px", borderRadius: "var(--radius)",
                  background: "#25D366", color: "#fff", textDecoration: "none",
                  fontWeight: 600, fontSize: 13, whiteSpace: "nowrap",
                }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
                Chat Now
              </a>
            </div>
          </div>
        )}
      </div>

      <footer className="footer" style={{ marginTop: 48 }}>© 2026 OneVisa · For Indian Passport Holders</footer>
    </div>
  );
}

// ─── Question Card ─────────────────────────────────────────────────────────
function QuestionCard({ question, questionNum, totalQuestions, onAnswer }) {
  const [dateVal, setDateVal] = useState("");
  const q = question;

  return (
    <div style={{ padding: "24px 0" }}>
      <div style={{ fontSize: 12, color: "var(--ink-muted)", marginBottom: 16, fontWeight: 500 }}>
        Question {questionNum} of {totalQuestions}
      </div>
      <h2 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.3px", marginBottom: 24, lineHeight: 1.3 }}>
        {q.question}
      </h2>

      {q.type === "date" && (
        <div>
          <input
            type="date"
            className="field-input"
            value={dateVal}
            onChange={e => setDateVal(e.target.value)}
            style={{ fontSize: 18, padding: "16px", marginBottom: 16 }}
          />
          <button
            className="btn-primary"
            onClick={() => dateVal && onAnswer(dateVal)}
            disabled={!dateVal}
            style={{ width: "100%", justifyContent: "center", padding: 16, fontSize: 16 }}
          >
            Continue →
          </button>
        </div>
      )}

      {q.type === "select" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {q.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => onAnswer(opt)}
              style={{
                width: "100%", padding: "16px 20px", borderRadius: "var(--radius-lg)",
                border: "1px solid var(--border)", background: "var(--surface-raised)",
                fontFamily: "var(--font)", fontSize: 15, fontWeight: 500, color: "var(--ink)",
                cursor: "pointer", textAlign: "left", transition: "all 150ms ease",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent-vivid)"; e.currentTarget.style.background = "#f0f4ff"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "var(--surface-raised)"; }}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Lead Capture Form ─────────────────────────────────────────────────────
function LeadCaptureForm({ title, subtitle, leadForm, setLeadForm, onSubmit, countryName }) {
  return (
    <div style={{ padding: 24, background: "var(--surface-raised)", border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", marginBottom: 24 }}>
      <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 16, lineHeight: 1.5 }}>{subtitle}</div>
      <div className="field-group">
        <input className="field-input" placeholder="Your name" value={leadForm.name} onChange={e => setLeadForm(p => ({ ...p, name: e.target.value }))} />
      </div>
      <div className="field-group">
        <input className="field-input" type="tel" placeholder="Phone (+91 ...)" value={leadForm.phone} onChange={e => setLeadForm(p => ({ ...p, phone: e.target.value }))} />
      </div>
      <div className="field-group">
        <input className="field-input" type="email" placeholder="Email (optional)" value={leadForm.email} onChange={e => setLeadForm(p => ({ ...p, email: e.target.value }))} />
      </div>
      <button className="btn-primary" onClick={onSubmit} disabled={!leadForm.name || !leadForm.phone}
        style={{ width: "100%", justifyContent: "center", padding: 14 }}>
        Get Free Review →
      </button>
    </div>
  );
}
