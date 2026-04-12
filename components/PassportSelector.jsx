"use client";

import { useState, useRef, useEffect } from "react";
import { useSourceCountry } from "../lib/SourceCountryContext";

export default function PassportSelector({ compact = false }) {
  const { current, sourceCountries, setPassport } = useSourceCountry();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (!current || sourceCountries.length <= 1) return null;

  return (
    <div ref={ref} style={{ position: "relative", zIndex: 110 }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: compact ? "6px 10px" : "8px 14px",
          borderRadius: "var(--radius)",
          border: "1px solid var(--border)",
          background: "var(--surface-raised)",
          fontFamily: "var(--font)",
          fontSize: compact ? 12 : 13,
          fontWeight: 500,
          color: "var(--ink)",
          cursor: "pointer",
          transition: "all 150ms",
          whiteSpace: "nowrap",
        }}
        aria-label="Select your passport nationality"
      >
        <span style={{ fontSize: compact ? 14 : 16 }}>{current.flag}</span>
        {!compact && <span>{current.name}</span>}
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ opacity: 0.5 }}>
          <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", right: 0,
          background: "var(--surface-raised)", border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-lg)",
          minWidth: 200, overflow: "hidden",
          animation: "fadeUp 150ms ease-out",
        }}>
          <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--border)", fontSize: 11, fontWeight: 600, color: "var(--ink-muted)", textTransform: "uppercase", letterSpacing: ".5px" }}>
            Select your passport
          </div>
          {sourceCountries.map(sc => (
            <button
              key={sc.code}
              onClick={() => { setPassport(sc.code); setOpen(false); }}
              style={{
                display: "flex", alignItems: "center", gap: 10, width: "100%",
                padding: "10px 14px", border: "none",
                background: sc.code === current.code ? "var(--surface-sunken)" : "transparent",
                fontFamily: "var(--font)", fontSize: 13, color: "var(--ink)",
                cursor: "pointer", textAlign: "left",
                transition: "background 100ms",
              }}
              onMouseEnter={e => { if (sc.code !== current.code) e.currentTarget.style.background = "var(--surface-sunken)"; }}
              onMouseLeave={e => { if (sc.code !== current.code) e.currentTarget.style.background = "transparent"; }}
            >
              <span style={{ fontSize: 18 }}>{sc.flag}</span>
              <div>
                <div style={{ fontWeight: sc.code === current.code ? 600 : 400 }}>{sc.name}</div>
                <div style={{ fontSize: 11, color: "var(--ink-muted)" }}>{sc.demonym} Passport</div>
              </div>
              {sc.code === current.code && (
                <span style={{ marginLeft: "auto", color: "var(--accent-vivid)", fontSize: 14 }}>✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
