import { getAllTickets, deleteTicket, getTechnicians } from '../ticketService.js';
import { navigateTo } from '../router.js';

function renderTicketStatus(status) {
  const classMap = {
    Nuevo: 'nuevo',
    Asignado: 'asignado',
    'En proceso': 'proceso',
    Solucionado: 'solucionado',
    Cerrado: 'cerrado'
  };
  const variant = classMap[status] || 'asignado';
  return `<span class="status ${variant}">${status}</span>`;
}

function canEditTicket(user, ticket) {
  if (user.role === 'admin') return true;
  if (ticket.clientId === user.id) {
    if (user.role === 'tecnico') return true;
    if (user.role === 'cliente') {
      return !ticket.assignedTechId || ticket.status === 'Cerrado';
    }
  }
  return false;
}

function canDeleteTicket(user) {
  return user.role === 'admin';
}

export async function renderDashboard(container, session) {
  container.innerHTML = '<div class="card"><p>Loading tickets...</p></div>';
  try {
    const [tickets, technicians] = await Promise.all([getAllTickets(), getTechnicians()]);
    const visibleTickets = tickets.filter(ticket => {
      if (session.role === 'admin') return true;
      return ticket.clientId === session.id;
    });

    container.innerHTML = `
      <section class="card">
        <h2 class="page-title">Dashboard</h2>
        <p class="page-description">Manage support requests with role-based access. You can open or update tickets depending on your permissions.</p>
      </section>
    `;

    if (visibleTickets.length === 0) {
      container.innerHTML += `
        <section class="card notice">
          No tickets found for your account yet. Use the ticket form to create a new request.
        </section>
      `;
      return;
    }

    const list = document.createElement('div');
    list.className = 'ticket-list';
    list.innerHTML = visibleTickets.map(ticket => `
      <article class="ticket-card">
        <h3>${ticket.title}</h3>
        <p><strong>Type:</strong> ${ticket.type}</p>
        <p>${ticket.description}</p>
        <p><small>Reporter: ${ticket.clientName}</small></p>
        <p><small>Assigned tech: ${ticket.assignedTechName || 'Unassigned'}</small></p>
        <p>${renderTicketStatus(ticket.status)}</p>
        <div class="ticket-actions">
          ${canEditTicket(session, ticket) ? `<button class="secondary" data-edit="${ticket.id}">Edit</button>` : ''}
          ${canDeleteTicket(session) ? `<button class="danger" data-delete="${ticket.id}">Delete</button>` : ''}
        </div>
      </article>
    `).join('');

    container.appendChild(list);

    list.querySelectorAll('[data-edit]').forEach(button => {
      button.addEventListener('click', event => {
        const id = event.target.dataset.edit;
        navigateTo(`edit/${id}`);
      });
    });

    list.querySelectorAll('[data-delete]').forEach(button => {
      button.addEventListener('click', async event => {
        const id = event.target.dataset.delete;
        if (!confirm('Delete this ticket?')) return;
        await deleteTicket(id);
        renderDashboard(container, session);
      });
    });
  } catch (error) {
    container.innerHTML = `<section class="card alert">Error loading tickets: ${error.message}</section>`;
  }
}
