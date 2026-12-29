// Lectura/escritura del contenido editable. Usa Firestore si Firebase está
// configurado; si no, usa localStorage (modo demostración).
import { DEFAULT_CONTENT } from "./default-content.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

const SDK = "https://www.gstatic.com/firebasejs/10.12.2";
const DEMO_KEY = "lv-content-demo";

let fb = null;
async function firebase() {
  if (fb) return fb;
  const [{ initializeApp }, fs, auth] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-firestore.js`),
    import(`${SDK}/firebase-auth.js`),
  ]);
  const app = initializeApp(firebaseConfig);
  fb = { fs, auth, db: fs.getFirestore(app), authInstance: auth.getAuth(app) };
  return fb;
}

const withDefaults = (data) => ({ ...structuredClone(DEFAULT_CONTENT), ...(data || {}) });

export const demoMode = !isFirebaseConfigured;

export async function loadContent() {
  try {
    if (demoMode) {
      const raw = localStorage.getItem(DEMO_KEY);
      return withDefaults(raw ? JSON.parse(raw) : null);
    }
    const { fs, db } = await firebase();
    const snap = await fs.getDoc(fs.doc(db, "site", "content"));
    return withDefaults(snap.exists() ? snap.data() : null);
  } catch (err) {
    console.warn("No se pudo cargar el contenido, usando valores por defecto.", err);
    return withDefaults(null);
  }
}

// Lectura para la landing: usa Firestore Lite (sin inicio de sesión) y no espera
// más de 5 s. `actualizado` es la fecha del último guardado, o null si no se conoce.
export async function loadPublicContent() {
  if (demoMode) {
    const content = await loadContent();
    return { content, actualizado: content.actualizado ? new Date(content.actualizado) : null };
  }
  try {
    const leer = async () => {
      const [{ initializeApp }, fs] = await Promise.all([
        import(`${SDK}/firebase-app.js`),
        import(`${SDK}/firebase-firestore-lite.js`),
      ]);
      return fs.getDoc(fs.doc(fs.getFirestore(initializeApp(firebaseConfig)), "site", "content"));
    };
    const limite = new Promise((_, no) => setTimeout(() => no(new Error("Tiempo de espera agotado")), 5000));
    const snap = await Promise.race([leer(), limite]);
    const data = snap.exists() ? snap.data() : null;
    return { content: withDefaults(data), actualizado: data?.actualizado?.toDate?.() ?? null };
  } catch (err) {
    console.warn("No se pudo cargar el contenido, usando valores por defecto.", err);
    return { content: withDefaults(null), actualizado: null };
  }
}

export async function saveContent(data) {
  if (demoMode) {
    localStorage.setItem(DEMO_KEY, JSON.stringify({ ...data, actualizado: Date.now() }));
    return;
  }
  const { fs, db } = await firebase();
  await fs.setDoc(fs.doc(db, "site", "content"), { ...data, actualizado: fs.serverTimestamp() });
}

export function resetDemo() {
  localStorage.removeItem(DEMO_KEY);
}

export async function login(email, password) {
  const { auth, authInstance } = await firebase();
  return auth.signInWithEmailAndPassword(authInstance, email, password);
}

export async function logout() {
  const { auth, authInstance } = await firebase();
  return auth.signOut(authInstance);
}

export async function onUser(cb) {
  const { auth, authInstance } = await firebase();
  return auth.onAuthStateChanged(authInstance, cb);
}

export async function resetPassword(email) {
  const { auth, authInstance } = await firebase();
  return auth.sendPasswordResetEmail(authInstance, email);
}

export const money = (n) =>
  "$" + Number(n || 0).toLocaleString("es-CO", { maximumFractionDigits: 0 });
