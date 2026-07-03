import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";
const TOKEN_KEY = "phg_mind_divine_token";

export const api = axios.create({ baseURL: API_BASE });

// ── Session — stockage du token et attachement automatique ───────────

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
}

// Attache automatiquement "Authorization: Bearer <token>" à chaque
// requête sortante, sans que chaque appel ait besoin d'y penser.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si le serveur répond 401 (token expiré ou invalide), on nettoie la
// session locale — le composant App détecte l'absence de session et
// redirige vers la connexion plutôt que de laisser l'app dans un état
// incohérent avec des requêtes qui échouent silencieusement.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearSession();
    }
    return Promise.reject(error);
  }
);

// ── Authentification ───────────────────────────────────────────────

export async function register(email, password, prenom) {
  const { data } = await api.post("/auth/register", { email, password, prenom });
  setToken(data.access_token);
  return data; // { access_token, user_id, email, prenom, plan }
}

export async function login(email, password) {
  const { data } = await api.post("/auth/login", { email, password });
  setToken(data.access_token);
  return data;
}

export async function getCurrentUser() {
  // Restaure la session au chargement de l'app si un token valide existe
  const { data } = await api.get("/auth/me");
  return data; // { user_id, email, prenom, plan }
}

export function logout() {
  clearSession();
}

// ── Akhenaton ──────────────────────────────────────────────────────

export async function sendChatMessage(userId, message) {
  const { data } = await api.post("/akhenaton/chat", { user_id: userId, message });
  return data.reply;
}

export async function analyserSituationDeVie(userId, recit) {
  const { data } = await api.post("/akhenaton/situation-de-vie", {
    user_id: userId,
    recit,
  });
  return data; // { reply, grade_utilise, grade_id }
}

// ── Journal ────────────────────────────────────────────────────────

export async function addJournalEntry(userId, content) {
  const { data } = await api.post("/journal/entry", { user_id: userId, content });
  return data;
}

// ── Exercices ──────────────────────────────────────────────────────

export async function completeExercise(userId, exerciseId, dimension, ressenti) {
  const { data } = await api.post("/exercises/complete", {
    user_id: userId,
    exercise_id: exerciseId,
    dimension,
    ressenti,
  });
  return data;
}

// ── Dossier d'Âme ──────────────────────────────────────────────────

export async function getSoulRecord(userId) {
  const { data } = await api.get(`/soul-record/${userId}`);
  return data;
}

// ── Curriculum ─────────────────────────────────────────────────────

export async function getUserProgress(userId) {
  const { data } = await api.get(`/curriculum/progress/${userId}`);
  return data;
}

// ── Billing ────────────────────────────────────────────────────────

export async function getPlans() {
  const { data } = await api.get("/billing/plans");
  return data;
}

export async function startCheckout(userId, plan, periodicite = "monthly") {
  const { data } = await api.post("/billing/checkout", {
    user_id: userId,
    plan,
    periodicite,
  });
  return data.checkout_url;
}

export async function openBillingPortal(userId) {
  const { data } = await api.post("/billing/portal", { user_id: userId });
  return data.portal_url;
}
