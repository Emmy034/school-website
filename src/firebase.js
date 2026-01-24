// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBgi9bzZsO5II80aXWJMaXTH_EIIYGmzTQ",
  authDomain: "school-website-13857.firebaseapp.com",
  projectId: "school-website-13857",
  storageBucket: "school-website-13857.firebasestorage.app",
  messagingSenderId: "513842772529",
  appId: "1:513842772529:web:434d80156cf5150a303310",
  measurementId: "G-H81JXS0YES"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);