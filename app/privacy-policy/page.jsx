import LegalPage from "../../components/LegalPage";

export const metadata = {
  title: "Privacy Policy | OneVisa",
  description: "How OneVisa collects, uses, and protects your personal data during visa applications.",
};

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy" lastUpdated="April 9, 2026">
      <p>At OneVisa, we take your privacy seriously. This policy explains what information we collect when you apply for a visa through our service, how we use it, and the steps we take to protect it.</p>

      <h2>1. Information We Collect</h2>
      <p>When you apply for a visa through OneVisa, we collect:</p>
      <ul>
        <li><strong>Personal details</strong>: Full name, date of birth, gender, nationality</li>
        <li><strong>Contact information</strong>: Email address, phone number</li>
        <li><strong>Passport details</strong>: Passport number, expiry date, scanned copies of front and back pages</li>
        <li><strong>Travel information</strong>: Destination, travel dates, accommodation, port of entry</li>
        <li><strong>Documents</strong>: Passport photo, profile photo, supporting documents uploaded during application</li>
        <li><strong>Payment information</strong>: Processed through Razorpay (we do not store card details)</li>
      </ul>

      <h2>2. How We Use Your Information</h2>
      <p>Your data is used exclusively to:</p>
      <ul>
        <li>Process your visa application with the relevant government authority</li>
        <li>Verify your documents for accuracy before submission</li>
        <li>Communicate application status updates via email, SMS, or WhatsApp</li>
        <li>Process payments via Razorpay</li>
        <li>Provide customer support when you reach out</li>
      </ul>
      <p>We do not sell, rent, or share your data with third parties for marketing purposes.</p>

      <h2>3. Data Storage and Security</h2>
      <p>Your data is stored on Google Cloud infrastructure using Firebase (Firestore for application data, Firebase Storage for documents). All data is encrypted in transit using TLS 1.3 and at rest using AES-256 encryption.</p>
      <p>Passport scans and photos are automatically deleted from our servers <strong>30 days after your visa is issued</strong> (or 30 days after rejection, whichever applies). We retain minimal metadata (name, application ID, country, status) for accounting and compliance purposes.</p>

      <h2>4. Third-Party Services</h2>
      <p>We share limited information with trusted third parties only when necessary:</p>
      <ul>
        <li><strong>Government visa portals</strong>: Required fields submitted to process your application</li>
        <li><strong>Razorpay</strong>: Payment processing (we send amount, currency, and your contact info)</li>
        <li><strong>Firebase (Google)</strong>: Authentication and data storage</li>
        <li><strong>Resend</strong>: Transactional email delivery</li>
        <li><strong>Vercel</strong>: Website hosting and analytics</li>
      </ul>
      <p>Each of these services has their own privacy policies. We recommend reviewing them.</p>

      <h2>5. Cookies and Analytics</h2>
      <p>We use essential cookies for authentication (Firebase Auth) and Vercel Analytics for anonymous page-view tracking. We do not use advertising cookies or track you across other websites.</p>

      <h2>6. Your Rights</h2>
      <p>Under Indian data protection laws and general best practices, you have the right to:</p>
      <ul>
        <li>Access the personal data we hold about you</li>
        <li>Request correction of any inaccurate data</li>
        <li>Request deletion of your account and associated data</li>
        <li>Withdraw consent for data processing at any time</li>
      </ul>
      <p>To exercise any of these rights, email us at <a href="mailto:support@getonevisa.com">support@getonevisa.com</a> or message us on WhatsApp at <a href="https://wa.me/918448555475">+91 84485 55475</a>.</p>

      <h2>7. Children's Privacy</h2>
      <p>OneVisa is intended for adults applying for visas for themselves or accompanied minors. We do not knowingly collect data from children under 18 without parental consent.</p>

      <h2>8. Changes to This Policy</h2>
      <p>We may update this policy from time to time. The "Last updated" date at the top of this page will reflect the most recent revision. Significant changes will be communicated via email to registered users.</p>

      <h2>9. Contact Us</h2>
      <p>Questions or concerns about this privacy policy?</p>
      <ul>
        <li>Email: <a href="mailto:support@getonevisa.com">support@getonevisa.com</a></li>
        <li>WhatsApp: <a href="https://wa.me/918448555475">+91 84485 55475</a></li>
      </ul>
    </LegalPage>
  );
}
