# 🌍 Let's Connect

**Full-Stack Travel Companion Matching & Real-Time Trip Coordination Platform**

Let's Connect is a modern, human-crafted travel community platform where solo travelers publish itineraries, discover upcoming routes across India, send join requests, coordinate logistics in real-time group chats, and leave verified co-traveler reviews to build trust.

---

## 📌 Project Overview

Solo travel often comes with high shared vehicle/stay costs and safety uncertainty on remote routes. **Let's Connect** removes that friction by bringing together trip discovery, capacity-aware join requests, members-only Socket.IO group chat, and peer-reviewed traveler profiles in one decoupled full-stack monorepo.

### Key Highlights

- **Editorial, Human-Crafted UI**: Built with Tailwind CSS v4 + `@tailwindcss/forms`, logical RTL-friendly CSS utilities (`ms-auto`, `ps-`, `start-2`, `end-0.5`, `rtl:rotate-180`), skip-to-content accessibility, and keyboard-navigable menus.
- **Smart Trip Discovery**: Filter trips by travel style, best season (`3-season`, `4-season`, `All-season`), group size, and `INR (₹)` budget range with live server-computed facet counts and pagination.
- **Duplicate-Safe Join Workflow**: MongoDB compound unique indexes prevent duplicate join requests and duplicate co-traveler reviews; trip capacity automatically flips status to `full` on validation.
- **Members-Only Real-Time Chat**: Authenticated Socket.IO chat rooms (`trip:<tripId>`) unlock automatically once an organizer accepts a traveler's request.
- **Zero-Config Dev Fallback**: Connects seamlessly to MongoDB Atlas (or local MongoDB) and falls back to an auto-seeded embedded `MongoMemoryServer` in development if no local MongoDB instance is running.

---

## 🎨 Core Features

### 🧭 Trip Discovery & Faceted Filtering
- Full-text & regex search across titles, destinations, summaries, and tags.
- Multi-facet filtering (`category`, `season`, `groupSize`, `minBudget` / `maxBudget` in `INR ₹`) with live counts returned from the backend.
- Clean sorting (`Most popular`, `Soonest departure`, `Budget: low to high`, `Budget: high to low`, `Newest`) and accessible pagination.

### 🤝 Join Requests & Organizer Dashboard
- Travelers attach a short intro message when requesting to join a trip.
- Organizers review incoming requests from `TripDetailPage` or `MyTripsPage` (`Accept` / `Decline`), with a live pending counter badge in the header navbar.
- Accepting a request adds the traveler to `trip.members` and updates remaining spots automatically.

### 💬 Real-Time Group Chat (`Socket.IO`)
- JWT-authenticated WebSocket handshake (`socket.handshake.auth.token`).
- Room membership authorization checks `trip.members` on both `join_trip_room` and `send_message`.
- Live typing indicators (`typing` / `stop_typing`), optimistic/REST fallback persistence, and scrollable message history.

### ⭐ Verified Co-Traveler Reviews & Rating Aggregation
- Only confirmed companions who shared the same trip can review one another.
- Mongoose `post('save')` and `post('findOneAndDelete')` hooks run an aggregation pipeline to update `ratingAverage` and `ratingCount` on the reviewed `User` document automatically.

### 👤 Traveler Profiles & Avatar Upload
- Registration and Edit Profile support local profile photo upload (automatically center-cropped & resized in-browser to a lightweight `256x256` JPEG via Canvas) or external image URLs.
- Public traveler profiles showcase bio, travel style, organized trips, and co-traveler reviews.

### 🌓 Dual Theme Support (Light & Dark Mode)
- Class-based Tailwind CSS v4 dark mode (`@custom-variant dark`) persisted in browser `localStorage` (`lets_connect_theme`).
- Inline anti-FOUC bootstrap script in `index.html` respects system `prefers-color-scheme` on first visit.
- One-click Sun/Moon toggle in the global navbar.

---

## 📁 Project Structure

