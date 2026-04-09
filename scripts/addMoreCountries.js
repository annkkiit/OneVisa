/**
 * Adds more popular destinations missing from Firestore.
 * Also cleans up the sri-lanka/srilanka duplicate.
 *
 * Run: node scripts/addMoreCountries.js
 */
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, deleteDoc } from "firebase/firestore";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBBBlh-GqMQDhzS5gKUdZdkvw7BAxXdjF8",
  authDomain: "onevisa-10b44.firebaseapp.com",
  projectId: "onevisa-10b44",
  storageBucket: "onevisa-10b44.firebasestorage.app",
  messagingSenderId: "418685214857",
  appId: "1:418685214857:web:04092fa35752154919e658",
};

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);
const now = new Date().toISOString();

const BANDS = [
  { min: 85, label: "High", color: "#10b981", message: "Your application looks strong. You meet the key requirements for {country}." },
  { min: 60, max: 85, label: "Medium", color: "#f59e0b", message: "Your application has potential, but there are things to fix. We can help." },
  { min: 0, max: 60, label: "Low", color: "#ef4444", message: "There are issues that will likely cause rejection. Don't apply yet. Talk to us first." },
];

const commonQ = (name, months = 6, pages = 2) => [
  {
    id: "passport_validity", question: "When does your passport expire?", type: "date", weight: 2, evaluator: "months_from_now",
    thresholds: [
      { min: months, score: 100, label: "Valid", detail: `Your passport meets ${name}'s ${months}-month requirement.` },
      { min: 3, max: months, score: 30, label: "Risky", detail: `${name} requires ${months}+ months passport validity from entry date.` },
      { min: 0, max: 3, score: 0, label: "Will be rejected", detail: "Renew your passport before applying. Takes 1-2 weeks at a Passport Seva Kendra." },
    ],
  },
  {
    id: "blank_pages", question: "How many blank pages does your passport have?", type: "select", weight: 2,
    options: pages === 1 ? ["0", "1", "2+"] : ["0", "1", "2", "3+"],
    scores: pages === 1 ? [0, 80, 100] : [0, 20, 80, 100],
    labels: pages === 1 ? ["Will be rejected", "Just enough", "Good"] : ["Will be rejected", "Risky", "Acceptable", "Good"],
    details: pages === 1
      ? [`${name} requires at least 1 blank page.`, `You meet the minimum.`, "Plenty of space."]
      : [`${name} requires at least 2 blank pages.`, "Cutting it close. One stamp and you're short.", "You meet the minimum.", "Plenty of space."],
  },
  {
    id: "travel_date", question: "When are you travelling?", type: "date", weight: 1, evaluator: "days_from_now",
    thresholds: [
      { min: 14, score: 100, label: "Plenty of time", detail: "You have enough time for standard processing." },
      { min: 7, max: 14, score: 60, label: "Tight", detail: "Apply now to avoid delays." },
      { min: 0, max: 7, score: 20, label: "Urgent", detail: "Very tight timeline. Contact us on WhatsApp for priority help." },
    ],
  },
  {
    id: "previous_rejection", question: "Have you ever had a visa rejected for any country?", type: "select", weight: 1,
    options: ["No", "Yes, once", "Yes, multiple times"],
    scores: [100, 50, 20],
    labels: ["Clean", "Moderate risk", "Higher scrutiny"],
    details: ["Clean record. No impact.", "Disclose it honestly. We'll help frame the context.", "Multiple rejections can trigger scrutiny. Let us review first."],
  },
];

