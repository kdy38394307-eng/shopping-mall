import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAPl6hVCShd8u7buuyLw0tHxsEvPoRSu8A",
  authDomain: "my-shopping-mall-141be.firebaseapp.com",
  projectId: "my-shopping-mall-141be",
  storageBucket: "my-shopping-mall-141be.firebasestorage.app",
  messagingSenderId: "586588977298",
  appId: "1:586588977298:web:4e9c1632bbad78d44e4e4b",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);




