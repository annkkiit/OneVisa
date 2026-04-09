import { initializeApp } from "firebase/app";
import { getFirestore, doc, writeBatch } from "firebase/firestore";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBBBlh-GqMQDhzS5gKUdZdkvw7BAxXdjF8",
  authDomain: "onevisa-10b44.firebaseapp.com",
  projectId: "onevisa-10b44",
  storageBucket: "onevisa-10b44.firebasestorage.app",
  messagingSenderId: "418685214857",
  appId: "1:418685214857:web:04092fa35752154919e658",
  measurementId: "G-D1KMC1FLQR",
};

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);
const now = new Date().toISOString();

const BLOGS = [
  {
    id: "vietnam-evisa-guide-indians",
    slug: "vietnam-evisa-guide-indians",
    title: "Complete Guide to Vietnam e-Visa for Indian Passport Holders (2026)",
    country: "Vietnam",
    author: "VisaBridge Team",
    readTime: 8,
    excerpt: "Everything you need to know about applying for a Vietnam e-Visa — requirements, fees, processing time, and common mistakes to avoid.",
    coverImage: "",
    published: true,
    tags: ["visa-guide", "vietnam", "e-visa"],
    content: `<h2>Vietnam e-Visa: What Indian Travellers Need to Know</h2>
<p>Vietnam has become one of the most popular destinations for Indian travellers, and for good reason — stunning landscapes, incredible street food, and a culture that feels both familiar and exciting. The good news? Getting a Vietnam e-Visa is straightforward.</p>

<h2>Eligibility</h2>
<p>Indian passport holders are eligible for Vietnam's e-Visa program. You can apply for either a <strong>single-entry</strong> (up to 30 days) or <strong>multiple-entry</strong> (up to 90 days) visa.</p>

<h2>Requirements</h2>
<ul>
<li>Passport valid for at least 6 months from your travel date</li>
<li>At least 2 blank pages in your passport</li>
<li>A clear scan of your passport bio page (JPEG format)</li>
<li>A passport-size photo with white background</li>
<li>Your planned travel dates and port of entry</li>
</ul>

<h2>Fees</h2>
<p>The government fee is <strong>$25 USD</strong> for single entry and <strong>$50 USD</strong> for multiple entry. With VisaBridge, our service fee is just <strong>₹500 + GST</strong>, and we guarantee approval or your money back.</p>

<h2>Processing Time</h2>
<p>Standard processing takes 3–5 business days. We recommend applying at least 2 weeks before your travel date.</p>

<h2>Common Mistakes to Avoid</h2>
<ul>
<li>Uploading a blurry passport scan — this is the #1 reason for rejection</li>
<li>Not matching the name exactly as it appears on your passport</li>
<li>Choosing the wrong port of entry — make sure it matches your flight</li>
<li>Applying too close to your travel date</li>
</ul>

<h2>Why Apply Through VisaBridge?</h2>
<p>Our experts review every application before submission, catching errors that could lead to rejection. And with our money-back guarantee, there's zero risk. If your visa is rejected due to our error, you get a full refund of the service fee.</p>`,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "thailand-visa-free-indians",
    slug: "thailand-visa-free-indians",
    title: "Thailand Visa for Indians: Everything You Need to Know",
    country: "Thailand",
    author: "VisaBridge Team",
    readTime: 6,
    excerpt: "Planning a trip to Thailand? Here's a detailed breakdown of the visa process, fees, and tips for Indian passport holders.",
    coverImage: "",
    published: true,
    tags: ["visa-guide", "thailand"],
    content: `<h2>Thailand Visa for Indian Nationals</h2>
<p>Thailand remains a top choice for Indian travellers — from Bangkok's temples to Phuket's beaches. Here's what you need to know about getting your visa sorted.</p>

<h2>Visa Type</h2>
<p>Indian nationals need a <strong>Tourist Visa (TR)</strong> or can apply for an <strong>e-Visa</strong>. The e-Visa is the most convenient option and can be done entirely online.</p>

<h2>Requirements</h2>
<ul>
<li>Passport valid for 6+ months</li>
<li>Recent passport-size photograph</li>
<li>Confirmed hotel accommodation</li>
<li>Return flight ticket</li>
<li>Proof of sufficient funds (recommended)</li>
</ul>

<h2>Fees & Processing</h2>
<p>Government fee: <strong>$35 USD</strong>. Processing time: <strong>1–3 business days</strong>. VisaBridge service fee: <strong>₹500 + GST</strong> with money-back guarantee.</p>

<h2>Pro Tips</h2>
<ul>
<li>Your visa can be extended by 30 days at any Thai Immigration office for 1,900 THB</li>
<li>Book a confirmed hotel for at least the first few nights</li>
<li>Keep a printed copy of your e-Visa approval at all times</li>
</ul>`,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: now,
  },
  {
    id: "malaysia-visa-free-indians-2026",
    slug: "malaysia-visa-free-indians-2026",
    title: "Malaysia Visa-Free Entry for Indians: What You Need to Know (Valid Till Dec 2026)",
    country: "Malaysia",
    author: "VisaBridge Team",
    readTime: 5,
    excerpt: "Great news for Indian travellers — Malaysia offers visa-free entry until December 2026. Here's how to make the most of it.",
    coverImage: "",
    published: true,
    tags: ["visa-guide", "malaysia", "visa-free"],
    content: `<h2>Visa-Free Entry to Malaysia for Indians</h2>
<p>In a welcome move, Malaysia has extended visa-free entry for Indian passport holders until <strong>December 2026</strong>. This means you can visit Malaysia for up to 30 days without a traditional visa.</p>

<h2>What You Still Need</h2>
<p>While you don't need a visa stamp, you still need to complete the <strong>Malaysia Digital Arrival Card (MDAC)</strong> before travelling. VisaBridge handles this for you for just ₹500 + GST.</p>

<h2>Requirements</h2>
<ul>
<li>Passport valid for 6+ months</li>
<li>Confirmed return ticket within 30 days</li>
<li>Hotel booking or accommodation details</li>
<li>Proof of sufficient funds (INR 30,000+ recommended)</li>
</ul>

<h2>Important Notes</h2>
<ul>
<li>This is for <strong>tourism only</strong> — no work or business activities permitted</li>
<li>Maximum stay is 30 days, non-extendable</li>
<li>You must have a return ticket booked before arrival</li>
</ul>

<h2>Why Use VisaBridge?</h2>
<p>Even though it's visa-free, there's paperwork involved. We handle the MDAC, verify your documents, and ensure everything is in order so you're not turned away at immigration.</p>`,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: now,
  },
  {
    id: "first-time-international-travel-india",
    slug: "first-time-international-travel-india",
    title: "First International Trip? A Complete Checklist for Indian Travellers",
    country: "",
    author: "VisaBridge Team",
    readTime: 10,
    excerpt: "Planning your first trip abroad from India? Don't miss these essential steps — from passport to forex to airport navigation.",
    coverImage: "",
    published: true,
    tags: ["travel-tips", "beginner"],
    content: `<h2>Your First International Trip: The Complete Checklist</h2>
<p>Your first trip abroad is exciting but can feel overwhelming. This guide walks you through everything step by step.</p>

<h2>Before You Book</h2>
<ul>
<li><strong>Get your passport</strong> — apply at least 2 months before your planned travel. Normal processing takes 2-4 weeks.</li>
<li><strong>Check visa requirements</strong> — every country has different rules for Indian passport holders. VisaBridge makes this easy.</li>
<li><strong>Travel insurance</strong> — don't skip this. Medical emergencies abroad can cost lakhs. Budget ₹500-1500 for a good policy.</li>
</ul>

<h2>Documents Checklist</h2>
<ul>
<li>Passport (valid 6+ months)</li>
<li>Visa / e-Visa printout</li>
<li>Flight tickets (both ways)</li>
<li>Hotel booking confirmations</li>
<li>Travel insurance policy</li>
<li>Forex card / foreign currency</li>
<li>Copies of all documents (digital + physical)</li>
</ul>

<h2>Money Tips</h2>
<ul>
<li>Get a multi-currency forex card (Niyo, BookMyForex, Thomas Cook)</li>
<li>Carry some USD/local currency in cash for emergencies</li>
<li>Inform your bank about international travel to avoid card blocks</li>
<li>Budget roughly ₹5,000-8,000 per day for Southeast Asia, more for Europe/Middle East</li>
</ul>

<h2>At the Airport</h2>
<ul>
<li>Arrive 3 hours before international flights</li>
<li>Keep passport and boarding pass accessible at all times</li>
<li>Fill out departure/arrival cards if required</li>
<li>At immigration, be polite and have your hotel booking ready</li>
</ul>

<h2>Stay Connected</h2>
<ul>
<li>Buy a local SIM or get an international roaming plan</li>
<li>Download offline maps (Google Maps works offline)</li>
<li>Keep embassy contact numbers handy</li>
</ul>`,
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    updatedAt: now,
  },
];

async function seed() {
  console.log(`Seeding ${BLOGS.length} blog posts...`);
  const batch = writeBatch(db);
  for (const blog of BLOGS) {
    const { id, ...data } = blog;
    batch.set(doc(db, "blogs", id), data);
  }
  await batch.commit();
  console.log("Done! Blog posts seeded.");
  process.exit(0);
}

seed().catch((err) => { console.error("Seed failed:", err); process.exit(1); });
