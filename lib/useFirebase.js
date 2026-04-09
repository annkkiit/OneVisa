"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { collection, doc, getDocs, query, orderBy, onSnapshot, writeBatch, setDoc, addDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";

const SEED_COUNTRIES = [
  { id: "vietnam", name: "Vietnam", flag: "\u{1F1FB}\u{1F1F3}", govFee: 25, govFeeMulti: 50, serviceFee: 500, currency: "USD", processingDays: "3\u20135", maxStay: "90 days", entryType: "Single / Multiple", validFor: "90 days from entry", popular: true, requirements: ["Passport valid 6+ months", "2 blank passport pages", "Passport bio page scan (JPEG)", "Passport-size photo (white bg)", "Travel dates & entry port"], tag: "Most Popular", region: "Southeast Asia", active: true, sortOrder: 1 },
  { id: "thailand", name: "Thailand", flag: "\u{1F1F9}\u{1F1ED}", govFee: 35, govFeeMulti: null, serviceFee: 500, currency: "USD", processingDays: "1\u20133", maxStay: "60 days", entryType: "Single Entry", validFor: "60 days", popular: true, requirements: ["Passport valid 6+ months", "Recent passport photo", "Confirmed accommodation", "Return flight ticket"], tag: "Quick Approval", region: "Southeast Asia", active: true, sortOrder: 2 },
  { id: "qatar", name: "Qatar", flag: "\u{1F1F6}\u{1F1E6}", govFee: 30, govFeeMulti: null, serviceFee: 500, currency: "QAR", processingDays: "3\u20137", maxStay: "30 days", entryType: "Single Entry", validFor: "90 days from issue", popular: false, requirements: ["Passport valid 6+ months", "Passport bio page scan", "Return flight booking", "Hotel reservation", "Passport-size photograph"], tag: "", region: "Middle East", active: true, sortOrder: 3 },
  { id: "cambodia", name: "Cambodia", flag: "\u{1F1F0}\u{1F1ED}", govFee: 36, govFeeMulti: null, serviceFee: 500, currency: "USD", processingDays: "1\u20133", maxStay: "30 days", entryType: "Single Entry", validFor: "90 days from issue", popular: false, requirements: ["Passport valid 6+ months", "Passport-size photo", "Passport bio page scan"], tag: "Budget Friendly", region: "Southeast Asia", active: true, sortOrder: 4 },
  { id: "kenya", name: "Kenya", flag: "\u{1F1F0}\u{1F1EA}", govFee: 32.5, govFeeMulti: null, serviceFee: 500, currency: "USD", processingDays: "3\u20135", maxStay: "90 days", entryType: "Single Entry", validFor: "90 days", popular: false, requirements: ["Passport valid 6+ months", "Passport-size photo", "Yellow fever vaccination", "Return ticket", "Accommodation proof"], tag: "", region: "Africa", active: true, sortOrder: 5 },
  { id: "srilanka", name: "Sri Lanka", flag: "\u{1F1F1}\u{1F1F0}", govFee: 50, govFeeMulti: null, serviceFee: 500, currency: "USD", processingDays: "1\u20132", maxStay: "30 days", entryType: "Single / Double", validFor: "30 days", popular: true, requirements: ["Passport valid 6+ months", "Passport bio page scan", "Recent passport photo", "Return ticket"], tag: "Neighbour Favourite", region: "South Asia", active: true, sortOrder: 6 },
  { id: "malaysia", name: "Malaysia", flag: "\u{1F1F2}\u{1F1FE}", govFee: 0, govFeeMulti: null, serviceFee: 500, currency: "MYR", processingDays: "1\u20133", maxStay: "30 days", entryType: "Single Entry", validFor: "30 days", popular: true, requirements: ["Passport valid 6+ months", "Passport-size photo", "Confirmed return ticket", "Accommodation details"], tag: "Visa-Free till Dec '26", region: "Southeast Asia", active: true, sortOrder: 7 },
  { id: "georgia", name: "Georgia", flag: "\u{1F1EC}\u{1F1EA}", govFee: 35, govFeeMulti: null, serviceFee: 500, currency: "USD", processingDays: "5\u20137", maxStay: "30 days", entryType: "Single Entry", validFor: "120 days", popular: false, requirements: ["Passport valid 6+ months", "Passport bio page scan", "Passport-size photo", "Travel insurance", "Bank statement (3 months)"], tag: "Hidden Gem", region: "Europe", active: true, sortOrder: 8 },
  { id: "bahrain", name: "Bahrain", flag: "\u{1F1E7}\u{1F1ED}", govFee: 10, govFeeMulti: null, serviceFee: 500, currency: "BHD", processingDays: "1\u20133", maxStay: "14 days", entryType: "Single Entry", validFor: "30 days from issue", popular: false, requirements: ["Passport valid 6+ months", "Passport-size photo", "Passport bio page", "Return ticket", "Hotel booking"], tag: "", region: "Middle East", active: true, sortOrder: 9 },
  { id: "ethiopia", name: "Ethiopia", flag: "\u{1F1EA}\u{1F1F9}", govFee: 52, govFeeMulti: null, serviceFee: 500, currency: "USD", processingDays: "3\u20135", maxStay: "30 days", entryType: "Single Entry", validFor: "30 days", popular: false, requirements: ["Passport valid 6+ months", "Passport-size photo", "Passport bio page scan", "Accommodation details"], tag: "", region: "Africa", active: true, sortOrder: 10 },
];

