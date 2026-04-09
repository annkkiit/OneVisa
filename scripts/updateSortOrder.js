/**
 * Updates sortOrder for all countries based on popularity for Indian travellers.
 * Run: node scripts/updateSortOrder.js
 */
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, getDocs, collection } from "firebase/firestore";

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

// Priority order for Indian travellers. Lower number = higher priority.
const PRIORITY = {
  // Top 4 (explicitly requested by user)
  "vietnam": 1,
  "uae": 2,
  "sri-lanka": 3,
  "malaysia": 4,

  // Next tier — most popular SEA + Middle East + neighbours
  "thailand": 5,
  "indonesia": 6,
  "singapore": 7,
  "maldives": 8,
  "nepal": 9,
  "bhutan": 10,
  "cambodia": 11,
  "qatar": 12,
  "saudi-arabia": 13,
  "bahrain": 14,
  "oman": 15,

  // Popular tier 3 — East Asia + more Middle East
  "japan": 16,
  "south-korea": 17,
  "hong-kong": 18,
  "philippines": 19,
  "myanmar": 20,
  "laos": 21,
  "mauritius": 22,
  "seychelles": 23,

  // Europe / Central Asia
  "turkey": 24,
  "russia": 25,
  "georgia": 26,
  "armenia": 27,
  "azerbaijan": 28,
  "uzbekistan": 29,
  "kazakhstan": 30,
  "kyrgyzstan": 31,
  "tajikistan": 32,
  "moldova": 33,

  // Africa
  "kenya": 34,
  "tanzania": 35,
  "ethiopia": 36,
  "egypt": 37,
  "morocco": 38,
  "south-africa": 39,
  "nigeria": 40,
  "uganda": 41,
  "zambia": 42,
  "zimbabwe": 43,
  "mozambique": 44,
  "madagascar": 45,
  "djibouti": 46,
  "benin": 47,
  "c-te-divoire": 48,

  // Middle East extras
  "jordan": 49,
  "iran": 50,

  // Oceania + Americas
  "australia": 51,
  "new-zealand": 52,
  "fiji": 53,
  "colombia": 54,
};

async function update() {
  console.log("Fetching all countries from Firestore...");
  const snap = await getDocs(collection(db, "Countries"));
  const countries = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  console.log(`Found ${countries.length} countries.`);

  let updated = 0;
  let missing = 0;

  for (const c of countries) {
    const sortOrder = PRIORITY[c.id];
    if (sortOrder === undefined) {
      console.log(`  ⚠ No priority for: ${c.id} (${c.name})`);
      missing++;
      continue;
    }
    await setDoc(
      doc(db, "Countries", c.id),
      { sortOrder, updatedAt: new Date().toISOString() },
      { merge: true }
    );
    updated++;
    console.log(`  ✓ ${sortOrder}. ${c.name} (${c.id})`);
  }

  console.log(`\nUpdated ${updated} countries, ${missing} missing from priority list.`);
  process.exit(0);
}

update().catch(err => { console.error("Update failed:", err); process.exit(1); });
