const API_BASE = 'http://localhost:3001';

async function fetchJson(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Request failed: ${response.status}`);
  }
  return response.json();
}

function queryString(params) {
  const search = new URLSearchParams(params);
  return search.toString() ? `?${search}` : '';
}

export async function loginUser(username, password) {
  const data = await fetchJson(`/users${queryString({ username, password })}`);
  const user = data[0];
  if (!user) {
    throw new Error('Invalid username or password');
  }
  return sanitizeUser(user);
}

export async function registerUser({ name, email, username, password }) {
  const existing = await fetchJson(`/users${queryString({ username })}`);
  if (existing.length > 0) {
    throw new Error('Username already exists');
  }
  const newUser = {
    name,
    email,
    username,
    password,
    role: 'cliente'
  };
  const created = await fetchJson('/users', {
    method: 'POST',
    body: JSON.stringify(newUser)
  });
  return sanitizeUser(created);
}

export async function fetchUsers() {
  const data = await fetchJson('/users');
  return data.map(sanitizeUser);
}

export async function fetchRoles() {
  return fetchJson('/roles');
}

export async function getUserById(id) {
  return sanitizeUser(await fetchJson(`/users/${id}`));
}

function sanitizeUser(user) {
  const { password, ...safe } = user;
  return safe;
}
