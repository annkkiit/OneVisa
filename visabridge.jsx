import { useState, useEffect, useRef, useCallback } from "react";

// ─── Firebase Config ────────────────────────────────────────────────────────
// Values sourced from env vars — never hardcode credentials in source.
const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// ─── Firebase Loader ────────────────────────────────────────────────────────
const loadFirebase = (() => {
  let promise = null;
  return () => {
    if (promise) return promise;
    promise = new Promise(async (resolve, reject) => {
      try {
        const appModule = await import(
          "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js"
        );
        const authModule = await import(
          "https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js"
        );
        const firestoreModule = await import(
          "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js"
        );

        const app = appModule.initializeApp(FIREBASE_CONFIG);
        const auth = authModule.getAuth(app);
        const db = firestoreModule.getFirestore(app);
        const googleProvider = new authModule.GoogleAuthProvider();

        resolve({ app, auth, db, googleProvider, authModule, firestoreModule });
      } catch (err) {
        reject(err);
      }
    });
    return promise;
  };
})();

// ─── Seed Data (written to Firestore on first load if collection is empty) ──
const SEED_COUNTRIES = [
  { id: "vietnam", name: "Vietnam", flag: "\u{1F1FB}\u{1F1F3}", govFee: 25, govFeeMulti: 50, serviceFee: 799, currency: "USD", processingDays: "3\u20135", maxStay: "90 days", entryType: "Single / Multiple", validFor: "90 days from entry", popular: true, requirements: ["Passport valid 6+ months", "2 blank passport pages", "Passport bio page scan (JPEG)", "Passport-size photo (white bg)", "Travel dates & entry port"], tag: "Most Popular", region: "Southeast Asia", active: true, sortOrder: 1 },
  { id: "thailand", name: "Thailand", flag: "\u{1F1F9}\u{1F1ED}", govFee: 35, govFeeMulti: null, serviceFee: 699, currency: "USD", processingDays: "1\u20133", maxStay: "60 days", entryType: "Single Entry", validFor: "60 days", popular: true, requirements: ["Passport valid 6+ months", "Recent passport photo", "Confirmed accommodation", "Return flight ticket"], tag: "Quick Approval", region: "Southeast Asia", active: true, sortOrder: 2 },
  { id: "qatar", name: "Qatar", flag: "\u{1F1F6}\u{1F1E6}", govFee: 30, govFeeMulti: null, serviceFee: 899, currency: "QAR", processingDays: "3\u20137", maxStay: "30 days", entryType: "Single Entry", validFor: "90 days from issue", popular: false, requirements: ["Passport valid 6+ months", "Passport bio page scan", "Return flight booking", "Hotel reservation", "Passport-size photograph"], tag: "", region: "Middle East", active: true, sortOrder: 3 },
  { id: "cambodia", name: "Cambodia", flag: "\u{1F1F0}\u{1F1ED}", govFee: 36, govFeeMulti: null, serviceFee: 599, currency: "USD", processingDays: "1\u20133", maxStay: "30 days", entryType: "Single Entry", validFor: "90 days from issue", popular: false, requirements: ["Passport valid 6+ months", "Passport-size photo", "Passport bio page scan"], tag: "Budget Friendly", region: "Southeast Asia", active: true, sortOrder: 4 },
  { id: "kenya", name: "Kenya", flag: "\u{1F1F0}\u{1F1EA}", govFee: 32.5, govFeeMulti: null, serviceFee: 799, currency: "USD", processingDays: "3\u20135", maxStay: "90 days", entryType: "Single Entry", validFor: "90 days", popular: false, requirements: ["Passport valid 6+ months", "Passport-size photo", "Yellow fever vaccination", "Return ticket", "Accommodation proof"], tag: "", region: "Africa", active: true, sortOrder: 5 },
  { id: "srilanka", name: "Sri Lanka", flag: "\u{1F1F1}\u{1F1F0}", govFee: 50, govFeeMulti: null, serviceFee: 599, currency: "USD", processingDays: "1\u20132", maxStay: "30 days", entryType: "Single / Double", validFor: "30 days", popular: true, requirements: ["Passport valid 6+ months", "Passport bio page scan", "Recent passport photo", "Return ticket"], tag: "Neighbour Favourite", region: "South Asia", active: true, sortOrder: 6 },
  { id: "malaysia", name: "Malaysia", flag: "\u{1F1F2}\u{1F1FE}", govFee: 0, govFeeMulti: null, serviceFee: 499, currency: "MYR", processingDays: "1\u20133", maxStay: "30 days", entryType: "Single Entry", validFor: "30 days", popular: true, requirements: ["Passport valid 6+ months", "Passport-size photo", "Confirmed return ticket", "Accommodation details"], tag: "Visa-Free till Dec '26", region: "Southeast Asia", active: true, sortOrder: 7 },
  { id: "georgia", name: "Georgia", flag: "\u{1F1EC}\u{1F1EA}", govFee: 35, govFeeMulti: null, serviceFee: 899, currency: "USD", processingDays: "5\u20137", maxStay: "30 days", entryType: "Single Entry", validFor: "120 days", popular: false, requirements: ["Passport valid 6+ months", "Passport bio page scan", "Passport-size photo", "Travel insurance", "Bank statement (3 months)"], tag: "Hidden Gem", region: "Europe", active: true, sortOrder: 8 },
  { id: "bahrain", name: "Bahrain", flag: "\u{1F1E7}\u{1F1ED}", govFee: 10, govFeeMulti: null, serviceFee: 699, currency: "BHD", processingDays: "1\u20133", maxStay: "14 days", entryType: "Single Entry", validFor: "30 days from issue", popular: false, requirements: ["Passport valid 6+ months", "Passport-size photo", "Passport bio page", "Return ticket", "Hotel booking"], tag: "", region: "Middle East", active: true, sortOrder: 9 },
  { id: "ethiopia", name: "Ethiopia", flag: "\u{1F1EA}\u{1F1F9}", govFee: 52, govFeeMulti: null, serviceFee: 799, currency: "USD", processingDays: "3\u20135", maxStay: "30 days", entryType: "Single Entry", validFor: "30 days", popular: false, requirements: ["Passport valid 6+ months", "Passport-size photo", "Passport bio page scan", "Accommodation details"], tag: "", region: "Africa", active: true, sortOrder: 10 },
];

