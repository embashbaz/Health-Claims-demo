# Ginja AI - Health Claims Intelligence Platform

A real-time, API-driven claims validation engine built with Node.js, Express, TypeScript, and MongoDB. This service simulates the core workflow of processing health insurance claims by verifying member eligibility, checking benefit limits, and flagging potential fraud.

---

## 🏗️ Architecture Decisions

### 1. The Actor-Principal (Delegation) Data Model
Building a multi-tenant B2B healthcare platform requires strict data segregation. Instead of simple `User` records, this platform utilizes an Actor-Principal model:
* **Accounts**: Every entity (Hospital, Insurer, Member, Clerk) is an `Account`.
* **Profiles**: Domain-specific data (e.g., Hospital License Number) lives in `ProviderProfile` or `InsurerProfile`.
* **Users**: Humans map to an `Account` via credentials.
* **Delegation**: A Billing Clerk (`Actor`) logs in and performs actions *on behalf of* their Hospital (`Principal`). The JWT securely encodes this relationship (`actor_account_id` and `principal_account_id`), preventing a clerk from submitting claims for a hospital they do not work for.

### 2. Strict Reference Data Validation
Medical billing relies on universal standards. The validation engine strictly requires and validates both the **Diagnosis (ICD)** and **Procedure (CPT)** codes against central database dictionaries before assessing financial limits. A claim missing valid medical necessity is immediately rejected.

### 3. Feature-Based Folder Structure
The codebase is organized by domain features (`features/auth`, `features/claims`) rather than technical types (e.g., grouping all controllers together). This ensures high maintainability and makes microservice extraction trivial as the platform scales.

### 4. Database Selection (MongoDB)
MongoDB was chosen because healthcare data (like claims) often involves deeply nested, evolving schemas (e.g., varying provider notes, multiple diagnosis codes). Mongoose provides the necessary schema validation while retaining NoSQL flexibility.

---

## 🚀 How to Run Locally

### Prerequisites
* **Node.js**: v18 or higher
* **Docker & Docker Compose**: For spinning up the local MongoDB instance.

### Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   Create a `.env` file in the root directory and add the following:
   ```env
   PORT=3000
   MONGO_URI=mongodb://localhost:27017/ginja_claims
   JWT_SECRET=super_secret_ginja_development_key
   ```

3. **Spin up the Database Infrastructure**
   This spins up MongoDB and Mongo Express (a web GUI for the database).
   ```bash
   docker-compose up -d
   ```
   *Note: You can view your database visually by navigating to `http://localhost:8081` (User: admin, Pass: password).*

4. **Seed the Database**
   Populate the database with standard medical codes, a test hospital, an insurance company, a billing clerk, and test patients.
   ```bash
   npm run seed
   ```
   *(Keep the terminal output handy—it provides the exact UUIDs needed for testing!)*

5. **Start the Development Server**
   ```bash
   npm run dev
   ```

---

## 🧪 Sample API Requests

### 1. Authenticate (Login as Billing Clerk)
**POST** `http://localhost:3000/auth/login`
```json
{
  "email": "clerk@kigalihospital.com",
  "password": "password123"
}
```
*Extract the `token` from the response for the following requests.*

### 2. Submit a Claim (Approved - Happy Path)
**POST** `http://localhost:3000/claims`
*Headers: `Authorization: Bearer <YOUR_TOKEN>`*
```json
{
  "member_id": "<INSERT_ALICE_UUID>",
  "provider_id": "<INSERT_HOSPITAL_UUID>",
  "diagnosis_code": "A01",
  "procedure_code": "C001",
  "claim_amount": 4000
}
```

### 3. Submit a Claim (Fraud Flag Triggered)
**POST** `http://localhost:3000/claims`
*Headers: `Authorization: Bearer <YOUR_TOKEN>`*
*(Submitting a 15,000 claim for a procedure that averages 5,000 triggers the >2x fraud rule).*
```json
{
  "member_id": "<INSERT_ALICE_UUID>",
  "provider_id": "<INSERT_HOSPITAL_UUID>",
  "diagnosis_code": "A01",
  "procedure_code": "C001",
  "claim_amount": 15000
}
```

### 4. Submit a Claim (Partial Approval - Exceeds Limit)
**POST** `http://localhost:3000/claims`
*Headers: `Authorization: Bearer <YOUR_TOKEN>`*
*(Charlie's Silver Plan only has a 10,000 limit. A 15,000 claim will be capped at 10,000).*
```json
{
  "member_id": "<INSERT_CHARLIE_UUID>",
  "provider_id": "<INSERT_HOSPITAL_UUID>",
  "diagnosis_code": "A01",
  "procedure_code": "C001",
  "claim_amount": 15000
}
```

### 5. Check Claim Status
**GET** `http://localhost:3000/claims/<INSERT_CLAIM_ID_HERE>`
*Headers: `Authorization: Bearer <YOUR_TOKEN>`*

---

## 🛠️ What I Would Improve for Production

If preparing this service for a live production environment, I would implement the following:

1. **Database Transactions (ACID):** If we were actively deducting claim amounts from a member's real-time balance ledger, I would wrap the validation and database save logic in MongoDB Sessions to prevent race conditions during concurrent claim submissions.
2. **Robust Payload Validation:** Integrate `Zod` or `Joi` middleware for strict DTO validation on incoming requests before they hit the controller logic.
3. **Observability & Logging:** Replace `console.log` with a structured logger like `Winston` or `Pino`, and integrate an APM tool (like Datadog or New Relic) to trace slow validation queries.
4. **Automated Testing:** Add `Jest` and `Supertest` to build out a robust suite of unit tests for the validation engine and integration tests for the API routes.
5. **Full Containerization:** Write a `Dockerfile` for the Node.js application itself so the entire environment (API + Database) can be orchestrated consistently via Kubernetes or ECS.