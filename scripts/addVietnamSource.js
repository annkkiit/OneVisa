/**
 * Adds Vietnam as a source country + seeds visa rules for Vietnamese passport holders.
 * Run: node --env-file=.env.local scripts/addVietnamSource.js
 */
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, collection, getDocs } from "firebase/firestore";
import { FIREBASE_CONFIG } from "./firebaseConfig.js";

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);
const now = new Date().toISOString();

// Step 1: Add Vietnam to SourceCountries
const VN_SOURCE = {
  code: "vn",
  name: "Vietnam",
  flag: "\u{1F1FB}\u{1F1F3}",
  demonym: "Vietnamese",
  passportName: "Vietnamese Passport",

  currency: "VND",
  currencySymbol: "\u20AB",
  exchangeRateToUSD: 0.00004,
  usdToLocal: 25000,
  paymentGateway: "stripe",
  stripeKeyEnv: "NEXT_PUBLIC_STRIPE_KEY",
  serviceFee: 125000, // ~$5 USD in VND
  serviceCurrency: "VND",
  gstRate: 0,

  defaultLanguage: "vi",
  phonePrefix: "+84",
  dateFormat: "DD/MM/YYYY",

  active: true,
  sortOrder: 7,
  default: false,

  createdAt: now,
  updatedAt: now,
};

// Step 2: Countries where Vietnamese passport holders are visa-free or have eVisa
const VN_VISA_RULES = {
  // ASEAN visa-free
  thailand: { govFee: 0, currency: "USD", eligible: true, processingDays: "0", requirements: ["Passport valid 6+ months", "Return ticket"], notes: "Visa-free for Vietnamese nationals (up to 30 days under ASEAN agreement)" },
  cambodia: { govFee: 0, currency: "USD", eligible: true, processingDays: "0", requirements: ["Passport valid 6+ months"], notes: "Visa-free for Vietnamese nationals (up to 30 days)" },
  indonesia: { govFee: 0, currency: "USD", eligible: true, processingDays: "0", requirements: ["Passport valid 6+ months", "Return ticket"], notes: "Visa-free for Vietnamese (up to 30 days)" },
  singapore: { govFee: 0, currency: "USD", eligible: true, processingDays: "0", requirements: ["Passport valid 6+ months", "Return ticket", "Accommodation proof"], notes: "Visa-free for Vietnamese (up to 30 days)" },
  malaysia: { govFee: 0, currency: "USD", eligible: true, processingDays: "0", requirements: ["Passport valid 6+ months", "Return ticket"], notes: "Visa-free for Vietnamese (up to 30 days)" },
  laos: { govFee: 0, currency: "USD", eligible: true, processingDays: "0", requirements: ["Passport valid 6+ months"], notes: "Visa-free for Vietnamese (up to 30 days)" },
  myanmar: { govFee: 0, currency: "USD", eligible: true, processingDays: "0", requirements: ["Passport valid 6+ months"], notes: "Visa-free for Vietnamese (up to 14 days)" },
  philippines: { govFee: 0, currency: "USD", eligible: true, processingDays: "0", requirements: ["Passport valid 6+ months", "Return ticket"], notes: "Visa-free for Vietnamese (up to 21 days)" },

  // eVisa available
  "south-korea": { govFee: 7, currency: "USD", eligible: true, processingDays: "1-3", requirements: ["Passport valid 6+ months", "K-ETA application", "Passport photo", "Travel itinerary"] },
  japan: { govFee: 0, currency: "USD", eligible: true, processingDays: "5-7", requirements: ["Passport valid 6+ months", "Embassy visa application", "Bank statements", "Employment proof", "Flight booking", "Hotel booking"], notes: "Vietnamese can apply via embassy or eVisa (if eligible)" },
  "sri-lanka": { govFee: 50, currency: "USD", eligible: true, processingDays: "1-2", requirements: ["Passport valid 6+ months", "Passport photo", "Return ticket"] },
  maldives: { govFee: 0, currency: "USD", eligible: true, processingDays: "0", requirements: ["Passport valid 6+ months", "Hotel booking", "Return ticket", "IMUGA form"], notes: "Free visa on arrival for 30 days" },
  nepal: { govFee: 30, currency: "USD", eligible: true, processingDays: "0", requirements: ["Passport valid 6+ months", "Passport photo"], notes: "Visa on arrival available for Vietnamese" },
  qatar: { govFee: 100, currency: "QAR", eligible: true, processingDays: "3-7", requirements: ["Passport valid 6+ months", "Passport photo", "Return ticket", "Hotel booking"] },
  uae: { govFee: 100, currency: "USD", eligible: true, processingDays: "2-4", requirements: ["Passport valid 6+ months", "Passport photo", "Return ticket", "Hotel booking", "Bank statement"] },
  turkey: { govFee: 50, currency: "USD", eligible: true, processingDays: "3-5", requirements: ["Passport valid 6+ months", "Passport photo", "eVisa application"], notes: "eVisa available for Vietnamese passport holders" },
  egypt: { govFee: 25, currency: "USD", eligible: true, processingDays: "3-5", requirements: ["Passport valid 6+ months", "Passport photo", "Hotel booking", "Return ticket"] },
  kenya: { govFee: 30, currency: "USD", eligible: true, processingDays: "3-5", requirements: ["Passport valid 6+ months", "Passport photo", "Yellow fever certificate", "Return ticket"] },
  ethiopia: { govFee: 82, currency: "USD", eligible: true, processingDays: "3-5", requirements: ["Passport valid 6+ months", "Passport photo", "Accommodation details"] },
  georgia: { govFee: 20, currency: "USD", eligible: true, processingDays: "5-7", requirements: ["Passport valid 6+ months", "Passport photo", "Travel insurance", "Bank statement"] },
  russia: { govFee: 52, currency: "USD", eligible: true, processingDays: "3-4", requirements: ["Passport valid 6+ months", "Passport photo", "Apply 4-86 days before travel"] },
  australia: { govFee: 125, currency: "AUD", eligible: true, processingDays: "10-15", requirements: ["Passport valid 6+ months", "Passport photo", "Bank statements (6 months)", "Employment proof", "Travel insurance", "Flight booking", "Hotel booking"] },
  "new-zealand": { govFee: 12, currency: "NZD", eligible: true, processingDays: "3-5", requirements: ["Passport valid 3+ months beyond departure", "Passport photo", "Return ticket", "Proof of funds"] },

  // Not eligible for eVisa (embassy only)
  "hong-kong": { govFee: 0, currency: "USD", eligible: false, notes: "Vietnamese need a pre-arranged visa for Hong Kong. Apply at the nearest Chinese embassy." },
};

