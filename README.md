# Farabi Kids Backend

This is the production-ready Payload CMS v2 backend for Farabi Kids.

## Tech Stack
- Node.js
- TypeScript (Strict logic)
- Payload CMS v2
- PostgreSQL

## Roles & Access Control
- **Admin**: Full access.
- **Teacher**: Can create tasks, view submissions for those tasks, and approve/reject them.
- **Student**: Can view tasks, submit an answer once, and see their own points and submissions.

## Setup Instructions

1. **Database Setup**
   - Ensure you maintain a running PostgreSQL server.
   - You can create a new database `farabikids` via your PostgreSQL admin tool.

2. **Environment Variables**
   - We provided a `.env.example` file.
   - Create a file named `.env` in the root directory and copy the contents from `.env.example`.
   - Update `DATABASE_URL` with your actual Postgres connection string.
   - Update `PAYLOAD_SECRET` to a strong secure string.

3. **Install Dependencies**
   - Run `npm install` (this should be already done locally).

4. **Start the Development Server**
   - Run `npm run dev` (Ensure you add this script to package.json if not present or run `npx ts-node src/server.ts`).
   - We will generate a `dev` script now if it doesn't exist.
   - Payload will auto-sync collections to the PostgreSQL schema and create tables on startup.

5. **First User**
   - Head over to `http://localhost:3000/admin` to set up your first admin user.

## Business Logic
- Upon a student submitting a task, the submission defaults to `pending` status.
- Once a teacher reviews and changes the status to `approved`, the student gets awarded points based on the task constraints. A `BonusTransaction` is automatically recorded via a Payload hook.
