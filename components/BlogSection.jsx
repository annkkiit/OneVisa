"use client";

import { useState, useEffect } from "react";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";
import Link from "next/link";

export default function BlogSection() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "blogs"),
      where("published", "==", true),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, []);

  if (loading || posts.length === 0) return null;

  return (
    <div className="section">
      <h2 className="section-title">Travel Guides & Visa Tips</h2>
      <p className="section-sub">Expert advice to make your travel planning easier</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
        {posts.slice(0, 6).map(post => (
          <Link href={`/blog/${post.slug}`} key={post.id} style={{ textDecoration: "none", color: "inherit" }}>
            <article style={{
              background: "var(--surface-raised)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)", overflow: "hidden", transition: "all .25s", cursor: "pointer",
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "var(--shadow-md)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
            >
              {post.coverImage && (
                <div style={{ height: 180, background: `url(${post.coverImage}) center/cover`, borderBottom: "1px solid var(--border)" }} />
              )}
              <div style={{ padding: 20 }}>
                {post.country && (
                  <span style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px", color: "var(--accent-vivid)", marginBottom: 8, display: "block" }}>
                    {post.country}
                  </span>
                )}
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: 18, marginBottom: 8, lineHeight: 1.3 }}>{post.title}</h3>
                <p style={{ fontSize: 13, color: "var(--ink-muted)", lineHeight: 1.5, fontWeight: 300 }}>
                  {post.excerpt || post.content?.substring(0, 120) + "..."}
                </p>
                <div style={{ marginTop: 12, fontSize: 12, color: "var(--ink-muted)" }}>
                  {post.createdAt && new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  {post.readTime && ` · ${post.readTime} min read`}
                </div>
              </div>
            </article>
          </Link>
        ))}
      </div>
      {posts.length > 6 && (
        <div style={{ textAlign: "center", marginTop: 32 }}>
          <Link href="/blog" className="btn-secondary" style={{ textDecoration: "none" }}>View All Articles →</Link>
        </div>
      )}
    </div>
  );
}
