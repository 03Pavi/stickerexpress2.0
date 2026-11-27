import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

// Server-only. Never import this from app screens: it needs the service account key.
//
// Credentials come from FIREBASE_SERVICE_ACCOUNT_B64 in .env.local: the service account JSON, base64-encoded.
// Without it, the Admin SDK falls back to Application Default Credentials.
function init() {
  if (getApps().length) return;

  const encoded = process.env.FIREBASE_SERVICE_ACCOUNT_B64;
  if (encoded) {
    const key = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
    initializeApp({ credential: cert(key), projectId: key.project_id });
    return;
  }

  initializeApp({ projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID });
}

init();

export const db = getFirestore();
try {
  // Optional fields we leave out must not break writes.
  db.settings({ ignoreUndefinedProperties: true });
} catch {
  // Already configured (for example, after a hot reload).
}

export const auth = getAuth();
export { FieldValue };