const STATUS_MAP = {
  draft: { label: "Draft", color: "#94a3b8", bg: "#f1f5f9" },
  submitted: { label: "Submitted", color: "#f59e0b", bg: "#fef3c7" },
  processing: { label: "Processing", color: "#3b82f6", bg: "#dbeafe" },
  approved: { label: "Approved", color: "#10b981", bg: "#d1fae5" },
  rejected: { label: "Rejected", color: "#ef4444", bg: "#fee2e2" },
};

// ─── Styles ─────────────────────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Outfit:wght@300;400;500;600;700&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

const CSS = `
:root{--ink:#0f1729;--ink-soft:#3d4663;--ink-muted:#8891a8;--surface:#faf9f7;--surface-raised:#fff;--surface-sunken:#f0eeeb;--border:#e2dfd9;--border-focus:#1e40af;--accent:#1e3a5f;--accent-vivid:#2563eb;--accent-glow:#3b82f6;--gold:#b8860b;--gold-soft:#fdf6e3;--success:#10b981;--warning:#f59e0b;--danger:#ef4444;--radius:10px;--radius-lg:16px;--shadow-sm:0 1px 3px rgba(15,23,41,.06);--shadow-md:0 4px 16px rgba(15,23,41,.08);--shadow-lg:0 8px 32px rgba(15,23,41,.12);--font-display:'DM Serif Display',Georgia,serif;--font-body:'Outfit',system-ui,sans-serif}
*{margin:0;padding:0;box-sizing:border-box}
body,#root{font-family:var(--font-body);color:var(--ink);background:var(--surface);-webkit-font-smoothing:antialiased}
.app-shell{min-height:100vh;display:flex;flex-direction:column}
.nav{display:flex;align-items:center;justify-content:space-between;padding:16px 32px;background:var(--surface-raised);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:100}
.nav-logo{font-family:var(--font-display);font-size:22px;color:var(--accent);cursor:pointer;display:flex;align-items:center;gap:8px;letter-spacing:-.3px}
.nav-logo span{color:var(--gold)}
.nav-links{display:flex;gap:6px;align-items:center}
.nav-btn{font-family:var(--font-body);font-size:14px;font-weight:500;padding:8px 18px;border-radius:8px;border:none;cursor:pointer;transition:all .2s;background:transparent;color:var(--ink-soft)}
.nav-btn:hover{background:var(--surface-sunken);color:var(--ink)}
.nav-btn.active{background:var(--accent);color:#fff}
.nav-btn.cta{background:var(--accent-vivid);color:#fff;font-weight:600}
.nav-btn.cta:hover{background:#1d4ed8}
.user-pill{display:flex;align-items:center;gap:10px;padding:4px 14px 4px 4px;border-radius:999px;background:var(--surface-sunken);border:1px solid var(--border);cursor:pointer;position:relative;transition:all .2s}
.user-pill:hover{border-color:var(--ink-muted)}
.user-avatar{width:32px;height:32px;border-radius:50%;object-fit:cover}
.user-avatar-placeholder{width:32px;height:32px;border-radius:50%;background:var(--accent-vivid);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px}
.user-name{font-size:13px;font-weight:500;color:var(--ink);max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.user-dropdown{position:absolute;top:calc(100% + 8px);right:0;background:var(--surface-raised);border:1px solid var(--border);border-radius:10px;box-shadow:var(--shadow-lg);min-width:220px;overflow:hidden;z-index:200;animation:fadeUp .2s ease-out}
.user-dropdown-header{padding:14px 16px;border-bottom:1px solid var(--border)}
.user-dropdown-name{font-weight:600;font-size:14px;color:var(--ink)}
.user-dropdown-email{font-size:12px;color:var(--ink-muted);margin-top:2px}
.user-dropdown-item{display:block;width:100%;padding:11px 16px;border:none;background:none;font-family:var(--font-body);font-size:13px;color:var(--ink-soft);cursor:pointer;text-align:left;transition:background .15s}
.user-dropdown-item:hover{background:var(--surface-sunken)}
.user-dropdown-item.danger{color:var(--danger)}
.google-btn{display:inline-flex;align-items:center;gap:10px;padding:10px 22px;border-radius:8px;border:1.5px solid var(--border);background:var(--surface-raised);font-family:var(--font-body);font-size:14px;font-weight:500;color:var(--ink);cursor:pointer;transition:all .2s;box-shadow:var(--shadow-sm)}
.google-btn:hover{border-color:var(--ink-muted);box-shadow:var(--shadow-md)}
.google-btn:disabled{opacity:.6;cursor:wait}
.google-icon{width:18px;height:18px}
.auth-gate{text-align:center;padding:80px 32px;max-width:440px;margin:0 auto;animation:fadeUp .5s ease-out}
.auth-gate-icon{font-size:48px;margin-bottom:20px}
.auth-gate h2{font-family:var(--font-display);font-size:24px;margin-bottom:10px}
.auth-gate p{font-size:14px;color:var(--ink-muted);font-weight:300;line-height:1.6;margin-bottom:28px}
.auth-gate-divider{display:flex;align-items:center;gap:12px;margin:24px 0;font-size:12px;color:var(--ink-muted)}
.auth-gate-divider::before,.auth-gate-divider::after{content:'';flex:1;height:1px;background:var(--border)}
.auth-error{margin-top:16px;padding:10px 16px;border-radius:8px;background:#fee2e2;color:#991b1b;font-size:13px;font-weight:500}
.hero{position:relative;padding:80px 32px 60px;text-align:center;overflow:hidden;background:linear-gradient(170deg,#0f1729 0%,#1e3a5f 50%,#2563eb 100%);color:#fff}
.hero::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse 600px 300px at 20% 80%,rgba(37,99,235,.25),transparent),radial-gradient(ellipse 400px 400px at 80% 20%,rgba(184,134,11,.15),transparent);pointer-events:none}
.hero-badge{display:inline-flex;align-items:center;gap:6px;padding:6px 16px;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:.5px;text-transform:uppercase;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.15);margin-bottom:24px;animation:fadeUp .6s ease-out}
.hero h1{font-family:var(--font-display);font-size:clamp(32px,5vw,56px);line-height:1.15;max-width:700px;margin:0 auto 20px;animation:fadeUp .6s ease-out .1s both}
.hero p{font-size:17px;line-height:1.6;color:rgba(255,255,255,.75);max-width:540px;margin:0 auto 36px;font-weight:300;animation:fadeUp .6s ease-out .2s both}
.hero-cta{display:inline-flex;align-items:center;gap:8px;padding:14px 32px;border-radius:10px;font-family:var(--font-body);font-size:15px;font-weight:600;border:none;cursor:pointer;background:#fff;color:var(--accent);box-shadow:0 4px 24px rgba(0,0,0,.2);transition:all .25s;animation:fadeUp .6s ease-out .3s both}
.hero-cta:hover{transform:translateY(-2px);box-shadow:0 8px 32px rgba(0,0,0,.3)}
.hero-stats{display:flex;justify-content:center;gap:48px;margin-top:48px;animation:fadeUp .6s ease-out .4s both}
.hero-stat-num{font-family:var(--font-display);font-size:32px;color:var(--gold)}
.hero-stat-label{font-size:13px;color:rgba(255,255,255,.55);margin-top:2px;font-weight:300}
.trust-bar{display:flex;align-items:center;justify-content:center;gap:40px;padding:20px 32px;background:var(--surface-raised);border-bottom:1px solid var(--border);flex-wrap:wrap}
.trust-item{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--ink-muted);font-weight:500}
.trust-icon{width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;background:var(--surface-sunken)}
.section{padding:64px 32px;max-width:1100px;margin:0 auto}
.section-title{font-family:var(--font-display);font-size:28px;margin-bottom:6px;color:var(--ink)}
.section-sub{font-size:15px;color:var(--ink-muted);margin-bottom:36px;font-weight:300}
.country-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px}
.country-card{background:var(--surface-raised);border:1px solid var(--border);border-radius:var(--radius-lg);padding:24px;cursor:pointer;transition:all .25s;position:relative;overflow:hidden}
.country-card:hover{border-color:var(--accent-vivid);box-shadow:var(--shadow-md);transform:translateY(-2px)}
.country-card-tag{position:absolute;top:16px;right:16px;font-size:10px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;padding:3px 10px;border-radius:999px;background:var(--gold-soft);color:var(--gold)}
.country-card-header{display:flex;align-items:center;gap:14px;margin-bottom:16px}
.country-flag{font-size:36px;line-height:1}
.country-name{font-family:var(--font-display);font-size:20px}
.country-region{font-size:12px;color:var(--ink-muted);font-weight:400}
.country-meta{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:18px}
.country-meta-item{font-size:12px;color:var(--ink-muted)}
.country-meta-value{font-size:14px;font-weight:600;color:var(--ink);margin-top:1px}
.country-card-footer{display:flex;align-items:center;justify-content:space-between;padding-top:16px;border-top:1px solid var(--border)}
.country-price{font-size:13px;color:var(--ink-muted)}
.country-price strong{font-size:18px;color:var(--ink);font-weight:700}
.apply-btn{font-family:var(--font-body);font-size:13px;font-weight:600;padding:8px 20px;border-radius:8px;border:none;cursor:pointer;background:var(--accent-vivid);color:#fff;transition:all .2s}
.apply-btn:hover{background:#1d4ed8}
.form-container{max-width:680px;margin:0 auto;padding:48px 32px}
.form-back{font-family:var(--font-body);font-size:14px;color:var(--ink-muted);background:none;border:none;cursor:pointer;margin-bottom:24px;display:flex;align-items:center;gap:6px}
.form-back:hover{color:var(--ink)}
.form-header{display:flex;align-items:center;gap:16px;margin-bottom:32px}
.form-header .country-flag{font-size:48px}
.form-title{font-family:var(--font-display);font-size:26px}
.form-subtitle{font-size:14px;color:var(--ink-muted);font-weight:300}
.steps-bar{display:flex;gap:4px;margin-bottom:40px}
.step-segment{flex:1;height:4px;border-radius:2px;background:var(--border);transition:background .3s}
.step-segment.done{background:var(--accent-vivid)}
.step-segment.current{background:var(--accent-glow)}
.step-label{font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:var(--accent-vivid);margin-bottom:20px}
.field-group{margin-bottom:20px}
.field-row{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.field-label{display:block;font-size:13px;font-weight:500;color:var(--ink-soft);margin-bottom:6px}
.field-input{width:100%;padding:11px 14px;border:1.5px solid var(--border);border-radius:8px;font-family:var(--font-body);font-size:14px;color:var(--ink);background:var(--surface-raised);transition:border-color .2s;outline:none}
.field-input:focus{border-color:var(--border-focus)}
.field-input::placeholder{color:var(--ink-muted)}
select.field-input{cursor:pointer}
.field-file{width:100%;padding:24px;border:2px dashed var(--border);border-radius:10px;text-align:center;cursor:pointer;transition:all .2s;background:var(--surface-sunken)}
.field-file:hover{border-color:var(--accent-vivid);background:#eef2ff}
.field-file-label{font-size:13px;color:var(--ink-muted);font-weight:500}
.field-file-sub{font-size:11px;color:var(--ink-muted);margin-top:4px;font-weight:300}
.form-actions{display:flex;justify-content:space-between;align-items:center;margin-top:32px;gap:12px}
.btn-secondary{font-family:var(--font-body);font-size:14px;font-weight:500;padding:11px 24px;border-radius:8px;border:1.5px solid var(--border);cursor:pointer;background:var(--surface-raised);color:var(--ink-soft);transition:all .2s}
.btn-secondary:hover{border-color:var(--ink-muted)}
.btn-primary{font-family:var(--font-body);font-size:14px;font-weight:600;padding:11px 28px;border-radius:8px;border:none;cursor:pointer;background:var(--accent-vivid);color:#fff;transition:all .2s}
.btn-primary:hover{background:#1d4ed8}
.btn-primary:disabled{opacity:.5;cursor:not-allowed}
.payment-summary{background:var(--surface-sunken);border-radius:var(--radius-lg);padding:24px;margin-bottom:28px}
.payment-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;font-size:14px;color:var(--ink-soft)}
.payment-row.total{border-top:1.5px solid var(--border);margin-top:8px;padding-top:14px;font-weight:700;font-size:16px;color:var(--ink)}
.payment-row .inr{color:var(--ink-muted);font-size:12px;font-weight:400}
.dashboard{max-width:960px;margin:0 auto;padding:48px 32px}
.dash-header{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:32px}
.dash-welcome{font-family:var(--font-display);font-size:28px}
.dash-sub{font-size:14px;color:var(--ink-muted);font-weight:300;margin-top:4px}
.empty-state{text-align:center;padding:64px 20px;background:var(--surface-raised);border-radius:var(--radius-lg);border:1px solid var(--border)}
.empty-state-icon{font-size:48px;margin-bottom:16px}
.empty-state h3{font-family:var(--font-display);font-size:20px;margin-bottom:8px}
.empty-state p{font-size:14px;color:var(--ink-muted);margin-bottom:24px;font-weight:300}
.order-card{background:var(--surface-raised);border:1px solid var(--border);border-radius:var(--radius-lg);padding:20px 24px;margin-bottom:12px;display:flex;align-items:center;gap:18px;transition:all .2s}
.order-card:hover{box-shadow:var(--shadow-sm)}
.order-flag{font-size:32px}
.order-info{flex:1}
.order-country{font-weight:600;font-size:15px;margin-bottom:2px}
.order-detail{font-size:12px;color:var(--ink-muted);font-weight:300}
.order-status{font-size:12px;font-weight:600;padding:4px 12px;border-radius:999px}
.order-amount{font-weight:600;font-size:14px;text-align:right;min-width:70px}
.success-container{text-align:center;max-width:500px;margin:80px auto;padding:0 32px}
.success-check{width:72px;height:72px;border-radius:50%;background:#d1fae5;display:flex;align-items:center;justify-content:center;margin:0 auto 24px;font-size:32px;animation:scaleIn .4s ease-out}
.success-container h2{font-family:var(--font-display);font-size:26px;margin-bottom:10px}
.success-container p{font-size:15px;color:var(--ink-muted);font-weight:300;line-height:1.6;margin-bottom:32px}
.success-ref{display:inline-block;background:var(--surface-sunken);padding:10px 24px;border-radius:8px;font-size:14px;font-weight:600;color:var(--ink);margin-bottom:28px;letter-spacing:.5px}
.how-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}
.how-card{text-align:center;padding:28px 20px;background:var(--surface-raised);border-radius:var(--radius-lg);border:1px solid var(--border)}
.how-num{width:36px;height:36px;border-radius:50%;background:var(--accent-vivid);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;margin:0 auto 14px}
.how-card h4{font-size:14px;font-weight:600;margin-bottom:6px}
.how-card p{font-size:12px;color:var(--ink-muted);font-weight:300;line-height:1.5}
.footer{margin-top:auto;padding:32px;text-align:center;border-top:1px solid var(--border);font-size:12px;color:var(--ink-muted);font-weight:300}
.spinner{width:20px;height:20px;border:2.5px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .6s linear infinite}
.spinner.dark{border-color:var(--border);border-top-color:var(--accent-vivid)}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}
.fade-in{animation:fadeUp .5s ease-out}
@media(max-width:768px){.nav{padding:12px 16px}.nav-links{gap:4px}.nav-btn{padding:6px 12px;font-size:13px}.hero{padding:48px 20px 40px}.hero-stats{gap:24px}.hero-stat-num{font-size:24px}.section{padding:40px 16px}.country-grid{grid-template-columns:1fr}.how-grid{grid-template-columns:1fr 1fr}.field-row{grid-template-columns:1fr}.form-container{padding:32px 16px}.dashboard{padding:32px 16px}.trust-bar{gap:16px;padding:16px}.user-name{display:none}}
`;

