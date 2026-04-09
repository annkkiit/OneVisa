import "./globals.css";

export const metadata = {
  title: "VisaBridge — Assured Visa or Full Refund | Indian Passport Holders",
  description:
    "Apply for e-Visas to 10+ countries with confidence. If your visa gets rejected, we refund you in full. Expert-verified applications for Indian passport holders.",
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
    title: "VisaBridge — Assured Visa or Full Refund",
    description:
      "Apply for e-Visas with zero risk. Rejected? Get 100% money back. 10+ countries, 98% approval rate.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Outfit:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
