"use client";

import { useState, useEffect, useCallback } from "react";
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";
import { collection, query, orderBy, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth, db, googleProvider, storage } from "../../lib/firebase";

const ADMIN_EMAILS = []; // Add admin emails here — empty means any authenticated user can manage blogs

function slugify(text) {
  return text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
}

export default function AdminCMS() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [editing, setEditing] = useState(null); // null = list view, object = editing
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false); });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "blogs"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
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
  return (
    <div style={{ fontFamily: "var(--font-body)", maxWidth: 900, margin: "0 auto", padding: "32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28 }}>Blog CMS</h1>
          <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 4 }}>Signed in as {user.email} · <button onClick={() => firebaseSignOut(auth)} style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer", fontSize: 13 }}>Sign Out</button></p>
        </div>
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
    </div>
  );
}