// ─── Google SVG Icon ────────────────────────────────────────────────────────
const GoogleIcon = () => (
  <svg className="google-icon" viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

// ─── Firebase Hook ──────────────────────────────────────────────────────────
function useFirebase() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState(null);
  const [orders, setOrders] = useState([]);
  const [countries, setCountries] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const fireRef = useRef(null);

  // Load countries from Firestore (runs once, independent of auth)
  useEffect(() => {
    (async () => {
      try {
        const fire = await loadFirebase();
        fireRef.current = fire;
        const fs = fire.firestoreModule;

        // Check if countries collection exists and has docs
        const countriesCol = fs.collection(fire.db, "countries");
        const snapshot = await fs.getDocs(countriesCol);

        if (snapshot.empty) {
          // Seed Firestore with initial country data
          console.log("Seeding countries collection...");
          const batch = fs.writeBatch(fire.db);
          for (const c of SEED_COUNTRIES) {
            const ref = fs.doc(fire.db, "countries", c.id);
            batch.set(ref, { ...c, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
          }
          await batch.commit();
          console.log("Countries seeded successfully.");
          setCountries(SEED_COUNTRIES);
        } else {
          // Load from Firestore
          const docs = snapshot.docs
            .map(d => ({ id: d.id, ...d.data() }))
            .filter(c => c.active !== false)
            .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
          setCountries(docs);
        }

        // Also set up a real-time listener so changes reflect instantly
        const activeQuery = fs.query(countriesCol);
        fs.onSnapshot(activeQuery, (snap) => {
          const docs = snap.docs
            .map(d => ({ id: d.id, ...d.data() }))
            .filter(c => c.active !== false)
            .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
          setCountries(docs);
        }, (err) => console.warn("Countries listener error:", err));
      } catch (e) {
        console.warn("Countries load failed, using seed data:", e);
        setCountries(SEED_COUNTRIES);
      } finally {
        setCountriesLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    let unsubAuth = null;
    let unsubOrders = null;

    (async () => {
      try {
        const fire = await loadFirebase();
        fireRef.current = fire;

        unsubAuth = fire.authModule.onAuthStateChanged(fire.auth, async (u) => {
          setUser(u);
          setLoading(false);

          if (u) {
            // Upsert user doc
            try {
              const userRef = fire.firestoreModule.doc(fire.db, "users", u.uid);
              await fire.firestoreModule.setDoc(userRef, {
                uid: u.uid,
                email: u.email,
                displayName: u.displayName,
                photoURL: u.photoURL,
                lastLogin: new Date().toISOString(),
                provider: u.providerData?.[0]?.providerId || "google.com",
              }, { merge: true });
            } catch (e) { console.warn("User write failed:", e); }

            // Listen to orders
            try {
              const ordersCol = fire.firestoreModule.collection(fire.db, "users", u.uid, "orders");
              const q = fire.firestoreModule.query(ordersCol, fire.firestoreModule.orderBy("createdAt", "desc"));
              unsubOrders = fire.firestoreModule.onSnapshot(q, (snap) => {
                setOrders(snap.docs.map((d) => ({ _fid: d.id, ...d.data() })));
              }, (err) => console.warn("Orders listener:", err));
            } catch (e) { console.warn("Orders sub failed:", e); }
          } else {
            setOrders([]);
            if (unsubOrders) unsubOrders();
          }
        });
      } catch (e) {
        console.error("Firebase init:", e);
        setLoading(false);
        setError("Failed to connect. Please refresh.");
      }
    })();

    return () => { if (unsubAuth) unsubAuth(); if (unsubOrders) unsubOrders(); };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setError(null);
    try {
      const fire = fireRef.current || (await loadFirebase());
      await fire.authModule.signInWithPopup(fire.auth, fire.googleProvider);
    } catch (e) {
      if (e.code !== "auth/popup-closed-by-user") setError(e.message || "Sign-in failed.");
    } finally { setAuthLoading(false); }
  }, []);

  const signOut = useCallback(async () => {
    try {
      const fire = fireRef.current || (await loadFirebase());
      await fire.authModule.signOut(fire.auth);
    } catch (e) { console.error("Sign-out:", e); }
  }, []);

  const saveOrder = useCallback(async (order) => {
    if (!user) return order;
    try {
      const fire = fireRef.current || (await loadFirebase());
      const col = fire.firestoreModule.collection(fire.db, "users", user.uid, "orders");
      const ref = await fire.firestoreModule.addDoc(col, { ...order, uid: user.uid, userEmail: user.email, userName: user.displayName, createdAt: new Date().toISOString() });
      return { ...order, _fid: ref.id };
    } catch (e) { console.warn("Order save failed:", e); return order; }
  }, [user]);

  return { user, loading, authLoading, error, orders, countries, countriesLoading, signInWithGoogle, signOut, saveOrder };
}

// ─── Components ─────────────────────────────────────────────────────────────

const UserMenu = ({ user, onSignOut, onDashboard }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => { const c = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; document.addEventListener("mousedown", c); return () => document.removeEventListener("mousedown", c); }, []);
  const initial = (user.displayName || user.email || "U")[0].toUpperCase();
  return (
    <div className="user-pill" ref={ref} onClick={() => setOpen(!open)}>
      {user.photoURL ? <img className="user-avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : <div className="user-avatar-placeholder">{initial}</div>}
      <span className="user-name">{user.displayName || user.email?.split("@")[0]}</span>
      {open && (
        <div className="user-dropdown" onClick={(e) => e.stopPropagation()}>
          <div className="user-dropdown-header">
            <div className="user-dropdown-name">{user.displayName || "User"}</div>
            <div className="user-dropdown-email">{user.email}</div>
          </div>
          <button className="user-dropdown-item" onClick={() => { setOpen(false); onDashboard(); }}>My Applications</button>
          <button className="user-dropdown-item danger" onClick={() => { setOpen(false); onSignOut(); }}>Sign Out</button>
        </div>
      )}
    </div>
  );
};

const Nav = ({ page, setPage, orders, user, onSignOut, onSignIn, authLoading }) => (
  <nav className="nav">
    <div className="nav-logo" onClick={() => setPage("home")}>Visa<span>Bridge</span></div>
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

const Hero = ({ onExplore, countryCount }) => (
  <section className="hero">
    <div className="hero-badge">{"\u{1F1EE}\u{1F1F3}"} Built for Indian Passport Holders</div>
    <h1>Get Your e-Visa in Minutes, Not Days</h1>
    <p>Skip the confusing government portals. We handle your entire e-Visa application — from form filling to approval tracking — so you can focus on packing your bags.</p>
    <button className="hero-cta" onClick={onExplore}>Explore Destinations →</button>
    <div className="hero-stats">
      <div><div className="hero-stat-num">{countryCount || "10"}+</div><div className="hero-stat-label">Countries</div></div>
      <div><div className="hero-stat-num">24hr</div><div className="hero-stat-label">Avg. Processing</div></div>
      <div><div className="hero-stat-num">98%</div><div className="hero-stat-label">Approval Rate</div></div>
    </div>
  </section>
);

const TrustBar = () => (
  <div className="trust-bar">
    {[["🔒","SSL-Encrypted & Secure"],["⚡","Expert-Verified Applications"],["↩","Full Refund if Rejected"],["📞","WhatsApp Support"]].map(([i,t])=>(
      <div className="trust-item" key={t}><div className="trust-icon">{i}</div>{t}</div>
    ))}
  </div>
);

const HowItWorks = () => (
  <div style={{ background: "var(--surface-sunken)", padding: "64px 32px" }}>
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
      <div className="section-title" style={{ textAlign: "center" }}>How It Works</div>
      <div className="section-sub" style={{ textAlign: "center", marginBottom: 40 }}>Four simple steps to your e-Visa</div>
      <div className="how-grid">
        {[{n:1,t:"Pick Destination",d:"Choose from 10+ countries that offer e-Visa to Indian passport holders"},{n:2,t:"Fill Your Details",d:"Enter passport and travel information in our guided form — takes 5 minutes"},{n:3,t:"Pay Securely",d:"Government fee + our service fee. Transparent pricing, no hidden charges"},{n:4,t:"Get Your Visa",d:"We submit your application and deliver the approved e-Visa to your email"}].map(s=>(
          <div className="how-card" key={s.n}><div className="how-num">{s.n}</div><h4>{s.t}</h4><p>{s.d}</p></div>
        ))}
      </div>
    </div>
  </div>
);

const CountryCard = ({ c, onApply }) => (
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
      <div className="country-price">from <strong>₹{c.serviceFee + Math.round(c.govFee * 85)}</strong><br /><span style={{ fontSize: 11 }}>incl. govt fee</span></div>
      <button className="apply-btn" onClick={() => onApply(c)}>Apply Now</button>
    </div>
  </div>
);

const AuthGate = ({ onSignIn, authLoading, error, onBack }) => (
  <div className="auth-gate fade-in">
    <button className="form-back" onClick={onBack}>← Back to destinations</button>
    <div className="auth-gate-icon">🔐</div>
    <h2>Sign in to continue</h2>
    <p>We need to verify your identity to process visa applications. Sign in with Google to securely save your details and track your applications.</p>
    <button className="google-btn" onClick={onSignIn} disabled={authLoading}>
      {authLoading ? <><div className="spinner dark" /> Connecting...</> : <><GoogleIcon /> Continue with Google</>}
    </button>
    <div className="auth-gate-divider">Your data is encrypted and secure</div>
    {error && <div className="auth-error">{error}</div>}
  </div>
);

const STEPS = ["Personal Info", "Travel Details", "Documents", "Review & Pay"];

const ApplicationForm = ({ country, onBack, onSubmit, user }) => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    firstName: user?.displayName?.split(" ")[0] || "", lastName: user?.displayName?.split(" ").slice(1).join(" ") || "",
    email: user?.email || "", phone: "", dob: "", gender: "", passportNumber: "", passportExpiry: "",
    nationality: "Indian", travelDate: "", returnDate: "", entryPort: "", accommodation: "",
    entryType: "single", passportScan: null, photo: null, agreeTerms: false,
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const totalINR = country.serviceFee + Math.round((form.entryType === "multiple" && country.govFeeMulti ? country.govFeeMulti : country.govFee) * 85);
  const canNext = () => {
    if (step === 0) return form.firstName && form.lastName && form.email && form.phone && form.dob && form.gender && form.passportNumber && form.passportExpiry;
    if (step === 1) return form.travelDate && form.entryType;
    if (step === 2) return true;
    if (step === 3) return form.agreeTerms;
    return true;
  };
  const handlePayment = () => {
    onSubmit({
      id: "VB-" + Date.now().toString(36).toUpperCase(),
      country: { id: country.id, name: country.name, flag: country.flag, processingDays: country.processingDays },
      form: { firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone, dob: form.dob, passportNumber: form.passportNumber, travelDate: form.travelDate, returnDate: form.returnDate, entryType: form.entryType, entryPort: form.entryPort, accommodation: form.accommodation },
      totalINR, status: "submitted", createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="form-container fade-in">
      <button className="form-back" onClick={onBack}>← Back to destinations</button>
      <div className="form-header">
        <div className="country-flag">{country.flag}</div>
        <div><div className="form-title">{country.name} e-Visa</div><div className="form-subtitle">Processing: {country.processingDays} business days · {country.maxStay} stay</div></div>
      </div>
      <div className="steps-bar">{STEPS.map((_, i) => <div key={i} className={`step-segment ${i < step ? "done" : i === step ? "current" : ""}`} />)}</div>
      <div className="step-label">Step {step + 1} of {STEPS.length} — {STEPS[step]}</div>

      {step === 0 && <>
        <div style={{ background: "#dbeafe", borderRadius: 10, padding: "10px 16px", fontSize: 13, color: "#1e40af", marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
          ✓ Signed in as <strong>{user?.email}</strong>
        </div>
        <div className="field-row">
          <div className="field-group"><label className="field-label">First Name *</label><input className="field-input" placeholder="As on passport" value={form.firstName} onChange={e=>set("firstName",e.target.value)}/></div>
          <div className="field-group"><label className="field-label">Last Name *</label><input className="field-input" placeholder="As on passport" value={form.lastName} onChange={e=>set("lastName",e.target.value)}/></div>
        </div>
        <div className="field-row">
          <div className="field-group"><label className="field-label">Email *</label><input className="field-input" type="email" placeholder="you@email.com" value={form.email} onChange={e=>set("email",e.target.value)}/></div>
          <div className="field-group"><label className="field-label">Phone *</label><input className="field-input" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e=>set("phone",e.target.value)}/></div>
        </div>
        <div className="field-row">
          <div className="field-group"><label className="field-label">Date of Birth *</label><input className="field-input" type="date" value={form.dob} onChange={e=>set("dob",e.target.value)}/></div>
          <div className="field-group"><label className="field-label">Gender *</label><select className="field-input" value={form.gender} onChange={e=>set("gender",e.target.value)}><option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></div>
        </div>
        <div className="field-row">
          <div className="field-group"><label className="field-label">Passport Number *</label><input className="field-input" placeholder="e.g. Z1234567" value={form.passportNumber} onChange={e=>set("passportNumber",e.target.value.toUpperCase())}/></div>
          <div className="field-group"><label className="field-label">Passport Expiry *</label><input className="field-input" type="date" value={form.passportExpiry} onChange={e=>set("passportExpiry",e.target.value)}/></div>
        </div>
      </>}

      {step === 1 && <>
        <div className="field-row">
          <div className="field-group"><label className="field-label">Travel Date *</label><input className="field-input" type="date" value={form.travelDate} onChange={e=>set("travelDate",e.target.value)}/></div>
          <div className="field-group"><label className="field-label">Return Date</label><input className="field-input" type="date" value={form.returnDate} onChange={e=>set("returnDate",e.target.value)}/></div>
        </div>
        {country.govFeeMulti && <div className="field-group"><label className="field-label">Entry Type *</label><select className="field-input" value={form.entryType} onChange={e=>set("entryType",e.target.value)}><option value="single">Single Entry (${country.govFee} govt fee)</option><option value="multiple">Multiple Entry (${country.govFeeMulti} govt fee)</option></select></div>}
        <div className="field-group"><label className="field-label">Port of Entry</label><input className="field-input" placeholder="e.g. Noi Bai International Airport, Hanoi" value={form.entryPort} onChange={e=>set("entryPort",e.target.value)}/></div>
        <div className="field-group"><label className="field-label">Accommodation Address</label><input className="field-input" placeholder="Hotel name and address" value={form.accommodation} onChange={e=>set("accommodation",e.target.value)}/></div>
      </>}

      {step === 2 && <>
        <div className="field-group"><label className="field-label">Passport Bio Page Scan</label>
          <div className="field-file" onClick={()=>set("passportScan","passport_scan_"+Date.now()+".jpg")}>
            {form.passportScan ? <div style={{color:"var(--success)",fontWeight:600}}>✓ {form.passportScan}</div> : <><div className="field-file-label">📄 Click to upload passport scan</div><div className="field-file-sub">JPEG or PNG, max 2MB, clear & legible</div></>}
          </div>
        </div>
        <div className="field-group"><label className="field-label">Passport-size Photo</label>
          <div className="field-file" onClick={()=>set("photo","passport_photo_"+Date.now()+".jpg")}>
            {form.photo ? <div style={{color:"var(--success)",fontWeight:600}}>✓ {form.photo}</div> : <><div className="field-file-label">📸 Click to upload photo</div><div className="field-file-sub">White background, no glasses, front-facing</div></>}
          </div>
        </div>
        <div style={{background:"#fef3c7",border:"1px solid #fde68a",borderRadius:10,padding:"14px 18px",fontSize:13,color:"#92400e",lineHeight:1.6}}>
          <strong>Requirements for {country.name}:</strong>
          <ul style={{margin:"8px 0 0 18px"}}>{country.requirements.map((r,i)=><li key={i} style={{marginBottom:3}}>{r}</li>)}</ul>
        </div>
      </>}

      {step === 3 && <>
        <div className="payment-summary">
          <div style={{fontWeight:600,fontSize:15,marginBottom:14,color:"var(--ink)"}}>Order Summary</div>
          <div className="payment-row"><span>{country.flag} {country.name} e-Visa ({form.entryType==="multiple"?"Multiple":"Single"} Entry)</span></div>
          <div className="payment-row"><span>Government Fee</span><span>${form.entryType==="multiple"&&country.govFeeMulti?country.govFeeMulti:country.govFee} <span className="inr">(~₹{Math.round((form.entryType==="multiple"&&country.govFeeMulti?country.govFeeMulti:country.govFee)*85)})</span></span></div>
          <div className="payment-row"><span>VisaBridge Service Fee</span><span>₹{country.serviceFee}</span></div>
          <div className="payment-row total"><span>Total</span><span>₹{totalINR.toLocaleString("en-IN")}</span></div>
        </div>
        <div style={{display:"flex",gap:10,fontSize:14,marginBottom:14,alignItems:"flex-start"}}>
          <input type="checkbox" checked={form.agreeTerms} onChange={e=>set("agreeTerms",e.target.checked)} style={{marginTop:3}}/>
          <span style={{color:"var(--ink-soft)",lineHeight:1.5}}>I confirm all details are accurate as per my passport. I agree to the Terms of Service and understand the government visa fee is non-refundable. VisaBridge service fee will be refunded if the visa is rejected due to our error.</span>
        </div>
        <div style={{background:"#d1fae5",borderRadius:10,padding:"12px 18px",fontSize:13,color:"#065f46",display:"flex",alignItems:"center",gap:8}}>🔒 Payment secured with 256-bit encryption. We accept UPI, Cards, Net Banking.</div>
      </>}

      <div className="form-actions">
        {step > 0 ? <button className="btn-secondary" onClick={()=>setStep(step-1)}>← Back</button> : <div/>}
        {step < 3 ? <button className="btn-primary" onClick={()=>setStep(step+1)} disabled={!canNext()}>Continue →</button> :
          <button className="btn-primary" onClick={handlePayment} disabled={!form.agreeTerms} style={{background:form.agreeTerms?"#059669":undefined,padding:"12px 32px",fontSize:15}}>Pay ₹{totalINR.toLocaleString("en-IN")} & Submit</button>}
      </div>
    </div>
  );
};

const SuccessPage = ({ order, goToDash }) => (
  <div className="success-container fade-in">
    <div className="success-check">✓</div>
    <h2>Application Submitted!</h2>
    <p>Your {order.country.name} e-Visa application has been received. Our team will verify your documents and submit to the government portal within 24 hours. You'll get status updates via email and WhatsApp.</p>
    <div className="success-ref">Reference: {order.id}</div><br/>
    <button className="btn-primary" onClick={goToDash}>View My Applications →</button>
  </div>
);

const Dashboard = ({ orders, onNewApp, user }) => (
  <div className="dashboard fade-in">
    <div className="dash-header">
      <div><div className="dash-welcome">Welcome, {user?.displayName?.split(" ")[0] || "Traveller"}</div><div className="dash-sub">Track all your visa applications in one place</div></div>
      <button className="btn-primary" onClick={onNewApp}>+ New Application</button>
    </div>
    {orders.length === 0 ? (
      <div className="empty-state"><div className="empty-state-icon">🗺️</div><h3>No applications yet</h3><p>Your visa applications will appear here once you apply.</p><button className="btn-primary" onClick={onNewApp}>Start Your First Application</button></div>
    ) : orders.map((o, idx) => {
      const st = STATUS_MAP[o.status] || STATUS_MAP.submitted;
      return (
        <div className="order-card" key={o._fid || o.id || idx}>
          <div className="order-flag">{o.country?.flag}</div>
          <div className="order-info">
            <div className="order-country">{o.country?.name} e-Visa</div>
            <div className="order-detail">{o.id} · Applied {new Date(o.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}{o.form?.travelDate && ` · Travel: ${new Date(o.form.travelDate).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}`}</div>
          </div>
          <div className="order-status" style={{background:st.bg,color:st.color}}>{st.label}</div>
          <div className="order-amount">₹{(o.totalINR||0).toLocaleString("en-IN")}</div>
        </div>
      );
    })}
  </div>
);

// ─── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const { user, loading, authLoading, error, orders, countries, countriesLoading, signInWithGoogle, signOut, saveOrder } = useFirebase();
  const [page, setPage] = useState("home");
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const [filter, setFilter] = useState("all");
  const destRef = useRef(null);

  useEffect(() => { const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); return () => s.remove(); }, []);

  // When user signs in while on auth-gate, auto-redirect
  useEffect(() => {
    if (user && page === "auth-gate") { setPage("apply"); window.scrollTo(0, 0); }
  }, [user, page]);

  const handleApply = (c) => { setSelectedCountry(c); setPage(user ? "apply" : "auth-gate"); window.scrollTo(0, 0); };
  const handleSubmit = async (order) => { const saved = await saveOrder(order); setLastOrder(saved); setPage("success"); window.scrollTo(0, 0); };
  const regions = ["all", ...new Set(countries.map(c => c.region))];
  const filtered = filter === "all" ? countries : countries.filter(c => c.region === filter);

  if (loading || countriesLoading) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",flexDirection:"column",gap:16,fontFamily:"var(--font-body)"}}>
      <div className="spinner dark" style={{width:28,height:28}}/><span style={{color:"var(--ink-muted)",fontSize:14}}>Loading VisaBridge...</span>
    </div>
  );

  return (
    <div className="app-shell">
      <Nav page={page} setPage={setPage} orders={orders} user={user} onSignOut={signOut} onSignIn={signInWithGoogle} authLoading={authLoading} />

      {page === "home" && <>
        <Hero onExplore={() => destRef.current?.scrollIntoView({ behavior: "smooth" })} countryCount={countries.length} />
        <TrustBar />
        <HowItWorks />
        <div className="section" ref={destRef}>
          <div className="section-title">Choose Your Destination</div>
          <div className="section-sub">All countries below offer e-Visa to Indian passport holders</div>
          <div style={{display:"flex",gap:6,marginBottom:24,flexWrap:"wrap"}}>
            {regions.map(r => <button key={r} onClick={()=>setFilter(r)} style={{fontFamily:"var(--font-body)",fontSize:13,fontWeight:filter===r?600:400,padding:"6px 16px",borderRadius:999,border:filter===r?"1.5px solid var(--accent-vivid)":"1.5px solid var(--border)",background:filter===r?"var(--accent-vivid)":"transparent",color:filter===r?"white":"var(--ink-soft)",cursor:"pointer",transition:"all .2s",textTransform:"capitalize"}}>{r==="all"?"All Regions":r}</button>)}
          </div>
          <div className="country-grid">{filtered.map(c => <CountryCard key={c.id} c={c} onApply={handleApply} />)}</div>
        </div>
      </>}

      {page === "auth-gate" && <AuthGate onSignIn={signInWithGoogle} authLoading={authLoading} error={error} onBack={()=>setPage("home")} />}

      {page === "apply" && selectedCountry && user && <ApplicationForm country={selectedCountry} onBack={()=>setPage("home")} onSubmit={handleSubmit} user={user} />}

      {page === "success" && lastOrder && <SuccessPage order={lastOrder} goToDash={()=>{setPage("dashboard");window.scrollTo(0,0);}} />}

      {page === "dashboard" && (user ? <Dashboard orders={orders} onNewApp={()=>setPage("home")} user={user} /> : <AuthGate onSignIn={signInWithGoogle} authLoading={authLoading} error={error} onBack={()=>setPage("home")} />)}

      <footer className="footer">© 2026 VisaBridge · For Indian Passport Holders · Not affiliated with any government entity<br/><span style={{fontSize:11,marginTop:4,display:"inline-block"}}>Visa fees and processing times are indicative and subject to change by issuing authorities.</span></footer>
    </div>
  );
}
