/**
 * Adds popular countries missing from Firestore: UAE, Maldives, Nepal
 * Run: node scripts/addPopularCountries.js
 */
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";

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

const COMMON_BANDS = [
  { min: 85, label: "High", color: "#10b981", message: "Your application looks strong. You meet the key requirements for a {country} eVisa." },
  { min: 60, max: 85, label: "Medium", color: "#f59e0b", message: "Your application has potential, but there are things to fix. We can help." },
  { min: 0, max: 60, label: "Low", color: "#ef4444", message: "There are issues that will likely cause rejection. Don't apply yet. Talk to us first." },
];

const COUNTRIES = [
  {
    id: "uae",
    name: "United Arab Emirates",
    flag: "\u{1F1E6}\u{1F1EA}",
    region: "Middle East",
    tag: "Most Popular",
    active: true,
    sortOrder: 2,
    popular: true,

    visaType: "e-Visa",
    entryType: "Single / Multiple",
    validFor: "58 days from issue",
    maxStay: "30 days",
    processingDays: "2\u20134",
    extensible: true,

    govFee: 63,
    govFeeMulti: 175,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    requirements: [
      "Passport valid 6+ months",
      "Passport photo",
      "Return flight ticket",
      "Hotel booking or host invitation",
      "Bank statement (last 3 months)",
    ],
    documents: [
      { name: "Passport Front", type: "scan", description: "Clear colour scan, JPEG/PNG", mandatory: true },
      { name: "Passport Back", type: "scan", description: "Clear colour scan, JPEG/PNG", mandatory: true },
      { name: "Profile Photo", type: "photo", description: "White background, front-facing", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed return flight booking", mandatory: true },
      { name: "Hotel Booking", type: "document", description: "Confirmed hotel reservation", mandatory: true },
    ],

    portsOfEntry: ["Dubai International Airport", "Abu Dhabi International Airport", "Sharjah International Airport"],
    embassyContact: "UAE Embassy, New Delhi: +91-11-2412-8434",
    travelAdvisory: "From 2026, UAE has new visa categories and expanded VoA eligibility. Overstay fines now start immediately at AED 50/day.",
    yellowFever: false,

    photoSpec: "White background, 35x45 mm, recent photo, front-facing",
    calculatorMetaTitle: "UAE Visa Approval Calculator | Check Your Chances",
    calculatorMetaDescription: "Free tool to check if your UAE eVisa will be approved. Checks passport, documents, and common rejection reasons for Indian passport holders.",
    calculatorConfig: {
      enabled: true,
      questions: [
        {
          id: "passport_validity",
          question: "When does your passport expire?",
          type: "date", weight: 2, evaluator: "months_from_now",
          thresholds: [
            { min: 6, score: 100, label: "Valid", detail: "Your passport meets UAE's 6-month requirement." },
            { min: 3, max: 6, score: 30, label: "Risky", detail: "UAE requires 6+ months passport validity from entry date." },
            { min: 0, max: 3, score: 0, label: "Will be rejected", detail: "Renew your passport before applying. Takes 1-2 weeks at a Passport Seva Kendra." },
          ],
        },
        {
          id: "blank_pages",
          question: "How many blank pages does your passport have?",
          type: "select", weight: 2,
          options: ["0", "1", "2+"],
          scores: [0, 60, 100],
          labels: ["Will be rejected", "Just enough", "Good"],
          details: [
            "UAE requires at least 1 blank page. Get pages added or renew.",
            "You meet the minimum. UAE requires 1 blank page.",
            "Plenty of space. No issues.",
          ],
        },
        {
          id: "travel_date",
          question: "When are you travelling?",
          type: "date", weight: 1, evaluator: "days_from_now",
          thresholds: [
            { min: 14, score: 100, label: "Plenty of time", detail: "You have enough time for standard UAE eVisa processing." },
            { min: 7, max: 14, score: 60, label: "Tight", detail: "UAE eVisas typically process in 2-4 days. Apply now." },
            { min: 0, max: 7, score: 20, label: "Urgent", detail: "Very tight timeline. Contact us on WhatsApp for priority help." },
          ],
        },
        {
          id: "hotel_booking",
          question: "Do you have confirmed hotel or accommodation proof?",
          type: "select", weight: 1,
          options: ["Yes", "Staying with friends/family", "Not yet"],
          scores: [100, 70, 30],
          labels: ["Ready", "Acceptable", "Needs attention"],
          details: [
            "Keep your hotel confirmation ready for upload.",
            "You'll need an invitation letter + host's Emirates ID copy.",
            "UAE requires accommodation proof. Book a refundable hotel or get an invitation from a UAE resident.",
          ],
        },
        {
          id: "bank_statement",
          question: "Can you show a recent bank statement with sufficient balance?",
          type: "select", weight: 1,
          options: ["Yes, strong balance", "Moderate balance", "Low balance"],
          scores: [100, 60, 20],
          labels: ["Strong", "Acceptable", "May trigger scrutiny"],
          details: [
            "Strong financials improve your chances significantly.",
            "UAE looks for roughly ₹50,000+ per week of stay. If borderline, we can help present it.",
            "Insufficient funds is a common rejection reason. Consider a sponsor letter or fixed deposit proof.",
          ],
        },
        {
          id: "previous_rejection",
          question: "Have you ever had a UAE or other visa rejected?",
          type: "select", weight: 1,
          options: ["No", "Yes, once", "Yes, multiple times"],
          scores: [100, 50, 20],
          labels: ["Clean", "Moderate risk", "Higher scrutiny"],
          details: [
            "Clean record. No impact on your UAE application.",
            "Disclose it honestly. We'll help you frame the context.",
            "Multiple rejections can trigger additional scrutiny. Let us review first.",
          ],
        },
      ],
      resultBands: COMMON_BANDS,
    },

    tags: ["tourist", "popular"],
    version: 2,
    createdAt: now,
    updatedAt: now,
  },

  {
    id: "maldives",
    name: "Maldives",
    flag: "\u{1F1F2}\u{1F1FB}",
    region: "South Asia",
    tag: "Visa-Free",
    active: true,
    sortOrder: 6,
    popular: true,

    visaType: "Visa on Arrival",
    entryType: "Single Entry",
    validFor: "30 days",
    maxStay: "30 days",
    processingDays: "0\u20131",
    extensible: true,

    govFee: 0,
    govFeeMulti: null,
    serviceFee: 500,
    currency: "USD",

    eligiblePassports: ["Indian"],
    requirements: [
      "Passport valid 6+ months",
      "Confirmed hotel/resort booking",
      "Return flight ticket",
      "Sufficient funds ($100/day)",
      "IMUGA travel declaration (within 96 hours of travel)",
    ],
    documents: [
      { name: "Passport Front", type: "scan", description: "Clear colour scan", mandatory: true },
      { name: "Return Ticket", type: "document", description: "Confirmed return flight", mandatory: true },
      { name: "Hotel Booking", type: "document", description: "Confirmed resort or hotel reservation", mandatory: true },
    ],

    portsOfEntry: ["Velana International Airport (Malé)"],
    embassyContact: "High Commission of Maldives, New Delhi: +91-11-4143-5701",
    travelAdvisory: "Indians get a free 30-day visa on arrival. IMUGA declaration must be submitted online within 96 hours before arrival.",
    yellowFever: false,

    imugaRequired: true,
    photoSpec: "Not required for visa (VoA is free)",
    calculatorMetaTitle: "Maldives Travel Readiness Calculator for Indians",
    calculatorMetaDescription: "Check if you're ready for Maldives travel. Free visa on arrival for Indians. Verify IMUGA, passport, and booking requirements.",
    calculatorConfig: {
      enabled: true,
      questions: [
        {
          id: "passport_validity",
          question: "When does your passport expire?",
          type: "date", weight: 2, evaluator: "months_from_now",
          thresholds: [
            { min: 6, score: 100, label: "Valid", detail: "Your passport meets Maldives' 6-month requirement." },
            { min: 3, max: 6, score: 30, label: "Risky", detail: "Maldives requires 6+ months validity from entry date." },
            { min: 0, max: 3, score: 0, label: "Will be rejected", detail: "You'll be denied boarding. Renew your passport before travelling." },
          ],
        },
        {
          id: "hotel_booking",
          question: "Do you have a confirmed hotel or resort booking?",
          type: "select", weight: 2,
          options: ["Yes, fully confirmed", "Partial booking", "Not yet"],
          scores: [100, 50, 0],
          labels: ["Ready", "Risky", "Required"],
          details: [
            "Essential for entry. Keep confirmation ready.",
            "Maldives requires confirmed accommodation for the full duration.",
            "You cannot enter Maldives without confirmed lodging. Book first, then travel.",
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
            "Keep ticket confirmation ready for immigration.",
            "Maldives will not allow entry without a confirmed return or onward ticket.",
          ],
        },
        {
          id: "imuga_aware",
          question: "Did you know you need to submit the IMUGA form 96 hours before travel?",
          type: "select", weight: 1,
          options: ["Yes, I'll file it", "Yes, I need help", "No"],
          scores: [100, 80, 60],
          labels: ["Aware", "Need help", "Good to know"],
          details: [
            "Great. Submit it online within 96 hours of your flight.",
            "OneVisa can help you file the IMUGA. Contact us.",
            "Maldives requires the IMUGA declaration (health + customs) online within 4 days of travel. Without it, you'll face delays at the airport.",
          ],
        },
        {
          id: "travel_date",
          question: "When are you travelling?",
          type: "date", weight: 1, evaluator: "days_from_now",
          thresholds: [
            { min: 4, score: 100, label: "Plenty of time", detail: "You have time to file the IMUGA declaration (required 96 hours before travel)." },
            { min: 0, max: 4, score: 40, label: "Tight", detail: "You need to file the IMUGA immediately. Less than 96 hours means you'll need to file closer to your flight." },
          ],
        },
      ],
      resultBands: COMMON_BANDS,
    },

    tags: ["tourist", "popular", "visa-free", "beach"],
    version: 2,
    createdAt: now,
    updatedAt: now,
  },

  {
    id: "nepal",
    name: "Nepal",
    flag: "\u{1F1F3}\u{1F1F5}",
    region: "South Asia",
    tag: "Visa-Free",
    active: true,
    sortOrder: 8,
    popular: true,

    visaType: "Visa-Free",
    entryType: "Unlimited",
    validFor: "No limit",
    maxStay: "No fixed limit",
    processingDays: "0",
    extensible: true,

    govFee: 0,
    govFeeMulti: null,
    serviceFee: 0,
    currency: "NPR",

    eligiblePassports: ["Indian"],
    requirements: [
      "Indian passport or Voter ID with photo",
      "Return ticket (recommended)",
      "Third country NOC (only if travelling from Nepal to another country)",
    ],
    documents: [
      { name: "Passport or Voter ID", type: "document", description: "Indian passport or voter ID card", mandatory: true },
    ],

    portsOfEntry: ["Tribhuvan International Airport (Kathmandu)", "Pokhara International Airport", "Land borders (Raxaul, Sunauli, etc.)"],
    embassyContact: "Embassy of Nepal, New Delhi: +91-11-2411-7098",
    travelAdvisory: "Indians can enter Nepal visa-free under the 1950 Indo-Nepal Treaty. Passport or Voter ID accepted. NOC required if travelling to a third country from Nepal.",
    yellowFever: false,

    photoSpec: "Not required",
    calculatorMetaTitle: "Nepal Travel Readiness for Indian Passport Holders",
    calculatorMetaDescription: "Check if you're ready for Nepal travel. No visa needed for Indians. Verify documents and travel readiness.",
    calculatorConfig: {
      enabled: true,
      questions: [
        {
          id: "document_ready",
          question: "Do you have a valid Indian passport or Voter ID?",
          type: "select", weight: 2,
          options: ["Yes, valid passport", "Yes, Voter ID only", "Neither currently"],
          scores: [100, 90, 0],
          labels: ["Perfect", "Acceptable", "Required"],
          details: [
            "A passport is ideal. Indians can enter Nepal visa-free under the 1950 treaty.",
            "Voter ID (EPIC) is accepted for entry by air and land. Make sure it's not expired.",
            "You need either a valid Indian passport or Voter ID to enter Nepal.",
          ],
        },
        {
          id: "travel_purpose",
          question: "What's your travel purpose?",
          type: "select", weight: 1,
          options: ["Tourism", "Business meeting", "Transit to third country"],
          scores: [100, 100, 60],
          labels: ["Simple", "Simple", "Extra step needed"],
          details: [
            "No restrictions. Enter, enjoy Nepal.",
            "Indians can enter Nepal for business without a visa.",
            "If travelling to another country from Nepal, you'll need a Third Country NOC from the Indian Embassy in Kathmandu. Plan ahead.",
          ],
        },
        {
          id: "travel_date",
          question: "When are you travelling?",
          type: "date", weight: 1, evaluator: "days_from_now",
          thresholds: [
            { min: 1, score: 100, label: "Ready to go", detail: "Nepal is visa-free for Indians. No pre-approval needed." },
            { min: 0, max: 1, score: 100, label: "Last minute ok", detail: "You can fly today if needed. No visa required." },
          ],
        },
      ],
      resultBands: COMMON_BANDS,
    },

    tags: ["tourist", "popular", "visa-free", "neighbour"],
    version: 2,
    createdAt: now,
    updatedAt: now,
  },
];

async function seed() {
  console.log(`Adding ${COUNTRIES.length} popular countries...`);
  for (const c of COUNTRIES) {
    await setDoc(doc(db, "Countries", c.id), c, { merge: true });
    console.log(`  ✓ ${c.name}`);
  }
  console.log("Done!");
  process.exit(0);
}

seed().catch(err => { console.error("Seed failed:", err); process.exit(1); });
