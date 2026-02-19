
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, collection, doc, setDoc, updateDoc, onSnapshot, query, where, orderBy, getDocs, addDoc } from "firebase/firestore";

// Provided production configuration for Mohip Enterprise
const firebaseConfig = {
  apiKey: "AIzaSyCRY-EMnyksWi99auZfycKI8bVsKrVFmzI",
  authDomain: "mohipenterprise-5f4ee.firebaseapp.com",
  projectId: "mohipenterprise-5f4ee",
  storageBucket: "mohipenterprise-5f4ee.firebasestorage.app",
  messagingSenderId: "837736033384",
  appId: "1:837736033384:web:bb8484d9a40a2c451d9fdd",
  measurementId: "G-SC1HHEF0W3"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

/**
 * Real-time synchronization for Firestore collections.
 * Supports dynamic filtering for role-based data isolation.
 */
export const syncCollection = (
  collectionName: string, 
  callback: (data: any[]) => void, 
  filters?: { field: string, op: any, value: any }[]
) => {
  let q = query(collection(db, collectionName));
  
  if (filters && filters.length > 0) {
    filters.forEach(f => {
      q = query(q, where(f.field, f.op, f.value));
    });
  }

  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(data);
  }, (error) => {
    console.error(`Error syncing collection ${collectionName}:`, error);
  });
};

/**
 * Saves or updates a document in a specific collection.
 */
export const saveDocument = async (collectionName: string, id: string, data: any) => {
  try {
    return await setDoc(doc(db, collectionName, id), data, { merge: true });
  } catch (error) {
    console.error(`Error saving document in ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Creates a new document with an auto-generated ID.
 */
export const createDocument = async (collectionName: string, data: any) => {
  try {
    return await addDoc(collection(db, collectionName), data);
  } catch (error) {
    console.error(`Error creating document in ${collectionName}:`, error);
    throw error;
  }
};
