import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SourceCountryProvider } from "../lib/SourceCountryContext";

export const metadata = {
  metadataBase: new URL("https://getonevisa.com"),
  title: "OneVisa | Assured Visa or Full Refund",
  description:
    "Apply for e-Visas to 40+ countries with confidence. If your visa gets rejected, we refund you in full. Expert-verified applications.",
  keywords: [
    "e-visa India",
    "visa application online",
    "guaranteed visa approval",
    "money back visa",
    "Indian passport visa",
    "Vietnam visa",
    "Thailand visa",
    "visa agent India",
  ],
  openGraph: {
    title: "OneVisa | Assured Visa or Full Refund",
    description:
      "Apply for e-Visas with zero risk. Rejected? Get 100% money back. 40+ countries, 98% approval rate.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SourceCountryProvider>
          {children}
        </SourceCountryProvider>
        <Analytics />
      </body>
    </html>
  );
}
