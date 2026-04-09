export default function TrustBar() {
  return (
    <div className="trust-bar">
      {[
        ["🛡️", "100% Money-Back Guarantee"],
        ["⚡", "Expert-Verified Applications"],
        ["🔒", "Bank-Grade Encryption"],
        ["📞", "WhatsApp Support"],
      ].map(([i, t]) => (
        <div className="trust-item" key={t}>
          <div className="trust-icon">{i}</div>{t}
        </div>
      ))}
    </div>
  );
}
