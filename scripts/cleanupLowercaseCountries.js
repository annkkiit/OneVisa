/**
 * Deletes the legacy lowercase 'countries' collection.
 * Only 'Countries' (capital C) is used by the app.
 */
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { FIREBASE_CONFIG } from "./firebaseConfig.js";

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);

const snap = await getDocs(collection(db, "countries"));
console.log(`Found ${snap.size} docs in legacy 'countries' collection. Deleting...`);
for (const d of snap.docs) {
  await deleteDoc(doc(db, "countries", d.id));
  console.log(`  ✓ deleted countries/${d.id}`);
}
console.log("Done.");
process.exit(0);
