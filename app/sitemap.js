import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, getDocs, query, where } from "firebase/firestore";

const SITE_URL = "https://getonevisa.com";

const FIREBASE_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// ISR-friendly: regenerate sitemap hourly
export const revalidate = 3600;

// Fallback list of known countries — ensures sitemap always has content
// even if Firestore is unreachable during build
const FALLBACK_COUNTRIES = [
  "vietnam", "thailand", "qatar", "cambodia", "kenya", "sri-lanka",
  "malaysia", "georgia", "bahrain", "ethiopia", "indonesia", "myanmar", "laos",
  "singapore", "japan", "south-korea", "hong-kong", "uzbekistan", "kyrgyzstan",
  "tajikistan", "kazakhstan", "turkey", "oman", "iran", "armenia", "azerbaijan",
  "jordan", "egypt", "morocco", "tanzania", "uganda", "madagascar", "djibouti",
  "benin", "zambia", "zimbabwe", "mozambique", "south-africa", "nigeria",
  "colombia", "australia", "new-zealand", "moldova", "uae", "maldives", "nepal",
  "saudi-arabia", "mauritius", "bhutan", "philippines", "russia", "seychelles", "fiji",
];

const FALLBACK_BLOGS = [
  "thailand-tdac-mandatory-2026", "uae-visa-overhaul-2026", "vietnam-evisa-90-days-2026",
  "indonesia-bali-tourist-tax-2026", "japan-evisa-launch-2026", "maldives-free-voa-imuga-2026",
  "malaysia-visa-free-extended-2026", "nepal-india-visa-free-2026", "sri-lanka-free-visa-t20-2026",
  "schengen-visa-fee-increase-2026",
];

const TIMEOUT_MS = 8000;

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}

async function fetchCountries() {
  try {
    const app = getApps().length === 0 ? initializeApp(FIREBASE_CONFIG) : getApps()[0];
    const db = getFirestore(app);
    const snap = await withTimeout(getDocs(collection(db, "Countries")), TIMEOUT_MS);
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(c => c.active !== false);
  } catch (e) {
    console.warn("Sitemap: countries fetch failed, using fallback", e.message);
    return FALLBACK_COUNTRIES.map(id => ({ id, updatedAt: null }));
  }
}

async function fetchBlogs() {
  try {
    const app = getApps().length === 0 ? initializeApp(FIREBASE_CONFIG) : getApps()[0];
    const db = getFirestore(app);
    const q = query(collection(db, "blogs"), where("published", "==", true));
    const snap = await withTimeout(getDocs(q), TIMEOUT_MS);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("Sitemap: blogs fetch failed, using fallback", e.message);
    return FALLBACK_BLOGS.map(slug => ({ slug, updatedAt: null }));
  }
}

export default async function sitemap() {
  const countries = await fetchCountries();
  const blogs = await fetchBlogs();
  const now = new Date();

  const staticPages = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/lp`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/calculator`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/refund-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/cancellation-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/shipping-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];

  const countryLpPages = countries.map(c => ({
    url: `${SITE_URL}/lp/${c.id}`,
    lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const visaPages = countries.map(c => ({
    url: `${SITE_URL}/visa/${c.id}`,
    lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const calculatorPages = countries
    .filter(c => !c.calculatorConfig || c.calculatorConfig?.enabled !== false)
    .map(c => ({
      url: `${SITE_URL}/calculator/${c.id}`,
      lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  const blogPages = blogs.map(b => ({
    url: `${SITE_URL}/blog/${b.slug}`,
    lastModified: b.updatedAt ? new Date(b.updatedAt) : now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticPages, ...visaPages, ...countryLpPages, ...calculatorPages, ...blogPages];
}
