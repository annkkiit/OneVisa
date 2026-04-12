"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";

const SourceCountryContext = createContext(null);

const DEFAULT_CODE = "in";

export function SourceCountryProvider({ children }) {
  const [sourceCode, setSourceCode] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("onevisa_passport") || DEFAULT_CODE;
    }
    return DEFAULT_CODE;
  });
  const [sourceCountries, setSourceCountries] = useState([]);
  const [current, setCurrent] = useState(null);

  // Fetch all source countries once
  useEffect(() => {
    (async () => {
      try {
        const snap = await getDocs(collection(db, "SourceCountries"));
        const docs = snap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(s => s.active)
          .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
        setSourceCountries(docs);
      } catch (e) {
        // Fallback to India only
        setSourceCountries([{
          code: "in", name: "India", flag: "\u{1F1EE}\u{1F1F3}",
          demonym: "Indian", currency: "INR", currencySymbol: "\u20B9",
          usdToLocal: 85, paymentGateway: "razorpay", serviceFee: 500,
          serviceCurrency: "INR", phonePrefix: "+91", active: true,
          sortOrder: 1, default: true,
        }]);
      }
    })();
  }, []);

  // Set current source country when code or list changes
  useEffect(() => {
    const found = sourceCountries.find(s => s.code === sourceCode);
    if (found) {
      setCurrent(found);
    } else if (sourceCountries.length > 0) {
      const def = sourceCountries.find(s => s.default) || sourceCountries[0];
      setCurrent(def);
      setSourceCode(def.code);
    }
  }, [sourceCode, sourceCountries]);

  const setPassport = (code) => {
    setSourceCode(code);
    if (typeof window !== "undefined") {
      localStorage.setItem("onevisa_passport", code);
    }
  };

  // Helper: get visa rules for current source country from a country doc
  const getVisaRules = (country) => {
    if (!country) return null;
    const rules = country.visaRules?.[sourceCode];
    if (rules) return { ...country, ...rules }; // merge rules into country
    // Fallback: use top-level fields (backward compat for India)
    return country;
  };

  // Helper: format amount in source country's local currency
  const formatPrice = (usdAmount) => {
    if (!current) return `$${usdAmount}`;
    const local = Math.round(usdAmount * (current.usdToLocal || 85));
    return `${current.currencySymbol}${local.toLocaleString()}`;
  };

  return (
    <SourceCountryContext.Provider value={{
      sourceCode,
      current,
      sourceCountries,
      setPassport,
      getVisaRules,
      formatPrice,
    }}>
      {children}
    </SourceCountryContext.Provider>
  );
}

export function useSourceCountry() {
  const ctx = useContext(SourceCountryContext);
  if (!ctx) throw new Error("useSourceCountry must be used within SourceCountryProvider");
  return ctx;
}
