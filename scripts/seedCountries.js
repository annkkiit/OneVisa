/**
 * Seed script — populates Firestore "Countries" collection
 * Run: node scripts/seedCountries.js
 *
 * Data model per document:
 * ─────────────────────────────────────────────────────────
 *  id              (string)   — doc ID, e.g. "vietnam"
 *  name            (string)   — display name
 *  flag            (string)   — emoji flag
 *  region          (string)   — geographic region
 *  tag             (string)   — promo tag shown on card ("Most Popular", etc.)
 *  active          (boolean)  — whether to show in listings
 *  sortOrder       (number)   — display order
 *  popular         (boolean)  — featured on homepage
 *
 *  ── Visa Info ──
 *  visaType        (string)   — e.g. "e-Visa", "Visa on Arrival", "eTA"
 *  entryType       (string)   — "Single Entry", "Multiple Entry", "Single / Multiple"
 *  validFor        (string)   — validity period from issue/entry
 *  maxStay         (string)   — max stay per visit
 *  processingDays  (string)   — estimated business days
 *  extensible      (boolean)  — can the visa be extended in-country
 *
 *  ── Fees ──
 *  govFee          (number)   — govt fee (single entry) in source currency
 *  govFeeMulti     (number|null) — govt fee (multiple entry), null if N/A
 *  serviceFee      (number)   — VisaBridge service fee in INR
 *  currency        (string)   — currency code for govt fee (USD, QAR, etc.)
 *
 *  ── Eligibility ──
 *  eligiblePassports (string[]) — passport nationalities accepted
 *  ageRestriction    (string|null) — e.g. "18+" or null
 *  restrictedNationalities (string[]) — nationalities NOT eligible
 *
 *  ── Requirements ──
 *  requirements    (string[]) — list of docs/conditions needed
 *  documents       (object[]) — structured doc list:
 *      { name, type, description, mandatory }
 *
 *  ── Travel Info ──
 *  portsOfEntry    (string[]) — airports/land borders that accept this visa
 *  embassyContact  (string|null) — embassy/consulate contact info
 *  travelAdvisory  (string|null) — any special notes
 *  yellowFever     (boolean)  — yellow fever vaccination required
 *  covidRules      (string|null) — current covid entry rules
 *
 *  ── Extensibility ──
 *  extras          (map)      — open-ended key/value map for future fields
 *                               e.g. { "insuranceRequired": true, "biometricsNeeded": false }
 *                               UI ignores unknown keys, so new fields can be
 *                               added here without code changes.
 *  tags            (string[]) — flexible label array for filtering/search
 *                               e.g. ["tourist", "business-eligible", "fast-track"]
 *
 *  ── Metadata ──
 *  createdAt       (string)   — ISO timestamp
 *  updatedAt       (string)   — ISO timestamp
 *  version         (number)   — schema version (bump when model shape changes)
 * ─────────────────────────────────────────────────────────
 */

import { initializeApp } from "firebase/app";
import { getFirestore, doc, writeBatch } from "firebase/firestore";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBBBlh-GqMQDhzS5gKUdZdkvw7BAxXdjF8",
  authDomain: "onevisa-10b44.firebaseapp.com",
  projectId: "onevisa-10b44",
  storageBucket: "onevisa-10b44.firebasestorage.app",
  messagingSenderId: "418685214857",
  appId: "1:418685214857:web:04092fa35752154919e658",
  measurementId: "G-D1KMC1FLQR",
};

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);
const now = new Date().toISOString();