export function useFirebase() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState(null);
  const [orders, setOrders] = useState([]);
  const [countries, setCountries] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const countriesCol = collection(db, "Countries");
        const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error("Firestore timeout")), ms));
        const snapshot = await Promise.race([getDocs(countriesCol), timeout(5000)]);

        if (snapshot.empty) {
          const batch = writeBatch(db);
          for (const c of SEED_COUNTRIES) {
            const ref = doc(db, "Countries", c.id);
            batch.set(ref, { ...c, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
          }
          await batch.commit();
          setCountries(SEED_COUNTRIES);
        } else {
          const docs = snapshot.docs
            .map(d => ({ id: d.id, ...d.data() }))
            .filter(c => c.active !== false)
            .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
          setCountries(docs);
        }

        onSnapshot(query(collection(db, "Countries")), (snap) => {
          const docs = snap.docs
            .map(d => ({ id: d.id, ...d.data() }))
            .filter(c => c.active !== false)
            .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
          setCountries(docs);
        }, (err) => console.warn("Countries listener error:", err));
      } catch (e) {
        console.warn("Countries load failed, using seed data:", e);
        setCountries(SEED_COUNTRIES);
      } finally {
        setCountriesLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    let unsubOrders = null;

    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setLoading(false);

      if (u) {
        try {
          const userRef = doc(db, "users", u.uid);
          await setDoc(userRef, {
            uid: u.uid, email: u.email, displayName: u.displayName,
            photoURL: u.photoURL, lastLogin: new Date().toISOString(),
            provider: u.providerData?.[0]?.providerId || "google.com",
          }, { merge: true });
        } catch (e) { console.warn("User write failed:", e); }

        try {
          const ordersCol = collection(db, "users", u.uid, "orders");
          const q = query(ordersCol, orderBy("createdAt", "desc"));
          unsubOrders = onSnapshot(q, (snap) => {
            setOrders(snap.docs.map((d) => ({ _fid: d.id, ...d.data() })));
          }, (err) => console.warn("Orders listener:", err));
        } catch (e) { console.warn("Orders sub failed:", e); }
      } else {
        setOrders([]);
        if (unsubOrders) unsubOrders();
      }
    });

    return () => { unsubAuth(); if (unsubOrders) unsubOrders(); };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      if (e.code !== "auth/popup-closed-by-user") setError(e.message || "Sign-in failed.");
    } finally { setAuthLoading(false); }
  }, []);

  const signOut = useCallback(async () => {
    try { await firebaseSignOut(auth); } catch (e) { console.error("Sign-out:", e); }
  }, []);

  const confirmationRef = useRef(null);

  const sendOtp = useCallback(async (phoneNumber, recaptchaContainerId) => {
    setAuthLoading(true);
    setError(null);
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainerId, { size: "invisible" });
      }
      const result = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
      confirmationRef.current = result;
      return true;
    } catch (e) {
      setError(e.message || "Failed to send OTP.");
      return false;
    } finally { setAuthLoading(false); }
  }, []);

  const verifyOtp = useCallback(async (otp) => {
    setAuthLoading(true);
    setError(null);
    try {
      if (!confirmationRef.current) throw new Error("No OTP session. Please resend.");
      await confirmationRef.current.confirm(otp);
      return true;
    } catch (e) {
      setError(e.message || "Invalid OTP.");
      return false;
    } finally { setAuthLoading(false); }
  }, []);

  const saveOrder = useCallback(async (order) => {
    if (!user) return order;
    try {
      const col = collection(db, "users", user.uid, "orders");
      const ref = await addDoc(col, { ...order, uid: user.uid, userEmail: user.email, userName: user.displayName || user.phoneNumber, createdAt: new Date().toISOString() });
      return { ...order, _fid: ref.id };
    } catch (e) { console.warn("Order save failed:", e); return order; }
  }, [user]);

  return { user, loading, authLoading, error, orders, countries, countriesLoading, signInWithGoogle, signOut, sendOtp, verifyOtp, saveOrder };
}
