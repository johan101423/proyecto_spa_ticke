import { loadSession } from './storage.js';
import { renderHeader } from './components/header.js';
import { renderLogin } from './components/login.js';
import { renderRegister } from './components/register.js';
import { renderDashboard } from './components/tickets.js';
import { renderTicketForm } from './components/ticketForm.js';
import { renderAccessDenied } from './components/accessDenied.js';

const routes = {
  login: { component: renderLogin, auth: false },
  register: { component: renderRegister, auth: false },
  dashboard: { component: renderDashboard, auth: true },
  new: { component: renderTicketForm, auth: true },
  edit: { component: renderTicketForm, auth: true },
  denied: { component: renderAccessDenied, auth: false }
};

export function initializeRouter(appElement, headerElement, onRouteChange) {
  window.addEventListener('hashchange', () => navigate(appElement, headerElement, onRouteChange));
  navigate(appElement, headerElement, onRouteChange);
}

export function currentRoute() {
  const hash = window.location.hash.slice(1) || 'login';
  const [route, id] = hash.split('/');
  return { route, param: id };
}

export function navigateTo(path) {
  window.location.hash = path;
}

export function navigate(appElement, headerElement, onRouteChange) {
  const session = loadSession();
  const { route, param } = currentRoute();
  const routeDef = routes[route] || routes.login;

  if (routeDef.auth && !session) {
    navigateTo('login');
    return;
  }

  if (session && (route === 'login' || route === 'register')) {
    navigateTo('dashboard');
    return;
  }

  renderHeader(headerElement, session);
  routeDef.component(appElement, session, { param });
  onRouteChange?.(route, session);
}

function renderMessage(container, message) {
  container.innerHTML = `<div class="notice">${message}</div>`;
}
