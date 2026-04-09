"use client";

import { useState, useEffect } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import Link from "next/link";

export default function BlogPost({ params }) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resolvedSlug, setResolvedSlug] = useState(null);

  useEffect(() => {
    // params may be a Promise in Next.js 15
    Promise.resolve(params).then(p => setResolvedSlug(p.slug));
  }, [params]);

  useEffect(() => {
    if (!resolvedSlug) return;
    (async () => {
      try {
        const q = query(collection(db, "blogs"), where("slug", "==", resolvedSlug), where("published", "==", true));
        const snap = await getDocs(q);
        if (!snap.empty) {
          setPost({ id: snap.docs[0].id, ...snap.docs[0].data() });
        }
      } catch (e) { console.error("Blog fetch failed:", e); }
      setLoading(false);
    })();
  }, [resolvedSlug]);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", fontFamily: "var(--font-body)" }}>
      <div className="spinner dark" style={{ width: 28, height: 28 }} />
    </div>
  );

  if (!post) return (
    <div style={{ textAlign: "center", padding: "80px 32px", fontFamily: "var(--font-body)" }}>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28 }}>Post not found</h1>
      <p style={{ color: "var(--ink-muted)", margin: "12px 0 24px" }}>This article may have been removed or the link is incorrect.</p>
      <Link href="/" className="btn-primary" style={{ textDecoration: "none" }}>← Back to Home</Link>
    </div>
  );

  return (
    <div style={{ fontFamily: "var(--font-body)" }}>
      <nav className="nav">
        <Link href="/" style={{ textDecoration: "none" }}>
          <div className="nav-logo">Visa<span>Bridge</span></div>
        </Link>
      </nav>

      {post.coverImage && (
        <div style={{ height: 300, background: `linear-gradient(rgba(15,23,41,.4), rgba(15,23,41,.6)), url(${post.coverImage}) center/cover`, display: "flex", alignItems: "flex-end" }}>
          <div style={{ maxWidth: 740, margin: "0 auto", padding: "40px 32px", width: "100%" }}>
            {post.country && <span style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,.8)", textTransform: "uppercase", letterSpacing: ".5px" }}>{post.country}</span>}
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(24px, 4vw, 36px)", color: "#fff", marginTop: 8 }}>{post.title}</h1>
          </div>
        </div>
      )}

      <article style={{ maxWidth: 740, margin: "0 auto", padding: "40px 32px" }}>
        {!post.coverImage && (
          <>
            {post.country && <span style={{ fontSize: 12, fontWeight: 600, color: "var(--accent-vivid)", textTransform: "uppercase", letterSpacing: ".5px" }}>{post.country}</span>}
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(24px, 4vw, 36px)", margin: "8px 0 16px" }}>{post.title}</h1>
          </>
        )}

        <div style={{ display: "flex", gap: 16, fontSize: 13, color: "var(--ink-muted)", marginBottom: 32, borderBottom: "1px solid var(--border)", paddingBottom: 16 }}>
          {post.author && <span>By {post.author}</span>}
          {post.createdAt && <span>{new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>}
          {post.readTime && <span>{post.readTime} min read</span>}
        </div>

        <div
          style={{ fontSize: 15, lineHeight: 1.8, color: "var(--ink-soft)" }}
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        <div style={{ marginTop: 48, padding: "24px", background: "var(--surface-sunken)", borderRadius: "var(--radius-lg)", textAlign: "center" }}>
          <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 12 }}>Ready to apply for your {post.country || ""} visa?</p>
          <Link href="/" className="btn-primary" style={{ textDecoration: "none" }}>Apply Now — Money-Back Guarantee →</Link>
        </div>
      </article>

      <footer className="footer">
        © 2026 VisaBridge · For Indian Passport Holders
      </footer>
    </div>
  );
}
