# ReturnLoop – Returns Management System

ReturnLoop is a web application for managing product returns. It covers the process from a customer submitting a request to staff reviewing the item and recording a refund, replacement, or rejection.

## Features

- Customer, staff, and admin roles with JWT-based authentication.
- Staff registration protected by an invitation code.
- Configurable return window (14 days by default).
- Customer return requests, request history, and cancellation while a request is pending.
- Staff queue for reviewing and updating return requests.
- Product inspection notes and resolution records.
- Activity history and summary analytics.
- Responsive React interface and API-side validation.

## Technologies

- React 18 and Vite
- Node.js and Express
- MongoDB and Mongoose
- JWT and bcryptjs

## Architecture

```
client/  React interface
   |
   | REST API requests
   v
server/  Express routes, authentication and business rules
   |
   v
MongoDB  users, return requests, inspections, resolutions and activity
```

## Run locally

Requirements: Node.js 20+, npm, and a local MongoDB instance or MongoDB Atlas connection.

1. Clone the repository.
2. Configure the backend:

   ```bash
   cd server
   cp .env.example .env
   npm install
   ```

3. Set `MONGO_URI`, `JWT_SECRET`, and `STAFF_INVITE_CODE` in `server/.env`.
4. Start the backend:

   ```bash
   npm run dev
   ```

5. In another terminal, install and start the frontend:

   ```bash
   cd client
   npm install
   npm run dev
   ```

6. Open the Vite development URL (normally `http://localhost:5173`). The API health endpoint is `http://localhost:5000/api/health`.

Do not commit the `.env` file or real credentials.

## Example workflow

1. Register a customer account and submit a return request for an eligible purchase.
2. Register a staff account using the configured invitation code.
3. Sign in as staff and review the request.
4. Record the inspection result.
5. Resolve the request with a refund, replacement, or rejection.

The application validates status changes and role permissions. Customers can cancel a request only while it is in the initial requested state.

## API routes

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Get the signed-in user |
| POST | `/api/returns` | Submit a return |
| GET | `/api/returns` | List accessible return requests |
| GET | `/api/returns/:id` | Get return details |
| PATCH | `/api/returns/:id/status` | Update request status |
| POST | `/api/returns/:id/inspection` | Record an inspection |
| POST | `/api/returns/:id/resolution` | Record a resolution |
| PATCH | `/api/returns/:id/complete` | Complete a resolved request |
| PATCH | `/api/returns/:id/cancel` | Cancel a pending request |
| GET | `/api/returns/analytics/overview` | View operational metrics |

## Tests

Run backend tests from the `server` directory:

```bash
npm test
```

The automated tests cover return-status transitions, purchase-date eligibility, and refund amount limits. The GitHub Actions workflow also runs backend syntax checks and the frontend production build.

## Current limitations

- Refunds are recorded in the application; no payment gateway is connected.
- Shipment updates are entered by staff; no courier integration is configured.
- Order and purchase details are entered manually.
- Evidence is stored as an optional URL rather than in managed file storage.
- The application is an MVP. A production deployment would need stronger account provisioning, audit controls, secret management, and tenant isolation.

