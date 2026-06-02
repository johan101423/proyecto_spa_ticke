import { navigateTo } from '../router.js';
import { clearSession, loadSession } from '../storage.js';

export function renderHeader(container, session) {
  container.innerHTML = '';
  const nav = document.createElement('nav');
  nav.innerHTML = `
    <h1>Ticket System</h1>
    <div class="nav-links"></div>
  `;
  const links = nav.querySelector('.nav-links');

  if (session) {
    links.innerHTML = `
      <button class="secondary" data-link="dashboard">Dashboard</button>
      <button class="secondary" data-link="new">New Ticket</button>
      <button class="secondary" data-link="logout">Logout</button>
    `;
    container.appendChild(nav);
    links.querySelector('[data-link="dashboard"]').addEventListener('click', () => navigateTo('dashboard'));
    links.querySelector('[data-link="new"]').addEventListener('click', () => navigateTo('new'));
    links.querySelector('[data-link="logout"]').addEventListener('click', () => {
      clearSession();
      navigateTo('login');
    });
    const info = document.createElement('div');
    info.className = 'footer-note';
    info.textContent = `Signed in as ${session.name} (${session.role})`;
    container.appendChild(info);
    return;
  }

  links.innerHTML = `
    <button class="secondary" data-link="login">Login</button>
    <button class="secondary" data-link="register">Register</button>
  `;
  container.appendChild(nav);
  links.querySelector('[data-link="login"]').addEventListener('click', () => navigateTo('login'));
  links.querySelector('[data-link="register"]').addEventListener('click', () => navigateTo('register'));
}
