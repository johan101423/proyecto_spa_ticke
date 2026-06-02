import { initializeRouter, currentRoute, navigateTo } from './router.js';
import { loadSession, clearSession, startInactivityWatcher } from './storage.js';

const appElement = document.getElementById('app-content');
const headerElement = document.getElementById('app-header');

function bootApp() {
  const session = loadSession();
  if (!session) {
    navigateTo('login');
  } else if (!window.location.hash) {
    navigateTo('dashboard');
  }

  initializeRouter(appElement, headerElement, (route, user) => {
    if (route === 'login' && user) {
      navigateTo('dashboard');
    }
  });

  startInactivityWatcher(() => {
    clearSession();
    alert('Session expired due to inactivity.');
    navigateTo('login');
  });
}

window.addEventListener('DOMContentLoaded', bootApp);
