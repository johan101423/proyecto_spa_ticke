const DATA_BASE = 'http://localhost:3002';

async function fetchData(path, options = {}) {
  const url = `${DATA_BASE}${path}`;
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Request failed: ${response.status}`);
  }
  if (response.status === 204) return null;
  return response.json();
}

export async function getAllTickets() {
  return fetchData('/tickets');
}

export async function createTicket(ticket) {
  return fetchData('/tickets', {
    method: 'POST',
    body: JSON.stringify(ticket)
  });
}

export async function updateTicket(id, ticket) {
  return fetchData(`/tickets/${id}`, {
    method: 'PUT',
    body: JSON.stringify(ticket)
  });
}

export async function patchTicket(id, data) {
  return fetchData(`/tickets/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });
}

export async function deleteTicket(id) {
  await fetchData(`/tickets/${id}`, { method: 'DELETE' });
}

export async function getTechnicians() {
  return fetchData('/technicians');
}