// Default rules for countries not listed above
const DEFAULT_VN_RULE = {
  eligible: true,
  govFee: 0,
  currency: "USD",
  requirements: ["Passport valid 6+ months", "Check specific country requirements"],
  notes: "Requirements may vary. Contact us for the latest information.",
};

async function seed() {
  // Add Vietnam as source country
  console.log("Adding Vietnam as source country...");
  await setDoc(doc(db, "SourceCountries", "vn"), VN_SOURCE);
  console.log("  ✓ SourceCountries/vn");

  // Add visa rules to each destination country
  console.log("\nAdding Vietnamese visa rules to destination countries...");
  const snap = await getDocs(collection(db, "Countries"));
  let updated = 0;

  for (const d of snap.docs) {
    const id = d.id;
    if (id === "vietnam") continue; // Skip Vietnam itself

    const existingData = d.data();
    const existingRules = existingData.visaRules || {};
    const vnRule = VN_VISA_RULES[id] || DEFAULT_VN_RULE;

    // Build full rule with source-country metadata
    const fullRule = {
      ...vnRule,
      sourceCountry: "vn",
      eligiblePassports: ["Vietnamese"],
      serviceFee: VN_SOURCE.serviceFee,
    };

    // If the country already has requirements from IN rules, and VN doesn't have specific ones, copy them
    if (!vnRule.requirements && existingRules.in?.requirements) {
      fullRule.requirements = existingRules.in.requirements;
    }

    await setDoc(doc(db, "Countries", id), {
      visaRules: { ...existingRules, vn: fullRule },
      updatedAt: now,
    }, { merge: true });

    updated++;
  }

  console.log(`  ✓ Updated ${updated} countries with Vietnamese visa rules`);

  // Mark Vietnam destination as not applicable for Vietnamese source
  console.log("\nMarking Vietnam as N/A for Vietnamese passport holders...");
  const vnDoc = await getDocs(collection(db, "Countries"));
  const vnCountry = vnDoc.docs.find(d => d.id === "vietnam");
  if (vnCountry) {
    const existingRules = vnCountry.data().visaRules || {};
    await setDoc(doc(db, "Countries", "vietnam"), {
      visaRules: {
        ...existingRules,
        vn: { eligible: false, notes: "You don't need a visa for your own country.", sourceCountry: "vn" },
      },
    }, { merge: true });
    console.log("  ✓ Vietnam marked as N/A for Vietnamese");
  }

  console.log("\nDone!");
  process.exit(0);
}

seed().catch(err => { console.error("Seed failed:", err); process.exit(1); });
