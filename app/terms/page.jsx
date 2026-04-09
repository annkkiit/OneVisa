import LegalPage from "../../components/LegalPage";

export const metadata = {
  title: "Terms of Service | OneVisa",
  description: "Terms and conditions for using OneVisa's visa application service.",
};

export default function Terms() {
  return (
    <LegalPage title="Terms of Service" lastUpdated="April 9, 2026">
      <p>By using OneVisa, you agree to these terms. Please read them carefully before applying for any visa through our service.</p>

      <h2>1. Who We Are</h2>
      <p>OneVisa is a visa processing service for Indian passport holders. We help you apply for electronic visas (e-Visas), Visa-on-Arrival, and Electronic Travel Authorizations (eTAs) for 45+ countries. We are a private service and are <strong>not affiliated with any government entity</strong>.</p>

      <h2>2. What We Do</h2>
      <p>Our service is limited to:</p>
      <ul>
        <li>Collecting your visa application information through our platform</li>
        <li>Verifying documents for accuracy and compliance with government requirements</li>
        <li>Submitting your application to the relevant government portal on your behalf</li>
        <li>Tracking application status and notifying you of updates</li>
        <li>Providing customer support during the application process</li>
      </ul>

      <h2>3. What We Don't Do</h2>
      <ul>
        <li>We do not guarantee visa approval. Final decisions rest with the issuing government authority</li>
        <li>We do not process traditional embassy/consulate visas that require in-person interviews</li>
        <li>We do not provide legal immigration advice or assist with work/residence permits</li>
        <li>We do not provide travel insurance, flight bookings, or hotel reservations</li>
      </ul>

      <h2>4. Your Responsibilities</h2>
      <p>By using OneVisa, you confirm that:</p>
      <ul>
        <li>You are at least 18 years old or applying with parental consent</li>
        <li>All information you provide is <strong>accurate and truthful</strong></li>
        <li>Your passport and supporting documents are <strong>genuine</strong></li>
        <li>You have reviewed the visa requirements for your destination before applying</li>
        <li>You understand that providing false information may result in visa rejection and legal consequences</li>
      </ul>

      <h2>5. Fees</h2>
      <p>Our fees are clearly displayed before you submit your application:</p>
      <ul>
        <li><strong>Government visa fee</strong>: Charged upfront via Razorpay. Varies by country and is set by the issuing authority.</li>
        <li><strong>OneVisa service fee</strong>: ₹500 flat, charged only <strong>after your visa is approved</strong>.</li>
      </ul>
      <p>For full refund terms, see our <a href="/refund-policy">Refund Policy</a>.</p>

      <h2>6. Payment</h2>
      <p>All payments are processed securely via Razorpay. We accept UPI, credit/debit cards, net banking, and wallets. We do not store your card details.</p>

      <h2>7. Processing Times</h2>
      <p>Processing times displayed on our website are estimates provided by government authorities. We do not control actual processing speed and cannot guarantee specific delivery dates. Rush or expedited processing (where available) is subject to additional fees.</p>

      <h2>8. Liability</h2>
      <p>OneVisa is not liable for:</p>
      <ul>
        <li>Visa rejections based on applicant eligibility (financial, criminal, or immigration history)</li>
        <li>Changes in government visa rules that occur after application submission</li>
        <li>Delays caused by government processing beyond stated timeframes</li>
        <li>Travel disruptions, flight cancellations, or trip changes resulting from visa delays or rejections</li>
        <li>Losses arising from your decision to apply for a visa based on our tools or calculators</li>
      </ul>
      <p>Our maximum liability is limited to the total amount you paid to OneVisa for the specific application in question.</p>

      <h2>9. Money-Back Guarantee</h2>
      <p>Our money-back guarantee applies when visa rejection is caused by an error on our side (incorrect form fields, missed documents, formatting mistakes). It does not apply to rejections caused by applicant eligibility issues. Full details in our <a href="/refund-policy">Refund Policy</a>.</p>

      <h2>10. Calculator and Blog Content</h2>
      <p>Information on our blog, visa approval calculator, and country pages is for informational purposes only. While we strive for accuracy, visa rules change frequently. Always verify requirements directly with the official government portal before travelling. Our calculator provides an indicative score, not a guarantee.</p>

      <h2>11. Intellectual Property</h2>
      <p>All content on this website, including text, graphics, logos, and code, is owned by OneVisa or used under license. You may not copy, reproduce, or distribute any content without our prior written consent.</p>

      <h2>12. Account Suspension</h2>
      <p>We reserve the right to suspend or terminate accounts that:</p>
      <ul>
        <li>Provide false information</li>
        <li>Attempt to submit fraudulent documents</li>
        <li>Abuse our customer support channels</li>
        <li>Engage in any activity that violates Indian law</li>
      </ul>

      <h2>13. Governing Law</h2>
      <p>These terms are governed by the laws of India. Any disputes will be subject to the exclusive jurisdiction of the courts in [your city, e.g., New Delhi].</p>

      <h2>14. Changes to Terms</h2>
      <p>We may update these terms from time to time. Continued use of our service after changes constitutes acceptance of the updated terms. Significant changes will be communicated via email.</p>

      <h2>15. Contact</h2>
      <ul>
        <li>Email: <a href="mailto:support@getonevisa.com">support@getonevisa.com</a></li>
        <li>WhatsApp: <a href="https://wa.me/918448555475">+91 84485 55475</a></li>
      </ul>
    </LegalPage>
  );
}
