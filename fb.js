import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js";
import {getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,signInWithRedirect,signOut} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js";
import {getFirestore,doc,collection,setDoc,updateDoc,deleteDoc,getDoc,getDocs,onSnapshot,query,where} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";
import {firebaseConfig} from "./config.js";
const app=initializeApp(firebaseConfig);
export const auth=getAuth(app);
export const db=getFirestore(app);
export {doc,collection,setDoc,updateDoc,deleteDoc,getDoc,getDocs,onSnapshot,query,where};
export async function signIn(){const p=new GoogleAuthProvider();p.setCustomParameters({prompt:"select_account"});
  try{await signInWithPopup(auth,p)}catch(e){if(/popup-blocked|operation-not-supported/.test(e.code||""))await signInWithRedirect(auth,p);else if(!/popup-closed|cancelled-popup/.test(e.code||""))throw e}}
export const out=()=>signOut(auth);
export const onUser=f=>onAuthStateChanged(auth,f);
