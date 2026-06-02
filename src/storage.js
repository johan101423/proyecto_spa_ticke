const SESSION_KEY = 'ticket-management-session';
const ACTIVITY_KEY = 'ticket-management-last-activity';
let timeoutHandle = null;
const INACTIVITY_MS = 5 * 60 * 1000;

export function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  updateActivityTimestamp();
}

export function loadSession() {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(ACTIVITY_KEY);
  clearTimeout(timeoutHandle);
}

export function updateActivityTimestamp() {
  localStorage.setItem(ACTIVITY_KEY, Date.now().toString());
}

export function startInactivityWatcher(onExpire) {
  resetInactivity(onExpire);
  window.addEventListener('click', () => resetInactivity(onExpire));
  window.addEventListener('keydown', () => resetInactivity(onExpire));
  window.addEventListener('mousemove', () => resetInactivity(onExpire));
}

function resetInactivity(onExpire) {
  clearTimeout(timeoutHandle);
  const last = Number(localStorage.getItem(ACTIVITY_KEY) || Date.now());
  const elapsed = Date.now() - last;
  if (elapsed >= INACTIVITY_MS) {
    onExpire();
    return;
  }
  updateActivityTimestamp();
  timeoutHandle = setTimeout(onExpire, INACTIVITY_MS - elapsed);
}
