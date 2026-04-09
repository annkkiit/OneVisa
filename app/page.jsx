import Hero from "../components/Hero";
import TrustBar from "../components/TrustBar";
import HowItWorks from "../components/HowItWorks";
import CalculatorBanner from "../components/CalculatorBanner";
import OneVisaApp from "../components/OneVisaApp";
import BlogSection from "../components/BlogSection";

export default function Home() {
  return (
    <div className="app-shell">
      {/* OneVisaApp controls the full page — hero sections passed as slots */}
      <OneVisaApp
        heroSlot={
          <>
            <Hero countryCount={10} />
            <TrustBar />
            <HowItWorks />
            <div style={{ padding: "24px 0 0" }}><CalculatorBanner /></div>
          </>
        }
        footerSlot={
          <>
            <BlogSection />
            <footer className="footer">
              © 2026 OneVisa · For Indian Passport Holders · Not affiliated with any government entity
              <br />
              <span style={{ fontSize: 11, marginTop: 4, display: "inline-block" }}>
                Visa fees and processing times are indicative and subject to change by issuing authorities.
                Service fee is fully refundable if your application is rejected due to our error.
              </span>
            </footer>
          </>
        }
      />

      {/* Hidden SSR content for search engine crawlers */}
      <div aria-hidden="true" style={{ display: "none" }}>
        <Hero countryCount={10} />
        <TrustBar />
        <HowItWorks />
      </div>
    </div>
  );
}
