// Cierre automático de sesión del panel por inactividad (15 min), como en la app
// de socios. La última actividad se guarda con su hora en localStorage,
// compartida entre pestañas; al volver al panel se compara primero el tiempo
// transcurrido, así el primer clic al volver no reinicia el contador.
import { hasActiveSession } from "./session";

export const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const ACTIVITY_KEY = "cbm_admin_last_activity";

// Identifica la sesión actual (token del admin o cuenta de sucursal) sin copiar el token
export function sessionFingerprint() {
  const token = localStorage.getItem("sessionToken");
  if (token) return "t:" + token.slice(-12);
  const raw = localStorage.getItem("session");
  return raw ? "s:" + raw.length + ":" + raw.slice(-12) : null;
}

export function readLastActivity() {
  try {
    const rec = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "null");
    if (!rec || rec.s !== sessionFingerprint()) return null;
    const t = Number(rec.t);
    return Number.isFinite(t) ? t : null;
  } catch (e) {
    return null;
  }
}

export function writeLastActivity(t = Date.now()) {
  const s = sessionFingerprint();
  if (!s) return;
  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify({ s, t }));
  } catch (e) {}
}

export function clearLastActivity() {
  try { localStorage.removeItem(ACTIVITY_KEY); } catch (e) {}
}

/** true si hay sesión y lleva más de 15 min sin actividad (en esta o en otra pestaña). */
export function isIdleExpired(now = Date.now()) {
  if (!hasActiveSession()) return false;
  const last = readLastActivity();
  if (last == null) return false; // sesión nueva: se registra en ese momento
  return now - last > IDLE_TIMEOUT_MS;
}
