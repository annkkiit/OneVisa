import Hero from "../components/Hero";
import TrustBar from "../components/TrustBar";
import HowItWorks from "../components/HowItWorks";
import VisaBridgeApp from "../components/VisaBridgeApp";
import BlogSection from "../components/BlogSection";

export default function Home() {
  return (
    <div className="app-shell">
      {/* Server-rendered for SEO — crawlers see this immediately */}
      <Hero countryCount={10} />
      <TrustBar />
      <HowItWorks />

      {/* Client-side interactive app (auth, forms, dashboard) */}
      <VisaBridgeApp />

      {/* Blog section — loads from Firestore */}
      <BlogSection />

      <footer className="footer">
        © 2026 VisaBridge · For Indian Passport Holders · Not affiliated with any government entity
        <br />
        <span style={{ fontSize: 11, marginTop: 4, display: "inline-block" }}>
          Visa fees and processing times are indicative and subject to change by issuing authorities.
          Service fee is fully refundable if your application is rejected due to our error.
        </span>
      </footer>
    </div>
  );
}
