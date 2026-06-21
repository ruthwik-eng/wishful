import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBmkU2BNoRmb5XzoWBeCyuh0nW9hPdLbUs",
  authDomain: "wishes-hub-3b2a7.firebaseapp.com",
  projectId: "wishes-hub-3b2a7",
  storageBucket: "wishes-hub-3b2a7.firebasestorage.app",
  messagingSenderId: "690398603355",
  appId: "1:690398603355:web:07da34ddd9a090fcae777e",
  measurementId: "G-7ZHF328KYK"
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);

