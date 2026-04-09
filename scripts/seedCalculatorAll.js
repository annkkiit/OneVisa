/**
 * Seeds calculatorConfig for ALL countries in Firestore.
 * Common questions + country-specific ones.
 * Run: node scripts/seedCalculatorAll.js
 */
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, setDoc } from "firebase/firestore";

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

// ─── Common questions used by all countries ─────────────────────────────
function passportValidity(countryName, monthsRequired = 6) {
  return {
    id: "passport_validity",
    question: "When does your passport expire?",
    type: "date",
    weight: 2,
    evaluator: "months_from_now",
    thresholds: [
      { min: monthsRequired, score: 100, label: "Valid", detail: `Your passport meets the ${monthsRequired}-month requirement for ${countryName}.` },
      { min: 3, max: monthsRequired, score: 30, label: "Risky", detail: `${countryName} requires ${monthsRequired}+ months passport validity from date of entry. Yours is cutting it close.` },
      { min: 0, max: 3, score: 0, label: "Will be rejected", detail: `Your passport does not meet the minimum validity. Renew before applying — takes 1-2 weeks at a Passport Seva Kendra.` },
    ],
  };
}

function blankPages(countryName, required = 2) {
  if (required <= 1) {
    return {
      id: "blank_pages",
      question: "How many blank pages does your passport have?",
      type: "select", weight: 2,
      options: ["0", "1", "2+"],
      scores: [0, 80, 100],
      labels: ["Will be rejected", "Just enough", "Good"],
      details: [
        `${countryName} requires at least 1 blank page. Get pages added or renew your passport.`,
        `You meet the minimum. ${countryName} requires 1 blank page.`,
        "Plenty of space. No issues.",
      ],
    };
  }
  return {
    id: "blank_pages",
    question: "How many blank pages does your passport have?",
    type: "select", weight: 2,
    options: ["0", "1", "2", "3+"],
    scores: [0, 20, 80, 100],
    labels: ["Will be rejected", "Risky", "Acceptable", "Good"],
    details: [
      `${countryName} requires at least ${required} blank pages. Renew your passport or get pages added.`,
      `${countryName} requires ${required} blank pages. You're cutting it close.`,
      `You meet the minimum requirement for ${countryName}.`,
      "Enough blank pages. No issues here.",
    ],
  };
}

function travelDate(countryName, processingDays) {
  return {
    id: "travel_date",
    question: "When are you travelling?",
    type: "date", weight: 1,
    evaluator: "days_from_now",
    thresholds: [
      { min: 14, score: 100, label: "Plenty of time", detail: `You have enough time for standard processing (${processingDays} business days).` },
      { min: 7, max: 14, score: 60, label: "Tight", detail: `Standard processing is ${processingDays} days. Apply immediately to be safe.` },
      { min: 0, max: 7, score: 20, label: "Urgent", detail: "Very tight timeline. Contact us on WhatsApp for priority help." },
    ],
  };
}

function previousRejection(countryName) {
  return {
    id: "previous_rejection",
    question: "Have you ever had a visa rejected for any country?",
    type: "select", weight: 1,
    options: ["No", "Yes, once", "Yes, multiple times"],
    scores: [100, 50, 20],
    labels: ["No issues", "Moderate risk", "Higher scrutiny likely"],
    details: [
      `Clean record — no impact on your ${countryName} application.`,
      "A past rejection doesn't disqualify you. Disclose it honestly — we'll help you frame it.",
      "Multiple rejections increase scrutiny. Let us review your case before submitting.",
    ],
  };
}

function photoReady(countryName, photoSpec) {
  return {
    id: "photo_ready",
    question: "Do you have a recent passport-size photo ready?",
    type: "select", weight: 1,
    options: ["Yes", "No", "Not sure"],
    scores: [100, 30, 50],
    labels: ["Ready", "Need to get one", "We'll check"],
    details: [
      `Great. Make sure it meets ${countryName}'s spec: ${photoSpec}.`,
      `You'll need one before applying. ${countryName} requires: ${photoSpec}.`,
      "Upload what you have — we'll check if it meets the requirements.",
    ],
  };
}

const RESULT_BANDS = [
  { min: 85, label: "High", color: "#10b981", message: "Your application looks strong. Based on what you've told us, you meet all the key requirements for a {country} eVisa." },
  { min: 60, max: 85, label: "Medium", color: "#f59e0b", message: "Your application has potential, but there are things to address before submitting. We can help." },
  { min: 0, max: 60, label: "Low", color: "#ef4444", message: "There are issues that will likely cause rejection. Don't apply yet — talk to us and we'll tell you what to fix." },
];

