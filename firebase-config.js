// firebase-config.js
// Module-based Firebase initialization for static pages (ES modules via CDN)
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAspeaUYk7sc-GYayak5QrpXg-3rTLNfE0",
  authDomain: "devpro-f5bb0.firebaseapp.com",
  projectId: "devpro-f5bb0",
  // Correct storage bucket hostname (use <project>.appspot.com)
  storageBucket: "devpro-f5bb0.appspot.com",
  messagingSenderId: "595409224350",
  appId: "1:595409224350:web:bb2885d6799af16491f18f",
  measurementId: "G-7714XQTE82"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Helper to add an order to Firestore
export async function addOrder(order) {
  const ordersRef = collection(db, 'orders');
  const docRef = await addDoc(ordersRef, {
    ...order,
    status: 'new',
    createdAt: serverTimestamp()
  });
  return docRef;
}

// Ratings helpers
// Store individual ratings in a 'ratings' collection: { plat, value, createdAt }
export async function addRating(plat, value) {
  const ratingsRef = collection(db, 'ratings');
  const docRef = await addDoc(ratingsRef, {
    plat,
    value,
    createdAt: serverTimestamp()
  });
  return docRef;
}

// Aggregate ratings by plat (simple client-side aggregation)
export async function getRatingsAggregates() {
  const q = query(collection(db, 'ratings'));
  const snap = await getDocs(q);
  const map = {};
  snap.docs.forEach(d => {
    const data = d.data();
    const p = data.plat || 'unknown';
    const v = Number(data.value) || 0;
    if (!map[p]) map[p] = { count: 0, total: 0 };
    map[p].count += 1;
    map[p].total += v;
  });
  return map; // { plat: {count, total} }
}

// Helper to fetch orders once
export async function fetchOrders() {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// Helper to subscribe to orders in real-time
export function subscribeOrders(onChange) {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    onChange(items);
  });
}

export async function signup(email, password) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export async function login(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function logout() {
  return signOut(auth);
}

export { auth, onAuthStateChanged };
export { db };
