# ReturnLoop

A MERN reverse-logistics MVP for managing e-commerce returns from customer request through review, inspection and refund/replacement resolution.

## Stack
React + Vite, Node.js, Express, MongoDB, Mongoose and JWT.

## Features
- Customer, staff and admin roles
- Return eligibility checks and request submission
- Controlled return lifecycle and staff decisions
- Product inspection and refund/replacement resolution
- Activity history and operational analytics

## Run locally
1. Install Node.js 20+ and MongoDB or configure MongoDB Atlas.
2. In `server`, copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
3. Run `npm install` and `npm run dev` in `server`.
4. In another terminal, run `npm install` and `npm run dev` in `client`.
5. Open the Vite URL, normally http://localhost:5173.

API: http://localhost:5000. Vite proxies `/api` to the API.

## Demo workflow
Register a customer, create a return, then use a staff account to review, approve, mark in transit, receive, inspect and resolve it. Role selection is enabled for assessment demonstration only; production requires administrator-managed accounts.

## Code0 evidence
Document 3–5 real activities performed with Code0, including its suggestion, your independent verification and the result. Do not claim activities that were not performed.

## Limitations
Refunds and shipment tracking are simulated. No real payment gateway, courier provider or production order-management integration is included.