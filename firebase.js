// Import Firebase functions
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAAGeP7Q9es4g1XWmYjJ8IxjPj9685sCNE",
    authDomain: "nutriflow-45e2e.firebaseapp.com",
    projectId: "nutriflow-45e2e",
    storageBucket: "nutriflow-45e2e.firebasestorage.app",
    messagingSenderId: "980622228671",
    appId: "1:980622228671:web:fd76a9c7e389fe2c2cda0a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Firestore Database
export const db = getFirestore(app);