```text
Let's - Connect/
├── .gitignore                      # Excludes .env files, node_modules, and build artifacts
├── package.json                    # Root monorepo coordinator scripts (install-all, dev, seed, test, build)
├── package-lock.json               # Root lockfile
├── README.md                       # Detailed project documentation
├── backend/                        # Node.js + Express + Socket.IO + Mongoose API
│   ├── .env.example                # Backend environment template
│   ├── app.js                      # Express app setup (Helmet, CORS, rate limiters, API routes)
│   ├── server.js                   # HTTP server bootstrap + Socket.IO registration
│   ├── package.json                # Backend dependencies & scripts
│   ├── config/
│   │   └── db.js                   # MongoDB connection with dev MongoMemoryServer fallback
│   ├── controllers/
│   │   ├── authController.js       # Register, login, profile get/update, public user profile
│   │   ├── tripController.js       # Trip CRUD, faceted search/filter/sort, my trips
│   │   ├── requestController.js    # Join requests, accept/reject, withdraw, inbox counts
│   │   ├── messageController.js    # Trip chat history & REST message fallback
│   │   └── reviewController.js     # Co-traveler reviews creation & lookup
│   ├── middleware/
│   │   ├── auth.js                 # JWT signing, protect, and optionalAuth interceptors
│   │   ├── errorHandler.js         # Centralized 404 & Mongoose/JWT error formatter
│   │   └── rateLimiter.js          # General API and auth endpoint rate limiters
│   ├── models/
│   │   ├── User.js                 # User schema with bcryptjs pre-save password hashing
│   │   ├── Trip.js                 # Trip schema with durationDays & capacity validation hooks
│   │   ├── JoinRequest.js          # JoinRequest schema with { trip, requester } unique index
│   │   ├── Message.js              # Chat message schema indexed by { trip, createdAt }
│   │   └── Review.js               # Review schema with rating aggregation post-hooks
│   ├── routes/                     # Express REST route mappings
│   ├── sockets/
│   │   └── chatSocket.js           # Socket.IO JWT auth, room authorization & chat events
│   ├── tests/
│   │   └── core.test.js            # Node test runner suite for models, indexes & JWT auth
│   └── utils/
│       └── seed.js                 # Indian destinations seed script with verified photography
└── frontend/                       # Vite + React 19 + Tailwind CSS v4 SPA
    ├── .env.example                # Frontend environment template
    ├── index.html                  # HTML entry point with favicon & dark-mode init script
    ├── package.json                # Frontend dependencies & scripts
    ├── vercel.json                 # Vercel SPA fallback rewrite configuration
    ├── vite.config.js              # Vite bundler & /api + /socket.io dev proxy
    ├── public/
    │   └── favicon.svg             # Let's Connect emerald mountain badge favicon
    └── src/
        ├── App.jsx                 # ThemeProvider, AuthProvider, SocketProvider & Router
        ├── index.css               # Tailwind CSS v4, @tailwindcss/forms & dark variant
        ├── main.jsx                # React 19 DOM mounting entry point
        ├── components/             # Reusable UI components
        │   ├── AvatarPicker.jsx    # Client-side avatar upload & URL picker
        │   ├── ChatBox.jsx         # Real-time Socket.IO group chat panel
        │   ├── FilterSidebar.jsx   # Sort, style, season, group size & INR budget filters
        │   ├── Footer.jsx          # Accessible 4-column editorial footer
        │   ├── Navbar.jsx          # Header, theme toggle, search bar, inbox badge & mobile nav
        │   ├── ReviewSection.jsx   # Co-traveler review form & list
        │   └── TripCard.jsx        # Accessible collection card with spots-left badges
        ├── context/
        │   ├── AuthContext.jsx     # JWT persistence, profile state & inbox badge counter
        │   ├── SocketContext.jsx   # Authenticated Socket.IO client lifecycle
        │   └── ThemeContext.jsx    # Light/Dark mode manager synced with localStorage
        ├── lib/
        │   ├── api.js              # Fetch wrapper with Bearer token injection
        │   ├── format.js           # INR (₹) currency formatter & season display labels
        │   └── image.js            # Canvas-based square avatar resizer
        └── pages/                  # Route views
            ├── HomePage.jsx        # Trip collection grid & filter workspace
            ├── TripDetailPage.jsx  # Itinerary, companions, join requests, chat & reviews
            ├── CreateTripPage.jsx  # Trip & day-by-day itinerary publisher
            ├── MyTripsPage.jsx     # Organizer & traveler dashboard
            ├── ProfilePage.jsx     # Own & public traveler profile + reviews
            ├── LoginPage.jsx       # Email/password sign-in page
            ├── RegisterPage.jsx    # Traveler sign-up with photo upload
            ├── GuidesPage.jsx      # Safety & cost-splitting field guides
            └── AboutPage.jsx       # Platform overview, privacy & terms
```

