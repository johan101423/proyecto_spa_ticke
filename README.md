# Ticket Management System

## Project name
Ticket Management System

## Description
A modular single page application for internal technical support ticket management. It includes role-based authentication, persistent sessions, ticket CRUD, and two independent json-server APIs for authentication and ticket data.

## Technologies used
- HTML5
- CSS3
- JavaScript (ES Modules)
- json-server
- localStorage

## Installation
1. Open a terminal in the project folder.
2. Install dependencies:
   ```bash
   npm install
   ```

## How to run both json-server services
1. Start the authentication service:
   ```bash
   npm run auth-server
   ```
2. Start the application data service:
   ```bash
   npm run data-server
   ```
3. Start the static web server:
   ```bash
   npm run start
   ```
4. Open the browser at `http://localhost:8080`

## Project structure
- `index.html` — main HTML shell and entry point.
- `src/` — modular JavaScript files.
  - `app.js` — app bootstrap and routing.
  - `authService.js` — authentication and user registration API logic.
  - `ticketService.js` — ticket API logic.
  - `storage.js` — session persistence and inactivity handling.
  - `router.js` — route handling and access control.
  - `components/` — UI modules for pages and controls.
- `auth-db.json` — authentication data service with users and roles.
- `data-db.json` — application data service with tickets and technicians.

## Role behavior explanation
- **Administrator**: can manage all tickets, assign technicians, delete any ticket, and view all users.
- **Technician**: can only view and edit tickets they created or are assigned to, automatically assign themselves when creating tickets, and update ticket status.
- **Client**: can create tickets without assigning a technician, view only their own tickets, and edit a ticket only if it has no technician assigned or is closed.

## Technical decisions
- The app is a Single Page Application using hash-based routing and JavaScript rendering.
- Authentication is validated against a dedicated json-server endpoint.
- Session data is persisted in `localStorage` and expires after 5 minutes of inactivity.
- `axios` is used for HTTP requests to keep API consumption consistent and modular.
- Route protection and role checks are implemented in client-side middleware.

## Preloaded users
- `admin@example.com` / `admin123` — Administrator
- `tech1@example.com` / `tech123` — Technician
- `tech2@example.com` / `tech123` — Technician
- `cliente@example.com` / `cliente123` — Client

## Notes
- Use `npm run auth-server` and `npm run data-server` in separate terminals to run the two json-server services.
- The SPA must be served from a local server and will not work correctly with `file://`.
