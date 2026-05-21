import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { createAsyncStorage } from "@react-native-async-storage/async-storage";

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

const appStorage = createAsyncStorage("app");
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(appStorage),
});
export const db = getFirestore(app);
export default app;
