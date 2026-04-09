"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, setDoc, getDoc, deleteDoc, collection, serverTimestamp } from "firebase/firestore";
import { storage, db } from "../lib/firebase";
import { useFirebase } from "../lib/useFirebase";
import { GoogleIcon } from "./GoogleIcon";

const INR_PER_USD = 85;

const STATUS_MAP = {
  draft: { label: "Draft", color: "#94a3b8", bg: "#f1f5f9" },
  submitted: { label: "Submitted", color: "#f59e0b", bg: "#fef3c7" },
  processing: { label: "Processing", color: "#3b82f6", bg: "#dbeafe" },
  approved: { label: "Approved", color: "#10b981", bg: "#d1fae5" },
  rejected: { label: "Rejected", color: "#ef4444", bg: "#fee2e2" },
};

// ─── WhatsApp Floating Button ──────────────────────────────────────────────
const WhatsAppButton = () => (
  <a
    href="https://wa.me/918448555475?text=Hi%2C%20I%20need%20help%20with%20my%20visa%20application"
    target="_blank"
    rel="noopener noreferrer"
    style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 999,
      width: 56, height: 56, borderRadius: "50%",
      background: "#25D366", display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "0 4px 16px rgba(0,0,0,.2)", transition: "transform .2s",
    }}
    onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"}
    onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
    aria-label="Chat on WhatsApp"
  >
    <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  </a>
);

