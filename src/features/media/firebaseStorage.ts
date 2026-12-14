import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, signInWithCustomToken, signOut } from "firebase/auth";
import { getBlob, getDownloadURL, getStorage, ref } from "firebase/storage";
import { z } from "zod";
import { httpClient } from "../../api/httpClient";

const firebaseTokenSchema = z.object({ status: z.boolean(), data: z.object({ token: z.string(), uid: z.string() }), message: z.string() });

const firebaseConfiguration = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const isConfigured = Boolean(firebaseConfiguration.apiKey && firebaseConfiguration.authDomain && firebaseConfiguration.projectId && firebaseConfiguration.storageBucket && firebaseConfiguration.appId);
const firebaseApp = isConfigured ? (getApps().length ? getApp() : initializeApp(firebaseConfiguration)) : undefined;
const firebaseAuth = firebaseApp ? getAuth(firebaseApp) : undefined;
const firebaseStorage = firebaseApp ? getStorage(firebaseApp) : undefined;
let signInRequest: Promise<void> | undefined;

const authenticateStorageReader = async () => {
  if (!firebaseAuth) throw new Error("Firebase media is not configured for this environment.");
  if (firebaseAuth.currentUser) return;
  if (!signInRequest) {
    signInRequest = httpClient.post("/users/firebase-token")
      .then((response) => firebaseTokenSchema.parse(response.data))
      .then(async ({ status, data, message }) => {
        if (!status) throw new Error(message);
        await signInWithCustomToken(firebaseAuth, data.token);
      })
      .finally(() => { signInRequest = undefined; });
  }
  await signInRequest;
};

export const resolvePrivateMediaUrl = async (source: string) => {
  if (!source.startsWith("gs://")) return source;
  if (!firebaseStorage) throw new Error("Firebase media is not configured for this environment.");
  await authenticateStorageReader();
  return getDownloadURL(ref(firebaseStorage, source));
};

export const readPrivateMedia = async (source: string) => {
  if (!source.startsWith("gs://")) {
    const response = await fetch(source);
    if (!response.ok) throw new Error("The media file could not be downloaded.");
    return response.blob();
  }
  if (!firebaseStorage) throw new Error("Firebase media is not configured for this environment.");
  await authenticateStorageReader();
  return getBlob(ref(firebaseStorage, source));
};

export const clearFirebaseMediaSession = async () => {
  if (firebaseAuth?.currentUser) await signOut(firebaseAuth);
};
