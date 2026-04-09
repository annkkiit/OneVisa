/**
 * Sync Google Sheet → Firestore "Countries" collection
 * Run: node scripts/syncSheet.js
 *
 * Reads the public Google Sheet CSV, parses each row,
 * maps it to the Countries data model, and upserts into Firestore.
 *
 * Your ops team updates the sheet → you run this script → site updates.
 */

import { initializeApp } from "firebase/app";
import { getFirestore, doc, writeBatch, collection, getDocs } from "firebase/firestore";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBBBlh-GqMQDhzS5gKUdZdkvw7BAxXdjF8",
  authDomain: "onevisa-10b44.firebaseapp.com",
  projectId: "onevisa-10b44",
  storageBucket: "onevisa-10b44.firebasestorage.app",
  messagingSenderId: "418685214857",
  appId: "1:418685214857:web:04092fa35752154919e658",
};

const SHEET_ID = "1vcBOSxWq1BrbotgPl_1jNke3JGTqomSTQdrORfN1bSY";
const GID = "588719980";
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${GID}`;

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);

// ─── Helpers ───────────────────────────────────────────────────────────────

// Country flag emoji from name
const FLAGS = {
  vietnam: "\u{1F1FB}\u{1F1F3}", cambodia: "\u{1F1F0}\u{1F1ED}", indonesia: "\u{1F1EE}\u{1F1E9}",
  myanmar: "\u{1F1F2}\u{1F1F2}", laos: "\u{1F1F1}\u{1F1E6}", singapore: "\u{1F1F8}\u{1F1EC}",
  malaysia: "\u{1F1F2}\u{1F1FE}", japan: "\u{1F1EF}\u{1F1F5}", "south korea": "\u{1F1F0}\u{1F1F7}",
  "hong kong": "\u{1F1ED}\u{1F1F0}", uzbekistan: "\u{1F1FA}\u{1F1FF}", kyrgyzstan: "\u{1F1F0}\u{1F1EC}",
  tajikistan: "\u{1F1F9}\u{1F1EF}", kazakhstan: "\u{1F1F0}\u{1F1FF}", turkey: "\u{1F1F9}\u{1F1F7}",
  oman: "\u{1F1F4}\u{1F1F2}", bahrain: "\u{1F1E7}\u{1F1ED}", iran: "\u{1F1EE}\u{1F1F7}",
  armenia: "\u{1F1E6}\u{1F1F2}", azerbaijan: "\u{1F1E6}\u{1F1FF}", georgia: "\u{1F1EC}\u{1F1EA}",
  jordan: "\u{1F1EF}\u{1F1F4}", egypt: "\u{1F1EA}\u{1F1EC}", morocco: "\u{1F1F2}\u{1F1E6}",
  kenya: "\u{1F1F0}\u{1F1EA}", ethiopia: "\u{1F1EA}\u{1F1F9}", tanzania: "\u{1F1F9}\u{1F1FF}",
  uganda: "\u{1F1FA}\u{1F1EC}", madagascar: "\u{1F1F2}\u{1F1EC}", djibouti: "\u{1F1E9}\u{1F1EF}",
  benin: "\u{1F1E7}\u{1F1EF}", "côte d'ivoire": "\u{1F1E8}\u{1F1EE}", zambia: "\u{1F1FF}\u{1F1F2}",
  zimbabwe: "\u{1F1FF}\u{1F1FC}", mozambique: "\u{1F1F2}\u{1F1FF}", "south africa": "\u{1F1FF}\u{1F1E6}",
  nigeria: "\u{1F1F3}\u{1F1EC}", colombia: "\u{1F1E8}\u{1F1F4}", australia: "\u{1F1E6}\u{1F1FA}",
  "new zealand": "\u{1F1F3}\u{1F1FF}", moldova: "\u{1F1F2}\u{1F1E9}", "sri lanka": "\u{1F1F1}\u{1F1F0}",
  qatar: "\u{1F1F6}\u{1F1E6}", thailand: "\u{1F1F9}\u{1F1ED}",
};

function slugify(name) {
  return name.toLowerCase().replace(/['']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/-+$/, "").replace(/^-+/, "");
}

function parseGovFee(feeStr) {
  // Extract the first numeric value and currency
  // e.g. "USD 25 (single) / USD 50 (multiple)" → { govFee: 25, govFeeMulti: 50, currency: "USD" }
  // e.g. "BHD 9 (~USD 24)" → { govFee: 9, currency: "BHD" }
  // e.g. "Free" → { govFee: 0, currency: "USD" }
  if (!feeStr || /free/i.test(feeStr)) return { govFee: 0, govFeeMulti: null, currency: "USD" };

  const currMatch = feeStr.match(/([A-Z]{3})\s/);
  const currency = currMatch ? currMatch[1] : "USD";

  const nums = [...feeStr.matchAll(/(\d[\d,]*\.?\d*)/g)].map(m => parseFloat(m[1].replace(",", "")));
  const govFee = nums[0] || 0;

  // Check for multiple entry fee (second number after "/" or "multiple")
  let govFeeMulti = null;
  if (/multiple/i.test(feeStr) && nums.length >= 2) {
    govFeeMulti = nums[1];
  } else if (feeStr.includes("/") && nums.length >= 2) {
    // Could be single/multiple or short/long stay
    govFeeMulti = nums[1] > govFee ? nums[1] : null;
  }

  return { govFee, govFeeMulti, currency };
}

function parseStayDuration(stayStr) {
  if (!stayStr) return "30 days";
  const m = stayStr.match(/(\d+)\s*(days|months|year)/i);
  if (m) return `${m[1]} ${m[2].toLowerCase()}`;
  return stayStr.trim();
}

function parseRequirements(reqStr) {
  if (!reqStr) return [];
  return reqStr.split(",").map(r => r.trim()).filter(Boolean);
}

function parseProcessingDays(visaType) {
  // Estimate processing from visa type
  if (/free|visa.?free/i.test(visaType)) return "1\u20132";
  if (/VoA/i.test(visaType)) return "1";
  if (/eTA|K-ETA|PAR/i.test(visaType)) return "1\u20133";
  return "3\u20135";
}

function csvParse(csvText) {
  const rows = [];
  let current = "";
  let inQuotes = false;
  const lines = csvText.split("\n");

  for (const line of lines) {
    if (inQuotes) {
      current += "\n" + line;
      if ((line.match(/"/g) || []).length % 2 !== 0) {
        inQuotes = false;
        rows.push(current);
        current = "";
      }
    } else {
      if ((line.match(/"/g) || []).length % 2 !== 0) {
        inQuotes = true;
        current = line;
      } else {
        rows.push(line);
      }
    }
  }
  if (current) rows.push(current);

  return rows.map(row => {
    const fields = [];
    let field = "";
    let insideQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        if (insideQuotes && row[i + 1] === '"') { field += '"'; i++; }
        else { insideQuotes = !insideQuotes; }
      } else if (ch === "," && !insideQuotes) {
        fields.push(field.trim());
        field = "";
      } else {
        field += ch;
      }
    }
    fields.push(field.trim());
    return fields;
  });
}

// ─── Main ──────────────────────────────────────────────────────────────────

async function sync() {
  console.log("Fetching Google Sheet...");

  // Follow redirects manually
  let res = await fetch(CSV_URL, { redirect: "follow" });
  if (!res.ok) throw new Error(`Sheet fetch failed: ${res.status}`);
  const csvText = await res.text();

  const rows = csvParse(csvText);
  const headers = rows[0];
  const dataRows = rows.slice(1).filter(r => r.length >= 3 && r[1]?.trim());

  console.log(`Parsed ${dataRows.length} countries from sheet.`);

  const now = new Date().toISOString();
  const SERVICE_FEE = 500;

  // Build country objects
  const countries = dataRows.map((row, idx) => {
    const country = row[1]?.trim();
    const region = row[2]?.trim();
    const feeStr = row[3]?.trim();
    const stayStr = row[4]?.trim();
    const visaTypeStr = row[5]?.trim();
    const reqStr = row[6]?.trim();
    const notesStr = row[7]?.trim() || "";

    const id = slugify(country);
    const { govFee, govFeeMulti, currency } = parseGovFee(feeStr);
    const flag = FLAGS[country.toLowerCase()] || "\u{1F30D}";
    const maxStay = parseStayDuration(stayStr);
    const requirements = parseRequirements(reqStr);
    const processingDays = parseProcessingDays(visaTypeStr);

    // Determine entry type
    let entryType = "Single Entry";
    if (/multiple/i.test(visaTypeStr) || /multiple/i.test(feeStr)) entryType = "Single / Multiple";
    if (/double/i.test(visaTypeStr) || /double/i.test(feeStr)) entryType = "Single / Double";

    // Determine visa type label
    let visaType = "e-Visa";
    if (/visa.?free|free.*visa/i.test(visaTypeStr) || /visa.?free/i.test(notesStr)) visaType = "Visa-Free";
    else if (/eTA|K-ETA/i.test(visaTypeStr)) visaType = "eTA";
    else if (/PAR/i.test(visaTypeStr)) visaType = "Pre-Arrival Registration";
    else if (/VoA/i.test(visaTypeStr)) visaType = "Visa on Arrival";
    else if (/NZeTA/i.test(visaTypeStr)) visaType = "NZeTA";
    else if (/online visa/i.test(visaTypeStr)) visaType = "Online Visa";

    // Popular tags for well-known destinations
    const popularCountries = ["vietnam", "thailand", "malaysia", "srilanka", "sri-lanka", "singapore", "japan", "south-korea", "indonesia"];
    const popular = popularCountries.includes(id);

    // Tags for promotion
    let tag = "";
    if (govFee === 0) tag = "Visa-Free";
    else if (popular && !tag) {
      const tagMap = { vietnam: "Most Popular", thailand: "Quick Approval", malaysia: "Visa-Free till Dec '26", "sri-lanka": "Neighbour Favourite", singapore: "Premium", japan: "Trending" };
      tag = tagMap[id] || "";
    }

    // Determine if yellow fever is needed
    const yellowFever = /yellow fever/i.test(reqStr);

    return {
      id,
      name: country,
      flag,
      region: region || "Other",
      tag,
      active: true,
      sortOrder: idx + 1,
      popular,

      visaType,
      entryType,
      validFor: maxStay,
      maxStay,
      processingDays,
      extensible: false,

      govFee,
      govFeeMulti,
      serviceFee: SERVICE_FEE,
      currency,

      eligiblePassports: ["Indian"],
      ageRestriction: null,
      restrictedNationalities: [],

      requirements,
      documents: [
        { name: "Passport Bio Page", type: "scan", description: "Clear colour scan, JPEG/PNG", mandatory: true },
        { name: "Passport Photo", type: "photo", description: "Recent passport-size photo, white background", mandatory: true },
      ],

      portsOfEntry: [],
      embassyContact: null,
      travelAdvisory: notesStr || null,
      yellowFever,
      covidRules: null,

      extras: {},
      tags: [visaType.toLowerCase().replace(/\s+/g, "-"), ...(popular ? ["popular"] : []), ...(yellowFever ? ["yellow-fever-required"] : [])],
      version: 2,
      updatedAt: now,
    };
  });

  console.log(`Prepared ${countries.length} country documents.`);

  // Fetch existing docs to preserve createdAt
  const existingSnap = await getDocs(collection(db, "Countries"));
  const existingMap = {};
  existingSnap.docs.forEach(d => { existingMap[d.id] = d.data(); });

  // Batch write (Firestore limit: 500 per batch)
  const BATCH_SIZE = 450;
  for (let i = 0; i < countries.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    const slice = countries.slice(i, i + BATCH_SIZE);

    for (const c of slice) {
      const ref = doc(db, "Countries", c.id);
      const existing = existingMap[c.id];
      const data = {
        ...c,
        createdAt: existing?.createdAt || now,
      };
      batch.set(ref, data);
    }

    await batch.commit();
    console.log(`Batch ${Math.floor(i / BATCH_SIZE) + 1}: wrote ${slice.length} documents.`);
  }

  console.log(`\nDone! ${countries.length} countries synced to Firestore.`);

  // Log summary
  console.log("\n── Summary ──");
  const newCountries = countries.filter(c => !existingMap[c.id]);
  const updatedCountries = countries.filter(c => existingMap[c.id]);
  console.log(`New: ${newCountries.length} | Updated: ${updatedCountries.length}`);
  if (newCountries.length > 0) {
    console.log("New countries:", newCountries.map(c => c.name).join(", "));
  }

  process.exit(0);
}

sync().catch(err => { console.error("Sync failed:", err); process.exit(1); });
