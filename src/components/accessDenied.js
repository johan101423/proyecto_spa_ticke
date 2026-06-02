export function renderAccessDenied(container) {
  container.innerHTML = `
    <section class="card">
      <h2 class="page-title">Access Denied</h2>
      <p class="alert">You do not have permission to view this page. Please log in with an allowed account.</p>
    </section>
  `;
}