---

## 🏗️ Architecture & Data Flow

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Client Browser (Vite + React 19 + Tailwind CSS v4)                         │
│ ┌──────────────────────────────┐  ┌──────────────────────────────────────┐ │
│ │ Pages & Filter UI            │  │ Context Providers                    │ │
│ │ • HomePage / TripDetailPage  │  │ • AuthContext   • ThemeContext       │ │
│ │ • ChatBox  / ReviewSection   │  │ • SocketContext (JWT Handshake)      │ │
│ └──────────────┬───────────────┘  └──────────────────┬───────────────────┘ │
│                │ REST (fetch + Bearer JWT)           │ WebSocket / Polling │
└────────────────┼─────────────────────────────────────┼─────────────────────┘
                 ▼                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ Node.js + Express Backend (Port 5000)                                      │
│ ┌───────────────────────────────────┐  ┌─────────────────────────────────┐ │
│ │ REST API Layer                    │  │ Socket.IO Collaboration Server  │ │
│ │ • Helmet, CORS & Rate Limiters    │  │ • JWT Handshake Middleware      │ │
│ │ • JWT Auth Middleware             │  │ • Membership Verification       │ │
│ │ • Route Controllers               │  │ • trip:<tripId> Rooms & Typing  │ │
│ └──────────────────┬────────────────┘  └────────────────┬────────────────┘ │
└────────────────────┼────────────────────────────────────┼──────────────────┘
                     │ Mongoose 8 ODM (Indexes & Hooks)   │
                     ▼                                    ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ MongoDB Atlas / Local MongoDB (`letsconnect` database)                     │
