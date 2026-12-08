# Let's Connect

**Let's Connect** is a full-stack travel companion matching platform where solo travelers post itineraries, discover upcoming trips, request to join compatible groups, coordinate in real-time group chats, and leave co-traveler reviews to build trust.

## Architecture

Decoupled client-server monorepo:

- **Frontend (`frontend/`)**: Vite + React 19 + Tailwind CSS v4 (`@tailwindcss/forms`) + React Router + Socket.IO Client. Built with a clean editorial aesthetic, logical CSS utilities (`ps-`, `me-`, `start-`, `end-`), and accessible keyboard/screen-reader patterns.
- **Backend (`backend/`)**: Node.js + Express + Socket.IO + MongoDB / Mongoose. Includes JWT authentication, bcrypt password hashing, rate limiting, compound indexes for duplicate prevention, and Mongoose post-hooks for rating aggregation.

## Local Development

1. **Install dependencies**

   ```bash
   npm run install-all
   ```

2. **Configure environment files**

   Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`.

3. **Seed sample trips & travelers**

   Ensure MongoDB is running locally (or set `MONGODB_URI` in `backend/.env` to your MongoDB Atlas connection string), then run:

   ```bash
   npm run seed
   ```

4. **Start both servers**

   ```bash
   npm run dev
   ```

   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

## Production Deployment

- **Backend (Render)**: Root directory `backend`, build `npm install`, start `npm start`, configure `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`.
- **Frontend (Vercel)**: Root directory `frontend`, framework preset `Vite`, build `npm run build`, output `dist`, configure `VITE_API_URL`. SPA fallback routing is configured in `frontend/vercel.json`.
