import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDb_eIoE2iQ6K9Sui0j33c1pWNRds40wzQ",
  authDomain: "school-attendance-system-80b30.firebaseapp.com",
  databaseURL: "https://school-attendance-system-80b30-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "school-attendance-system-80b30",
  storageBucket: "school-attendance-system-80b30.firebasestorage.app",
  messagingSenderId: "1084563183903",
  appId: "1:1084563183903:web:1de3cc7622e234e481782a",
  measurementId: "G-X766TMEPDE"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);