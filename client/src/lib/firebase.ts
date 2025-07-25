import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBCG4KrJdCToI9oka0VvL6qsE5Eio-1P_o",
  authDomain: "ebslist-6180f.firebaseapp.com",
  projectId: "ebslist-6180f",
  storageBucket: "ebslist-6180f.firebasestorage.app",
  messagingSenderId: "262253901502",
  appId: "1:262253901502:web:febf503a13d388d03f50ef",
  measurementId: "G-S9BSEEED0W"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);