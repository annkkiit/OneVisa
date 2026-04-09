/**
 * Seeds calculatorConfig into Countries collection for Vietnam and Thailand.
 * Run: node scripts/seedCalculator.js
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

const VIETNAM_CONFIG = {
  calculatorMetaTitle: "Vietnam Visa Approval Calculator | Check Your Chances",
  calculatorMetaDescription: "Free tool to check if your Vietnam eVisa will be approved. Checks passport validity, photo requirements, and common rejection reasons for Indian passport holders.",
  photoSpec: "4x6 cm, white background, no glasses, front-facing, JPEG under 2MB, taken within 6 months",
  calculatorConfig: {
    enabled: true,
    questions: [
      {
        id: "passport_validity",
        question: "When does your passport expire?",
        type: "date",
        weight: 2,
        evaluator: "months_from_now",
        thresholds: [
          { min: 6, score: 100, label: "Valid", detail: "Your passport meets the 6-month requirement for Vietnam." },
          { min: 3, max: 6, score: 30, label: "Risky", detail: "Your passport may not have enough validity. Vietnam requires 6+ months from date of entry." },
          { min: 0, max: 3, score: 0, label: "Will be rejected", detail: "Your passport does not meet the minimum validity requirement. Renew before applying — this takes 1-2 weeks at a Passport Seva Kendra." },
        ],
      },
      {
        id: "blank_pages",
        question: "How many blank pages does your passport have?",
        type: "select",
        weight: 2,
        options: ["0", "1", "2", "3+"],
        scores: [0, 20, 80, 100],
        labels: ["Will be rejected", "Risky", "Acceptable", "Good"],
        details: [
          "Vietnam requires at least 2 blank pages. Get additional pages added or renew your passport.",
          "Vietnam requires 2 blank pages. You're cutting it close — one stamp at immigration and you're short.",
          "You meet the minimum requirement for Vietnam.",
          "You have enough blank pages. No issues here.",
        ],
      },
      {
        id: "travel_date",
        question: "When are you travelling?",
        type: "date",
        weight: 1,
        evaluator: "days_from_now",
        thresholds: [
          { min: 14, score: 100, label: "Plenty of time", detail: "You have enough time for standard processing (3-5 business days)." },
          { min: 7, max: 14, score: 60, label: "Tight", detail: "Standard processing is 3-5 days. It should be fine, but don't delay your application." },
          { min: 0, max: 7, score: 20, label: "Urgent", detail: "Very tight timeline. Apply immediately — contact us on WhatsApp for priority processing." },
        ],
      },
      {
        id: "previous_rejection",
        question: "Have you ever had a visa rejected for any country?",
        type: "select",
        weight: 1,
        options: ["No", "Yes, once", "Yes, multiple times"],
        scores: [100, 50, 20],
        labels: ["No issues", "Moderate risk", "Higher scrutiny likely"],
        details: [
          "Clean record — no impact on your Vietnam application.",
          "A single past rejection doesn't disqualify you, but disclose it honestly. We'll help you frame it correctly.",
          "Multiple rejections may trigger additional scrutiny. We'll review your case before submitting to maximise your chances.",
        ],
      },
      {
        id: "photo_ready",
        question: "Do you have a passport-size photo with white background (taken in last 6 months)?",
        type: "select",
        weight: 1,
        options: ["Yes", "No", "Not sure"],
        scores: [100, 30, 50],
        labels: ["Ready", "Need to get one", "We'll check"],
        details: [
          "Make sure it meets Vietnam's requirements: {photoSpec}.",
          "You'll need one before applying. Vietnam requires: {photoSpec}.",
          "Upload what you have — we'll check if it meets Vietnam's requirements and tell you before submitting.",
        ],
      },
      {
        id: "entry_port",
        question: "Do you know which airport or port you'll enter Vietnam through?",
        type: "select",
        weight: 1,
        options: ["Yes", "No, I'll figure it out later"],
        scores: [100, 40],
        labels: ["Good", "Needs attention"],
        details: [
          "Great. Make sure your eVisa application matches your actual flight booking.",
          "Vietnam eVisas are tied to a specific entry port. If you select the wrong one, your visa is invalid at the border. We'll cross-check against your flight booking.",
        ],
      },
    ],
    resultBands: [
      { min: 85, label: "High", color: "#10b981", message: "Your application looks strong. Based on what you've told us, you meet all the key requirements for a {country} eVisa." },
      { min: 60, max: 85, label: "Medium", color: "#f59e0b", message: "Your application has potential, but there are a few things to address before submitting. We can help you fix these." },
      { min: 0, max: 60, label: "Low", color: "#ef4444", message: "There are issues that will likely cause rejection if not resolved first. Don't apply yet — talk to us and we'll tell you exactly what to fix." },
    ],
  },
};

const THAILAND_CONFIG = {
  calculatorMetaTitle: "Thailand Visa Approval Calculator | Check Your Chances",
  calculatorMetaDescription: "Free tool to check if your Thailand eVisa will be approved. Checks passport, accommodation, and common rejection reasons for Indian passport holders.",
  photoSpec: "Recent passport-size photo, clear face, no heavy filters",
  calculatorConfig: {
    enabled: true,
    questions: [
      {
        id: "passport_validity",
        question: "When does your passport expire?",
        type: "date",
        weight: 2,
        evaluator: "months_from_now",
        thresholds: [
          { min: 6, score: 100, label: "Valid", detail: "Your passport meets the 6-month requirement for Thailand." },
          { min: 3, max: 6, score: 30, label: "Risky", detail: "Thailand requires 6+ months passport validity from date of entry." },
          { min: 0, max: 3, score: 0, label: "Will be rejected", detail: "Your passport does not meet the minimum validity. Renew before applying — 1-2 weeks at a Passport Seva Kendra." },
        ],
      },
      {
        id: "blank_pages",
        question: "How many blank pages does your passport have?",
        type: "select",
        weight: 2,
        options: ["0", "1", "2+"],
        scores: [0, 80, 100],
        labels: ["Will be rejected", "Just enough", "Good"],
        details: [
          "Thailand requires at least 1 blank page. Get additional pages or renew your passport.",
          "You meet the minimum. Thailand only requires 1 blank page.",
          "Plenty of space. No issues.",
        ],
      },
      {
        id: "travel_date",
        question: "When are you travelling?",
        type: "date",
        weight: 1,
        evaluator: "days_from_now",
        thresholds: [
          { min: 14, score: 100, label: "Plenty of time", detail: "You have enough time for standard processing (1-3 business days)." },
          { min: 7, max: 14, score: 60, label: "Tight", detail: "Standard processing is 1-3 days. Should be fine, but apply now." },
          { min: 0, max: 7, score: 20, label: "Urgent", detail: "Very tight. Thailand eVisas can process in 1 day, but don't risk it — apply immediately." },
        ],
      },
      {
        id: "previous_rejection",
        question: "Have you ever had a visa rejected for any country?",
        type: "select",
        weight: 1,
        options: ["No", "Yes, once", "Yes, multiple times"],
        scores: [100, 50, 20],
        labels: ["No issues", "Moderate risk", "Higher scrutiny likely"],
        details: [
          "Clean record — no impact on your Thailand application.",
          "A past rejection doesn't disqualify you. Disclose it honestly.",
          "Multiple rejections increase scrutiny. Let us review your case first.",
        ],
      },
      {
        id: "accommodation",
        question: "Do you have confirmed accommodation in Thailand?",
        type: "select",
        weight: 1,
        options: ["Yes, hotel booked", "Staying with friends/family", "Not yet"],
        scores: [100, 70, 40],
        labels: ["Ready", "Acceptable", "Needs attention"],
        details: [
          "Keep your booking confirmation ready — you'll need to upload it.",
          "You'll need an invitation letter from your host. We can help you draft one.",
          "Thailand requires accommodation proof for eVisa applications. A hotel booking works — even a refundable one from Booking.com.",
        ],
      },
      {
        id: "photo_ready",
        question: "Do you have a recent passport-size photo?",
        type: "select",
        weight: 1,
        options: ["Yes", "No", "Not sure"],
        scores: [100, 30, 50],
        labels: ["Ready", "Need to get one", "We'll check"],
        details: [
          "Make sure it's recent and clear. {photoSpec}.",
          "You'll need one before applying. {photoSpec}.",
          "Upload what you have — we'll tell you if it works.",
        ],
      },
    ],
    resultBands: [
      { min: 85, label: "High", color: "#10b981", message: "Your application looks strong. You meet all the key requirements for a {country} eVisa." },
      { min: 60, max: 85, label: "Medium", color: "#f59e0b", message: "Your application has potential, but there are things to fix. We can help." },
      { min: 0, max: 60, label: "Low", color: "#ef4444", message: "There are issues that will likely cause rejection. Don't apply yet — talk to us first." },
    ],
  },
};

async function seed() {
  console.log("Seeding calculator config for Vietnam and Thailand...");
  await setDoc(doc(db, "Countries", "vietnam"), VIETNAM_CONFIG, { merge: true });
  console.log("  ✓ Vietnam");
  await setDoc(doc(db, "Countries", "thailand"), THAILAND_CONFIG, { merge: true });
  console.log("  ✓ Thailand");
  console.log("Done!");
  process.exit(0);
}

seed().catch(err => { console.error("Seed failed:", err); process.exit(1); });
