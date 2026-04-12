/**
 * Migrates existing country data into visaRules.in (India) subcollection pattern.
 * Also seeds basic rules for Pakistan and Bangladesh for the top 10 countries.
 *
 * Data structure after migration:
 *   Countries/{id}
 *     ├── (shared fields: name, flag, region, portsOfEntry, etc.)
 *     └── visaRules: {
 *           "in": { govFee, requirements, processingDays, eligible, ... },
 *           "pk": { govFee, requirements, processingDays, eligible, ... },
 *         }
 *
 * Run: node --env-file=.env.local scripts/seedVisaRules.js
 */
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, setDoc } from "firebase/firestore";
import { FIREBASE_CONFIG } from "./firebaseConfig.js";

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);

// Fields that are nationality-specific (move into visaRules)
const NATIONALITY_FIELDS = [
  "govFee", "govFeeMulti", "serviceFee", "currency",
  "requirements", "documents", "eligiblePassports",
  "calculatorConfig", "calculatorMetaTitle", "calculatorMetaDescription",
  "photoSpec", "travelAdvisory",
];

// Fields that are shared across nationalities (stay at top level)
const SHARED_FIELDS = [
  "name", "flag", "region", "tag", "active", "sortOrder", "popular",
  "visaType", "entryType", "validFor", "maxStay", "processingDays", "extensible",
  "portsOfEntry", "embassyContact", "yellowFever", "covidRules",
  "extras", "tags", "version", "createdAt", "updatedAt",
  "tdacIncluded", "tdacFee", "sdfRequired", "sdfPerNightInr", "imugaRequired",
];

// Countries where Pakistan/Bangladesh passport holders are NOT eligible for eVisa
// (they need embassy visa instead — we mark as not available)
const NOT_ELIGIBLE_PK = ["japan", "south-korea", "singapore", "australia", "new-zealand"];
const NOT_ELIGIBLE_BD = ["japan", "south-korea", "singapore", "australia", "new-zealand"];

// Fee adjustments for PK/BD (some countries charge more for certain nationalities)
const PK_FEE_OVERRIDES = {
  "uae": { govFee: 90, currency: "USD" },     // Higher for Pakistani nationals
  "saudi-arabia": { govFee: 440, currency: "SAR" }, // Umrah/visit visa
  "turkey": { govFee: 50, currency: "USD", notes: "No supporting visa required for Pakistani nationals" },
};

const BD_FEE_OVERRIDES = {
  "uae": { govFee: 90, currency: "USD" },
  "malaysia": { govFee: 25, currency: "MYR", notes: "eVisa required (no visa-free for Bangladeshi)" },
};

async function migrate() {
  console.log("Fetching all countries...");
  const snap = await getDocs(collection(db, "Countries"));
  const countries = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  console.log(`Found ${countries.length} countries. Migrating...`);

  let migrated = 0;

  for (const c of countries) {
    // Build India visa rules from existing top-level fields
    const inRules = {};
    for (const field of NATIONALITY_FIELDS) {
      if (c[field] !== undefined) {
        inRules[field] = c[field];
      }
    }
    inRules.eligible = true;
    inRules.sourceCountry = "in";

    // Build Pakistan rules (basic version — same fees unless overridden)
    const pkRules = {
      ...inRules,
      sourceCountry: "pk",
      eligible: !NOT_ELIGIBLE_PK.includes(c.id),
      eligiblePassports: ["Pakistani"],
      ...(PK_FEE_OVERRIDES[c.id] || {}),
    };
    if (!pkRules.eligible) {
      pkRules.notes = "eVisa not available for Pakistani passport holders. Embassy visa required.";
    }

    // Build Bangladesh rules
    const bdRules = {
      ...inRules,
      sourceCountry: "bd",
      eligible: !NOT_ELIGIBLE_BD.includes(c.id),
      eligiblePassports: ["Bangladeshi"],
      ...(BD_FEE_OVERRIDES[c.id] || {}),
    };
    if (!bdRules.eligible) {
      bdRules.notes = "eVisa not available for Bangladeshi passport holders. Embassy visa required.";
    }

    // Write visaRules to the country doc
    const visaRules = {
      in: inRules,
      pk: pkRules,
      bd: bdRules,
    };

    await setDoc(doc(db, "Countries", c.id), { visaRules, updatedAt: new Date().toISOString() }, { merge: true });
    migrated++;

    if (migrated % 10 === 0) console.log(`  ... ${migrated}/${countries.length}`);
  }

  console.log(`\nMigrated ${migrated} countries with visaRules for IN, PK, BD.`);
  process.exit(0);
}

migrate().catch(err => { console.error("Migration failed:", err); process.exit(1); });
