import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBNtf83LFI4rQnYJF8Z82O32w_zH01-eBw",
  authDomain: "cloudvault-3e6d8.firebaseapp.com",
  projectId: "cloudvault-3e6d8",
  storageBucket: "cloudvault-3e6d8.firebasestorage.app",
  messagingSenderId: "793435169531",
  appId: "1:793435169531:web:11a9b4e1e8acd5484a065e",
  measurementId: "G-GYBS5B6ZJS"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);