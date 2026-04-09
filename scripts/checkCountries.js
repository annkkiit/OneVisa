import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";
import { FIREBASE_CONFIG } from "./firebaseConfig.js";

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);

console.log("=== 'Countries' (capital C) ===");
try {
  const snap = await getDocs(collection(db, "Countries"));
  console.log("Total documents:", snap.size);
  const active = snap.docs.filter(d => d.data().active !== false);
  console.log("Active documents:", active.length);
  console.log("\nFirst 5 docs (sorted by sortOrder):");
  active
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.sortOrder || 999) - (b.sortOrder || 999))
    .slice(0, 5)
    .forEach(d => console.log(`  ${d.sortOrder}. ${d.name} (${d.id}) active=${d.active}`));
} catch (e) { console.error("Error:", e.message); }

console.log("\n=== 'countries' (lowercase) ===");
try {
  const snap = await getDocs(collection(db, "countries"));
  console.log("Total documents:", snap.size);
  if (snap.size > 0) {
    snap.docs.slice(0, 3).forEach(d => console.log(`  ${d.id}:`, d.data().name));
  }
} catch (e) { console.error("Error:", e.message); }

process.exit(0);
