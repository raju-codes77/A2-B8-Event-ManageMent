# EventHive – Event & Ticket Booking API

A backend API for managing events, booking tickets, and handling user authentication with role-based access control.

## 🚀 Live API

[https://event-management-server-puce.vercel.app/](https://event-management-server-puce.vercel.app/)

## 🛠️ Technologies

- Node.js
- TypeScript
- Express.js 5
- PostgreSQL
- Native `pg` Driver
- JWT Authentication
- bcryptjs

## ✨ Features

- User registration and login
- JWT-based authentication
- Role-based authorization (Attendee & Organizer)
- Create, update, delete, and search events
- Book and cancel event tickets
- Automatic seat availability and price calculation
- Secure ownership validation
- Centralized error handling

## ⚙️ Installation & Setup

1. Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd YOUR_PROJECT_FOLDER
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory:

```env
PORT=4000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

4. Start the development server:

```bash
npm run dev
```

## 🔐 Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Server port |
| `DATABASE_URL` | PostgreSQL connection URL |
| `JWT_SECRET` | Secret key for JWT |
| `JWT_EXPIRES_IN` | JWT expiration time |

## 📚 API Documentation

**Base URL:** `https://event-management-server-puce.vercel.app/api/v1`

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/signup` | Public |
| POST | `/auth/login` | Public |

### Events

| Method | Endpoint | Access |
|---|---|---|
| POST | `/events` | Organizer |
| GET | `/events` | Public |
| GET | `/events/:id` | Public |
| PATCH | `/events/:id` | Event Owner |
| DELETE | `/events/:id` | Event Owner |

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| POST | `/bookings` | Authenticated |
| GET | `/bookings` | Authenticated |
| PATCH | `/bookings/:id/cancel` | Booking Owner |

**Authentication:** Protected routes require a JWT token in the `Authorization` header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 🎥 Interview Video

[Add your Google Drive or YouTube video link here]

## 👨‍💻 Author

**Yajuddin Raju**

Full Stack Developer

