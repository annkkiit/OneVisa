/**
 * Adds TDAC awareness question to Thailand's calculator.
 * Run: node scripts/updateThailandCalc.js
 */
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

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

const TDAC_QUESTION = {
  id: "tdac_aware",
  question: "Did you know Thailand now requires a TDAC (Thailand Digital Arrival Card) within 72 hours of arrival?",
  type: "select",
  weight: 1,
  options: ["Yes, I'll file it myself", "Yes, I need help with it", "No, first I'm hearing of it"],
  scores: [100, 80, 60],
  labels: ["Aware", "Need help", "Good to know"],
  details: [
    "The TDAC is a simple online form. Make sure to file it before your flight lands.",
    "No problem. OneVisa files your TDAC for just ₹1 as part of our service.",
    "Since April 2025, Thailand requires every traveller to file a TDAC online within 72 hours of arrival. Without it, you'll be stopped at immigration. OneVisa files it for you for just ₹1.",
  ],
};

async function update() {
  console.log("Fetching Thailand config...");
  const ref = doc(db, "Countries", "thailand");
  const snap = await getDoc(ref);
  if (!snap.exists()) { console.error("Thailand not found"); process.exit(1); }

  const data = snap.data();
  const config = data.calculatorConfig || {};
  const questions = config.questions || [];

  // Remove any existing TDAC question first (idempotent)
  const filtered = questions.filter(q => q.id !== "tdac_aware");

  // Insert TDAC question after accommodation (or at the end)
  const accommodationIdx = filtered.findIndex(q => q.id === "accommodation");
  const insertAt = accommodationIdx >= 0 ? accommodationIdx + 1 : filtered.length;
  filtered.splice(insertAt, 0, TDAC_QUESTION);

  await setDoc(ref, {
    calculatorConfig: { ...config, questions: filtered },
    updatedAt: new Date().toISOString(),
  }, { merge: true });

  console.log(`✓ Thailand calculator updated with TDAC question (${filtered.length} total questions).`);
  process.exit(0);
}

update().catch(err => { console.error("Update failed:", err); process.exit(1); });