const COUNTRIES = [
  {
    id: "saudi-arabia",
    name: "Saudi Arabia",
    flag: "\u{1F1F8}\u{1F1E6}",
    region: "Middle East",
    tag: "Umrah & Tourism",
    active: true,
    sortOrder: 11,
    popular: true,

    visaType: "e-Visa",
    entryType: "Single / Multiple",
    validFor: "1 year",
    maxStay: "90 days",
    processingDays: "1\u20133",
    extensible: false,

    govFee: 199,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    requirements: [
      "Passport valid 6+ months",
      "Passport photo (white background)",
      "Valid UK/US/Schengen visa OR GCC residency (for eVisa eligibility)",
      "Hotel booking or tour operator confirmation",
      "Return flight ticket",
    ],
    documents: [
      { name: "Passport Front", type: "scan", description: "Clear colour scan", mandatory: true },
      { name: "Passport Back", type: "scan", description: "Clear colour scan", mandatory: true },
      { name: "Profile Photo", type: "photo", description: "White background, front-facing", mandatory: true },
      { name: "Supporting Visa", type: "document", description: "Valid UK/US/Schengen visa or GCC residency", mandatory: true },
    ],

    portsOfEntry: ["King Abdulaziz International Airport (Jeddah)", "King Khalid International Airport (Riyadh)", "King Fahd International Airport (Dammam)"],
    embassyContact: "Embassy of Saudi Arabia, New Delhi: +91-11-2687-1051",
    travelAdvisory: "Saudi eVisa is primarily issued as single-entry for Indians since Dec 2025. Multiple-entry is discretionary. Umrah pilgrims should apply separately via the Nusuk platform.",
    yellowFever: false,

    photoSpec: "White background, recent photo, front-facing, no glasses",
    calculatorMetaTitle: "Saudi Arabia Visa Approval Calculator for Indians",
    calculatorMetaDescription: "Free tool to check if your Saudi Arabia eVisa will be approved. Checks eligibility, documents, and requirements for Indian passport holders.",
    calculatorConfig: {
      enabled: true,
      questions: [
        ...commonQ("Saudi Arabia", 6, 2),
        {
          id: "supporting_visa",
          question: "Do you have a valid UK, US, or Schengen visa or GCC residency?",
          type: "select", weight: 2,
          options: ["Yes, currently valid", "Expired or about to expire", "No, never had one"],
          scores: [100, 20, 0],
          labels: ["Eligible", "Not eligible", "Not eligible"],
          details: [
            "You meet Saudi's eVisa eligibility.",
            "Saudi eVisa requires a CURRENTLY valid supporting visa. An expired one doesn't qualify.",
            "Indian passport holders need a valid UK/US/Schengen visa or GCC residency to apply for Saudi eVisa. Without one, you must apply at the embassy.",
          ],
        },
        {
          id: "purpose",
          question: "What's your travel purpose?",
          type: "select", weight: 1,
          options: ["Tourism", "Umrah / Religious", "Business"],
          scores: [100, 60, 100],
          labels: ["Simple", "Different route", "Simple"],
          details: [
            "Tourism eVisa is straightforward.",
            "For Umrah, apply through the official Nusuk platform separately. The tourist eVisa is not for Umrah.",
            "Business visa follows the same eVisa process if you have a supporting visa.",
          ],
        },
      ],
      resultBands: BANDS,
    },

    tags: ["tourist", "popular", "umrah"],
    version: 2,
    createdAt: now,
    updatedAt: now,
  },

  {
    id: "mauritius",
    name: "Mauritius",
    flag: "\u{1F1F2}\u{1F1FA}",
    region: "Africa",
    tag: "Visa-Free",
    active: true,
    sortOrder: 12,
    popular: true,

    visaType: "Visa on Arrival",
    entryType: "Single Entry",
    validFor: "60 days",
    maxStay: "60 days",
    processingDays: "0",
    extensible: true,

    govFee: 0,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    requirements: [
      "Passport valid 6+ months",
      "Return flight ticket",
      "Confirmed hotel booking",
      "Proof of sufficient funds (~$100/day)",
    ],
    documents: [
      { name: "Passport Front", type: "scan", description: "Clear colour scan", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed return or onward flight", mandatory: true },
      { name: "Hotel Booking", type: "document", description: "Confirmed accommodation", mandatory: true },
    ],

    portsOfEntry: ["Sir Seewoosagur Ramgoolam International Airport (Port Louis)"],
    embassyContact: "High Commission of Mauritius, New Delhi: +91-11-2410-2161",
    travelAdvisory: "Free visa on arrival for Indians, up to 60 days. Extension possible through the Passport and Immigration Office in Port Louis.",
    yellowFever: false,

    photoSpec: "Not required (visa is free on arrival)",
    calculatorMetaTitle: "Mauritius Travel Readiness for Indians 2026",
    calculatorMetaDescription: "Check if you're ready for Mauritius travel. Free visa on arrival for Indians up to 60 days. Verify documents and travel readiness.",
    calculatorConfig: {
      enabled: true,
      questions: [
        ...commonQ("Mauritius", 6, 1),
        {
          id: "hotel_booking",
          question: "Do you have confirmed hotel or resort booking?",
          type: "select", weight: 2,
          options: ["Yes, confirmed", "Booking with family/friends", "Not yet"],
          scores: [100, 80, 40],
          labels: ["Ready", "Acceptable", "Needs attention"],
          details: [
            "Keep the booking confirmation ready for immigration.",
            "You'll need a letter from your host confirming accommodation.",
            "Mauritius requires accommodation proof. Book a refundable hotel to proceed.",
          ],
        },
        {
          id: "return_ticket",
          question: "Do you have a confirmed return ticket?",
          type: "select", weight: 2,
          options: ["Yes", "No"],
          scores: [100, 0],
          labels: ["Ready", "Will be rejected"],
          details: [
            "Keep the ticket ready.",
            "Mauritius will not allow entry without a confirmed return or onward ticket.",
          ],
        },
      ],
      resultBands: BANDS,
    },

    tags: ["tourist", "popular", "visa-free", "honeymoon", "beach"],
    version: 2,
    createdAt: now,
    updatedAt: now,
  },

  {
    id: "bhutan",
    name: "Bhutan",
    flag: "\u{1F1E7}\u{1F1F9}",
    region: "South Asia",
    tag: "Permit Required",
    active: true,
    sortOrder: 13,
    popular: true,

    visaType: "Entry Permit",
    entryType: "Single Entry",
    validFor: "As requested",
    maxStay: "As requested",
    processingDays: "1",
    extensible: true,

    govFee: 17, // SDF is ~Rs 1200/night = roughly $17/night
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    requirements: [
      "Indian passport (6+ months validity) OR Voter ID card",
      "Birth certificate for minors under 18",
      "Sustainable Development Fee (₹1200/night per person)",
      "Hotel booking or host invitation",
      "Return ticket",
    ],
    documents: [
      { name: "Passport or Voter ID", type: "scan", description: "Indian passport or Voter ID card", mandatory: true },
      { name: "Hotel Booking", type: "document", description: "Confirmed accommodation", mandatory: true },
    ],

    portsOfEntry: ["Paro International Airport", "Phuentsholing (land border from West Bengal)", "Gelephu (land border)", "Samdrup Jongkhar (land border)"],
    embassyContact: "Royal Bhutanese Embassy, New Delhi: +91-11-2688-9807",
    travelAdvisory: "Indians don't need a visa but need an Entry Permit. Sustainable Development Fee (SDF) of ₹1200/night per person applies for tourism. Children 6-12 pay 50%, under 5 exempt.",
    yellowFever: false,

    sdfRequired: true,
    sdfPerNightInr: 1200,
    photoSpec: "Not required",
    calculatorMetaTitle: "Bhutan Travel Permit Calculator for Indians",
    calculatorMetaDescription: "Check your readiness for Bhutan travel. Indians need an entry permit, not a visa. Includes SDF calculation.",
    calculatorConfig: {
      enabled: true,
      questions: [
        {
          id: "document_ready",
          question: "Do you have a valid Indian passport or Voter ID?",
          type: "select", weight: 2,
          options: ["Valid passport (6+ months)", "Voter ID only", "Neither"],
          scores: [100, 90, 0],
          labels: ["Perfect", "Acceptable", "Required"],
          details: [
            "A passport is ideal for Bhutan entry.",
            "Voter ID (EPIC) is accepted for Bhutan entry. Make sure it's not expired.",
            "You need either a valid Indian passport or Voter ID to enter Bhutan.",
          ],
        },
        {
          id: "nights",
          question: "How many nights will you stay in Bhutan?",
          type: "select", weight: 1,
          options: ["1-3 nights", "4-7 nights", "8+ nights"],
          scores: [100, 100, 100],
          labels: ["Short trip", "Week trip", "Long trip"],
          details: [
            "SDF = ₹1200 × nights = ₹1,200 to ₹3,600 total.",
            "SDF = ₹1200 × nights = ₹4,800 to ₹8,400 total.",
            "SDF = ₹1200 × nights = ₹9,600+ total.",
          ],
        },
        {
          id: "hotel_booking",
          question: "Do you have confirmed accommodation in Bhutan?",
          type: "select", weight: 1,
          options: ["Yes, hotel booked", "Tour operator handling it", "Not yet"],
          scores: [100, 100, 50],
          labels: ["Ready", "Ready", "Get it booked"],
          details: [
            "Great. Keep confirmation handy.",
            "Your tour operator will handle it.",
            "Book accommodation before applying for the permit.",
          ],
        },
      ],
      resultBands: BANDS,
    },

    tags: ["tourist", "popular", "neighbour", "permit-required"],
    version: 2,
    createdAt: now,
    updatedAt: now,
  },

  {
    id: "philippines",
    name: "Philippines",
    flag: "\u{1F1F5}\u{1F1ED}",
    region: "Southeast Asia",
    tag: "Visa-Free with AJACSSUK",
    active: true,
    sortOrder: 14,
    popular: true,

    visaType: "e-Visa / Visa-Free",
    entryType: "Single Entry",
    validFor: "30 days",
    maxStay: "30 days",
    processingDays: "3\u20135",
    extensible: true,

    govFee: 67, // ~₹5560
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    requirements: [
      "Passport valid 6+ months",
      "Recent passport photo (white background)",
      "Confirmed return or onward ticket",
      "Hotel booking or host invitation",
      "Proof of financial capacity",
    ],
    documents: [
      { name: "Passport Front", type: "scan", description: "Clear colour scan", mandatory: true },
      { name: "Passport Back", type: "scan", description: "Clear colour scan", mandatory: true },
      { name: "Profile Photo", type: "photo", description: "White background, front-facing", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed return or onward ticket", mandatory: true },
      { name: "Hotel Booking", type: "document", description: "Accommodation proof", mandatory: true },
    ],

    portsOfEntry: ["Ninoy Aquino International Airport (Manila)", "Mactan-Cebu International Airport", "Clark International Airport"],
    embassyContact: "Embassy of the Philippines, New Delhi: +91-11-2688-9091",
    travelAdvisory: "Indians with valid AJACSSUK visas (Australian, Japanese, American, Canadian, Schengen, Singaporean, UK) get 30-day visa-free entry. Without it, 14-day visa-free OR eVisa required.",
    yellowFever: false,

    photoSpec: "Recent photo, white background, front-facing",
    calculatorMetaTitle: "Philippines Visa Approval Calculator for Indians",
    calculatorMetaDescription: "Check your Philippines visa eligibility. Free 14-day or 30-day visa-free entry possible depending on your supporting visas.",
    calculatorConfig: {
      enabled: true,
      questions: [
        ...commonQ("Philippines", 6, 1),
        {
          id: "ajacssuk_visa",
          question: "Do you have a valid visa or residence permit from USA, Japan, Australia, Canada, Schengen, Singapore, or UK?",
          type: "select", weight: 2,
          options: ["Yes", "No"],
          scores: [100, 60],
          labels: ["Easier entry", "Standard route"],
          details: [
            "You qualify for 30-day visa-free entry to the Philippines. Just need return ticket and accommodation.",
            "You can still enter visa-free for 14 days, or apply for a regular eVisa for longer stays. Both work.",
          ],
        },
        {
          id: "duration",
          question: "How many days do you plan to stay?",
          type: "select", weight: 1,
          options: ["14 days or less", "15-30 days", "More than 30 days"],
          scores: [100, 80, 50],
          labels: ["Visa-free OK", "Need supporting visa or eVisa", "Extension needed"],
          details: [
            "You can enter visa-free with just a return ticket.",
            "You need either an AJACSSUK visa for 30-day visa-free OR apply for an eVisa.",
            "Apply for an eVisa and plan to extend inside the Philippines.",
          ],
        },
      ],
      resultBands: BANDS,
    },

    tags: ["tourist", "popular", "visa-free"],
    version: 2,
    createdAt: now,
    updatedAt: now,
  },

  {
    id: "russia",
    name: "Russia",
    flag: "\u{1F1F7}\u{1F1FA}",
    region: "Europe",
    tag: "Fast e-Visa",
    active: true,
    sortOrder: 15,
    popular: true,

    visaType: "e-Visa",
    entryType: "Single Entry",
    validFor: "60 days",
    maxStay: "16 days",
    processingDays: "3\u20134",
    extensible: false,

    govFee: 52,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    requirements: [
      "Passport valid 6+ months",
      "Recent passport photo",
      "Apply 4-86 days before travel",
      "Entry through designated e-Visa ports",
    ],
    documents: [
      { name: "Passport Front", type: "scan", description: "Clear colour scan", mandatory: true },
      { name: "Profile Photo", type: "photo", description: "White background, front-facing", mandatory: true },
    ],

    portsOfEntry: ["Sheremetyevo International Airport (Moscow)", "Domodedovo International Airport (Moscow)", "Pulkovo International Airport (St. Petersburg)", "Sochi International Airport"],
    embassyContact: "Embassy of Russia, New Delhi: +91-11-2611-0640",
    travelAdvisory: "Russia eVisa allows 16 days of stay within a 60-day validity window. No invitation letter or hotel booking required. Apply no earlier than 86 days and no later than 4 days before travel.",
    yellowFever: false,

    photoSpec: "Recent passport photo, white background",
    calculatorMetaTitle: "Russia Visa Approval Calculator for Indians 2026",
    calculatorMetaDescription: "Check your Russia eVisa eligibility. 16-day stay, $52 fee, fast processing for Indian passport holders.",
    calculatorConfig: {
      enabled: true,
      questions: [
        ...commonQ("Russia", 6, 2),
        {
          id: "application_timing",
          question: "When do you plan to apply?",
          type: "select", weight: 1,
          options: ["4-86 days before travel (ideal)", "Less than 4 days before travel", "More than 86 days before"],
          scores: [100, 0, 0],
          labels: ["Within window", "Too late", "Too early"],
          details: [
            "Perfect. Russia accepts applications 4-86 days before travel.",
            "Russia eVisas cannot be filed less than 4 days before travel. You'll need to adjust your dates or apply for a regular visa.",
            "Russia doesn't accept applications more than 86 days in advance. Wait a few days and apply again.",
          ],
        },
      ],
      resultBands: BANDS,
    },

    tags: ["tourist", "popular", "fast-evisa"],
    version: 2,
    createdAt: now,
    updatedAt: now,
  },

  {
    id: "seychelles",
    name: "Seychelles",
    flag: "\u{1F1F8}\u{1F1E8}",
    region: "Africa",
    tag: "Visa-Free",
    active: true,
    sortOrder: 16,
    popular: true,

    visaType: "Visitor's Permit",
    entryType: "Single Entry",
    validFor: "90 days",
    maxStay: "90 days",
    processingDays: "0\u20131",
    extensible: true,

    govFee: 0,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    requirements: [
      "Passport valid 6+ months",
      "Return or onward ticket",
      "Confirmed accommodation",
      "Sufficient funds for the stay",
      "Travel Health Authorization (online, free)",
    ],
    documents: [
      { name: "Passport Front", type: "scan", description: "Clear colour scan", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed return or onward ticket", mandatory: true },
      { name: "Hotel Booking", type: "document", description: "Confirmed accommodation", mandatory: true },
    ],

    portsOfEntry: ["Seychelles International Airport (Mahé)"],
    embassyContact: "Honorary Consulate of Seychelles, Mumbai",
    travelAdvisory: "Seychelles doesn't issue visas. Indian travellers get a free Visitor's Permit on arrival, valid for 90 days. Travel Health Authorization must be filed online before travel.",
    yellowFever: false,

    photoSpec: "Not required",
    calculatorMetaTitle: "Seychelles Travel Readiness for Indians",
    calculatorMetaDescription: "Check your Seychelles travel readiness. Visa-free 90-day visitor's permit for Indians. Travel Health Authorization required.",
    calculatorConfig: {
      enabled: true,
      questions: [
        ...commonQ("Seychelles", 6, 1),
        {
          id: "hotel_booking",
          question: "Do you have confirmed accommodation?",
          type: "select", weight: 2,
          options: ["Yes, hotel/resort booked", "Staying with family/friends", "Not yet"],
          scores: [100, 80, 30],
          labels: ["Ready", "Acceptable", "Required"],
          details: [
            "Keep confirmation ready for the Travel Health Authorization form.",
            "You'll need a letter from your host.",
            "Seychelles requires confirmed accommodation proof before issuing the entry permit.",
          ],
        },
        {
          id: "tha_aware",
          question: "Did you know you need to file the Travel Health Authorization online before travel?",
          type: "select", weight: 1,
          options: ["Yes, I'll file it", "Yes, I need help", "No"],
          scores: [100, 80, 60],
          labels: ["Aware", "Need help", "Good to know"],
          details: [
            "File it at seychelles.govtas.com before flying.",
            "We can help you file it as part of our service.",
            "Seychelles requires an online Travel Health Authorization (THA). It's free but mandatory.",
          ],
        },
      ],
      resultBands: BANDS,
    },

    tags: ["tourist", "popular", "visa-free", "honeymoon", "beach"],
    version: 2,
    createdAt: now,
    updatedAt: now,
  },

  {
    id: "fiji",
    name: "Fiji",
    flag: "\u{1F1EB}\u{1F1EF}",
    region: "Oceania",
    tag: "Visa-Free",
    active: true,
    sortOrder: 17,
    popular: false,

    visaType: "Visa on Arrival",
    entryType: "Single Entry",
    validFor: "120 days",
    maxStay: "120 days",
    processingDays: "0",
    extensible: true,

    govFee: 0,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    requirements: [
      "Passport valid 6+ months",
      "Return or onward ticket",
      "Confirmed accommodation",
      "Sufficient funds",
    ],
    documents: [
      { name: "Passport Front", type: "scan", description: "Clear colour scan", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed onward flight", mandatory: true },
    ],

    portsOfEntry: ["Nadi International Airport", "Nausori International Airport (Suva)"],
    embassyContact: "High Commission of Fiji, New Delhi: +91-11-2616-2281",
    travelAdvisory: "Free visa on arrival for Indians, valid for 120 days. Extendable to 6 months total through the Department of Immigration.",
    yellowFever: false,

    photoSpec: "Not required",
    calculatorMetaTitle: "Fiji Travel Readiness for Indians",
    calculatorMetaDescription: "Check your Fiji travel readiness. Free 120-day visa on arrival for Indians.",
    calculatorConfig: {
      enabled: true,
      questions: commonQ("Fiji", 6, 1),
      resultBands: BANDS,
    },

    tags: ["tourist", "visa-free", "beach", "island"],
    version: 2,
    createdAt: now,
    updatedAt: now,
  },
];

async function seed() {
  console.log(`Adding ${COUNTRIES.length} new countries...`);
  for (const c of COUNTRIES) {
    await setDoc(doc(db, "Countries", c.id), c, { merge: true });
    console.log(`  ✓ ${c.name}`);
  }

  // Clean up sri-lanka / srilanka duplicate (keep sri-lanka, delete srilanka)
  console.log("\nCleaning up duplicate sri-lanka entries...");
  try {
    await deleteDoc(doc(db, "Countries", "srilanka"));
    console.log("  ✓ Removed 'srilanka' (keeping 'sri-lanka')");
  } catch (e) {
    console.log("  (no duplicate found)");
  }

  console.log("\nDone!");
  process.exit(0);
}

seed().catch(err => { console.error("Seed failed:", err); process.exit(1); });
