"use client";

import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import Link from "next/link";

export default function CalculatorPicker() {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDocs(collection(db, "Countries"));
        const docs = snap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(c => c.active !== false && c.calculatorConfig?.enabled)
          .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
        setCountries(docs);
      } catch (e) { console.warn("Failed to load countries:", e); }
      setLoading(false);
    })();
  }, []);

  const filtered = search
    ? countries.filter(c => c.name?.toLowerCase().includes(search.toLowerCase()) || c.region?.toLowerCase().includes(search.toLowerCase()))
    : countries;

  return (
    <div style={{ fontFamily: "var(--font)", color: "var(--ink)", background: "var(--surface)", minHeight: "100vh" }}>
      <nav className="nav">
        <Link href="/" style={{ textDecoration: "none" }}><div className="nav-logo">One<span>Visa</span></div></Link>
        <Link href="/" className="nav-btn" style={{ textDecoration: "none" }}>Destinations</Link>
      </nav>

      <div style={{ maxWidth: 640, margin: "0 auto", padding: "40px 20px" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🧮</div>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 8 }}>
            Visa Approval Calculator
          </h1>
          <p style={{ fontSize: 15, color: "var(--ink-muted)", lineHeight: 1.6 }}>
            Select your destination to check your visa approval chances. Takes 2 minutes, no sign-up required.
          </p>
        </div>

        <div style={{ marginBottom: 24 }}>
          <input
            className="field-input"
            type="text"
            placeholder="Search country..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ fontSize: 16, padding: "14px 18px" }}
          />
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 40 }}><div className="spinner dark" style={{ width: 24, height: 24, margin: "0 auto" }} /></div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--ink-muted)" }}>
            {search ? "No countries match your search." : "No calculators available yet."}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {filtered.map(c => (
              <Link
                key={c.id}
                href={`/calculator/${c.id}`}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "16px 18px", borderRadius: "var(--radius-lg)",
                  background: "var(--surface-raised)", border: "1px solid var(--border)",
                  textDecoration: "none", color: "var(--ink)",
                  transition: "all 150ms ease",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent-vivid)"; e.currentTarget.style.boxShadow = "var(--shadow-sm)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.boxShadow = "none"; }}
              >
                <span style={{ fontSize: 28, flexShrink: 0 }}>{c.flag}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>{c.region}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <footer className="footer">© 2026 OneVisa · For Indian Passport Holders</footer>
    </div>
  );
}
