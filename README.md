# EventHive – Event & Ticket Booking Platform

A modular, production-ready backend API for managing community events, ticket reservations with real-time seat inventory, and role-based access control.

**Live Deployment:** [https://eventhive-dun.vercel.app](https://eventhive-dun.vercel.app)

---

## 🛠️ Tech Stack

- **Runtime & Language:** Node.js, TypeScript (Strict Mode)
- **Framework:** Express.js 5.x
- **Database:** PostgreSQL (`pg` Pool with parameterized raw SQL queries)
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `cors`
- **Error Handling:** Centralized error-handling middleware with custom `AppError`

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd A-2
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory based on `.env.example`:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
```

### 4. Run the server

```bash
# Development
npm run dev

# Build & Production
npm run build
npm start
```

---

## 🎤 Technical Interview Video

- **Topic 1:** `Database Connection Pooling`
- **Topic 2:** `Centralized Error Handling`
- **Video Link:** https://drive.google.com/drive/folders/1uuA4nK1-FYawgkFE-GVSwDa95Bj6ilUA?usp=sharing

---

## 🌐 API Endpoints

Base URL: `https://eventhive-dun.vercel.app/api/v1`

### Authentication

| Method | Endpoint       | Access | Description                                     |
| :----- | :------------- | :----- | :---------------------------------------------- |
| `POST` | `/auth/signup` | Public | Register a new user (`attendee` or `organizer`) |
| `POST` | `/auth/login`  | Public | Authenticate user and return JWT token          |

### Events

| Method   | Endpoint      | Access            | Description                                        |
| :------- | :------------ | :---------------- | :------------------------------------------------- |
| `POST`   | `/events`     | Organizer         | Create a new event                                 |
| `GET`    | `/events`     | Public            | Get all events (supports `?search=` query)         |
| `GET`    | `/events/:id` | Public            | Get single event details with organizer info       |
| `PATCH`  | `/events/:id` | Organizer (Owner) | Update event details & recalculate seats           |
| `DELETE` | `/events/:id` | Organizer (Owner) | Delete event (blocked if confirmed bookings exist) |

### Bookings

| Method  | Endpoint               | Access                | Description                                  |
| :------ | :--------------------- | :-------------------- | :------------------------------------------- |
| `POST`  | `/bookings`            | Authenticated         | Book tickets for an event                    |
| `GET`   | `/bookings`            | Authenticated         | Get logged-in user's bookings (newest first) |
| `PATCH` | `/bookings/:id/cancel` | Authenticated (Owner) | Cancel a booking and restore available seats |
