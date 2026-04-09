/**
 * Seeds 10 blog posts for top popular destinations with latest 2026 news.
 * Run: node scripts/seedTop10Blogs.js
 */
import { initializeApp } from "firebase/app";
import { getFirestore, doc, writeBatch } from "firebase/firestore";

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
const now = new Date().toISOString();
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

const BLOGS = [
  {
    id: "thailand-tdac-mandatory-2026",
    slug: "thailand-tdac-mandatory-2026",
    title: "Thailand Digital Arrival Card (TDAC) Now Mandatory for All Travellers",
    country: "Thailand",
    author: "OneVisa Team",
    readTime: 5,
    excerpt: "Since 2025, Thailand requires every traveller to submit the TDAC online within 72 hours of arrival. Here's what Indian travellers need to know.",
    coverImage: "",
    published: true,
    tags: ["thailand", "tdac", "visa-rules", "2026"],
    content: `<h2>What Is the TDAC?</h2>
<p>The Thailand Digital Arrival Card (TDAC) is Thailand's new online entry form. It replaced the paper TM6 card and became mandatory for all international travellers from 2025. Since then, every traveller entering Thailand, by air, land, or sea, must submit their details online before arrival.</p>

<h2>Who Needs to File It</h2>
<p>Everyone. Indian tourists, business travellers, even Indians in transit through Bangkok's airports for connecting flights must submit it. It's free, but the form itself is mandatory.</p>

<h2>When to Submit</h2>
<p>You can submit the TDAC up to 3 days (72 hours) before your arrival in Thailand. Most travellers file it the day before their flight.</p>

<h2>What You Need</h2>
<ul>
<li>Passport details</li>
<li>Flight information</li>
<li>Accommodation address in Thailand</li>
<li>Health declaration (no serious current illness)</li>
<li>Email address for confirmation</li>
</ul>

<h2>Common Problems Indians Face</h2>
<p>Many travellers arrive at Bangkok only to find out they haven't filed the TDAC. Immigration officers will either refuse entry or send you to a separate counter to file it on the spot. This can add 1-2 hours of delay after a long flight.</p>

<p>The form itself is in English, but some sections around address formatting and flight numbers can trip people up if they don't have their booking confirmations handy.</p>

<h2>How OneVisa Helps</h2>
<p>We file the TDAC for you for just ₹1 when you apply for your Thailand visa through us. You send us your flight and hotel details, we handle the paperwork, and you get the confirmation email before your flight. No stress at the airport.</p>

<h2>Visa Requirements for Indians</h2>
<p>Indian passport holders still need either a Thai e-Visa or Visa on Arrival to enter Thailand. The TDAC is separate from the visa. Both are required.</p>

<p>The Thai e-Visa costs around $35 USD and processes in 1-3 business days. OneVisa's service fee of ₹500 is charged only after your visa is approved. Plus we file the TDAC for ₹1.</p>`,
    createdAt: daysAgo(1),
    updatedAt: now,
  },

  {
    id: "uae-visa-overhaul-2026",
    slug: "uae-visa-overhaul-2026",
    title: "UAE Launches Major Visa Overhaul in 2026: What Indian Travellers Need to Know",
    country: "UAE",
    author: "OneVisa Team",
    readTime: 6,
    excerpt: "The UAE has introduced new visa categories, expanded visa-on-arrival eligibility, and stricter overstay rules in 2026. Here's the full breakdown for Indian passport holders.",
    coverImage: "",
    published: true,
    tags: ["uae", "dubai", "visa-rules", "2026"],
    content: `<h2>What Changed in 2026</h2>
<p>The Federal Authority for Identity, Citizenship, Customs & Port Security (ICP) rolled out a major visa framework update for the UAE in early 2026. The changes include four new visit visa categories, broader long-term residency options, and expanded visa-on-arrival eligibility.</p>

<h2>Visa on Arrival Expanded for Indians</h2>
<p>Indian passport holders can now get a visa on arrival in Dubai and other UAE airports if they hold:</p>
<ul>
<li>A valid US, UK, or EU visa (or Green Card)</li>
<li>A residence permit from Australia, Canada, Japan, New Zealand, South Korea, or Singapore</li>
</ul>
<p>The VoA is single-entry, valid for 14 days, and costs $63 USD. It's issued on the spot at the airport.</p>

<h2>If You Don't Qualify for VoA</h2>
<p>Most Indian first-time travellers need an eVisa before arrival. The options are:</p>
<ul>
<li><strong>30-day single entry tourist visa</strong>: ₹7,500-9,500 including service fees</li>
<li><strong>60-day single entry tourist visa</strong>: ₹14,700-18,000</li>
<li><strong>Multi-entry options</strong>: for frequent travellers</li>
</ul>
<p>Processing takes 2-4 business days.</p>

<h2>Stricter Overstay Rules</h2>
<p>In 2026, the UAE eliminated the informal grace period after visa expiry. Fines now start at <strong>AED 50 per day</strong> from the moment your visa expires. Previously there was a soft window of a few days. That's gone.</p>

<p>This means if you plan to extend your stay, apply for an extension before your current visa expires. Extensions cost AED 600 total (AED 500 + AED 100 application fee) per 30 days.</p>

<h2>Entry Validity vs Stay Validity</h2>
<p>This trips up many Indian travellers: the <em>entry validity</em> of your UAE visa is 58 days from issue date. That's how long you have to enter the UAE. Once inside, your <em>stay validity</em> (usually 30 or 60 days) starts counting from your entry date.</p>

<h2>Required Documents</h2>
<ul>
<li>Passport valid at least 6 months</li>
<li>Confirmed return flight ticket</li>
<li>Hotel booking for the full stay</li>
<li>Bank statement (last 3 months)</li>
<li>Passport photo</li>
</ul>

<h2>OneVisa's UAE Service</h2>
<p>We handle the full UAE eVisa application for Indians. Our service fee is ₹500, charged only after your visa is approved. If your visa is rejected due to our error, we refund the full government fee.</p>`,
    createdAt: daysAgo(2),
    updatedAt: now,
  },

  {
    id: "vietnam-evisa-90-days-2026",
    slug: "vietnam-evisa-90-days-2026",
    title: "Vietnam Extends e-Visa to 90 Days: Complete 2026 Guide for Indians",
    country: "Vietnam",
    author: "OneVisa Team",
    readTime: 6,
    excerpt: "Vietnam's e-Visa now allows stays up to 90 days with single or multiple entry options. Here's what Indian travellers need to know.",
    coverImage: "",
    published: true,
    tags: ["vietnam", "e-visa", "visa-rules", "2026"],
    content: `<h2>Vietnam's 90-Day e-Visa</h2>
<p>In 2026, Vietnam's electronic visa (e-Visa) offers stays of up to <strong>90 days</strong>, with both single-entry and multiple-entry options. This is a significant upgrade from the earlier 30-day limit and makes Vietnam one of the most accessible Southeast Asian destinations for Indian travellers.</p>

<h2>Fees and Processing</h2>
<p>Vietnam e-Visa costs are fixed:</p>
<ul>
<li><strong>Single entry (90 days)</strong>: $25 USD (~₹2,125)</li>
<li><strong>Multiple entry (90 days)</strong>: $50 USD (~₹4,250)</li>
</ul>
<p>Processing takes 3 business days in most cases. The visa is delivered by email as a PDF you print and carry.</p>

<h2>All 83 Entry Points Work</h2>
<p>The Vietnam e-Visa is accepted at every international airport, land border, and seaport. No need to worry about entering through a specific checkpoint. This is a big improvement from older rules where you had to specify your exact entry port.</p>

<h2>Phu Quoc Special Rule</h2>
<p>Phu Quoc Island has a unique policy: Indian travellers can stay visa-free for up to <strong>30 days</strong> if they enter directly through Phu Quoc Airport or Seaport and remain on the island. If you want to visit mainland Vietnam too, you still need the regular e-Visa.</p>

<h2>Requirements for Indians</h2>
<ul>
<li>Passport valid at least 6 months from entry date</li>
<li>At least 2 blank passport pages</li>
<li>Scanned passport bio page (JPEG format, under 2MB)</li>
<li>Passport-size photo (4x6 cm, white background, no glasses)</li>
<li>Travel dates and port of entry</li>
</ul>

<h2>Common Rejection Reasons</h2>
<p>The main reasons Vietnam e-Visa applications get rejected for Indian travellers:</p>
<ul>
<li>Blurry or dark passport scans</li>
<li>Name mismatch between passport and application</li>
<li>Photo with wrong background or size</li>
<li>Passport validity under 6 months</li>
</ul>

<h2>Why Apply Through OneVisa</h2>
<p>Our team reviews every application before submission, catching errors that cause rejections. Our service fee is just ₹500, charged only after your visa is approved. If rejected due to our error, you get a full refund.</p>`,
    createdAt: daysAgo(3),
    updatedAt: now,
  },

  {
    id: "indonesia-bali-tourist-tax-2026",
    slug: "indonesia-bali-tourist-tax-2026",
    title: "Bali Tourist Tax, e-VoA, and the New Arrival Card: Your 2026 Guide",
    country: "Indonesia",
    author: "OneVisa Team",
    readTime: 6,
    excerpt: "Planning Bali in 2026? You'll need the e-VoA, the Bali tourist levy, and the new All Indonesia Arrival Card. Here's how it all works.",
    coverImage: "",
    published: true,
    tags: ["indonesia", "bali", "visa-rules", "2026"],
    content: `<h2>Three Things You Pay For Bali</h2>
<p>Indian travellers heading to Bali in 2026 need to handle three separate requirements:</p>
<ul>
<li><strong>Visa on Arrival (e-VoA)</strong>: IDR 500,000 (~$30.77, ₹2,600)</li>
<li><strong>Bali Tourist Levy</strong>: IDR 150,000 (~$10, ₹850) per trip</li>
<li><strong>All Indonesia Arrival Card</strong>: Free, but must be filed online</li>
</ul>
<p>Total out-of-pocket: around ₹3,450 for government fees.</p>

<h2>The e-VoA (Electronic Visa on Arrival)</h2>
<p>The e-VoA is Indonesia's 30-day tourist visa for Indian passport holders. You can either:</p>
<ul>
<li>Apply online at least 14 days before your flight (recommended, faster at the airport)</li>
<li>Apply on arrival at Bali Airport (longer queues, same fee)</li>
</ul>
<p>The e-VoA is extendable for another 30 days from inside Indonesia for an additional fee.</p>

<h2>Bali Tourist Levy</h2>
<p>Since 14 February 2024, Bali charges a tourist levy of IDR 150,000 per foreign visitor. This is a one-time payment per trip, not per day. You can pay it:</p>
<ul>
<li>Online through the official Love Bali portal before your flight</li>
<li>At the airport on arrival via QR code payment</li>
</ul>
<p>Keep your payment receipt or QR code for random checks at tourist sites.</p>

<h2>All Indonesia Arrival Card</h2>
<p>This is the new digital customs and health declaration form, mandatory for all arrivals. You must complete it within 3 days of landing in Indonesia. Without it, you may face delays at customs.</p>

<h2>Requirements for Indians</h2>
<ul>
<li>Passport valid at least 6 months from arrival date</li>
<li>Return flight ticket within 30 days</li>
<li>Proof of accommodation (hotel booking works)</li>
<li>Passport-size photo</li>
</ul>

<h2>Common Mistakes to Avoid</h2>
<ul>
<li>Forgetting to pay the Bali levy (you'll be charged at the airport anyway)</li>
<li>Not filing the Arrival Card (delays at customs)</li>
<li>Assuming Bali is visa-free (it isn't, for Indians)</li>
<li>Booking one-way tickets (immigration requires proof of onward travel)</li>
</ul>

<h2>OneVisa Handles the Paperwork</h2>
<p>We file your Indonesia e-VoA, help you pay the Bali tourist levy, and file the Arrival Card. Our service fee is ₹500, charged only after your visa is approved.</p>`,
    createdAt: daysAgo(4),
    updatedAt: now,
  },

  {
    id: "japan-evisa-launch-2026",
    slug: "japan-evisa-launch-2026",
    title: "Japan's New e-Visa System for Indians: How It Works in 2026",
    country: "Japan",
    author: "OneVisa Team",
    readTime: 7,
    excerpt: "Japan launched its eVisa system in September 2025 with a 94% approval rate for Indians. Here's what you need to know about the new appointment-only process.",
    coverImage: "",
    published: true,
    tags: ["japan", "e-visa", "visa-rules", "2026"],
    content: `<h2>Japan's e-Visa Is Now Live for Indians</h2>
<p>Japan launched its electronic visa system in September 2025, and the approval rate for Indian applicants currently sits at <strong>94.2%</strong> — one of the highest for any Japanese visa category.</p>

<h2>How to Apply If You Live in India</h2>
<p>Indian residents can't apply directly through Japan's official e-Visa portal. You need to apply via <strong>VFS Global</strong>, which processes applications on behalf of the Japanese Embassy in India.</p>

<h2>Mandatory Appointments (New in 2026)</h2>
<p>This is important: from March 2026, walk-in applications at VFS centres are no longer accepted. You must book an appointment in advance. The rollout:</p>
<ul>
<li><strong>March 2, 2026</strong>: Chennai, Hyderabad, Kochi, Puducherry</li>
<li><strong>March 16, 2026</strong>: Mumbai</li>
<li>Other cities: check VFS Global India website</li>
</ul>
<p>The appointment requirement applies to all visa types: tourist, business, student, dependent, and transit.</p>

<h2>Show Your e-Visa on Your Phone</h2>
<p>Unlike paper visas, Japan's e-Visa is displayed on your smartphone. At the airport, immigration officers will ask you to show the "visa issuance notice" on your phone screen with an active internet connection. No printouts. No paper.</p>
<p>This means your phone must have a working SIM or WiFi at arrival. Download and save the notice offline as a backup anyway.</p>

<h2>Who Can Apply Outside India</h2>
<p>Indian citizens residing in the US, UK, Singapore, Australia, or Saudi Arabia can apply directly through Japan's official e-Visa portal without going through VFS. This is faster and often cheaper.</p>

<h2>Visa Details</h2>
<ul>
<li><strong>Type</strong>: Single-entry, short-term tourist visa</li>
<li><strong>Duration</strong>: Up to 90 days</li>
<li><strong>Fee</strong>: Free (Japan waived the consular fee for Indians in 2023)</li>
<li><strong>Processing</strong>: 5-7 business days via VFS</li>
</ul>

<h2>Documents Required</h2>
<ul>
<li>Passport valid 6+ months</li>
<li>Passport photo (4.5x3.5 cm, white background)</li>
<li>Confirmed flight booking</li>
<li>Hotel reservation</li>
<li>Bank statements (last 6 months)</li>
<li>Employment letter or business registration</li>
<li>Travel insurance (recommended)</li>
</ul>

<h2>Common Rejection Reasons</h2>
<p>The 5.8% of rejected applications usually have one or more of these issues:</p>
<ul>
<li>Weak financial proof (insufficient bank balance)</li>
<li>Incomplete itinerary</li>
<li>Missing employment verification</li>
<li>Photo that doesn't meet the 4.5x3.5 cm spec</li>
</ul>

<h2>Why OneVisa</h2>
<p>We handle the full Japan e-Visa application including VFS appointment booking, document review, and photo verification. Our fee is ₹500, charged only after approval.</p>`,
    createdAt: daysAgo(5),
    updatedAt: now,
  },

  {
    id: "maldives-free-voa-imuga-2026",
    slug: "maldives-free-voa-imuga-2026",
    title: "Maldives 2026 Travel Guide: Free Visa on Arrival + the IMUGA Form You Must File",
    country: "Maldives",
    author: "OneVisa Team",
    readTime: 5,
    excerpt: "Maldives gives Indians a free 30-day visa on arrival, but you still need to file the IMUGA form 96 hours before travel. Here's the full process.",
    coverImage: "",
    published: true,
    tags: ["maldives", "visa-free", "imuga", "2026"],
    content: `<h2>Maldives Is Free for Indians</h2>
<p>Indian passport holders get a <strong>free 30-day visa on arrival</strong> to the Maldives. No application, no fee, no advance approval. Just land, show your passport, and you're in.</p>

<p>But there's one thing you still have to do before your flight: the IMUGA form.</p>

<h2>What Is the IMUGA?</h2>
<p>IMUGA stands for Immigration Maldives Unified Gateway Application. It's a mandatory online declaration that combines health, customs, and immigration info into one form. Every traveller must file it, including Indians with visa-free access.</p>

<h2>When to File</h2>
<p>Within <strong>96 hours (4 days) before your flight</strong>. Don't file too early or too late. If you file earlier than 96 hours, the form may expire. If you file at the last minute, you might face delays at the airport.</p>

<h2>Where to File</h2>
<p>Official Maldives government portal (imuga.immigration.gov.mv). It's free. You'll need:</p>
<ul>
<li>Passport details</li>
<li>Flight information (both arrival and departure)</li>
<li>Hotel or resort booking reference</li>
<li>Health declaration (simple yes/no questions)</li>
</ul>

<h2>After You Arrive</h2>
<p>You'll need to file the IMUGA again before your departure. This is often overlooked. Yes, it's a separate submission for the outbound leg of your trip. Most travellers forget this and end up filling it at the airport counter.</p>

<h2>Entry Requirements</h2>
<ul>
<li>Passport valid at least 6 months from arrival</li>
<li>Confirmed hotel or resort booking</li>
<li>Return or onward flight ticket</li>
<li>Sufficient funds ($100/day recommended)</li>
<li>Completed IMUGA form</li>
</ul>

<h2>Extending Your Stay</h2>
<p>If you want to stay longer than 30 days (up to 90 days maximum), you can apply for an extension from inside the Maldives. There's a fee for this, and you need to apply at Maldives Immigration before your initial visa expires.</p>

<h2>What About Transit?</h2>
<p>If you're transiting through Malé for another destination and don't leave the airport, you don't need to fill the IMUGA. But if you plan to visit the city during a layover, you need to file it and clear immigration.</p>

<h2>How OneVisa Helps</h2>
<p>Since the Maldives visa itself is free, we don't charge for the visa. But if you need help filing the IMUGA (both legs), coordinating with your resort, or dealing with any last-minute issues, our team is available on WhatsApp. Free guidance.</p>`,
    createdAt: daysAgo(6),
    updatedAt: now,
  },

  {
    id: "malaysia-visa-free-extended-2026",
    slug: "malaysia-visa-free-extended-2026",
    title: "Malaysia Visa-Free for Indians Until Dec 2026: MDAC Is Still Mandatory",
    country: "Malaysia",
    author: "OneVisa Team",
    readTime: 5,
    excerpt: "Malaysia extended its visa-free policy for Indian travellers until December 31, 2026. But you still need to file the MDAC online before arrival.",
    coverImage: "",
    published: true,
    tags: ["malaysia", "visa-free", "mdac", "2026"],
    content: `<h2>Visa-Free Until December 2026</h2>
<p>The Malaysian government extended its visa waiver for Indian nationals until <strong>December 31, 2026</strong>. You can enter Malaysia for up to 30 days for tourism, business, transit, or social visits without applying for a traditional visa.</p>

<h2>But MDAC Is Still Mandatory</h2>
<p>This is the catch: Malaysia introduced the <strong>Malaysia Digital Arrival Card (MDAC)</strong> on January 1, 2024. It's a mandatory pre-arrival form that every foreign traveller must submit online. Visa-free doesn't mean paperwork-free.</p>

<h2>When to File the MDAC</h2>
<p>You must submit it <strong>at least 3 days before your arrival date</strong> in Malaysia. The form is free and takes about 5 minutes to fill if you have your flight and accommodation details handy.</p>

<h2>What You Need</h2>
<ul>
<li>Passport details</li>
<li>Flight arrival information</li>
<li>Malaysian address (hotel or host)</li>
<li>Email address for confirmation</li>
</ul>

<h2>Where to File</h2>
<p>Official portal: imigresen-online.imi.gov.my/mdac. It's free. Do not use third-party sites that charge for this form.</p>

<h2>30-Day Stay Limit</h2>
<p>Indian visa-free entry is strictly 30 days per visit. If you overstay, even by a day, you face fines and a potential ban on future entries. Plan your return ticket carefully.</p>

<h2>Who Doesn't Need the MDAC</h2>
<ul>
<li>Malaysian citizens and permanent residents</li>
<li>Singapore citizens</li>
<li>Passengers arriving from Singapore by land via First and Second Link (different rules apply)</li>
<li>Transit passengers who don't clear immigration</li>
</ul>

<h2>Common Problems</h2>
<ul>
<li><strong>Last-minute filing</strong>: Some travellers file the MDAC on the way to the airport. It technically works but adds risk.</li>
<li><strong>Wrong hotel address</strong>: Make sure to use the exact address on your booking confirmation.</li>
<li><strong>Spam folder</strong>: The MDAC confirmation email often lands in spam. Check before your flight.</li>
</ul>

<h2>Why Apply Through OneVisa</h2>
<p>Since Malaysia is visa-free, there's no visa fee. But we file the MDAC for you as part of our service for ₹500, handle any issues, and make sure you're cleared before your flight. Worth it if you want zero hassle.</p>`,
    createdAt: daysAgo(7),
    updatedAt: now,
  },

  {
    id: "nepal-india-visa-free-2026",
    slug: "nepal-india-visa-free-2026",
    title: "Nepal Is Visa-Free for Indians: What You Need to Travel in 2026",
    country: "Nepal",
    author: "OneVisa Team",
    readTime: 4,
    excerpt: "Indians don't need a visa for Nepal. Just a passport or Voter ID is enough. Here's the complete entry guide for 2026.",
    coverImage: "",
    published: true,
    tags: ["nepal", "visa-free", "travel-guide", "2026"],
    content: `<h2>Visa-Free Under the 1950 Treaty</h2>
<p>Indian nationals don't need a visa to enter Nepal. This is a permanent arrangement under Article 7 of the <strong>1950 Indo-Nepal Treaty of Peace and Friendship</strong>, which allows free movement of people between the two countries on a reciprocal basis.</p>

<h2>What You Need to Carry</h2>
<p>You need to prove your Indian nationality at the Nepal border. Acceptable documents:</p>
<ul>
<li><strong>Valid Indian passport</strong> (recommended, accepted everywhere)</li>
<li><strong>Voter ID (EPIC) with photo</strong> issued by the Election Commission of India</li>
<li><strong>Birth certificate</strong> for minors under 18</li>
<li><strong>School identity card</strong> for children accompanied by parents</li>
</ul>

<p>A passport is better because it works for both air and land routes and is universally accepted. Voter ID works but can sometimes cause confusion at smaller border crossings.</p>

<h2>How Long Can You Stay</h2>
<p>There is no fixed tourist stay limit for Indians. You can technically stay as long as you want, though extended stays beyond tourism purposes may require a different status.</p>

<h2>Entry Points</h2>
<ul>
<li><strong>Air</strong>: Tribhuvan International Airport (Kathmandu), Pokhara International Airport</li>
<li><strong>Land borders</strong>: Raxaul-Birgunj, Sunauli-Bhairahawa, Panitanki-Kakarbhitta, and several other crossings</li>
</ul>
<p>At airports, look for the "Indian Nationals" immigration desk, separate from the tourist visa counter. Land border crossings are generally smoother, but carry your ID at all times.</p>

<h2>Important 2026 Update: Third Country NOC</h2>
<p>If you're travelling from Nepal to a third country (anywhere that isn't India), you need a <strong>Third Country No Objection Certificate (NOC)</strong> from the Indian Embassy in Kathmandu. This applies if you:</p>
<ul>
<li>Enter Nepal from India and plan to fly out to Thailand, Dubai, etc.</li>
<li>Need to show an Indian government document for your onward flight</li>
</ul>
<p>The NOC is free but requires you to visit the Indian Embassy in Kathmandu in person with your passport and travel documents. Plan ahead.</p>

<h2>What You Don't Need</h2>
<ul>
<li>No visa application</li>
<li>No photos</li>
<li>No fee</li>
<li>No advance paperwork</li>
</ul>

<h2>Other Things to Know</h2>
<p>Indian currency is widely accepted in Nepal. INR 100 notes work everywhere. INR 500 and 2000 notes can be refused or exchanged at a disadvantage. Best to carry small denominations or exchange for Nepali Rupees (NPR) at the border.</p>

<h2>Do You Need OneVisa?</h2>
<p>Nepal is one of the few countries where you genuinely don't need a visa service. Just pack your passport and go. We don't charge for Nepal travel advice. If you have questions, ping us on WhatsApp and we'll help for free.</p>`,
    createdAt: daysAgo(8),
    updatedAt: now,
  },

  {
    id: "sri-lanka-free-visa-t20-2026",
    slug: "sri-lanka-free-visa-t20-2026",
    title: "Sri Lanka Waives All Visa Fees for Indians Ahead of T20 World Cup 2026",
    country: "Sri Lanka",
    author: "OneVisa Team",
    readTime: 4,
    excerpt: "Sri Lanka has scrapped visa and ETA fees for Indian tourists in 2026, making it one of the most affordable international destinations. Here's what changed.",
    coverImage: "",
    published: true,
    tags: ["sri-lanka", "visa-free", "t20-worldcup", "2026"],
    content: `<h2>Sri Lanka Is Free for Indians in 2026</h2>
<p>As of February 2026, Indian citizens can enter Sri Lanka for short-term tourism without any visa, ETA, or application fee. Sri Lanka scrapped the Electronic Travel Authorization (ETA) requirement for Indians ahead of the ICC T20 World Cup 2026, and the policy has continued post-tournament.</p>

<h2>No More Paperwork</h2>
<p>Previously, Indians had to apply for an ETA online before their flight and pay around $50 USD. Now:</p>
<ul>
<li>No ETA application</li>
<li>No visa fee</li>
<li>No paperwork except your passport</li>
<li>Entry is granted on arrival at any Sri Lankan airport</li>
</ul>

<h2>What You Still Need</h2>
<p>Even with free entry, you must have:</p>
<ul>
<li>Passport valid at least <strong>6 months</strong> from your arrival date</li>
<li>Confirmed return or onward ticket</li>
<li>Sufficient funds for your stay (no fixed amount, but $50/day recommended)</li>
<li>Accommodation details (hotel booking helps at immigration)</li>
</ul>

<h2>How Long You Can Stay</h2>
<p>Typically up to <strong>30 days</strong> for tourism, subject to immigration officer approval. Extensions are possible for up to 90 days through the Department of Immigration in Colombo, though you'll pay a fee for the extension.</p>

<h2>Why the Change</h2>
<p>The Sri Lankan government made this move to attract more Indian tourists, particularly fans attending the ICC T20 World Cup 2026 matches. Sri Lanka hosted several group-stage games, and Indian tourist arrivals surged in February-March 2026.</p>

<p>Post-tournament, the government announced the visa-free policy would continue to maintain tourism momentum. Sri Lanka is now being marketed as "one of the most affordable international destinations for Indians in 2026."</p>

<h2>Best Time to Visit</h2>
<p>Sri Lanka has two monsoon seasons affecting different coasts:</p>
<ul>
<li><strong>South and West coasts (Colombo, Galle, Mirissa)</strong>: Best from December to March</li>
<li><strong>East coast (Trincomalee, Arugam Bay)</strong>: Best from April to September</li>
</ul>

<h2>Getting There</h2>
<p>Direct flights from India to Colombo take 2-3 hours from most major cities. Airlines serving this route include SpiceJet, IndiGo, Air India, and SriLankan Airlines. Fares start around ₹8,000-12,000 one-way.</p>

<h2>Do You Need a Visa Service?</h2>
<p>Since Sri Lanka is free for Indians, you don't need to pay us for a visa. But if you want help planning your trip, checking that your documents are ready, or have questions about the entry process, our team is available on WhatsApp for free consultation.</p>`,
    createdAt: daysAgo(9),
    updatedAt: now,
  },

  {
    id: "schengen-visa-fee-increase-2026",
    slug: "schengen-visa-fee-increase-2026",
    title: "Schengen Visa for Indians 2026: Fee Hike, EES Biometrics, and What Changed",
    country: "Europe",
    author: "OneVisa Team",
    readTime: 7,
    excerpt: "The Schengen visa fee went up to €90, and the new Entry/Exit System (EES) is now fully operational across all borders. Here's what Indian travellers need to know for Europe in 2026.",
    coverImage: "",
    published: true,
    tags: ["schengen", "europe", "visa-rules", "ees", "2026"],
    content: `<h2>Schengen Visa Fee Increased</h2>
<p>The Schengen visa fee was raised from €80 to <strong>€90</strong> in June 2024, and that's the rate in effect for 2026. That's about ₹8,500-9,100 in Indian Rupees at current exchange rates, up from ₹7,500 previously.</p>

<ul>
<li><strong>Adults</strong>: €90 (~₹8,500-9,100)</li>
<li><strong>Children 6-11</strong>: €45</li>
<li><strong>Children under 6</strong>: Free</li>
</ul>

<h2>Total Cost for Indian Applicants</h2>
<p>When you factor in all costs, expect to spend <strong>₹11,000-15,000</strong> for a Schengen visa in 2026:</p>
<ul>
<li>Consular fee: €90 (₹8,500-9,100)</li>
<li>VFS Global service charges: ₹1,933-3,111</li>
<li>Mandatory travel insurance: ₹1,000+</li>
</ul>

<h2>Entry/Exit System (EES) Is Now Live</h2>
<p>The big change in 2026 is the <strong>Entry/Exit System (EES)</strong>, which is now fully operational across all Schengen borders. This replaces the old manual passport stamping with a fully digital system.</p>

<p>What this means for Indian travellers:</p>
<ul>
<li><strong>No more passport stamps</strong> at Schengen borders</li>
<li><strong>Fingerprints + facial biometrics</strong> are captured and stored electronically</li>
<li><strong>Entry and exit dates</strong> are recorded automatically</li>
<li><strong>First-time travellers</strong> will spend 5-10 extra minutes at immigration for enrolment</li>
</ul>

<p>The EES makes overstaying much harder. If you stay beyond your allowed 90 days, the system flags it automatically on your next trip.</p>

<h2>The 90/180 Rule</h2>
<p>A Schengen visa (Type C, short-stay) allows you to travel across all 29 member countries for up to <strong>90 days within any 180-day period</strong>. This is calculated backwards from each day of stay, which can be tricky to track.</p>

<p>For example: if you stay 30 days in June, you can stay up to 60 more days in the following 5 months, but the calculation rolls daily. Use the EU's official short-stay calculator to plan longer trips.</p>

<h2>Which Countries Are Schengen</h2>
<p>All 29 Schengen countries share the same visa. Popular destinations include France, Germany, Italy, Spain, Portugal, Netherlands, Greece, Switzerland, Austria, and Belgium. Notable additions in recent years include Croatia, Bulgaria, and Romania.</p>

<h2>Documents Required</h2>
<ul>
<li>Passport valid 3+ months beyond departure date</li>
<li>Schengen visa application form</li>
<li>2 recent passport photos (35x45 mm)</li>
<li>Travel insurance (minimum €30,000 coverage)</li>
<li>Confirmed flight booking</li>
<li>Hotel reservations or invitation letter</li>
<li>Bank statements (last 3-6 months)</li>
<li>Employment letter or business registration</li>
<li>Cover letter explaining your trip</li>
</ul>

<h2>Processing Time</h2>
<p>Officially 15 calendar days, but can take up to 45 days during peak season (April-August). Apply at least 2-3 months before your travel date.</p>

<h2>Which Country to Apply Through</h2>
<p>Apply through the country where you'll spend the most time. If your trip is split equally, apply through the country you enter first. For example, if you're visiting France and Italy equally but flying into Paris, apply for the French visa.</p>

<h2>How OneVisa Helps</h2>
<p>Schengen visa applications are document-heavy and often rejected for minor issues. We review every document, write your cover letter, format your itinerary correctly, and handle the VFS appointment booking. Our fee is ₹500, charged only after your visa is approved.</p>`,
    createdAt: daysAgo(10),
    updatedAt: now,
  },
];

async function seed() {
  console.log(`Seeding ${BLOGS.length} blog posts...`);
  const batch = writeBatch(db);
  for (const b of BLOGS) {
    const { id, ...data } = b;
    batch.set(doc(db, "blogs", id), data);
  }
  await batch.commit();
  console.log(`Done! ${BLOGS.length} posts created.`);
  process.exit(0);
}

seed().catch(err => { console.error("Seed failed:", err); process.exit(1); });
