import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyDfjYeRSerivxd3qYGp9mcukmIBq6EOge8",
  authDomain: "zeb-ai.firebaseapp.com",
  projectId: "zeb-ai",
  storageBucket: "zeb-ai.firebasestorage.app",
  messagingSenderId: "687272316273",
  appId: "1:687272316273:web:fc25d4226ba99ccd113ad0"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export default app
