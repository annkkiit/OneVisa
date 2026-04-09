export default function TrustBar() {
  return (
    <div className="trust-bar">
      {[
        ["🛡️", "100% Money-Back Guarantee"],
        ["⚡", "Expert-Verified Applications"],
        ["🔒", "Bank-Grade Encryption"],
        ["💬", "WhatsApp Support"],
      ].map(([i, t]) => (
        <div className="trust-item" key={t}>
          <span style={{ fontSize: 15 }}>{i}</span>{t}
        </div>
      ))}
    </div>
  );
}
