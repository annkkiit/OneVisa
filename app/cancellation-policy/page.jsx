import LegalPage from "../../components/LegalPage";

export const metadata = {
  title: "Cancellation Policy | OneVisa",
  description: "How to cancel your visa application and when cancellations are allowed.",
};

export default function CancellationPolicy() {
  return (
    <LegalPage title="Cancellation Policy" lastUpdated="April 9, 2026">
      <p>We understand that travel plans can change. This page explains when you can cancel your visa application and what happens in each case.</p>

      <h2>1. Before Submission to Government</h2>
      <p>If you've started your application but we haven't yet submitted it to the government portal, you can cancel for a full refund. This applies when:</p>
      <ul>
        <li>You've completed the form but haven't paid yet</li>
        <li>You've paid but the application is still under our internal review (usually within 2-4 hours of payment)</li>
      </ul>
      <p><strong>Action</strong>: Contact us immediately on WhatsApp at <a href="https://wa.me/918448555475">+91 84485 55475</a> or email <a href="mailto:support@getonevisa.com">support@getonevisa.com</a>. We'll stop processing and refund your government fee within 7 business days.</p>

      <h2>2. After Submission to Government</h2>
      <p>Once your application has been submitted to the government portal, cancellation is typically not possible from our side. This is because:</p>
      <ul>
        <li>The government fee is paid to the issuing authority and cannot be recovered</li>
        <li>The application is already in the government's processing queue</li>
        <li>Only the issuing authority can cancel a submitted application, not OneVisa</li>
      </ul>
      <p>If you need to cancel urgently, contact us and we'll do our best to coordinate with the government portal. Success depends on the country and timing.</p>

      <h2>3. Visa Rejection (Automatic Cancellation)</h2>
      <p>If the government rejects your visa application, the process ends automatically. There's no cancellation needed. Our refund policy determines whether you're eligible for a refund:</p>
      <ul>
        <li>If rejected due to our error: full refund of government fee</li>
        <li>If rejected due to applicant eligibility: government fee is non-refundable (this is standard across all visa services)</li>
      </ul>
      <p>See our <a href="/refund-policy">Refund Policy</a> for full details.</p>

      <h2>4. Travel Plan Changes</h2>
      <p>If your travel dates change after the visa is approved:</p>
      <ul>
        <li>Most eVisas remain valid from the issue date for their stated validity period (e.g., Vietnam eVisa is valid for 90 days from issue)</li>
        <li>You can still use the visa as long as your actual travel falls within the validity window</li>
        <li>If you need to delay travel beyond the validity, you'll need to apply for a new visa (not a cancellation)</li>
      </ul>

      <h2>5. OneVisa Service Fee</h2>
      <p>Our ₹500 service fee is charged <strong>only after your visa is approved</strong>. If you cancel before approval, you pay nothing to OneVisa. If your visa is approved and you choose not to travel, the service fee still applies as we completed our work.</p>

      <h2>6. Duplicate Applications</h2>
      <p>If you accidentally submitted two applications for the same trip, contact us within 24 hours and we'll cancel the duplicate (provided it hasn't been submitted to government). Duplicate payments will be refunded within 7 business days.</p>

      <h2>7. Cancellation by OneVisa</h2>
      <p>We reserve the right to cancel applications and issue refunds if:</p>
      <ul>
        <li>Documents appear fraudulent or manipulated</li>
        <li>The applicant provides false information</li>
        <li>The application cannot be processed due to circumstances beyond our control</li>
      </ul>
      <p>In such cases, you'll receive a full refund of both the government fee and any service charges.</p>

      <h2>8. How to Cancel</h2>
      <ol>
        <li>Send a WhatsApp message to <a href="https://wa.me/918448555475">+91 84485 55475</a> with your application reference number</li>
        <li>Or email <a href="mailto:support@getonevisa.com">support@getonevisa.com</a> with subject "Cancellation Request"</li>
        <li>Include your name, application ID, and reason for cancellation</li>
        <li>Our team will respond within 2 hours during business hours (9 AM-9 PM IST)</li>
      </ol>

      <h2>9. Contact</h2>
      <ul>
        <li>Email: <a href="mailto:support@getonevisa.com">support@getonevisa.com</a></li>
        <li>WhatsApp: <a href="https://wa.me/918448555475">+91 84485 55475</a></li>
      </ul>
    </LegalPage>
  );
}
