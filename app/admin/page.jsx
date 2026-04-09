"use client";

import { useState, useEffect, useCallback } from "react";
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";
import { collection, query, orderBy, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth, db, googleProvider, storage } from "../../lib/firebase";

const ADMIN_EMAILS = []; // Add admin emails here — empty means any authenticated user can manage blogs
const STEPS_LABEL = { 0: "Personal Info", 1: "Travel Details", 2: "Documents", 3: "Review & Pay" };

function slugify(text) {
  return text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
}

export default function AdminCMS() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("abandoned"); // "blogs" | "abandoned"

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false); });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;
    const q1 = query(collection(db, "blogs"), orderBy("createdAt", "desc"));
    const unsub1 = onSnapshot(q1, (snap) => {
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const q2 = query(collection(db, "drafts"), orderBy("updatedAt", "desc"));
    const unsub2 = onSnapshot(q2, (snap) => {
      setDrafts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => { unsub1(); unsub2(); };
  }, [user]);

  const isAdmin = user && (ADMIN_EMAILS.length === 0 || ADMIN_EMAILS.includes(user.email));

  const handleSignIn = async () => {
    try { await signInWithPopup(auth, googleProvider); } catch (e) { console.error(e); }
  };

  const newPost = () => {
    setEditing({
      title: "", slug: "", country: "", excerpt: "", content: "",
      coverImage: "", author: user?.displayName || "", readTime: 5,
      published: false, tags: [],
    });
  };

  const savePost = async () => {
    if (!editing.title || !editing.slug) { alert("Title and slug are required."); return; }
    setSaving(true);
    try {
      const docId = editing.id || slugify(editing.slug);
      const data = {
        title: editing.title,
        slug: editing.slug,
        country: editing.country,
        excerpt: editing.excerpt,
        content: editing.content,
        coverImage: editing.coverImage,
        author: editing.author,
        readTime: Number(editing.readTime) || 5,
        published: editing.published,
        tags: editing.tags,
        updatedAt: new Date().toISOString(),
      };
      if (!editing.id) {
        data.createdAt = new Date().toISOString();
      }
      await setDoc(doc(db, "blogs", docId), data, { merge: true });
      setEditing(null);
    } catch (e) {
      console.error("Save failed:", e);
      alert("Failed to save. Check console.");
    }
    setSaving(false);
  };

  const deletePost = async (postId) => {
    if (!confirm("Delete this post permanently?")) return;
    try { await deleteDoc(doc(db, "blogs", postId)); } catch (e) { console.error(e); }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const path = `blog-covers/${Date.now()}_${file.name}`;
      const fileRef = storageRef(storage, path);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);
      setEditing(prev => ({ ...prev, coverImage: url }));
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Image upload failed.");
    }
  };

  if (loading) return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}><div className="spinner dark" style={{ width: 28, height: 28 }} /></div>;

  if (!user) return (
    <div style={{ fontFamily: "var(--font-body)", textAlign: "center", padding: "80px 32px" }}>
      <h1 style={{ fontFamily: "var(--font-display)", marginBottom: 16 }}>Blog CMS</h1>
      <p style={{ color: "var(--ink-muted)", marginBottom: 24 }}>Sign in to manage blog posts.</p>
      <button className="btn-primary" onClick={handleSignIn}>Sign in with Google</button>
    </div>
  );

  if (!isAdmin) return (
    <div style={{ fontFamily: "var(--font-body)", textAlign: "center", padding: "80px 32px" }}>
      <h1 style={{ fontFamily: "var(--font-display)" }}>Access Denied</h1>
      <p style={{ color: "var(--ink-muted)", marginTop: 12 }}>Your account ({user.email}) is not authorised to manage blogs.</p>
      <button className="btn-secondary" onClick={() => firebaseSignOut(auth)} style={{ marginTop: 24 }}>Sign Out</button>
    </div>
  );

  // ── Editor View ──
  if (editing) return (
    <div style={{ fontFamily: "var(--font-body)", maxWidth: 800, margin: "0 auto", padding: "32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 24 }}>{editing.id ? "Edit Post" : "New Post"}</h1>
        <button className="btn-secondary" onClick={() => setEditing(null)}>← Back to list</button>
      </div>

      <div className="field-group">
        <label className="field-label">Title *</label>
        <input className="field-input" value={editing.title} onChange={e => {
          const title = e.target.value;
          setEditing(prev => ({ ...prev, title, slug: prev.id ? prev.slug : slugify(title) }));
        }} placeholder="e.g. Complete Guide to Vietnam e-Visa for Indians" />
      </div>

      <div className="field-row">
        <div className="field-group">
          <label className="field-label">Slug *</label>
          <input className="field-input" value={editing.slug} onChange={e => setEditing(prev => ({ ...prev, slug: e.target.value }))} placeholder="vietnam-evisa-guide" />
        </div>
        <div className="field-group">
          <label className="field-label">Country</label>
          <input className="field-input" value={editing.country} onChange={e => setEditing(prev => ({ ...prev, country: e.target.value }))} placeholder="e.g. Vietnam" />
        </div>
      </div>

      <div className="field-row">
        <div className="field-group">
          <label className="field-label">Author</label>
          <input className="field-input" value={editing.author} onChange={e => setEditing(prev => ({ ...prev, author: e.target.value }))} />
        </div>
        <div className="field-group">
          <label className="field-label">Read Time (min)</label>
          <input className="field-input" type="number" value={editing.readTime} onChange={e => setEditing(prev => ({ ...prev, readTime: e.target.value }))} />
        </div>
      </div>

      <div className="field-group">
        <label className="field-label">Cover Image</label>
        {editing.coverImage && <img src={editing.coverImage} alt="" style={{ width: "100%", height: 200, objectFit: "cover", borderRadius: 10, marginBottom: 8 }} />}
        <input type="file" accept="image/*" onChange={handleCoverUpload} style={{ fontSize: 13 }} />
        <input className="field-input" value={editing.coverImage} onChange={e => setEditing(prev => ({ ...prev, coverImage: e.target.value }))} placeholder="Or paste image URL" style={{ marginTop: 8 }} />
      </div>

      <div className="field-group">
        <label className="field-label">Excerpt</label>
        <textarea className="field-input" rows={3} value={editing.excerpt} onChange={e => setEditing(prev => ({ ...prev, excerpt: e.target.value }))} placeholder="Short summary for cards and SEO..." style={{ resize: "vertical" }} />
      </div>

      <div className="field-group">
        <label className="field-label">Content (HTML)</label>
        <textarea className="field-input" rows={16} value={editing.content} onChange={e => setEditing(prev => ({ ...prev, content: e.target.value }))} placeholder="Write your article content here. HTML tags are supported: <h2>, <p>, <ul>, <li>, <strong>, <a>, etc." style={{ resize: "vertical", fontFamily: "monospace", fontSize: 13 }} />
      </div>

      <div className="field-group">
        <label className="field-label">Tags (comma-separated)</label>
        <input className="field-input" value={(editing.tags || []).join(", ")} onChange={e => setEditing(prev => ({ ...prev, tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean) }))} placeholder="visa-guide, travel-tips, budget" />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <input type="checkbox" id="published" checked={editing.published} onChange={e => setEditing(prev => ({ ...prev, published: e.target.checked }))} />
        <label htmlFor="published" style={{ fontSize: 14, fontWeight: 500 }}>Published (visible on website)</label>
      </div>

      <div style={{ display: "flex", gap: 12 }}>
        <button className="btn-primary" onClick={savePost} disabled={saving}>
          {saving ? "Saving..." : (editing.id ? "Update Post" : "Create Post")}
        </button>
        <button className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
      </div>
    </div>
  );

  // ── List View ──
  const timeSince = (dateStr) => {
    if (!dateStr) return "";
    const mins = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
    return `${Math.floor(mins / 1440)}d ago`;
  };

  return (
    <div style={{ fontFamily: "var(--font-body)", maxWidth: 900, margin: "0 auto", padding: "32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28 }}>Admin Panel</h1>
          <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 4 }}>Signed in as {user.email} · <button onClick={() => firebaseSignOut(auth)} style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer", fontSize: 13 }}>Sign Out</button></p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 24, borderBottom: "1px solid var(--border)", paddingBottom: 0 }}>
        {[
          { id: "abandoned", label: `Abandoned (${drafts.length})` },
          { id: "blogs", label: `Blog Posts (${posts.length})` },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            fontFamily: "var(--font-body)", fontSize: 14, fontWeight: tab === t.id ? 600 : 400,
            padding: "10px 20px", border: "none", cursor: "pointer",
            background: "transparent", color: tab === t.id ? "var(--accent-vivid)" : "var(--ink-muted)",
            borderBottom: tab === t.id ? "2px solid var(--accent-vivid)" : "2px solid transparent",
            marginBottom: -1,
          }}>{t.label}</button>
        ))}
      </div>

      {/* ── Abandoned Carts Tab ── */}
      {tab === "abandoned" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <p style={{ fontSize: 13, color: "var(--ink-muted)" }}>Users who started an application but didn't pay. Click WhatsApp to follow up.</p>
          </div>
          {drafts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">✅</div>
              <h3>No abandoned applications</h3>
              <p>All users have completed their applications.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {drafts.map(d => {
                const phone = d.phone || d.form?.phone;
                const name = d.name || `${d.form?.firstName || ""} ${d.form?.lastName || ""}`.trim() || "Unknown";
                const countryName = d.country?.name || "Unknown";
                const countryFlag = d.country?.flag || "";
                const stepLabel = STEPS_LABEL[d.step] || `Step ${(d.step || 0) + 1}`;
                const waMsg = encodeURIComponent(`Hi ${name.split(" ")[0]}, I noticed you started your ${countryName} visa application on OneVisa but didn't complete it. Can I help you finish? We're happy to assist!`);
                const waLink = phone ? `https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${waMsg}` : null;

                return (
                  <div key={d.id} style={{
                    background: "var(--surface-raised)", border: "1px solid var(--border)",
                    borderRadius: 10, padding: "14px 18px",
                    display: "flex", alignItems: "center", gap: 14,
                  }}>
                    <div style={{ fontSize: 28 }}>{countryFlag}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{name}</div>
                      <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 2 }}>
                        {countryName} · {stepLabel} · {phone || d.email || "no contact"} · {timeSince(d.updatedAt)}
                      </div>
                    </div>
                    {waLink && (
                      <a href={waLink} target="_blank" rel="noopener noreferrer" style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        padding: "8px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600,
                        background: "#25D366", color: "#fff", textDecoration: "none",
                        border: "none", cursor: "pointer",
                      }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
                        Message
                      </a>
                    )}
                    <button onClick={async () => { if (confirm("Remove this draft?")) { try { await deleteDoc(doc(db, "drafts", d.id)); } catch (_) {} } }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "var(--ink-muted)" }}>✕</button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ── Blog Posts Tab ── */}
      {tab === "blogs" && (
        <>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
            <button className="btn-primary" onClick={newPost}>+ New Post</button>
          </div>
          {posts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📝</div>
              <h3>No blog posts yet</h3>
              <p>Create your first blog post to share travel guides and visa tips.</p>
              <button className="btn-primary" onClick={newPost}>Create First Post</button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {posts.map(post => (
                <div key={post.id} style={{
                  background: "var(--surface-raised)", border: "1px solid var(--border)",
                  borderRadius: "var(--radius)", padding: "16px 20px",
                  display: "flex", alignItems: "center", gap: 16,
                }}>
                  {post.coverImage && <img src={post.coverImage} alt="" style={{ width: 60, height: 40, objectFit: "cover", borderRadius: 6 }} />}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{post.title}</div>
                    <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 2 }}>
                      {post.country && `${post.country} · `}
                      {post.createdAt && new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {` · /blog/${post.slug}`}
                    </div>
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 999,
                    background: post.published ? "#d1fae5" : "#f1f5f9",
                    color: post.published ? "#065f46" : "#64748b",
                  }}>
                    {post.published ? "Published" : "Draft"}
                  </span>
                  <button onClick={() => setEditing({ ...post })} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "var(--accent-vivid)", fontWeight: 500 }}>Edit</button>
                  <button onClick={() => deletePost(post.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "var(--danger)", fontWeight: 500 }}>Delete</button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
