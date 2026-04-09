import LegalPage from "../../components/LegalPage";

export const metadata = {
  title: "Refund Policy | OneVisa",
  description: "OneVisa's money-back guarantee and refund terms for visa applications.",
};

export default function RefundPolicy() {
  return (
    <LegalPage title="Refund Policy" lastUpdated="April 9, 2026">
      <p>OneVisa is built on trust. Our money-back guarantee exists because we're confident in our process. This page explains exactly when refunds apply and how they work.</p>

      <h2>1. What You Pay and When</h2>
      <p>When you apply for a visa through OneVisa, you only pay the <strong>government visa fee upfront</strong>. Our service fee of <strong>₹500</strong> is charged <strong>only after your visa is approved</strong>. This means:</p>
      <ul>
        <li>If we file your application and it's rejected, you pay nothing to OneVisa</li>
        <li>You pay only the government's fee at the time of application</li>
        <li>Our service fee is billed after approval via the payment method on file</li>
      </ul>

      <h2>2. Government Fee Refunds</h2>
      <p>Government visa fees are generally <strong>non-refundable</strong>, even in case of rejection. This is standard across all countries. The fee goes directly to the issuing authority (Embassy, Consulate, or Immigration Department) and is processed as soon as the application is submitted.</p>

      <h3>When We Refund the Government Fee</h3>
      <p>OneVisa refunds the full government fee in the following cases:</p>
      <ol>
        <li><strong>Rejection due to our error</strong>: If your visa is rejected because of a mistake we made (wrong form field, missed document, incorrect formatting), we refund 100% of the government fee plus any fees you paid.</li>
        <li><strong>Application not submitted</strong>: If you cancel before we submit your application to the government portal, we refund the full amount minus any already-incurred costs.</li>
        <li><strong>Duplicate payment</strong>: Technical errors leading to duplicate charges are refunded within 3-5 business days.</li>
      </ol>

      <h2>3. When Refunds Do Not Apply</h2>
      <p>We cannot refund the government fee if:</p>
      <ul>
        <li>The visa is rejected due to your <strong>personal eligibility issues</strong> (insufficient funds, past visa rejections, travel history)</li>
        <li>You provided <strong>inaccurate information</strong> in the application (wrong passport details, fake documents)</li>
        <li>Your <strong>passport validity is insufficient</strong> or passport is damaged</li>
        <li>You fail to provide <strong>required supporting documents</strong> after multiple requests</li>
        <li>You change your mind <strong>after the application has been submitted</strong> to the government</li>
      </ul>

      <h2>4. OneVisa Service Fee Refunds</h2>
      <p>Since our ₹500 service fee is only charged <strong>after approval</strong>, there's no refund process for service fees. If your application is rejected, the service fee is never charged in the first place.</p>
      <p>If your visa is approved and you're unhappy with our service, contact us on WhatsApp within 7 days of approval and we'll review your case. Reasonable complaints will result in a full refund of the ₹500 service fee.</p>

      <h2>5. How to Request a Refund</h2>
      <p>If you believe your visa was rejected due to our error, or you qualify for a refund under the conditions above:</p>
      <ol>
        <li>Email us at <a href="mailto:refunds@getonevisa.com">refunds@getonevisa.com</a> within 14 days of receiving the rejection</li>
        <li>Include your application reference number, passport details, and a screenshot or copy of the rejection letter</li>
        <li>Our team will review your case within 3 business days</li>
        <li>If approved, refunds are processed back to your original payment method within 7 business days</li>
      </ol>

      <h2>6. Processing Time for Refunds</h2>
      <ul>
        <li><strong>Razorpay / UPI refunds</strong>: 3-5 business days</li>
        <li><strong>Card refunds</strong>: 7-10 business days (depends on issuing bank)</li>
        <li><strong>Net banking refunds</strong>: 5-7 business days</li>
      </ul>

      <h2>7. Our Accountability</h2>
      <p>Our approval rate across all countries we serve is <strong>98%</strong>. The rare rejections that happen are typically due to applicant-side issues (document forgery, insufficient funds, criminal record) rather than mistakes on our side. That said, we stand behind our work. If we made the error, we make it right.</p>

      <h2>8. Dispute Resolution</h2>
      <p>If you believe a refund was unfairly denied, you can escalate:</p>
      <ol>
        <li>First escalation: Reply to the original refund response explaining your case</li>
        <li>Second escalation: Email <a href="mailto:support@getonevisa.com">support@getonevisa.com</a> with subject "Refund Escalation"</li>
        <li>Final recourse: You have the right to pursue consumer disputes through appropriate forums under Indian consumer protection law</li>
      </ol>

      <h2>9. Contact</h2>
      <p>Refund requests or questions:</p>
      <ul>
        <li>Email: <a href="mailto:refunds@getonevisa.com">refunds@getonevisa.com</a></li>
        <li>WhatsApp: <a href="https://wa.me/918448555475">+91 84485 55475</a></li>
      </ul>
    </LegalPage>
  );
}
