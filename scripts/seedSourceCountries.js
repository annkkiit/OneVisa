/**
 * Creates the SourceCountries collection — defines available passport nationalities.
 *
 * Each source country has:
 * - Identity: code, name, flag, demonym
 * - Payment: currency, symbol, gateway, serviceFee
 * - Locale: defaultLanguage, exchangeRate (to USD, for converting govFee display)
 * - State: active, sortOrder
 *
 * Run: node --env-file=.env.local scripts/seedSourceCountries.js
 */
import { initializeApp } from "firebase/app";
import { getFirestore, doc, writeBatch } from "firebase/firestore";
import { FIREBASE_CONFIG } from "./firebaseConfig.js";

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);
const now = new Date().toISOString();

const SOURCE_COUNTRIES = [
  {
    code: "in",
    name: "India",
    flag: "\u{1F1EE}\u{1F1F3}",
    demonym: "Indian",
    passportName: "Indian Passport",

    // Payment
    currency: "INR",
    currencySymbol: "\u20B9",
    exchangeRateToUSD: 0.012, // 1 INR = 0.012 USD (approximate)
    usdToLocal: 85,           // 1 USD = 85 INR
    paymentGateway: "razorpay",
    razorpayKeyEnv: "NEXT_PUBLIC_RAZORPAY_KEY_ID",
    serviceFee: 500,
    serviceCurrency: "INR",
    gstRate: 0, // No GST — charged after approval

    // Locale
    defaultLanguage: "en",
    phonePrefix: "+91",
    dateFormat: "DD/MM/YYYY",

    // State
    active: true,
    sortOrder: 1,
    default: true, // fallback source country

    createdAt: now,
    updatedAt: now,
  },
  {
    code: "pk",
    name: "Pakistan",
    flag: "\u{1F1F5}\u{1F1F0}",
    demonym: "Pakistani",
    passportName: "Pakistani Passport",

    currency: "PKR",
    currencySymbol: "Rs",
    exchangeRateToUSD: 0.0036,
    usdToLocal: 278,
    paymentGateway: "stripe",
    stripeKeyEnv: "NEXT_PUBLIC_STRIPE_KEY",
    serviceFee: 1500,
    serviceCurrency: "PKR",
    gstRate: 0,

    defaultLanguage: "en",
    phonePrefix: "+92",
    dateFormat: "DD/MM/YYYY",

    active: true,
    sortOrder: 2,
    default: false,

    createdAt: now,
    updatedAt: now,
  },
  {
    code: "bd",
    name: "Bangladesh",
    flag: "\u{1F1E7}\u{1F1E9}",
    demonym: "Bangladeshi",
    passportName: "Bangladeshi Passport",

    currency: "BDT",
    currencySymbol: "\u09F3",
    exchangeRateToUSD: 0.0091,
    usdToLocal: 110,
    paymentGateway: "stripe",
    stripeKeyEnv: "NEXT_PUBLIC_STRIPE_KEY",
    serviceFee: 600,
    serviceCurrency: "BDT",
    gstRate: 0,

    defaultLanguage: "en",
    phonePrefix: "+880",
    dateFormat: "DD/MM/YYYY",

    active: true,
    sortOrder: 3,
    default: false,

    createdAt: now,
    updatedAt: now,
  },
  {
    code: "lk",
    name: "Sri Lanka",
    flag: "\u{1F1F1}\u{1F1F0}",
    demonym: "Sri Lankan",
    passportName: "Sri Lankan Passport",

    currency: "LKR",
    currencySymbol: "Rs",
    exchangeRateToUSD: 0.0033,
    usdToLocal: 300,
    paymentGateway: "stripe",
    stripeKeyEnv: "NEXT_PUBLIC_STRIPE_KEY",
    serviceFee: 1500,
    serviceCurrency: "LKR",
    gstRate: 0,

    defaultLanguage: "en",
    phonePrefix: "+94",
    dateFormat: "DD/MM/YYYY",

    active: true,
    sortOrder: 4,
    default: false,

    createdAt: now,
    updatedAt: now,
  },
  {
    code: "np",
    name: "Nepal",
    flag: "\u{1F1F3}\u{1F1F5}",
    demonym: "Nepali",
    passportName: "Nepali Passport",

    currency: "NPR",
    currencySymbol: "\u0930\u0942",
    exchangeRateToUSD: 0.0075,
    usdToLocal: 133,
    paymentGateway: "stripe",
    stripeKeyEnv: "NEXT_PUBLIC_STRIPE_KEY",
    serviceFee: 700,
    serviceCurrency: "NPR",
    gstRate: 0,

    defaultLanguage: "en",
    phonePrefix: "+977",
    dateFormat: "DD/MM/YYYY",

    active: true,
    sortOrder: 5,
    default: false,

    createdAt: now,
    updatedAt: now,
  },
  {
    code: "ph",
    name: "Philippines",
    flag: "\u{1F1F5}\u{1F1ED}",
    demonym: "Filipino",
    passportName: "Philippine Passport",

    currency: "PHP",
    currencySymbol: "\u20B1",
    exchangeRateToUSD: 0.018,
    usdToLocal: 56,
    paymentGateway: "stripe",
    stripeKeyEnv: "NEXT_PUBLIC_STRIPE_KEY",
    serviceFee: 300,
    serviceCurrency: "PHP",
    gstRate: 0,

    defaultLanguage: "en",
    phonePrefix: "+63",
    dateFormat: "MM/DD/YYYY",

    active: true,
    sortOrder: 6,
    default: false,

    createdAt: now,
    updatedAt: now,
  },
];

async function seed() {
  console.log(`Seeding ${SOURCE_COUNTRIES.length} source countries...`);
  const batch = writeBatch(db);
  for (const sc of SOURCE_COUNTRIES) {
    batch.set(doc(db, "SourceCountries", sc.code), sc);
    console.log(`  ${sc.flag} ${sc.name} (${sc.code}) — ${sc.currencySymbol}${sc.serviceFee} ${sc.serviceCurrency} via ${sc.paymentGateway}`);
  }
  await batch.commit();
  console.log("Done!");
  process.exit(0);
}

seed().catch(err => { console.error("Seed failed:", err); process.exit(1); });
