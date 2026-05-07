import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, query, where, doc, getDoc, updateDoc, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

const firebaseConfig = {
  projectId: "skill-share-shubham-app",
  appId: "1:1081093476907:web:c02c848b005c782ce5106e",
  storageBucket: "skill-share-shubham-app.firebasestorage.app",
  apiKey: "AIzaSyAGGSxBjVcgKfseHsQB4lTCUGEk1U2z9Jg",
  authDomain: "skill-share-shubham-app.firebaseapp.com",
  messagingSenderId: "1081093476907"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export { auth, db, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithPopup, googleProvider, collection, addDoc, getDocs, query, where, doc, getDoc, updateDoc, setDoc, deleteDoc };
