import { initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app'
import { getFirestore, type Firestore } from 'firebase/firestore'

const ENV_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
] as const

function readFirebaseOptions(): FirebaseOptions | null {
  const values: Record<string, string> = {}
  for (const key of ENV_KEYS) {
    const value = import.meta.env[key]
    if (typeof value !== 'string' || !value.trim()) return null
    values[key] = value.trim()
  }
  return {
    apiKey: values.VITE_FIREBASE_API_KEY,
    authDomain: values.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: values.VITE_FIREBASE_PROJECT_ID,
    storageBucket: values.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: values.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: values.VITE_FIREBASE_APP_ID,
  }
}

let app: FirebaseApp | null = null
let db: Firestore | null = null
let attempted = false

/** null мегардонад, агар .env пур нашуда бошад — сайт бояд ба маълумоти захиравӣ гузарад. */
export function getDb(): Firestore | null {
  if (!attempted) {
    attempted = true
    const options = readFirebaseOptions()
    if (options) {
      app = initializeApp(options)
      db = getFirestore(app)
    }
  }
  return db
}
