/**
 * Updates Thailand to note TDAC (Thailand Digital Arrival Card) requirement.
 * TDAC replaced the paper TM6 form. All travelers to Thailand must submit it
 * online within 72 hours of arrival. OneVisa fills it for ₹1 as a value-add.
 *
 * Run: node scripts/updateThailand.js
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

const THAILAND_UPDATE = {
  requirements: [
    "Passport valid 6+ months",
    "Recent passport photo",
    "Confirmed accommodation",
    "Return flight ticket",
    "TDAC (Thailand Digital Arrival Card) — we file it for ₹1",
  ],
  travelAdvisory: "Thailand now requires a TDAC (Thailand Digital Arrival Card) to be submitted online within 72 hours of arrival. OneVisa files this for you for just ₹1 as part of our service.",
  tdacIncluded: true,
  tdacFee: 1,
  tag: "Includes TDAC Filing",
  updatedAt: new Date().toISOString(),
};

async function update() {
  console.log("Updating Thailand with TDAC requirement...");
  await setDoc(doc(db, "Countries", "thailand"), THAILAND_UPDATE, { merge: true });
  console.log("✓ Thailand updated.");
  process.exit(0);
}

update().catch(err => { console.error("Update failed:", err); process.exit(1); });
