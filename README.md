# ReturnLoop — Reverse Logistics & Returns Management

ReturnLoop is a MERN application for managing an e-commerce return from customer submission through staff review, shipment receipt, product inspection and refund/replacement resolution.

## What it solves
Return handling often spans customer emails, spreadsheets, warehouse checks and manual refund updates. ReturnLoop provides one auditable workflow so customers can track requests and operations staff can process them consistently.

## Features
- JWT authentication with customer, staff and admin roles.
- Staff registration protected by a private invitation code; administrator accounts cannot be self-created through public registration.
- Return-window eligibility check (default: 14 days; configurable).
- Customer return submission, personal request history and cancellation while a request is still pending.
- Staff return queue and controlled status transitions.
- Product condition inspection with notes.
- Refund, replacement or rejection resolution records.
- Activity history and operational status/reason analytics.
- Responsive React interface and API error handling.

## Technology
- Frontend: React 18, Vite, CSS
- Backend: Node.js, Express
- Database: MongoDB, Mongoose
- Authentication: JWT and bcryptjs
- API protection: role middleware, request rate limit and server-side validation

## Architecture
```
client/ (React + Vite)
   | JSON / REST requests
   v
server/ (Express routes + auth middleware + business rules)
   |
   v
MongoDB (Users, ReturnRequests, inspection, resolution and activity records)
```

## Run locally
Requirements: Node.js 20+, npm, and MongoDB locally or MongoDB Atlas.

1. Clone this repository.
2. Configure the backend:
   ```bash
   cd server
   cp .env.example .env
   npm install
   ```
3. Edit `server/.env`: set `MONGO_URI`, a long random `JWT_SECRET`, and a private `STAFF_INVITE_CODE`.
4. Start the API:
   ```bash
   npm run dev
   ```
5. In a second terminal, start the frontend:
   ```bash
   cd client
   npm install
   npm run dev
   ```
6. Open the Vite URL shown in the terminal (normally http://localhost:5173). API health check: http://localhost:5000/api/health.

The Vite development server proxies `/api` requests to port 5000. Do not commit `.env`.

## Demo workflow
1. Register a customer account and submit a return (purchase date must be within the configured return window).
2. Register an operations staff account using the private `STAFF_INVITE_CODE` configured in the server environment. Public registration cannot create administrator accounts; an administrator must be provisioned by the system owner.
3. Sign in as staff and process the request:
   `REQUESTED → UNDER_REVIEW → APPROVED → IN_TRANSIT → RECEIVED → INSPECTED → RESOLVED → COMPLETED`.
4. Record inspection condition and notes. Resolve with refund, replacement or rejection.

A return can be rejected during review. Customers can cancel only while the request is still in `REQUESTED`. The API rejects invalid transitions and role violations.

## Main API endpoints
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /api/auth/register | Public (staff needs invite code) | Create account |
| POST | /api/auth/login | Public | Login |
| GET | /api/auth/me | Authenticated | Current user |
| POST | /api/returns | Customer | Submit return |
| GET | /api/returns | Authenticated | List own returns or staff queue |
| GET | /api/returns/:id | Owner/staff | Return details |
| PATCH | /api/returns/:id/status | Staff/admin | Validated status transition |
| POST | /api/returns/:id/inspection | Staff/admin | Record inspection |
| POST | /api/returns/:id/resolution | Staff/admin | Record resolution |
| PATCH | /api/returns/:id/complete | Staff/admin | Close resolved case |
| PATCH | /api/returns/:id/cancel | Owner | Cancel new request |
| GET | /api/returns/analytics/overview | Staff/admin | Operational metrics |

## Automated backend tests

Run the backend business-rule tests from the `server` directory:

```bash
npm test
```

These tests cover allowed return-status transitions, purchase-date eligibility (including invalid and future dates), and refund amount limits. GitHub Actions runs these tests alongside the backend syntax check and frontend production build.

## Testing checklist
- [ ] Register customer and staff accounts; verify staff registration fails without the invite code.
- [ ] Verify public administrator registration is rejected.
- [ ] Login and verify a token is returned.
- [ ] Submit a valid return and verify it appears in the customer's list.
- [ ] Submit an out-of-window purchase and verify HTTP 422.
- [ ] Verify customer cannot access another customer's return.
- [ ] Verify customer cannot call staff-only endpoints.
- [ ] Attempt an invalid status transition and verify HTTP 409.
- [ ] Process a return through inspection and resolution.
- [ ] Verify refund amount cannot exceed quantity × unit price.
- [ ] Verify activity records are appended for each action.
- [ ] Verify a customer can cancel a pending request and cannot cancel it after review begins.

## Code0 development activity log
The assessment asks for 3–5 real examples of Code0 usage. Fill this section with activities you actually perform; do not claim generated suggestions as completed work without verification.

| Activity | What Code0 helped with | What I independently verified | Outcome |
|---|---|---|---|
| 1. |  |  |  |
| 2. |  |  |  |
| 3. |  |  |  |
| 4. (optional) |  |  |  |
| 5. (optional) |  |  |  |

## Security and deployment notes
- Set a long, unique `JWT_SECRET` and a private `STAFF_INVITE_CODE` in the hosting environment; never commit real values.
- Public registration permits customer accounts and invite-protected staff accounts only. Administrator accounts must be provisioned by the system owner through a controlled database/admin process.
- Configure `CLIENT_ORIGIN` to the exact deployed frontend origin before production use.

## Limitations
- Refunds are recorded in the application; no real payment gateway is connected.
- Shipment status is updated by staff; no courier API is connected.
- Customer order references and purchase details are entered manually; there is no external store/order integration.
- Evidence is currently captured as an optional URL rather than uploaded to managed file storage.
- Staff invitation codes are a lightweight assessment mechanism. A production deployment should use admin-created accounts, expiring invitations, stronger audit controls and secure secret management.

## Screenshots / demo
Add screenshots or a short screen recording here after running the application locally.
