// js/firebase-config.js
// 🚨 KOREKSI: Menggunakan URL CDN yang benar (versi 12.5.0)
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyC_orbvOs1xRZqVkK6V-MII6pBrgxHpTOk",
  authDomain: "manajemen-laundry-911c0.firebaseapp.com",
  projectId: "manajemen-laundry-911c0",
  storageBucket: "manajemen-laundry-911c0.firebasestorage.app",
  messagingSenderId: "998496152265",
  appId: "1:998496152265:web:aeada36e8c727c5102fb18"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);