// Importações do Firebase (SDK v9)
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAPzRREFc7Fj9fbihPy6MdNGtmNk3z7aZI",
  authDomain: "financeiro-casal-7a689.firebaseapp.com",
  projectId: "financeiro-casal-7a689",
  storageBucket: "financeiro-casal-7a689.firebasestorage.app",
  messagingSenderId: "1001168140548",
  appId: "1:1001168140548:web:5b3f10873c49e84558b851"
};


// Inicializa Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);