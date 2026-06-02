import { loginUser } from '../authService.js';
import { saveSession } from '../storage.js';
import { navigateTo } from '../router.js';

export function renderLogin(container) {
  container.innerHTML = `
    <section class="card">
      <h2 class="page-title">Login</h2>
      <p class="page-description">Enter your credentials to access the ticket management system.</p>
      <form id="login-form">
        <label>
          Username
          <input type="text" name="username" required />
        </label>
        <label>
          Password
          <input type="password" name="password" required />
        </label>
        <button type="submit" class="primary">Sign in</button>
        <div id="login-error" class="alert" style="display:none"></div>
      </form>
    </section>
  `;

  const form = container.querySelector('#login-form');
  const errorBox = container.querySelector('#login-error');

  form.addEventListener('submit', async event => {
    event.preventDefault();
    errorBox.style.display = 'none';

    const formData = new FormData(form);
    const username = formData.get('username').trim();
    const password = formData.get('password').trim();

    try {
      const user = await loginUser(username, password);
      saveSession(user);
      navigateTo('dashboard');
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.style.display = 'block';
    }
  });
}
