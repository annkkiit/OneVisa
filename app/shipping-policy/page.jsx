import LegalPage from "../../components/LegalPage";

export const metadata = {
  title: "Service Delivery Policy | OneVisa",
  description: "How OneVisa delivers your visa application and approved documents.",
};

export default function ShippingPolicy() {
  return (
    <LegalPage title="Service Delivery Policy" lastUpdated="April 9, 2026">
      <p>OneVisa is a fully digital service. We do not ship physical goods. This page explains how we deliver our services to you.</p>

      <h2>1. Nature of Our Service</h2>
      <p>OneVisa provides electronic visa processing services for Indian passport holders. All services are delivered electronically. No physical products are shipped, and no courier is involved.</p>

      <h2>2. Service Delivery Process</h2>
      <ol>
        <li><strong>Application submission</strong>: Delivered instantly via our website when you complete the form and make payment.</li>
        <li><strong>Document verification</strong>: Our team reviews your documents within 2-4 business hours of submission.</li>
        <li><strong>Government submission</strong>: We submit your application to the relevant government portal within 24 hours of document verification.</li>
        <li><strong>Approved visa delivery</strong>: The approved e-Visa, eTA, or authorisation document is delivered directly to your registered email address as soon as the government issues it.</li>
      </ol>

      <h2>3. Delivery Timeframes</h2>
      <p>Delivery timeframes depend on the destination country and are set by the issuing government authority:</p>
      <ul>
        <li><strong>Fast processing countries</strong> (Thailand, Cambodia, Sri Lanka): 1-3 business days</li>
        <li><strong>Standard processing countries</strong> (Vietnam, Malaysia, Indonesia): 3-5 business days</li>
        <li><strong>Detailed processing countries</strong> (Japan, Australia, Schengen): 5-15 business days</li>
      </ul>
      <p>These are indicative. Exact times are shown on each country page before you apply. We do not control government processing speeds.</p>

      <h2>4. Delivery Channel</h2>
      <p>All approved visa documents are delivered to:</p>
      <ul>
        <li>The email address you provided during application</li>
        <li>Your OneVisa dashboard (accessible by signing in)</li>
        <li>Optional WhatsApp notification to your registered phone number</li>
      </ul>
      <p>Please keep your contact details accurate. If you change your email or phone during processing, notify us immediately on WhatsApp.</p>

      <h2>5. Failed Delivery</h2>
      <p>If your approved visa does not reach you within 24 hours of government approval:</p>
      <ol>
        <li>Check your email spam/junk folder</li>
        <li>Sign in to your OneVisa account and download the visa directly</li>
        <li>Contact us at <a href="mailto:support@getonevisa.com">support@getonevisa.com</a> or WhatsApp <a href="https://wa.me/918448555475">+91 84485 55475</a></li>
      </ol>
      <p>We'll resend your visa within 2 hours of contact.</p>

      <h2>6. What You Receive</h2>
      <p>Depending on the country, your delivered visa may be:</p>
      <ul>
        <li>A PDF to print and carry with you while travelling</li>
        <li>A digital e-Visa accessible via smartphone (Japan eVisa)</li>
        <li>A confirmation email with visa reference number (some eTAs)</li>
      </ul>
      <p>We include clear instructions on what to print, show at the airport, and any additional forms required.</p>

      <h2>7. International Applicability</h2>
      <p>OneVisa primarily serves Indian passport holders applying for visas to foreign countries. Our service is delivered globally via the internet — you can apply from anywhere.</p>

      <h2>8. Contact</h2>
      <ul>
        <li>Email: <a href="mailto:support@getonevisa.com">support@getonevisa.com</a></li>
        <li>WhatsApp: <a href="https://wa.me/918448555475">+91 84485 55475</a></li>
      </ul>
    </LegalPage>
  );
}