// ─── File Upload Helper ────────────────────────────────────────────────────
function FileUploadField({ label, sublabel, accept, onUploaded, userId, fieldName }) {
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState(null);
  const inputRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert("File too large. Max 5MB."); return; }
    setUploading(true);
    try {
      const path = `applications/${userId}/${fieldName}_${Date.now()}_${file.name}`;
      const fileRef = storageRef(storage, path);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);
      setFileName(file.name);
      onUploaded(url);
    } catch (err) {
      console.error("Upload failed:", err);
      if (err.code === "storage/unauthorized" || err.code === "storage/unknown") {
        alert("Upload failed: Firebase Storage may not be enabled. Please contact support.");
      } else {
        alert("Upload failed: " + (err.message || "Please try again."));
      }
    } finally { setUploading(false); }
  };

  return (
    <div className="field-group">
      <label className="field-label">{label}</label>
      <div
        className="field-file"
        onClick={() => !uploading && inputRef.current?.click()}
        style={uploading ? { opacity: 0.6, cursor: "wait" } : {}}
      >
        <input ref={inputRef} type="file" accept={accept} onChange={handleFile} style={{ display: "none" }} />
        {uploading ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
            <div className="spinner dark" /> Uploading...
          </div>
        ) : fileName ? (
          <div style={{ color: "var(--success)", fontWeight: 600 }}>✓ {fileName}</div>
        ) : (
          <>
            <div className="field-file-label">{sublabel}</div>
            <div className="field-file-sub">JPEG or PNG, max 5MB</div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── User Menu ─────────────────────────────────────────────────────────────
const UserMenu = ({ user, onSignOut, onDashboard }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  useEffect(() => {
    const c = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", c);
    return () => document.removeEventListener("mousedown", c);
  }, []);
  const displayName = user.displayName || user.phoneNumber || user.email?.split("@")[0] || "User";
  const initial = displayName[0].toUpperCase();
  return (
    <div className="user-pill" ref={menuRef} onClick={() => setOpen(!open)}>
      {user.photoURL ? <img className="user-avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : <div className="user-avatar-placeholder">{initial}</div>}
      <span className="user-name">{displayName}</span>
      {open && (
        <div className="user-dropdown" onClick={(e) => e.stopPropagation()}>
          <div className="user-dropdown-header">
            <div className="user-dropdown-name">{displayName}</div>
            <div className="user-dropdown-email">{user.email || user.phoneNumber}</div>
          </div>
          <button className="user-dropdown-item" onClick={() => { setOpen(false); onDashboard(); }}>My Applications</button>
          <button className="user-dropdown-item danger" onClick={() => { setOpen(false); onSignOut(); }}>Sign Out</button>
        </div>
      )}
    </div>
  );
};

// ─── Nav ───────────────────────────────────────────────────────────────────
const Nav = ({ page, setPage, orders, user, onSignOut, onSignIn, authLoading }) => (
  <nav className="nav">
    <div className="nav-logo" onClick={() => setPage("home")}>One<span>Visa</span></div>
    <div className="nav-links">
      <button className={`nav-btn ${page === "home" ? "active" : ""}`} onClick={() => setPage("home")}>Destinations</button>
      {user && <button className={`nav-btn ${page === "dashboard" ? "active" : ""}`} onClick={() => setPage("dashboard")}>My Applications{orders.length > 0 ? ` (${orders.length})` : ""}</button>}
      {user ? <UserMenu user={user} onSignOut={onSignOut} onDashboard={() => setPage("dashboard")} /> : (
        <button className="google-btn" onClick={onSignIn} disabled={authLoading} style={{ padding: "6px 16px" }}>
          {authLoading ? <div className="spinner dark" /> : <><GoogleIcon /> Sign In</>}
        </button>
      )}
    </div>
  </nav>
);

// ─── Country Card ──────────────────────────────────────────────────────────
const CountryCard = ({ c, onApply }) => {
  const govFeeINR = Math.round(c.govFee * INR_PER_USD);
  const serviceFee = c.serviceFee || 500;
  const total = govFeeINR + serviceFee;
  return (
    <div className="country-card" onClick={() => onApply(c)}>
      {c.tag && <div className="country-card-tag">{c.tag}</div>}
      <div className="country-card-header">
        <div className="country-flag">{c.flag}</div>
        <div><div className="country-name">{c.name}</div><div className="country-region">{c.region}</div></div>
      </div>
      <div className="country-meta">
        <div className="country-meta-item">Processing<div className="country-meta-value">{c.processingDays} days</div></div>
        <div className="country-meta-item">Max Stay<div className="country-meta-value">{c.maxStay}</div></div>
        <div className="country-meta-item">Entry Type<div className="country-meta-value">{c.entryType}</div></div>
        <div className="country-meta-item">Valid For<div className="country-meta-value">{c.validFor}</div></div>
      </div>
      <div className="country-card-footer">
        <div className="country-price">from <strong>₹{total.toLocaleString("en-IN")}</strong><br /><span style={{ fontSize: 11 }}>govt fee now · ₹{serviceFee} after approval</span></div>
        <button className="apply-btn" onClick={(e) => { e.stopPropagation(); onApply(c); }}>Apply Now</button>
      </div>
    </div>
  );
};

// ─── Auth Gate (Google + Phone) ────────────────────────────────────────────
const AuthGate = ({ onSignIn, authLoading, error, onBack, sendOtp, verifyOtp }) => {
  const [mode, setMode] = useState("choose"); // choose | phone | otp
  const [phone, setPhone] = useState("+91");
  const [otp, setOtp] = useState("");

  const handleSendOtp = async () => {
    if (phone.length < 10) return;
    const ok = await sendOtp(phone, "recaptcha-container");
    if (ok) setMode("otp");
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) return;
    await verifyOtp(otp);
  };

  return (
    <div className="auth-gate fade-in">
      <button className="form-back" onClick={onBack}>← Back to destinations</button>
      <div className="auth-gate-icon">🔐</div>
      <h2>Sign in to continue</h2>
      <p>Sign in to securely save your details, track applications, and access our money-back guarantee.</p>

      {mode === "choose" && (
        <>
          <button className="google-btn" onClick={onSignIn} disabled={authLoading} style={{ width: "100%", justifyContent: "center", marginBottom: 12 }}>
            {authLoading ? <><div className="spinner dark" /> Connecting...</> : <><GoogleIcon /> Continue with Google</>}
          </button>
          <div className="auth-gate-divider">or</div>
          <button className="google-btn" onClick={() => setMode("phone")} style={{ width: "100%", justifyContent: "center" }}>
            📱 Continue with Phone Number
          </button>
        </>
      )}

      {mode === "phone" && (
        <>
          <div className="field-group" style={{ textAlign: "left", marginTop: 16 }}>
            <label className="field-label">Phone Number</label>
            <input
              className="field-input"
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              autoFocus
            />
          </div>
          <button className="btn-primary" onClick={handleSendOtp} disabled={authLoading || phone.length < 10} style={{ width: "100%" }}>
            {authLoading ? "Sending OTP..." : "Send OTP"}
          </button>
          <button className="form-back" onClick={() => setMode("choose")} style={{ margin: "16px auto 0", display: "block" }}>← Back to sign in options</button>
        </>
      )}

      {mode === "otp" && (
        <>
          <div style={{ fontSize: 13, color: "var(--ink-muted)", margin: "16px 0 12px" }}>
            OTP sent to <strong>{phone}</strong>
          </div>
          <div className="field-group" style={{ textAlign: "left" }}>
            <label className="field-label">Enter 6-digit OTP</label>
            <input
              className="field-input"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="______"
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, ""))}
              style={{ textAlign: "center", letterSpacing: 8, fontSize: 20 }}
              autoFocus
            />
          </div>
          <button className="btn-primary" onClick={handleVerifyOtp} disabled={authLoading || otp.length !== 6} style={{ width: "100%" }}>
            {authLoading ? "Verifying..." : "Verify & Continue"}
          </button>
          <button className="form-back" onClick={() => { setMode("phone"); setOtp(""); }} style={{ margin: "16px auto 0", display: "block" }}>Resend OTP</button>
        </>
      )}

      <div id="recaptcha-container" />
      {error && <div className="auth-error">{error}</div>}
      <div className="auth-gate-divider" style={{ marginTop: 16 }}>Your data is encrypted and secure</div>
    </div>
  );
};

