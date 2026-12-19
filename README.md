# ReturnLoop – Returns Management System

ReturnLoop is a web application for managing product returns from customer submission through staff review, inspection, and final resolution. It is designed to make return handling easier to track and give customers and staff role-appropriate access to the process.

## Features and functionality

### Customer
- Register and sign in securely.
- Submit a return request with order and product details, purchase date, reason, quantity, and optional evidence URL.
- View return requests and their current status.
- View request activity history.
- Cancel a request while it is still in the initial requested state.

### Staff
- Register using the configured staff invitation code and sign in.
- View and review return requests.
- Update request status through the return workflow.
- Record product inspection condition and notes.
- Record a refund, replacement, or rejection resolution.
- Complete a resolved request.

### Application and security
- Role-based access for customers, staff, and administrators.
- JWT authentication and bcrypt password hashing.
- Server-side validation for request fields, IDs, status filters, and resolution data.
- Configurable return eligibility window (14 days by default).
- Rate limiting, CORS configuration, and API error handling.
- Return activity history and an analytics overview endpoint.

## Technologies used

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, JavaScript, CSS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Testing and CI | Node.js test runner, GitHub Actions |
| API testing | Postman collection |

## Application architecture

The application uses a client-server architecture. The React frontend sends HTTP requests to the Express REST API. The backend authenticates users, checks roles and permissions, validates requests, applies return-workflow rules, and reads or writes application data through Mongoose.

```text
Customer / Staff
      |
      v
React + Vite frontend (client/)
      |
      | HTTP / REST API
      v
Express backend (server/)
      |
      +-- Authentication middleware (JWT and roles)
      +-- Route handlers and validation
      +-- Return workflow / business rules
      |
      v
MongoDB database (Mongoose models)
```

## Setup and installation

### Prerequisites
- Node.js 20 or later and npm.
- Git.
- A MongoDB database, either a local MongoDB instance or a MongoDB Atlas cluster.

### 1. Clone the repository

```bash
git clone https://github.com/Pavi212006/Figgacloud.git
cd Figgacloud
```

### 2. Configure the backend

```bash
cd server
npm install
```

Copy the example environment file to `.env` (on Windows PowerShell, use `Copy-Item .env.example .env`; on macOS/Linux, use `cp .env.example .env`).

Set the following values in `server/.env`:

| Variable | Description |
|---|---|
| `PORT` | Backend port. The default is `5000`. |
| `MONGO_URI` | MongoDB connection string. |
| `JWT_SECRET` | A long, private secret used to sign authentication tokens. |
| `CLIENT_ORIGIN` | Frontend origin. For local development, use `http://localhost:5173`. |
| `RETURN_WINDOW_DAYS` | Return eligibility window in days. The default is `14`. |
| `STAFF_INVITE_CODE` | Private code required for staff registration. |

Example values (replace the placeholders; do not use these as real secrets):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/returnloop
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_ORIGIN=http://localhost:5173
RETURN_WINDOW_DAYS=14
STAFF_INVITE_CODE=replace_with_a_private_invite_code
```

For MongoDB Atlas, use the connection string provided by Atlas as the value of `MONGO_URI`. Ensure the database user's credentials and network access are configured. Do not commit `.env` or publish real credentials.

### 3. Install frontend dependencies

Open a second terminal from the repository root:

```bash
cd client
npm install
```

## Instructions to run the application

Start the backend in the first terminal:

```bash
cd server
npm run dev
```

Start the frontend in the second terminal:

```bash
cd client
npm run dev
```

Open the Vite URL shown in the frontend terminal. It is normally:

```text
http://localhost:5173
```

The backend health endpoint is:

```text
http://localhost:5000/api/health
```

To run the backend automated tests:

```bash
cd server
npm test
```

To create a production frontend build:

```bash
cd client
npm run build
```

## Example application workflow

1. Register a customer account and sign in.
2. Submit a return request for an eligible purchase.
3. View the request and its status from the customer account.
4. Register a staff account using the configured invitation code.
5. Sign in as staff and review the submitted request.
6. Update the request status and record inspection details.
7. Record a refund, replacement, or rejection resolution.
8. Verify the updated request and activity history.

## API overview

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register an account |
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

## Screenshots and demonstration

Add genuine screenshots after running and testing the application locally. Suggested screenshots:

- Customer dashboard showing a submitted return request.
- Return request submission form.
- Staff review queue.
- Inspection and resolution view.

Place the image files in a folder such as `docs/screenshots/` and embed them below. Replace this note with the actual screenshots before final submission.

A short demonstration video can be linked here after it has been recorded and uploaded:

- Demo video: _Add your real demonstration link here._

## AI development experience – Code0

**Important:** Code0 usage must be documented from actual development sessions. At the time this README was prepared, Code0 activity for this repository has not been independently recorded or verified. The following are suggested tasks to complete using Code0; they are not claims that those tasks have already been performed with Code0.

Record 3–5 tasks only after completing them in Code0. Replace the placeholders with the actual prompt/task, what Code0 helped with, what you reviewed or changed, and the result.

| # | Development task to complete with Code0 | Actual work / outcome | Evidence or session reference |
|---|---|---|---|
| 1 | Review the return-request workflow and identify missing or invalid status transitions. | _Fill in after the Code0 session._ | _Add genuine evidence/reference._ |
| 2 | Review API input validation and test invalid return-request payloads. | _Fill in after the Code0 session._ | _Add genuine evidence/reference._ |
| 3 | Review authentication and role-based access for customer and staff routes. | _Fill in after the Code0 session._ | _Add genuine evidence/reference._ |
| 4 | Generate or improve automated tests for return eligibility, refund limits, and status transitions. | _Fill in after the Code0 session._ | _Add genuine evidence/reference._ |
| 5 | Review setup instructions and troubleshoot a locally observed application error. | _Fill in after the Code0 session._ | _Add genuine evidence/reference._ |

When describing AI assistance, explain what you asked Code0 to do, how you checked its suggestions, and which changes you accepted or modified. Do not claim AI-generated changes were manually written or tested unless that is accurate.

## Tests and continuous integration

The backend test suite uses Node.js's built-in test runner. The GitHub Actions workflow checks backend JavaScript syntax, runs backend business-rule tests, and builds the frontend.

Latest recorded CI run: [ReturnLoop CI – GitHub Actions](https://github.com/Pavi212006/Figgacloud/actions/runs/50443937640).

A successful CI run verifies the checks configured in that workflow. It does not by itself prove that the full application has been tested end-to-end against a running MongoDB database.

## Current limitations

- Refunds are recorded in the application; no payment gateway is connected.
- Shipment updates are entered by staff; no courier integration is configured.
- Order and purchase details are entered manually.
- Evidence is stored as an optional URL rather than in managed file storage.
- The project is an MVP. A production deployment would need stronger account provisioning, audit controls, secret management, and tenant isolation.
