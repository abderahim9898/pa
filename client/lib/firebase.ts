import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCOWdETmTWymVIdODjWH51ozWyXGrcwVtA",
  authDomain: "ai-html-c4203.firebaseapp.com",
  projectId: "ai-html-c4203",
  storageBucket: "ai-html-c4203.firebasestorage.app",
  messagingSenderId: "865891689459",
  appId: "1:865891689459:web:a66756f7fb7e0fba6a2886"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
