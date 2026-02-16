// Import Firebase core
import { initializeApp } from "firebase/app";

// Import needed services
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// import { getAnalytics } from "firebase/analytics"; // Optional: use only if needed

// Firebase config (keep this private in .env for production)
const firebaseConfig = {
  apiKey: "AIzaSyDzXduVnLPC7VbGDvyPLjpxMpY5cKsLMjY",
  authDomain: "bluecollarconnect-32a7d.firebaseapp.com",
  projectId: "bluecollarconnect-32a7d",
  storageBucket: "bluecollarconnect-32a7d.appspot.com", // corrected
  messagingSenderId: "578515628034",
  appId: "1:578515628034:web:de9a8a354be56c81d2f71b",
  measurementId: "G-CF4JSTR826"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Optional: Analytics
// export const analytics = getAnalytics(app);
