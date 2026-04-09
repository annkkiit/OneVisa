"use client";

import { useState, useEffect } from "react";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import Link from "next/link";

export default function BlogListPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const q = query(collection(db, "blogs"), where("published", "==", true), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, []);

  const countries = ["all", ...new Set(posts.map(p => p.country).filter(Boolean))];
  const filtered = filter === "all" ? posts : posts.filter(p => p.country === filter);

  return (
    <div style={{ fontFamily: "var(--font-body)" }}>
      <nav className="nav">
        <Link href="/" style={{ textDecoration: "none" }}>
          <div className="nav-logo">Visa<span>Bridge</span></div>
        </Link>
        <div className="nav-links">
          <Link href="/" className="nav-btn" style={{ textDecoration: "none" }}>Destinations</Link>
        </div>
      </nav>

      <div className="section" style={{ maxWidth: 900 }}>
        <h1 className="section-title">Travel Guides & Visa Tips</h1>
        <p className="section-sub">Expert advice to make your visa application and travel planning easier</p>

        {countries.length > 2 && (
          <div style={{ display: "flex", gap: 6, marginBottom: 24, flexWrap: "wrap" }}>
            {countries.map(c => (
              <button key={c} onClick={() => setFilter(c)} style={{
                fontFamily: "var(--font-body)", fontSize: 13, fontWeight: filter === c ? 600 : 400,
                padding: "6px 16px", borderRadius: 999,
                border: filter === c ? "1.5px solid var(--accent-vivid)" : "1.5px solid var(--border)",
                background: filter === c ? "var(--accent-vivid)" : "transparent",
                color: filter === c ? "white" : "var(--ink-soft)", cursor: "pointer", textTransform: "capitalize",
              }}>
                {c === "all" ? "All Countries" : c}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: 60 }}><div className="spinner dark" style={{ width: 28, height: 28, margin: "0 auto" }} /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <h3>No articles yet</h3>
            <p>Check back soon for travel guides and visa tips.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
            {filtered.map(post => (
              <Link href={`/blog/${post.slug}`} key={post.id} style={{ textDecoration: "none", color: "inherit" }}>
                <article style={{
                  background: "var(--surface-raised)", border: "1px solid var(--border)",
                  borderRadius: "var(--radius-lg)", overflow: "hidden", transition: "all .25s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "var(--shadow-md)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
                >
                  {post.coverImage && <div style={{ height: 180, background: `url(${post.coverImage}) center/cover` }} />}
                  <div style={{ padding: 20 }}>
                    {post.country && <span style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px", color: "var(--accent-vivid)", marginBottom: 8, display: "block" }}>{post.country}</span>}
                    <h3 style={{ fontFamily: "var(--font-display)", fontSize: 18, marginBottom: 8, lineHeight: 1.3 }}>{post.title}</h3>
                    <p style={{ fontSize: 13, color: "var(--ink-muted)", lineHeight: 1.5, fontWeight: 300 }}>{post.excerpt || post.content?.substring(0, 120) + "..."}</p>
                    <div style={{ marginTop: 12, fontSize: 12, color: "var(--ink-muted)" }}>
                      {post.createdAt && new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {post.readTime && ` · ${post.readTime} min read`}
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </div>

      <footer className="footer">© 2026 VisaBridge · For Indian Passport Holders</footer>
    </div>
  );
}