│ • users   • trips   • joinrequests (unique)   • messages   • reviews (agg) │
└────────────────────────────────────────────────────────────────────────────┘
```

### Request & Real-Time Chat Lifecycle

1. **Discover**: Visitor filters trips on `HomePage.jsx`; `GET /api/trips` returns paginated trips plus live category, season, and group-size facet counts.
2. **Request to Join**: Authenticated traveler submits an intro message via `POST /api/requests/trip/:tripId` (guarded by compound unique index `{ trip: 1, requester: 1 }`).
3. **Approve**: Trip organizer accepts via `PATCH /api/requests/:requestId`, adding the requester to `trip.members` and updating status to `full` when capacity is reached.
4. **Live Chat**: Confirmed members connect to Socket.IO with their JWT, join `trip:<tripId>` via `join_trip_room`, and exchange real-time messages persisted to MongoDB.
5. **Review**: Co-travelers rate one another via `POST /api/reviews`; Mongoose post-hooks automatically recalculate `ratingAverage` and `ratingCount` on the `User` profile.

---

## 🔌 REST API & Socket Events Reference

### Core REST Endpoints

| Resource | Method & Path | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| Health | `GET /api/health` | Public | API status check |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | Public | Register (with optional avatar) & JWT login |
| Profile | `GET/PUT /api/auth/me`, `GET /api/auth/users/:id` | JWT / Public | View/edit own profile & view public traveler profile |
| Trips | `GET /api/trips`, `GET /api/trips/:id` | Public / Optional | Faceted trip search, filtering, sorting & details |
| Manage Trips | `GET /api/trips/mine`, `POST /api/trips`, `PUT/DELETE /api/trips/:id` | JWT | Create, edit, delete & list user's trips |
| Join Requests | `POST /api/requests/trip/:tripId`, `PATCH /api/requests/:requestId` | JWT | Submit, review (`accept`/`reject`), or withdraw requests |
| Messages | `GET/POST /api/messages/trip/:tripId` | JWT (Members) | Load chat history & REST send fallback |
| Reviews | `POST /api/reviews`, `GET /api/reviews/trip/:tripId` | JWT / Public | Post co-traveler reviews & fetch trip/user reviews |

### Socket.IO Events (`backend/sockets/chatSocket.js`)

| Event Name | Direction | Payload | Purpose |
| :--- | :--- | :--- | :--- |
| `join_trip_room` | Client ➔ Server | `{ tripId }` | Verifies trip membership and joins `trip:<tripId>` room |
| `send_message` | Client ➔ Server | `{ tripId, text }` | Persists message to MongoDB and broadcasts to room |
| `new_message` | Server ➔ Client | `PopulatedMessage` | Delivers incoming chat message to all connected room members |
| `typing` / `stop_typing` | Client ➔ Server | `{ tripId }` | Relays typing state to other room members |
| `user_typing` / `user_stop_typing` | Server ➔ Client | `{ userId, name }` | Updates typing indicator in `ChatBox.jsx` |
| `leave_trip_room` | Client ➔ Server | `{ tripId }` | Leaves the trip chat room on unmount |

---

## 🛠️ Tech Stack & Dependencies

### Frontend (`frontend/`)
- **React 19**: UI rendering and Context state management (`AuthContext`, `SocketContext`, `ThemeContext`)
- **Vite 6**: Fast dev server, HMR, and `/api` + `/socket.io` dev proxy
- **Tailwind CSS v4** & **`@tailwindcss/forms`**: Editorial utility styling and class-based dark mode
- **React Router DOM 7**: Client-side routing across Explore, Trip Detail, Create Trip, My Trips, Profile, Guides, and About
- **Socket.IO Client 4**: Real-time bidirectional trip chat

### Backend (`backend/`)
- **Node.js** (ES Modules) & **Express 4**: REST API server
- **Socket.IO 4**: Authenticated real-time group chat rooms
- **MongoDB Atlas & Mongoose 8**: Persistence, compound unique indexes, and aggregation hooks
- **Security & Auth**: `jsonwebtoken` (JWT), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`

---

## ⚡ Quick Start & Installation

### Prerequisites
- **Node.js**: `v18.0.0` or higher (tested on `v24.16.0`)
- **npm**: `v9.0.0` or higher
- **MongoDB**: Local MongoDB or a free MongoDB Atlas URI *(optional in development — falls back to embedded `MongoMemoryServer` automatically if local MongoDB is not running)*

### 1. Clone the Repository

```bash
git clone https://github.com/OmVikramSingh07/Let-s---connect-.git
cd "Let-s---connect-"
```

### 2. Install All Dependencies

```bash
npm run install-all
```

### 3. Configure Environment Variables

Create `backend/.env` (from `backend/.env.example`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/letsconnect?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173
```

Create `frontend/.env` (from `frontend/.env.example`):

```env
VITE_API_URL=http://localhost:5000
```

### 4. Seed Indian Travel Destinations (Optional)

```bash
npm run seed
```

### 5. Run Development Mode

```bash
npm run dev
```

- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000`

### 6. Run Tests

```bash
npm test
```

---

## 🚀 Production Build & Deployment

### Backend (Render)
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Environment Variables**: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`

### Frontend (Vercel)
- **Root Directory**: `frontend`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**: `VITE_API_URL` (your deployed backend URL)
- SPA routing fallback is pre-configured in `frontend/vercel.json`.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to open an issue or submit a pull request on GitHub.

## 📜 License

This project is open source and available under the MIT License.

---

Built with ❤️ for solo travelers looking to share routes, split costs, and travel safer together.