// ─── Application Form ──────────────────────────────────────────────────────
const STEPS = ["Personal Info", "Travel Details", "Documents", "Review & Pay"];

const ApplicationForm = ({ country, onBack, onSubmit, user }) => {
  const draftId = `${user?.uid}_${country.id}`;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    firstName: user?.displayName?.split(" ")[0] || "",
    lastName: user?.displayName?.split(" ").slice(1).join(" ") || "",
    email: user?.email || "",
    phone: user?.phoneNumber || "",
    dob: "", gender: "", passportNumber: "", passportExpiry: "",
    nationality: "Indian", travelDate: "", returnDate: "", entryPort: "", accommodation: "",
    entryType: "single",
    passportScanUrl: null, photoUrl: null,
    agreeTerms: false,
  });
  const [paying, setPaying] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);

  // Load draft on mount
  useEffect(() => {
    if (!user?.uid) return;
    (async () => {
      try {
        const snap = await getDoc(doc(db, "drafts", draftId));
        if (snap.exists()) {
          const d = snap.data();
          setForm(prev => ({ ...prev, ...d.form }));
          setStep(d.step || 0);
        }
      } catch (e) { console.warn("Draft load failed:", e); }
      setDraftLoaded(true);
    })();
  }, [user?.uid, draftId]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // Auto-save draft on step change and form edits (debounced)
  const saveTimerRef = useRef(null);
  useEffect(() => {
    if (!user?.uid || !draftLoaded) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        await setDoc(doc(db, "drafts", draftId), {
          uid: user.uid,
          phone: form.phone || user.phoneNumber || null,
          email: form.email || user.email || null,
          name: `${form.firstName} ${form.lastName}`.trim() || user.displayName || null,
          country: { id: country.id, name: country.name, flag: country.flag },
          form: { ...form, agreeTerms: false }, // don't persist checkbox
          step,
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      } catch (e) { console.warn("Draft save failed:", e); }
    }, 1500);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [form, step, user?.uid, draftLoaded, draftId, country]);

  // Notify on abandonment (user leaves page without paying)
  const notifiedRef = useRef(false);
  useEffect(() => {
    const notify = () => {
      if (notifiedRef.current) return;
      const phone = form.phone || user?.phoneNumber;
      const email = form.email || user?.email;
      if (!phone && !email) return;
      notifiedRef.current = true;
      const payload = JSON.stringify({
        name: `${form.firstName} ${form.lastName}`.trim() || user?.displayName || "",
        phone: phone || "",
        email: email || "",
        country: country.name,
        step,
        updatedAt: new Date().toISOString(),
        draftId,
      });
      // sendBeacon is reliable even when the page is closing
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/api/notify-abandoned", new Blob([payload], { type: "application/json" }));
      } else {
        fetch("/api/notify-abandoned", { method: "POST", body: payload, headers: { "Content-Type": "application/json" }, keepalive: true });
      }
    };
    window.addEventListener("beforeunload", notify);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") notify(); });
    return () => { window.removeEventListener("beforeunload", notify); };
  }, [form, step, user, country, draftId]);

  const govFee = form.entryType === "multiple" && country.govFeeMulti ? country.govFeeMulti : country.govFee;
  const govFeeINR = Math.round(govFee * INR_PER_USD);
  const serviceFee = country.serviceFee || 500;
  const totalINR = govFeeINR + serviceFee;

  const canNext = () => {
    if (step === 0) return form.firstName && form.lastName && (form.email || form.phone) && form.dob && form.gender && form.passportNumber && form.passportExpiry;
    if (step === 1) return form.travelDate && form.entryType;
    if (step === 2) return form.passportScanUrl && form.photoUrl;
    if (step === 3) return form.agreeTerms;
    return true;
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) { resolve(true); return; }
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  };

  const handlePayment = async () => {
    setPaying(true);
    const loaded = await loadRazorpay();
    if (!loaded) { alert("Payment gateway failed to load. Please try again."); setPaying(false); return; }

    const orderId = "VB-" + Date.now().toString(36).toUpperCase();

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: govFeeINR * 100, // Only govt fee charged now; service fee after approval
      currency: "INR",
      name: "OneVisa",
      description: `${country.name} e-Visa — Govt Fee (₹${serviceFee} service fee after approval)`,
      prefill: {
        name: `${form.firstName} ${form.lastName}`,
        email: form.email,
        contact: form.phone,
      },
      theme: { color: "#1e3a5f" },
      handler: async (response) => {
        // Delete draft on successful payment
        try { await deleteDoc(doc(db, "drafts", draftId)); } catch (_) {}
        onSubmit({
          id: orderId,
          country: { id: country.id, name: country.name, flag: country.flag, processingDays: country.processingDays },
          form: {
            firstName: form.firstName, lastName: form.lastName, email: form.email,
            phone: form.phone, dob: form.dob, passportNumber: form.passportNumber,
            travelDate: form.travelDate, returnDate: form.returnDate,
            entryType: form.entryType, entryPort: form.entryPort, accommodation: form.accommodation,
            passportScanUrl: form.passportScanUrl, photoUrl: form.photoUrl,
          },
          payment: {
            razorpayPaymentId: response.razorpay_payment_id,
            govFeeINR, serviceFee,
          },
          totalINR, status: "submitted", createdAt: new Date().toISOString(),
        });
        setPaying(false);
      },
      modal: {
        ondismiss: () => { setPaying(false); },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  return (
    <div className="form-container fade-in">
      <button className="form-back" onClick={onBack}>← Back to destinations</button>
      <div className="form-header">
        <div className="country-flag">{country.flag}</div>
        <div>
          <div className="form-title">{country.name} e-Visa</div>
          <div className="form-subtitle">Processing: {country.processingDays} business days · {country.maxStay} stay · Assured or refund</div>
        </div>
      </div>
      <div className="steps-bar">{STEPS.map((_, i) => <div key={i} className={`step-segment ${i < step ? "done" : i === step ? "current" : ""}`} />)}</div>
      <div className="step-label">Step {step + 1} of {STEPS.length} — {STEPS[step]}</div>

      {step === 0 && <>
        <div style={{ background: "#dbeafe", borderRadius: 10, padding: "10px 16px", fontSize: 13, color: "#1e40af", marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
          ✓ Signed in as <strong>{user?.email || user?.phoneNumber}</strong>
        </div>
        <div className="field-row">
          <div className="field-group"><label className="field-label">First Name *</label><input className="field-input" placeholder="As on passport" value={form.firstName} onChange={e => set("firstName", e.target.value)} /></div>
          <div className="field-group"><label className="field-label">Last Name *</label><input className="field-input" placeholder="As on passport" value={form.lastName} onChange={e => set("lastName", e.target.value)} /></div>
        </div>
        <div className="field-row">
          <div className="field-group"><label className="field-label">Email {form.phone ? "" : "*"}</label><input className="field-input" type="email" placeholder="you@email.com" value={form.email} onChange={e => set("email", e.target.value)} /></div>
          <div className="field-group"><label className="field-label">Phone {form.email ? "" : "*"}</label><input className="field-input" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e => set("phone", e.target.value)} /></div>
        </div>
        <div className="field-row">
          <div className="field-group"><label className="field-label">Date of Birth *</label><input className="field-input" type="date" value={form.dob} onChange={e => set("dob", e.target.value)} /></div>
          <div className="field-group"><label className="field-label">Gender *</label><select className="field-input" value={form.gender} onChange={e => set("gender", e.target.value)}><option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></div>
        </div>
        <div className="field-row">
          <div className="field-group"><label className="field-label">Passport Number *</label><input className="field-input" placeholder="e.g. Z1234567" value={form.passportNumber} onChange={e => set("passportNumber", e.target.value.toUpperCase())} /></div>
          <div className="field-group"><label className="field-label">Passport Expiry *</label><input className="field-input" type="date" value={form.passportExpiry} onChange={e => set("passportExpiry", e.target.value)} /></div>
        </div>
      </>}

      {step === 1 && <>
        <div className="field-row">
          <div className="field-group"><label className="field-label">Travel Date *</label><input className="field-input" type="date" value={form.travelDate} onChange={e => set("travelDate", e.target.value)} /></div>
          <div className="field-group"><label className="field-label">Return Date</label><input className="field-input" type="date" value={form.returnDate} onChange={e => set("returnDate", e.target.value)} /></div>
        </div>
        {country.govFeeMulti && <div className="field-group"><label className="field-label">Entry Type *</label><select className="field-input" value={form.entryType} onChange={e => set("entryType", e.target.value)}><option value="single">Single Entry (${country.govFee} govt fee)</option><option value="multiple">Multiple Entry (${country.govFeeMulti} govt fee)</option></select></div>}
        <div className="field-group"><label className="field-label">Port of Entry</label><input className="field-input" placeholder="e.g. Noi Bai International Airport, Hanoi" value={form.entryPort} onChange={e => set("entryPort", e.target.value)} /></div>
        <div className="field-group"><label className="field-label">Accommodation Address</label><input className="field-input" placeholder="Hotel name and address" value={form.accommodation} onChange={e => set("accommodation", e.target.value)} /></div>
      </>}

      {step === 2 && <>
        <FileUploadField
          label="Passport Bio Page Scan *"
          sublabel="📄 Click to upload passport scan"
          accept="image/jpeg,image/png,application/pdf"
          userId={user?.uid}
          fieldName="passport_scan"
          onUploaded={(url) => set("passportScanUrl", url)}
        />
        <FileUploadField
          label="Passport-size Photo *"
          sublabel="📸 Click to upload photo"
          accept="image/jpeg,image/png"
          userId={user?.uid}
          fieldName="passport_photo"
          onUploaded={(url) => set("photoUrl", url)}
        />
        <div style={{ background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 10, padding: "14px 18px", fontSize: 13, color: "#92400e", lineHeight: 1.6 }}>
          <strong>Requirements for {country.name}:</strong>
          <ul style={{ margin: "8px 0 0 18px" }}>{country.requirements.map((r, i) => <li key={i} style={{ marginBottom: 3 }}>{r}</li>)}</ul>
        </div>
      </>}

      {step === 3 && <>
        <div className="payment-summary">
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 14, color: "var(--ink)" }}>Order Summary</div>
          <div className="payment-row"><span>{country.flag} {country.name} e-Visa ({form.entryType === "multiple" ? "Multiple" : "Single"} Entry)</span></div>
          <div className="payment-row"><span>Government Fee (pay now)</span><span><strong>₹{govFeeINR.toLocaleString("en-IN")}</strong> <span className="inr">(${govFee} {country.currency})</span></span></div>
          <div className="payment-row" style={{ color: "var(--ink-muted)" }}><span>OneVisa Service Fee (after visa approval)</span><span>₹{serviceFee.toLocaleString("en-IN")}</span></div>
          <div className="payment-row total"><span>Pay Now</span><span>₹{govFeeINR.toLocaleString("en-IN")}</span></div>
        </div>
        <div style={{ background: "#dbeafe", borderRadius: 10, padding: "12px 18px", fontSize: 13, color: "#1e40af", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
          💡 <strong>You only pay ₹{serviceFee} OneVisa service fee after your visa is approved.</strong> Right now, you only pay the government fee.
        </div>
        <div style={{ background: "#d1fae5", borderRadius: 10, padding: "12px 18px", fontSize: 13, color: "#065f46", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
          🛡️ <strong>Money-Back Guarantee:</strong> If your visa is rejected due to our error, we refund the full government fee.
        </div>
        <div style={{ display: "flex", gap: 10, fontSize: 14, marginBottom: 14, alignItems: "flex-start" }}>
          <input type="checkbox" checked={form.agreeTerms} onChange={e => set("agreeTerms", e.target.checked)} style={{ marginTop: 3 }} />
          <span style={{ color: "var(--ink-soft)", lineHeight: 1.5 }}>I confirm all details are accurate as per my passport. I agree to the Terms of Service. The government visa fee is charged now. OneVisa service fee of ₹{serviceFee} will be charged only after my visa is approved.</span>
        </div>
        <div style={{ background: "#f0eeeb", borderRadius: 10, padding: "12px 18px", fontSize: 13, color: "var(--ink-soft)", display: "flex", alignItems: "center", gap: 8 }}>🔒 Payment secured via Razorpay. UPI, Cards, Net Banking accepted.</div>
      </>}

      <div className="form-actions">
        {step > 0 ? <button className="btn-secondary" onClick={() => setStep(step - 1)}>← Back</button> : <div />}
        {step < 3 ? (
          <button className="btn-primary" onClick={() => setStep(step + 1)} disabled={!canNext()}>Continue →</button>
        ) : (
          <button
            className="btn-primary"
            onClick={handlePayment}
            disabled={!form.agreeTerms || paying}
            style={{ background: form.agreeTerms && !paying ? "#059669" : undefined, padding: "12px 32px", fontSize: 15 }}
          >
            {paying ? "Processing..." : `Pay ₹${govFeeINR.toLocaleString("en-IN")} Govt Fee & Submit`}
          </button>
        )}
      </div>
    </div>
  );
};

// ─── Success Page ──────────────────────────────────────────────────────────
const SuccessPage = ({ order, goToDash }) => (
  <div className="success-container fade-in">
    <div className="success-check">✓</div>
    <h2>Application Submitted!</h2>
    <p>Your {order.country.name} e-Visa application has been received. Our experts will verify your documents and submit to the government portal within 24 hours. Remember — if it's rejected due to our error, you get a full refund.</p>
    <div className="success-ref">Reference: {order.id}</div><br />
    <button className="btn-primary" onClick={goToDash}>View My Applications →</button>
  </div>
);

// ─── Dashboard ─────────────────────────────────────────────────────────────
const Dashboard = ({ orders, onNewApp, user }) => {
  const displayName = user?.displayName?.split(" ")[0] || user?.phoneNumber || "Traveller";
  return (
    <div className="dashboard fade-in">
      <div className="dash-header">
        <div><div className="dash-welcome">Welcome, {displayName}</div><div className="dash-sub">Track all your visa applications in one place</div></div>
        <button className="btn-primary" onClick={onNewApp}>+ New Application</button>
      </div>
      {orders.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">🗺️</div><h3>No applications yet</h3><p>Apply with confidence — every application is backed by our money-back guarantee.</p><button className="btn-primary" onClick={onNewApp}>Start Your First Application</button></div>
      ) : orders.map((o, idx) => {
        const st = STATUS_MAP[o.status] || STATUS_MAP.submitted;
        return (
          <div className="order-card" key={o._fid || o.id || idx}>
            <div className="order-flag">{o.country?.flag}</div>
            <div className="order-info">
              <div className="order-country">{o.country?.name} e-Visa</div>
              <div className="order-detail">{o.id} · Applied {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}{o.form?.travelDate && ` · Travel: ${new Date(o.form.travelDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`}</div>
            </div>
            <div className="order-status" style={{ background: st.bg, color: st.color }}>{st.label}</div>
            <div className="order-amount">₹{(o.totalINR || 0).toLocaleString("en-IN")}</div>
          </div>
        );
      })}
    </div>
  );
};

// ─── Main App ──────────────────────────────────────────────────────────────
export default function OneVisaApp({ heroSlot, footerSlot }) {
  const { user, loading, authLoading, error, orders, countries, countriesLoading, signInWithGoogle, signOut, sendOtp, verifyOtp, saveOrder } = useFirebase();
  const [page, setPage] = useState("home");
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (user && page === "auth-gate") { setPage("apply"); window.scrollTo(0, 0); }
  }, [user, page]);

  const handleApply = (c) => { setSelectedCountry(c); setPage(user ? "apply" : "auth-gate"); window.scrollTo(0, 0); };
  const handleSubmit = async (order) => { const saved = await saveOrder(order); setLastOrder(saved); setPage("success"); window.scrollTo(0, 0); };
  const regions = ["all", ...new Set(countries.map(c => c.region))];
  const filtered = filter === "all" ? countries : countries.filter(c => c.region === filter);

  if (loading || countriesLoading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", flexDirection: "column", gap: 16, fontFamily: "var(--font-body)" }}>
      <div className="spinner dark" style={{ width: 28, height: 28 }} /><span style={{ color: "var(--ink-muted)", fontSize: 14 }}>Loading OneVisa...</span>
    </div>
  );

  return (
    <>
      <Nav page={page} setPage={setPage} orders={orders} user={user} onSignOut={signOut} onSignIn={signInWithGoogle} authLoading={authLoading} />

      {page === "home" && (
        <>
          {heroSlot}
          <div className="section" id="destinations">
            <div className="section-title">Choose Your Destination</div>
            <div className="section-sub">All countries below offer e-Visa to Indian passport holders — backed by our money-back guarantee</div>
            <div style={{ display: "flex", gap: 6, marginBottom: 24, flexWrap: "wrap" }}>
              {regions.map(r => <button key={r} onClick={() => setFilter(r)} style={{ fontFamily: "var(--font-body)", fontSize: 13, fontWeight: filter === r ? 600 : 400, padding: "6px 16px", borderRadius: 999, border: filter === r ? "1.5px solid var(--accent-vivid)" : "1.5px solid var(--border)", background: filter === r ? "var(--accent-vivid)" : "transparent", color: filter === r ? "white" : "var(--ink-soft)", cursor: "pointer", transition: "all .2s", textTransform: "capitalize" }}>{r === "all" ? "All Regions" : r}</button>)}
            </div>
            <div className="country-grid">{filtered.map(c => <CountryCard key={c.id} c={c} onApply={handleApply} />)}</div>
          </div>
          {footerSlot}
        </>
      )}

      {page === "auth-gate" && <AuthGate onSignIn={signInWithGoogle} authLoading={authLoading} error={error} onBack={() => setPage("home")} sendOtp={sendOtp} verifyOtp={verifyOtp} />}
      {page === "apply" && selectedCountry && user && <ApplicationForm country={selectedCountry} onBack={() => setPage("home")} onSubmit={handleSubmit} user={user} />}
      {page === "success" && lastOrder && <SuccessPage order={lastOrder} goToDash={() => { setPage("dashboard"); window.scrollTo(0, 0); }} />}
      {page === "dashboard" && (user ? <Dashboard orders={orders} onNewApp={() => setPage("home")} user={user} /> : <AuthGate onSignIn={signInWithGoogle} authLoading={authLoading} error={error} onBack={() => setPage("home")} sendOtp={sendOtp} verifyOtp={verifyOtp} />)}

      <WhatsAppButton />
    </>
  );
}