// ─── Country-specific extra questions ───────────────────────────────────
const EXTRAS = {
  vietnam: [
    {
      id: "entry_port",
      question: "Do you know which airport or port you'll enter Vietnam through?",
      type: "select", weight: 1,
      options: ["Yes", "No, I'll figure it out later"],
      scores: [100, 40],
      labels: ["Good", "Needs attention"],
      details: [
        "Make sure your eVisa matches your actual flight booking.",
        "Vietnam eVisas are tied to a specific entry port. Wrong port = invalid visa at the border. We'll cross-check against your flight.",
      ],
    },
  ],
  thailand: [
    {
      id: "accommodation",
      question: "Do you have confirmed accommodation in Thailand?",
      type: "select", weight: 1,
      options: ["Yes, hotel booked", "Staying with friends/family", "Not yet"],
      scores: [100, 70, 40],
      labels: ["Ready", "Acceptable", "Needs attention"],
      details: [
        "Keep your booking confirmation ready for upload.",
        "You'll need an invitation letter from your host. We can help draft one.",
        "Thailand requires accommodation proof. Even a refundable Booking.com reservation works.",
      ],
    },
  ],
  qatar: [
    {
      id: "hotel_booking",
      question: "Do you have a confirmed hotel booking in Qatar?",
      type: "select", weight: 1,
      options: ["Yes", "Not yet"],
      scores: [100, 40],
      labels: ["Ready", "Needs attention"],
      details: [
        "Keep your hotel confirmation ready — required for the eVisa.",
        "Qatar requires hotel reservation proof. Book a refundable hotel to proceed.",
      ],
    },
  ],
  kenya: [
    {
      id: "yellow_fever",
      question: "Do you have a Yellow Fever vaccination certificate?",
      type: "select", weight: 2,
      options: ["Yes", "No", "Getting it soon"],
      scores: [100, 0, 50],
      labels: ["Ready", "Will be rejected", "Plan ahead"],
      details: [
        "Keep your International Certificate of Vaccination (ICV) ready.",
        "Kenya requires Yellow Fever vaccination for Indian travellers. Get vaccinated at a government centre — takes 10 days to be effective.",
        "Make sure you get vaccinated at least 10 days before travel. The certificate must be the yellow WHO card.",
      ],
    },
  ],
  tanzania: [
    {
      id: "yellow_fever",
      question: "Do you have a Yellow Fever vaccination certificate?",
      type: "select", weight: 2,
      options: ["Yes", "No", "Getting it soon"],
      scores: [100, 0, 50],
      labels: ["Ready", "Will be rejected", "Plan ahead"],
      details: [
        "Keep your ICV ready.",
        "Tanzania requires Yellow Fever vaccination. Get vaccinated — takes 10 days to be effective.",
        "Get vaccinated at least 10 days before travel.",
      ],
    },
  ],
  ethiopia: [
    {
      id: "yellow_fever",
      question: "Do you have a Yellow Fever vaccination certificate?",
      type: "select", weight: 1,
      options: ["Yes", "No"],
      scores: [100, 40],
      labels: ["Ready", "Recommended"],
      details: [
        "Good. Some entry points may check for this.",
        "Ethiopia recommends Yellow Fever vaccination. Not always checked, but highly recommended.",
      ],
    },
  ],
  georgia: [
    {
      id: "travel_insurance",
      question: "Do you have travel insurance with at least $30,000 medical coverage?",
      type: "select", weight: 1,
      options: ["Yes", "No", "Will get one"],
      scores: [100, 0, 60],
      labels: ["Ready", "Required", "Get it before applying"],
      details: [
        "Keep the policy document ready for upload.",
        "Georgia requires travel insurance. Get a policy covering your full stay with min $30,000 medical coverage. Costs ₹500-1500.",
        "Make sure it covers the full duration of your stay with minimum $30,000 medical coverage.",
      ],
    },
    {
      id: "bank_statement",
      question: "Can you show 3 months of bank statements with sufficient funds?",
      type: "select", weight: 1,
      options: ["Yes, easily", "It might be tight", "No"],
      scores: [100, 50, 20],
      labels: ["Good", "Review needed", "May be rejected"],
      details: [
        "Keep your last 3 months' statements ready.",
        "Georgia looks for approximately $500/day equivalent. If your balance is borderline, we can help present it well.",
        "Insufficient funds is a common rejection reason. Consider adding a sponsor letter or fixed deposit proof.",
      ],
    },
  ],
  turkey: [
    {
      id: "supporting_visa",
      question: "Do you have a valid UK, US, or Schengen visa or residence permit?",
      type: "select", weight: 2,
      options: ["Yes, currently valid", "Expired but had one", "No, never had one"],
      scores: [100, 0, 0],
      labels: ["Eligible", "Not eligible", "Not eligible"],
      details: [
        "You meet Turkey's eVisa eligibility requirement.",
        "Turkey eVisa requires a CURRENTLY valid UK/US/Schengen visa. An expired one doesn't qualify.",
        "Indian passport holders need a valid UK, US, or Schengen visa to get a Turkey eVisa. Without one, you must apply at the embassy.",
      ],
    },
  ],
  japan: [
    {
      id: "employment_proof",
      question: "Can you provide employment proof or business registration?",
      type: "select", weight: 1,
      options: ["Yes, salaried with letter", "Self-employed with registration", "Student with letter", "Unemployed / Retired"],
      scores: [100, 80, 70, 40],
      labels: ["Strong", "Good", "Acceptable", "Needs supporting docs"],
      details: [
        "An employment letter from your company is one of the strongest supporting documents.",
        "Business registration + ITR works well for self-employed applicants.",
        "A letter from your institution plus a sponsor letter from parents works.",
        "You'll need strong financial proof and possibly a sponsor. We'll help you build the right document set.",
      ],
    },
  ],
  singapore: [
    {
      id: "cover_letter",
      question: "Do you have a cover letter explaining your visit purpose?",
      type: "select", weight: 1,
      options: ["Yes", "No, but I can write one", "No idea what this is"],
      scores: [100, 70, 40],
      labels: ["Ready", "Write one", "We'll help"],
      details: [
        "Good. Make sure it mentions your travel dates, purpose, and return plans.",
        "It should be a simple letter: who you are, why you're visiting, when you'll return. Keep it to one page.",
        "Singapore requires a cover letter for Indian applicants. Don't worry — we'll draft one for you based on your details.",
      ],
    },
  ],
  australia: [
    {
      id: "financial_proof",
      question: "Can you show strong financial proof (bank statements, ITR, property)?",
      type: "select", weight: 2,
      options: ["Yes, strong savings + ITR", "Moderate savings", "Limited funds"],
      scores: [100, 60, 20],
      labels: ["Strong", "May need more", "High risk of rejection"],
      details: [
        "Strong financials significantly improve Australian visa chances.",
        "Consider adding fixed deposits, property docs, or a sponsor letter to strengthen your case.",
        "Australia has high financial requirements. Insufficient funds is the #1 rejection reason for Indian applicants. Talk to us before applying.",
      ],
    },
  ],
};

