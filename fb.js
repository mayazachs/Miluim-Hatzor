import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js";
import {getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,signOut} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js";
import {getFirestore,doc,collection,setDoc,updateDoc,deleteDoc,getDoc,getDocs,onSnapshot,query,where,writeBatch} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";
import {firebaseConfig,CAL_URL} from "./config.js?v=1798639513";
export {CAL_URL};
const app=initializeApp(firebaseConfig);
export const auth=getAuth(app);
export const db=getFirestore(app);
export {doc,collection,setDoc,updateDoc,deleteDoc,getDoc,getDocs,onSnapshot,query,where,writeBatch};
export async function signIn(){const p=new GoogleAuthProvider();p.setCustomParameters({prompt:"select_account"});
  try{await signInWithPopup(auth,p)}catch(e){if(/popup-closed|cancelled-popup/.test(e.code||""))return;e.inApp=/popup-blocked|operation-not-supported|web-storage/.test(e.code||"");throw e}}
export const out=()=>signOut(auth);
export const onUser=f=>onAuthStateChanged(auth,f);