const COUNTRIES = [
  {
    id: "vietnam",
    name: "Vietnam",
    flag: "\u{1F1FB}\u{1F1F3}",
    region: "Southeast Asia",
    tag: "Most Popular",
    active: true,
    sortOrder: 1,
    popular: true,

    visaType: "e-Visa",
    entryType: "Single / Multiple",
    validFor: "90 days from entry",
    maxStay: "90 days",
    processingDays: "3\u20135",
    extensible: false,

    govFee: 25,
    govFeeMulti: 50,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    ageRestriction: null,
    restrictedNationalities: [],

    requirements: [
      "Passport valid 6+ months",
      "2 blank passport pages",
      "Passport bio page scan (JPEG)",
      "Passport-size photo (white bg)",
      "Travel dates & entry port",
    ],
    documents: [
      { name: "Passport Bio Page", type: "scan", description: "Clear colour scan of passport bio page, JPEG/PNG, min 300 DPI", mandatory: true },
      { name: "Passport Photo", type: "photo", description: "4x6 cm, white background, no glasses, front-facing, taken within 6 months", mandatory: true },
      { name: "Travel Itinerary", type: "text", description: "Planned entry date, exit date, and port of entry", mandatory: true },
    ],

    portsOfEntry: [
      "Noi Bai International Airport (Hanoi)",
      "Tan Son Nhat International Airport (Ho Chi Minh City)",
      "Da Nang International Airport",
      "Cam Ranh International Airport (Nha Trang)",
      "Phu Quoc International Airport",
    ],
    embassyContact: "Embassy of Vietnam, New Delhi: +91-11-2301-7714",
    travelAdvisory: null,
    yellowFever: false,
    covidRules: null,

    extras: {},
    tags: ["tourist", "popular", "multiple-entry-available"],
    version: 1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "thailand",
    name: "Thailand",
    flag: "\u{1F1F9}\u{1F1ED}",
    region: "Southeast Asia",
    tag: "Quick Approval",
    active: true,
    sortOrder: 2,
    popular: true,

    visaType: "e-Visa",
    entryType: "Single Entry",
    validFor: "60 days",
    maxStay: "60 days",
    processingDays: "1\u20133",
    extensible: true,

    govFee: 35,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    ageRestriction: null,
    restrictedNationalities: [],

    requirements: [
      "Passport valid 6+ months",
      "Recent passport photo",
      "Confirmed accommodation",
      "Return flight ticket",
    ],
    documents: [
      { name: "Passport Bio Page", type: "scan", description: "Clear colour scan, JPEG/PNG", mandatory: true },
      { name: "Passport Photo", type: "photo", description: "4x6 cm, white background, recent", mandatory: true },
      { name: "Accommodation Proof", type: "document", description: "Hotel booking or host invitation letter", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed return/onward flight booking", mandatory: true },
    ],

    portsOfEntry: [
      "Suvarnabhumi Airport (Bangkok)",
      "Don Mueang Airport (Bangkok)",
      "Phuket International Airport",
      "Chiang Mai International Airport",
    ],
    embassyContact: "Royal Thai Embassy, New Delhi: +91-11-2467-4201",
    travelAdvisory: "Visa can be extended by 30 days at any Thai Immigration office for 1,900 THB",
    yellowFever: false,
    covidRules: null,

    extras: {},
    tags: ["tourist", "popular", "fast-track", "extendable"],
    version: 1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "qatar",
    name: "Qatar",
    flag: "\u{1F1F6}\u{1F1E6}",
    region: "Middle East",
    tag: "",
    active: true,
    sortOrder: 3,
    popular: false,

    visaType: "e-Visa",
    entryType: "Single Entry",
    validFor: "90 days from issue",
    maxStay: "30 days",
    processingDays: "3\u20137",
    extensible: false,

    govFee: 100,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "QAR",

    eligiblePassports: ["Indian"],
    ageRestriction: null,
    restrictedNationalities: [],

    requirements: [
      "Passport valid 6+ months",
      "Passport bio page scan",
      "Return flight booking",
      "Hotel reservation",
      "Passport-size photograph",
    ],
    documents: [
      { name: "Passport Bio Page", type: "scan", description: "Clear scan, JPEG/PNG", mandatory: true },
      { name: "Passport Photo", type: "photo", description: "White background, 4x6 cm", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed return flight booking", mandatory: true },
      { name: "Hotel Reservation", type: "document", description: "Confirmed hotel booking for duration of stay", mandatory: true },
      { name: "Bank Statement", type: "document", description: "Last 3 months bank statement showing sufficient funds", mandatory: false },
    ],

    portsOfEntry: [
      "Hamad International Airport (Doha)",
    ],
    embassyContact: "Embassy of Qatar, New Delhi: +91-11-2467-5050",
    travelAdvisory: "Dress modestly in public areas. Alcohol only in licensed venues.",
    yellowFever: false,
    covidRules: null,

    extras: {},
    tags: ["tourist", "business-eligible"],
    version: 1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "cambodia",
    name: "Cambodia",
    flag: "\u{1F1F0}\u{1F1ED}",
    region: "Southeast Asia",
    tag: "Budget Friendly",
    active: true,
    sortOrder: 4,
    popular: false,

    visaType: "e-Visa",
    entryType: "Single Entry",
    validFor: "90 days from issue",
    maxStay: "30 days",
    processingDays: "1\u20133",
    extensible: true,

    govFee: 36,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    ageRestriction: null,
    restrictedNationalities: [],

    requirements: [
      "Passport valid 6+ months",
      "Passport-size photo",
      "Passport bio page scan",
    ],
    documents: [
      { name: "Passport Bio Page", type: "scan", description: "Clear colour scan, JPEG/PNG", mandatory: true },
      { name: "Passport Photo", type: "photo", description: "4x6 cm, white background, recent photo", mandatory: true },
    ],

    portsOfEntry: [
      "Phnom Penh International Airport",
      "Siem Reap International Airport",
      "Bavet (Land Border)",
      "Cham Yeam (Land Border)",
      "Poi Pet (Land Border)",
    ],
    embassyContact: "Royal Embassy of Cambodia, New Delhi: +91-11-2412-7747",
    travelAdvisory: "e-Visa valid only at airports and select land borders listed above",
    yellowFever: false,
    covidRules: null,

    extras: {},
    tags: ["tourist", "budget", "extendable"],
    version: 1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "kenya",
    name: "Kenya",
    flag: "\u{1F1F0}\u{1F1EA}",
    region: "Africa",
    tag: "",
    active: true,
    sortOrder: 5,
    popular: false,

    visaType: "eTA",
    entryType: "Single Entry",
    validFor: "90 days",
    maxStay: "90 days",
    processingDays: "3\u20135",
    extensible: false,

    govFee: 32.5,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    ageRestriction: null,
    restrictedNationalities: [],

    requirements: [
      "Passport valid 6+ months",
      "Passport-size photo",
      "Yellow fever vaccination",
      "Return ticket",
      "Accommodation proof",
    ],
    documents: [
      { name: "Passport Bio Page", type: "scan", description: "Clear scan, JPEG/PNG", mandatory: true },
      { name: "Passport Photo", type: "photo", description: "Recent photo, white background", mandatory: true },
      { name: "Yellow Fever Certificate", type: "document", description: "International Certificate of Vaccination (ICV) for Yellow Fever", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed return/onward flight", mandatory: true },
      { name: "Accommodation Proof", type: "document", description: "Hotel booking or host invitation letter", mandatory: true },
    ],

    portsOfEntry: [
      "Jomo Kenyatta International Airport (Nairobi)",
      "Moi International Airport (Mombasa)",
      "Kisumu International Airport",
    ],
    embassyContact: "High Commission of Kenya, New Delhi: +91-11-2618-9553",
    travelAdvisory: "Yellow fever vaccination mandatory. Carry physical certificate.",
    yellowFever: true,
    covidRules: null,

    extras: {},
    tags: ["tourist", "yellow-fever-required"],
    version: 1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "srilanka",
    name: "Sri Lanka",
    flag: "\u{1F1F1}\u{1F1F0}",
    region: "South Asia",
    tag: "Neighbour Favourite",
    active: true,
    sortOrder: 6,
    popular: true,

    visaType: "eTA",
    entryType: "Single / Double",
    validFor: "30 days",
    maxStay: "30 days",
    processingDays: "1\u20132",
    extensible: true,

    govFee: 50,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    ageRestriction: null,
    restrictedNationalities: [],

    requirements: [
      "Passport valid 6+ months",
      "Passport bio page scan",
      "Recent passport photo",
      "Return ticket",
    ],
    documents: [
      { name: "Passport Bio Page", type: "scan", description: "Clear colour scan, JPEG/PNG", mandatory: true },
      { name: "Passport Photo", type: "photo", description: "Recent passport-size photo, white background", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed return flight booking", mandatory: true },
    ],

    portsOfEntry: [
      "Bandaranaike International Airport (Colombo)",
      "Mattala Rajapaksa International Airport (Hambantota)",
    ],
    embassyContact: "Sri Lanka High Commission, New Delhi: +91-11-2301-0201",
    travelAdvisory: "eTA extendable up to 90 days at Dept of Immigration, Colombo",
    yellowFever: false,
    covidRules: null,

    extras: {},
    tags: ["tourist", "popular", "neighbour", "extendable"],
    version: 1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "malaysia",
    name: "Malaysia",
    flag: "\u{1F1F2}\u{1F1FE}",
    region: "Southeast Asia",
    tag: "Visa-Free till Dec '26",
    active: true,
    sortOrder: 7,
    popular: true,

    visaType: "Visa-Free / eNTRI",
    entryType: "Single Entry",
    validFor: "30 days",
    maxStay: "30 days",
    processingDays: "1\u20133",
    extensible: false,

    govFee: 0,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "MYR",

    eligiblePassports: ["Indian"],
    ageRestriction: null,
    restrictedNationalities: [],

    requirements: [
      "Passport valid 6+ months",
      "Passport-size photo",
      "Confirmed return ticket",
      "Accommodation details",
    ],
    documents: [
      { name: "Passport Bio Page", type: "scan", description: "Clear scan, JPEG/PNG", mandatory: true },
      { name: "Passport Photo", type: "photo", description: "Recent photo, white background", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed return/onward flight within 30 days", mandatory: true },
      { name: "Accommodation Details", type: "text", description: "Hotel booking or host address in Malaysia", mandatory: true },
    ],

    portsOfEntry: [
      "Kuala Lumpur International Airport (KLIA)",
      "KLIA2",
      "Penang International Airport",
      "Kota Kinabalu International Airport",
      "Langkawi International Airport",
    ],
    embassyContact: "Malaysian High Commission, New Delhi: +91-11-2611-1297",
    travelAdvisory: "Visa-free entry for Indian nationals valid until Dec 2026. Only for tourism — no work permitted.",
    yellowFever: false,
    covidRules: null,

    extras: {},
    tags: ["tourist", "popular", "visa-free"],
    version: 1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "georgia",
    name: "Georgia",
    flag: "\u{1F1EC}\u{1F1EA}",
    region: "Europe",
    tag: "Hidden Gem",
    active: true,
    sortOrder: 8,
    popular: false,

    visaType: "e-Visa",
    entryType: "Single Entry",
    validFor: "120 days",
    maxStay: "30 days",
    processingDays: "5\u20137",
    extensible: false,

    govFee: 35,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    ageRestriction: null,
    restrictedNationalities: [],

    requirements: [
      "Passport valid 6+ months",
      "Passport bio page scan",
      "Passport-size photo",
      "Travel insurance",
      "Bank statement (3 months)",
    ],
    documents: [
      { name: "Passport Bio Page", type: "scan", description: "Clear colour scan, JPEG/PNG", mandatory: true },
      { name: "Passport Photo", type: "photo", description: "4x6 cm, white background, recent", mandatory: true },
      { name: "Travel Insurance", type: "document", description: "Coverage for full duration of stay, min $30,000 medical coverage", mandatory: true },
      { name: "Bank Statement", type: "document", description: "Last 3 months, showing min $500/day equivalent", mandatory: true },
      { name: "Flight Booking", type: "document", description: "Round-trip flight reservation", mandatory: true },
    ],

    portsOfEntry: [
      "Tbilisi International Airport",
      "Kutaisi International Airport",
      "Batumi International Airport",
    ],
    embassyContact: "Embassy of Georgia, New Delhi: +91-11-4052-2052",
    travelAdvisory: "Travel insurance mandatory. Bank statement must show sufficient funds for entire stay.",
    yellowFever: false,
    covidRules: null,

    extras: {},
    tags: ["tourist", "insurance-required"],
    version: 1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "bahrain",
    name: "Bahrain",
    flag: "\u{1F1E7}\u{1F1ED}",
    region: "Middle East",
    tag: "",
    active: true,
    sortOrder: 9,
    popular: false,

    visaType: "e-Visa",
    entryType: "Single Entry",
    validFor: "30 days from issue",
    maxStay: "14 days",
    processingDays: "1\u20133",
    extensible: false,

    govFee: 9,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "BHD",

    eligiblePassports: ["Indian"],
    ageRestriction: null,
    restrictedNationalities: [],

    requirements: [
      "Passport valid 6+ months",
      "Passport-size photo",
      "Passport bio page",
      "Return ticket",
      "Hotel booking",
    ],
    documents: [
      { name: "Passport Bio Page", type: "scan", description: "Clear scan, JPEG/PNG", mandatory: true },
      { name: "Passport Photo", type: "photo", description: "White background, recent", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed return flight", mandatory: true },
      { name: "Hotel Booking", type: "document", description: "Confirmed hotel reservation in Bahrain", mandatory: true },
    ],

    portsOfEntry: [
      "Bahrain International Airport",
      "King Fahd Causeway (land border from Saudi Arabia)",
    ],
    embassyContact: "Embassy of Bahrain, New Delhi: +91-11-2668-9777",
    travelAdvisory: null,
    yellowFever: false,
    covidRules: null,

    extras: {},
    tags: ["tourist", "business-eligible"],
    version: 1,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "ethiopia",
    name: "Ethiopia",
    flag: "\u{1F1EA}\u{1F1F9}",
    region: "Africa",
    tag: "",
    active: true,
    sortOrder: 10,
    popular: false,

    visaType: "e-Visa",
    entryType: "Single Entry",
    validFor: "30 days",
    maxStay: "30 days",
    processingDays: "3\u20135",
    extensible: true,

    govFee: 82,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    ageRestriction: null,
    restrictedNationalities: [],

    requirements: [
      "Passport valid 6+ months",
      "Passport-size photo",
      "Passport bio page scan",
      "Accommodation details",
    ],
    documents: [
      { name: "Passport Bio Page", type: "scan", description: "Clear colour scan, JPEG/PNG", mandatory: true },
      { name: "Passport Photo", type: "photo", description: "Recent photo, white background", mandatory: true },
      { name: "Accommodation Details", type: "text", description: "Hotel booking or host invitation letter", mandatory: true },
      { name: "Travel Itinerary", type: "text", description: "Planned travel dates and cities to visit", mandatory: false },
    ],

    portsOfEntry: [
      "Bole International Airport (Addis Ababa)",
    ],
    embassyContact: "Embassy of Ethiopia, New Delhi: +91-11-2619-7807",
    travelAdvisory: "e-Visa only valid for entry via Bole International Airport, Addis Ababa. Land borders not accepted.",
    yellowFever: false,
    covidRules: null,

    extras: {},
    tags: ["tourist", "extendable"],
    version: 1,
    createdAt: now,
    updatedAt: now,
  },
];

async function seed() {
  console.log(`Seeding ${COUNTRIES.length} countries into Firestore "Countries" collection...`);

  const batch = writeBatch(db);
  for (const country of COUNTRIES) {
    const ref = doc(db, "Countries", country.id);
    batch.set(ref, country);
  }

  await batch.commit();
  console.log("Done! All countries seeded successfully.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