// ─── Country-specific photo specs ──────────────────────────────────────
const PHOTO_SPECS = {
  vietnam: "4x6 cm, white background, no glasses, front-facing, JPEG under 2MB",
  thailand: "Recent passport-size photo, clear face, no heavy filters",
  japan: "4.5x3.5 cm, white background, taken within 6 months, no glasses",
  singapore: "35x45 mm, white background, taken within 3 months",
  australia: "35x45 mm, plain light background, neutral expression",
  default: "Passport-size photo, white background, front-facing, taken within 6 months",
};

// ─── Passport validity requirements ────────────────────────────────────
const PASSPORT_MONTHS = {
  uzbekistan: 3, "new-zealand": 3, moldova: 3, colombia: 3, "south-africa": 1, azerbaijan: 3, tajikistan: 6,
};

// ─── Blank pages required ──────────────────────────────────────────────
const BLANK_PAGES = {
  thailand: 1, cambodia: 1, singapore: 1, bahrain: 1,
};

async function seed() {
  console.log("Fetching all countries from Firestore...");
  const snap = await getDocs(collection(db, "Countries"));
  const countries = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  console.log(`Found ${countries.length} countries. Seeding calculator configs...`);

  for (const c of countries) {
    const name = c.name || c.id;
    const id = c.id;
    const processingDays = c.processingDays || "3-5";
    const photoSpec = PHOTO_SPECS[id] || PHOTO_SPECS.default;
    const passportMonths = PASSPORT_MONTHS[id] || 6;
    const blankPagesReq = BLANK_PAGES[id] || 2;

    const questions = [
      passportValidity(name, passportMonths),
      blankPages(name, blankPagesReq),
      travelDate(name, processingDays),
      previousRejection(name),
      photoReady(name, photoSpec),
    ];

    // Add country-specific extras
    if (EXTRAS[id]) {
      questions.push(...EXTRAS[id]);
    }

    const config = {
      calculatorMetaTitle: `${name} Visa Approval Calculator | Check Your Chances`,
      calculatorMetaDescription: `Free tool to check if your ${name} eVisa will be approved. Checks passport validity, documents, and common rejection reasons for Indian passport holders.`,
      photoSpec,
      calculatorConfig: {
        enabled: true,
        questions,
        resultBands: RESULT_BANDS,
      },
    };

    await setDoc(doc(db, "Countries", id), config, { merge: true });
    console.log(`  ✓ ${name} (${questions.length} questions)`);
  }

  console.log(`\nDone! Calculator config seeded for ${countries.length} countries.`);
  process.exit(0);
}

seed().catch(err => { console.error("Seed failed:", err); process.exit(1); });
