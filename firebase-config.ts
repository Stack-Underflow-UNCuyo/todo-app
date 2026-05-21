import { initializeApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  // @ts-ignore
  getReactNativePersistence,
  signInWithCredential,
  GoogleAuthProvider,
} from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: "AIzaSyBUEXM_7nTiBPbYXKpL6H8LSVT3nveIPzw",
  authDomain: "todo-app-cc87a.firebaseapp.com",
  projectId: "todo-app-cc87a",
  storageBucket: "todo-app-cc87a.firebasestorage.app",
  messagingSenderId: "234380549780",
  appId: "1:234380549780:web:07fcc07058f4c27118de81",
  measurementId: "G-GE8QDX51DJ",
};

const app = initializeApp(firebaseConfig);

export const auth =
  Platform.OS === "web"
    ? getAuth(app)
    : initializeAuth(app, {
        persistence: getReactNativePersistence(
          require("@react-native-async-storage/async-storage").default,
        ),
      });
export const db = getFirestore(app);
export { signInWithCredential, GoogleAuthProvider, doc, getDoc, setDoc };
export default app;
