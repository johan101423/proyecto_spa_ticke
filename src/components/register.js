import { registerUser } from '../authService.js';
import { saveSession } from '../storage.js';
import { navigateTo } from '../router.js';

export function renderRegister(container) {
  container.innerHTML = `
    <section class="card">
      <h2 class="page-title">Register</h2>
      <p class="page-description">Create a client account and start reporting tickets.</p>
      <form id="register-form">
        <label>
          Full name
          <input type="text" name="name" required />
        </label>
        <label>
          Email
          <input type="email" name="email" required />
        </label>
        <label>
          Username
          <input type="text" name="username" required />
        </label>
        <label>
          Password
          <input type="password" name="password" required />
        </label>
        <button type="submit" class="primary">Register</button>
        <div id="register-error" class="alert" style="display:none"></div>
      </form>
    </section>
  `;

  const form = container.querySelector('#register-form');
  const errorBox = container.querySelector('#register-error');

  form.addEventListener('submit', async event => {
    event.preventDefault();
    errorBox.style.display = 'none';

    const formData = new FormData(form);
    const payload = {
      name: formData.get('name').trim(),
      email: formData.get('email').trim(),
      username: formData.get('username').trim(),
      password: formData.get('password').trim()
    };

    try {
      const user = await registerUser(payload);
      saveSession(user);
      navigateTo('dashboard');
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.style.display = 'block';
    }
  });
}
