import { getAllTickets, getTechnicians, createTicket, updateTicket } from '../ticketService.js';
import { navigateTo } from '../router.js';

const ticketTypes = ['Incidente', 'Requerimiento', 'Soporte'];
const statuses = ['Nuevo', 'Asignado', 'En proceso', 'Solucionado', 'Cerrado'];

function canEditTicket(user, ticket) {
  if (user.role === 'admin') return true;
  if (ticket.clientId === user.id && user.role === 'tecnico') return true;
  if (ticket.clientId === user.id && user.role === 'cliente') {
    return !ticket.assignedTechId || ticket.status === 'Cerrado';
  }
  return false;
}

export async function renderTicketForm(container, session, { param }) {
  const editMode = Boolean(param);
  container.innerHTML = '<section class="card"><p>Loading form...</p></section>';

  try {
    const technicians = await getTechnicians();
    let ticket = null;
    if (editMode) {
      const tickets = await getAllTickets();
      ticket = tickets.find(item => String(item.id) === String(param));
      if (!ticket) throw new Error('Ticket not found');
      if (!canEditTicket(session, ticket)) {
        container.innerHTML = '<section class="card alert">You cannot edit this ticket.</section>';
        return;
      }
    }

    const isAdmin = session.role === 'admin';
    const isTechnician = session.role === 'tecnico';
    const isClient = session.role === 'cliente';

    const selectedTechId = ticket?.assignedTechId ?? '';
    const selectedStatus = ticket?.status ?? 'Nuevo';

    container.innerHTML = `
      <section class="card">
        <h2 class="page-title">${editMode ? 'Edit Ticket' : 'Create Ticket'}</h2>
        <form id="ticket-form">
          <label>
            Title
            <input type="text" name="title" value="${ticket?.title || ''}" required />
          </label>
          <label>
            Type
            <select name="type" required>
              ${ticketTypes.map(type => `<option value="${type}" ${ticket?.type === type ? 'selected' : ''}>${type}</option>`).join('')}
            </select>
          </label>
          <label>
            Description
            <textarea name="description" required>${ticket?.description || ''}</textarea>
          </label>
          ${isAdmin ? `
            <label>
              Assigned technician
              <select name="assignedTechId">
                <option value="">Unassigned</option>
                ${technicians.map(tech => `
                  <option value="${tech.id}" ${String(selectedTechId) === String(tech.id) ? 'selected' : ''}>${tech.name}</option>
                `).join('')}
              </select>
            </label>
          ` : ''}
          ${(isAdmin || isTechnician) ? `
            <label>
              Status
              <select name="status">
                ${statuses.map(status => `<option value="${status}" ${selectedStatus === status ? 'selected' : ''}>${status}</option>`).join('')}
              </select>
            </label>
          ` : ''}
          <button type="submit" class="primary">${editMode ? 'Save changes' : 'Create ticket'}</button>
          <div id="form-error" class="alert" style="display:none"></div>
        </form>
      </section>
    `;

    const form = container.querySelector('#ticket-form');
    const errorBox = container.querySelector('#form-error');

    form.addEventListener('submit', async event => {
      event.preventDefault();
      errorBox.style.display = 'none';

      const formData = new FormData(form);
      const title = formData.get('title').trim();
      const type = formData.get('type');
      const description = formData.get('description').trim();
      const assignedTechId = formData.get('assignedTechId') || null;
      const status = formData.get('status') || (ticket?.status || 'Nuevo');

      try {
        if (editMode && ticket) {
          const updatedTicket = { ...ticket, title, type, description };

          if (isAdmin) {
            const tech = technicians.find(item => String(item.id) === String(assignedTechId));
            updatedTicket.assignedTechId = tech?.id ?? null;
            updatedTicket.assignedTechName = tech?.name ?? null;
            updatedTicket.status = status;
          }

          if (isTechnician) {
            updatedTicket.status = status;
          }

          if (isClient) {
            if (!canEditTicket(session, ticket)) throw new Error('Ticket cannot be updated by client');
          }

          await updateTicket(ticket.id, updatedTicket);
        } else {
          const newTicket = {
            title,
            type,
            description,
            clientId: session.id,
            clientName: session.name,
            assignedTechId: null,
            assignedTechName: null,
            status: 'Nuevo'
          };

          if (isTechnician) {
            newTicket.assignedTechId = session.id;
            newTicket.assignedTechName = session.name;
            newTicket.status = 'Asignado';
          }

          if (isAdmin && assignedTechId) {
            const tech = technicians.find(item => String(item.id) === String(assignedTechId));
            newTicket.assignedTechId = tech?.id ?? null;
            newTicket.assignedTechName = tech?.name ?? null;
            newTicket.status = tech ? 'Asignado' : 'Nuevo';
          }

          await createTicket(newTicket);
        }

        navigateTo('dashboard');
      } catch (error) {
        errorBox.textContent = error.message;
        errorBox.style.display = 'block';
      }
    });
  } catch (error) {
    container.innerHTML = `<section class="card alert">Error loading form: ${error.message}</section>`;
  }
}
