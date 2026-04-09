import Hero from "../components/Hero";
import TrustBar from "../components/TrustBar";
import HowItWorks from "../components/HowItWorks";
import CalculatorBanner from "../components/CalculatorBanner";
import OneVisaApp from "../components/OneVisaApp";
import BlogSection from "../components/BlogSection";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <div className="app-shell">
      <OneVisaApp
        heroSlot={
          <>
            <Hero countryCount={45} />
            <TrustBar />
            <HowItWorks />
            <div style={{ padding: "24px 0 0" }}><CalculatorBanner /></div>
          </>
        }
        footerSlot={
          <>
            <BlogSection />
            <Footer />
          </>
        }
      />

      {/* Hidden SSR content for search engine crawlers */}
      <div aria-hidden="true" style={{ display: "none" }}>
        <Hero countryCount={45} />
        <TrustBar />
        <HowItWorks />
      </div>
    </div>
  );
}
