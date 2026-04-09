/**
 * Updates requirements for all countries with precise, sequential checklists.
 * Organised in order of: passport → photo → travel → accommodation → financial → special.
 *
 * Run: node scripts/updateRequirements.js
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

// Base requirements every country needs
const BASE = [
  "Passport valid for at least 6 months from travel date",
  "Scanned copy of passport front page (bio page)",
  "Scanned copy of passport back page",
  "Recent passport-size photo (white background, front-facing)",
  "Full name as it appears on passport",
  "Date of birth",
  "Passport number and expiry date",
  "Confirmed travel dates (arrival and departure)",
];

// Country-specific requirement overrides
const REQUIREMENTS = {
  vietnam: [
    "Passport valid for at least 6 months from arrival date",
    "At least 2 blank pages in your passport",
    "Scanned passport bio page (JPEG, under 2MB)",
    "Scanned passport back page",
    "Recent passport photo (4x6 cm, white background, no glasses)",
    "Full name exactly as on passport",
    "Date of birth and nationality (Indian)",
    "Passport number and expiry date",
    "Confirmed arrival and departure dates in Vietnam",
    "Intended port of entry (airport, seaport, or land border)",
    "Purpose of visit (tourism/business)",
  ],

  thailand: [
    "Passport valid for at least 6 months from entry date",
    "At least 1 blank page in your passport",
    "Scanned passport bio page",
    "Scanned passport back page",
    "Recent passport-size photo (clear face, white background)",
    "Full name as on passport",
    "Date of birth",
    "Passport number and expiry",
    "Confirmed hotel booking (or host invitation letter)",
    "Confirmed return flight ticket",
    "TDAC (Thailand Digital Arrival Card) — we file this for ₹1",
  ],

  uae: [
    "Passport valid for at least 6 months from entry date",
    "Scanned passport bio page (colour, clear)",
    "Scanned passport back page",
    "Recent passport photo (35x45 mm, white background)",
    "Full name as on passport",
    "Date of birth and nationality",
    "Passport number and expiry",
    "Confirmed return flight ticket",
    "Confirmed hotel booking in UAE (or host invitation)",
    "Last 3 months bank statements",
    "Employment letter or business registration",
    "Travel dates (arrival and departure)",
  ],

  "sri-lanka": [
    "Passport valid for at least 6 months from arrival",
    "Scanned passport bio page",
    "Scanned passport back page",
    "Recent passport-size photo",
    "Full name as on passport",
    "Date of birth",
    "Passport number and expiry",
    "Confirmed return flight ticket",
    "Purpose of visit (tourism/business/SAARC)",
    "Travel dates",
  ],

  malaysia: [
    "Passport valid for at least 6 months from entry",
    "At least 1 blank page in passport",
    "Scanned passport bio page",
    "Recent passport photo (white background)",
    "Full name as on passport",
    "Date of birth",
    "Confirmed return ticket within 30 days",
    "Hotel address or host address in Malaysia",
    "MDAC (Malaysia Digital Arrival Card) — filed 3 days before arrival",
    "Travel dates",
  ],

  indonesia: [
    "Passport valid for at least 6 months from arrival",
    "Scanned passport bio page",
    "Scanned passport back page",
    "Recent passport photo (white background)",
    "Full name as on passport",
    "Date of birth",
    "Confirmed return flight ticket",
    "Proof of accommodation (hotel booking)",
    "Bali tourist levy payment receipt (IDR 150,000, if visiting Bali)",
    "All Indonesia Arrival Card — filed within 3 days of arrival",
    "Travel dates",
  ],

  singapore: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo (35x45 mm, white background)",
    "Full name as on passport",
    "Date of birth",
    "Confirmed return flight ticket",
    "Hotel booking confirmation",
    "Cover letter explaining purpose of visit",
    "Last 3 months bank statements",
    "Employment proof or business registration",
    "Travel dates",
  ],

  japan: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo (4.5x3.5 cm, white background, taken within 6 months)",
    "Full name as on passport",
    "Date of birth",
    "Confirmed return flight booking",
    "Hotel reservation for full stay",
    "Last 6 months bank statements",
    "Employment letter or business registration",
    "Travel insurance (recommended)",
    "Detailed day-by-day itinerary",
  ],

  "south-korea": [
    "Passport valid at time of travel",
    "Scanned passport bio page",
    "Recent passport photo",
    "Full name as on passport",
    "Date of birth",
    "Travel itinerary (arrival, cities, departure)",
    "Accommodation details",
    "Return flight ticket",
  ],

  "hong-kong": [
    "Passport valid for at least 6 months from entry",
    "Scanned passport bio page",
    "Recent passport photo",
    "Full name as on passport",
    "Date of birth",
    "Contact details in Hong Kong",
    "Travel dates",
  ],

  maldives: [
    "Passport valid for at least 6 months from arrival",
    "Confirmed hotel or resort booking",
    "Confirmed return or onward flight ticket",
    "Proof of sufficient funds (~$100/day)",
    "IMUGA online declaration — filed within 96 hours before arrival",
    "Travel dates",
  ],

  nepal: [
    "Indian passport (6+ months validity) OR Voter ID card",
    "Purpose of visit (tourism/business)",
    "Duration of stay",
    "Third Country NOC from Indian Embassy in Kathmandu (only if travelling to another country from Nepal)",
    "Return ticket (recommended)",
  ],

  bhutan: [
    "Indian passport (6+ months validity) OR Voter ID card",
    "Birth certificate for children under 18",
    "Confirmed hotel booking or tour operator voucher",
    "Sustainable Development Fee (₹1200/night per adult)",
    "Entry permit application form",
    "Travel dates (number of nights)",
    "Recommendation letter from local host/tour operator",
  ],

  "saudi-arabia": [
    "Passport valid for at least 6 months from entry",
    "Scanned passport bio page",
    "Scanned passport back page",
    "Recent passport photo (white background)",
    "Full name as on passport",
    "Valid UK/US/Schengen visa or GCC residency (for eVisa eligibility)",
    "Confirmed return flight ticket",
    "Hotel booking or tour operator confirmation",
    "Travel dates and purpose (tourism/business — NOT Umrah)",
  ],

  cambodia: [
    "Passport valid for at least 6 months from arrival",
    "Scanned passport bio page",
    "Recent passport-size photo (white background)",
    "Full name as on passport",
    "Date of birth",
    "Confirmed return flight ticket",
    "Travel dates",
  ],

  qatar: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Scanned passport back page",
    "Recent passport photo (white background)",
    "Full name as on passport",
    "Confirmed return flight booking",
    "Hotel reservation",
    "Last 3 months bank statements (recommended)",
    "Travel dates",
  ],

  bahrain: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo (white background)",
    "Full name as on passport",
    "Confirmed return flight ticket",
    "Confirmed hotel booking",
    "Travel dates",
  ],

  oman: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo (white background)",
    "Full name as on passport",
    "Confirmed return flight ticket",
    "Hotel booking in Oman",
    "Bank statement (recommended)",
    "Travel dates and duration (10-day or 30-day visa)",
  ],

  philippines: [
    "Passport valid for at least 6 months from entry",
    "Scanned passport bio page",
    "Scanned passport back page",
    "Recent passport photo (white background)",
    "Full name as on passport",
    "Confirmed return or onward ticket",
    "Hotel booking or host invitation",
    "Proof of financial capacity (bank statements)",
    "Valid AJACSSUK visa (if going for 30-day visa-free entry)",
    "Travel dates",
  ],

  turkey: [
    "Passport valid for at least 6 months",
    "Valid UK, US, or Schengen visa OR residence permit (CURRENTLY VALID)",
    "Scanned passport bio page",
    "Recent passport photo",
    "Full name as on passport",
    "Confirmed return flight ticket",
    "Hotel booking",
    "Travel dates",
  ],

  georgia: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Scanned passport back page",
    "Recent passport photo",
    "Full name as on passport",
    "Travel insurance with minimum $30,000 medical coverage",
    "Last 3 months bank statements (min $500/day equivalent)",
    "Confirmed flight booking",
    "Hotel reservation",
    "Travel dates",
  ],

  russia: [
    "Passport valid for at least 6 months from travel",
    "Scanned passport bio page",
    "Recent passport photo (white background)",
    "Full name as on passport",
    "Date of birth",
    "Travel dates (must apply 4-86 days before travel)",
    "Entry through designated e-Visa port",
    "Purpose of visit (tourism/business/humanitarian)",
  ],

  mauritius: [
    "Passport valid for at least 6 months from travel",
    "Confirmed return flight ticket",
    "Confirmed hotel booking (or host accommodation letter)",
    "Proof of sufficient funds (~$100/day)",
    "Travel dates",
  ],

  seychelles: [
    "Passport valid for at least 6 months",
    "Confirmed return or onward flight ticket",
    "Confirmed accommodation (hotel/resort)",
    "Proof of sufficient funds",
    "Travel Health Authorization (online, free, required before travel)",
    "Travel dates",
  ],

  fiji: [
    "Passport valid for at least 6 months",
    "Confirmed return or onward ticket",
    "Confirmed accommodation",
    "Sufficient funds proof",
    "Travel dates",
  ],

  kenya: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo (white background)",
    "Yellow Fever vaccination certificate (mandatory)",
    "Confirmed return ticket",
    "Hotel booking or host invitation",
    "Travel dates",
  ],

  tanzania: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Yellow Fever vaccination certificate (mandatory)",
    "Confirmed return ticket",
    "Hotel booking",
    "Travel dates",
  ],

  ethiopia: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo (white background)",
    "Accommodation details",
    "Travel itinerary",
    "Yellow Fever certificate (recommended)",
    "Travel dates",
  ],

  egypt: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Hotel booking",
    "Return flight ticket",
    "Travel dates",
  ],

  morocco: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Hotel booking",
    "Return flight ticket",
    "Bank statement",
    "Travel dates",
  ],

  "south-africa": [
    "Passport valid at least 1 month beyond departure",
    "Scanned passport bio page",
    "Recent passport photo",
    "Return flight ticket",
    "Proof of funds for stay",
    "Hotel booking or accommodation proof",
    "Travel insurance",
    "Entry only via CPT, DUR, or JNB airports",
    "Travel dates",
  ],

  australia: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo (35x45 mm, plain background)",
    "Strong bank statements (last 3-6 months)",
    "Employment letter or business registration",
    "Return flight ticket",
    "Accommodation proof",
    "Travel insurance",
    "Detailed itinerary",
    "ITR and property documents (recommended)",
  ],

  "new-zealand": [
    "Passport valid at least 3 months beyond departure",
    "Scanned passport bio page",
    "Recent passport photo",
    "Return ticket",
    "Proof of sufficient funds",
    "Accommodation proof",
    "Travel dates",
  ],

  jordan: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Hotel booking",
    "Return flight ticket",
    "Travel dates",
  ],

  iran: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Travel insurance",
    "Hotel booking",
    "Travel dates",
  ],

  armenia: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Proof of accommodation",
    "Flight tickets",
    "Travel dates",
  ],

  azerbaijan: [
    "Passport valid at least 3 months beyond stay",
    "Scanned passport bio page",
    "Recent passport photo",
    "Travel dates",
  ],

  uzbekistan: [
    "Passport valid at least 3 months beyond stay",
    "Scanned passport bio page",
    "Recent passport photo",
    "Travel dates",
  ],

  myanmar: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Travel itinerary",
    "Travel dates",
  ],

  laos: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Travel dates",
  ],

  tajikistan: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Travel purpose details",
    "Travel dates",
  ],

  kazakhstan: [
    "Passport valid for at least 6 months (for visa-free stay)",
    "Scanned passport bio page (if applying for eVisa)",
    "Photo (if applying for eVisa)",
    "Itinerary",
    "Travel dates",
  ],

  kyrgyzstan: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Travel itinerary",
    "Proof of funds",
    "Travel dates",
  ],

  moldova: [
    "Passport valid at least 3 months beyond stay",
    "Scanned passport bio page",
    "Recent passport photo",
    "Travel insurance",
    "Proof of funds",
    "Travel dates",
  ],

  uganda: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Yellow Fever certificate",
    "Return ticket",
    "Travel dates",
  ],

  madagascar: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Return ticket",
    "Proof of accommodation",
    "Travel dates",
  ],

  djibouti: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Travel itinerary",
    "Travel dates",
  ],

  benin: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Proof of accommodation",
    "Travel dates",
  ],

  "c-te-divoire": [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Return ticket",
    "Hotel booking",
    "Travel dates",
  ],

  zambia: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Return ticket",
    "Hotel booking",
    "Bank statement",
    "Travel dates",
  ],

  zimbabwe: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Return ticket",
    "Accommodation proof",
    "Travel dates",
  ],

  mozambique: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Accommodation proof",
    "Return ticket",
    "Travel dates",
  ],

  nigeria: [
    "Passport valid for at least 6 months",
    "Scanned passport bio page",
    "Recent passport photo",
    "Invitation letter",
    "Proof of funds",
    "Return ticket",
    "Travel dates",
  ],

  colombia: [
    "Passport valid at least 3 months beyond stay",
    "Scanned passport bio page",
    "Recent passport photo",
    "Travel itinerary",
    "Bank statement",
    "Return ticket",
    "Travel dates",
  ],
};

async function update() {
  console.log(`Updating requirements for ${Object.keys(REQUIREMENTS).length} countries...`);
  let updated = 0;

  for (const [id, requirements] of Object.entries(REQUIREMENTS)) {
    try {
      await setDoc(
        doc(db, "Countries", id),
        {
          requirements,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      console.log(`  ✓ ${id} (${requirements.length} items)`);
      updated++;
    } catch (e) {
      console.warn(`  ✗ ${id}: ${e.message}`);
    }
  }

  console.log(`\nUpdated ${updated} countries.`);
  process.exit(0);
}

update().catch(err => { console.error("Update failed:", err); process.exit(1); });
