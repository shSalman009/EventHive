# EventHive API

EventHive is a RESTful event and ticket booking API built with Express, TypeScript, PostgreSQL, Zod, and JWT authentication. Organizers can create and manage events, while attendees and organizers can book tickets and manage their bookings.

## Live Deployment

- **API:** https://eventhive-api-pink.vercel.app/
- **Repository:** https://github.com/shSalman009/EventHive

## Interview Video

> **Interview video link:** https://drive.google.com/file/d/1ondti3YveOqm2HwP5ok36NZ6QORZIrI8/view?usp=sharing

## Features

- User signup and login with bcrypt password hashing
- JWT bearer authentication and role-based authorization
- Organizer event creation, updates, and deletion
- Public event listing and detail retrieval
- Event search by title or description
- Ticket booking with seat and availability validation
- Booking cancellation with automatic seat restoration
- PostgreSQL transactions for booking and cancellation operations
- Zod request validation and centralized error responses

## Tech Stack

- Node.js 22.x or 24.x
- Express 5
- TypeScript with strict mode
- PostgreSQL with native `pg`
- Zod
- JSON Web Tokens (JWT)
- bcryptjs

## Getting Started

### Prerequisites

- Node.js 22 or 24
- npm
- A PostgreSQL database

### Installation

```bash
git clone https://github.com/shSalman009/EventHive.git
cd EventHive
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
DATABASE_URL=postgresql://username:password@host:5432/database_name
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
```

A ready-to-copy template is available in [`.env.example`](.env.example).

### Run Locally

```bash
npm run dev
```

The server starts on `http://localhost:3000` by default.

### Build and Start

```bash
npm run build
npm start
```

The build output is written to `dist/`, and `npm start` runs `dist/server.js`.

## Authentication

Protected endpoints require a JWT in the Authorization header:

```http
Authorization: Bearer <token>
```

The login response contains `token` and `user` fields. Send the token with every protected request.

## API Base URL

- **Local:** `http://localhost:3000/api/v1`
- **Production:** `https://eventhive-api-pink.vercel.app/api/v1`

## API Endpoints

### Root

| Method | Endpoint | Access | Description                    |
| ------ | -------- | ------ | ------------------------------ |
| `GET`  | `/`      | Public | Welcome/server status response |

### Authentication

| Method | Endpoint              | Access | Description                       |
| ------ | --------------------- | ------ | --------------------------------- |
| `POST` | `/api/v1/auth/signup` | Public | Register an attendee or organizer |
| `POST` | `/api/v1/auth/login`  | Public | Login and receive a JWT           |

#### Signup

```http
POST /api/v1/auth/signup
Content-Type: application/json
```

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "securePassword",
  "role": "attendee"
}
```

`role` must be `attendee` or `organizer`.

#### Login

```http
POST /api/v1/auth/login
Content-Type: application/json
```

```json
{
  "email": "jane@example.com",
  "password": "securePassword"
}
```

Example response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "attendee"
    }
  }
}
```

### Events

| Method   | Endpoint             | Access    | Description                                |
| -------- | -------------------- | --------- | ------------------------------------------ |
| `POST`   | `/api/v1/events`     | Organizer | Create an event                            |
| `GET`    | `/api/v1/events`     | Public    | Get all events; optionally search          |
| `GET`    | `/api/v1/events/:id` | Public    | Get event details                          |
| `PATCH`  | `/api/v1/events/:id` | Organizer | Update an event owned by the organizer     |
| `DELETE` | `/api/v1/events/:id` | Organizer | Delete an event without confirmed bookings |

#### Create Event

```http
POST /api/v1/events
Authorization: Bearer <organizer_token>
Content-Type: application/json
```

```json
{
  "title": "Tech Conference 2026",
  "description": "A full-day conference for developers.",
  "category": "Technology",
  "date": "2026-12-20T10:00:00.000Z",
  "location": "Dhaka Convention Center",
  "total_seats": 150,
  "price": 25.5
}
```

Creating an event sets `available_seats` equal to `total_seats`.

#### Get All Events

```http
GET /api/v1/events
```

Optional search:

```http
GET /api/v1/events?search=technology
```

The search is case-insensitive and checks event titles and descriptions.

#### Get Event by ID

```http
GET /api/v1/events/:id
```

The response includes organizer details containing `id`, `name`, and `email`.

#### Update Event

```http
PATCH /api/v1/events/:id
Authorization: Bearer <organizer_token>
Content-Type: application/json
```

At least one field is required. All fields are optional for updates:

```json
{
  "title": "Updated Tech Conference",
  "description": "Updated conference information",
  "category": "Technology",
  "date": "2026-12-21T10:00:00.000Z",
  "location": "New Convention Center",
  "total_seats": 200,
  "price": 30
}
```

If `total_seats` is changed, it cannot be lower than the number of confirmed tickets already sold.

#### Delete Event

```http
DELETE /api/v1/events/:id
Authorization: Bearer <organizer_token>
```

The event cannot be deleted while it has confirmed bookings.

### Bookings

| Method  | Endpoint                      | Access                | Description                           |
| ------- | ----------------------------- | --------------------- | ------------------------------------- |
| `POST`  | `/api/v1/bookings`            | Attendee or Organizer | Create a booking                      |
| `GET`   | `/api/v1/bookings`            | Attendee or Organizer | Get the authenticated user's bookings |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Attendee or Organizer | Cancel a booking and restore seats    |

#### Create Booking

```http
POST /api/v1/bookings
Authorization: Bearer <attendee_or_organizer_token>
Content-Type: application/json
```

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Bookings are rejected when:

- the event does not exist
- the event date has passed
- the requested tickets exceed available seats
- an organizer attempts to book their own event

#### Get User Bookings

```http
GET /api/v1/bookings
Authorization: Bearer <attendee_or_organizer_token>
```

#### Cancel Booking

```http
PATCH /api/v1/bookings/:id/cancel
Authorization: Bearer <attendee_or_organizer_token>
```

A booking can only be cancelled by its owner and only before the event date. Cancelling changes the booking status to `cancelled` and restores its tickets to available seats.

## Validation Rules

| Field                                          | Rule                                          |
| ---------------------------------------------- | --------------------------------------------- |
| `name`                                         | Required, non-empty string                    |
| `email`                                        | Required, valid email address                 |
| `password`                                     | Signup: minimum 4 characters; login: required |
| `role`                                         | `attendee` or `organizer`                     |
| `title`, `description`, `category`, `location` | Required, non-empty strings                   |
| `date`                                         | Required valid parseable date string          |
| `total_seats`                                  | Positive integer                              |
| `price`                                        | Number greater than or equal to 0             |
| `event_id`                                     | Positive integer                              |
| `tickets_booked`                               | Positive integer                              |

## HTTP Status Codes

| Status | Meaning                                     |
| ------ | ------------------------------------------- |
| `200`  | Request succeeded                           |
| `201`  | Resource created successfully               |
| `400`  | Invalid request or business-rule violation  |
| `401`  | Missing, invalid, or expired authentication |
| `403`  | Authenticated but not permitted             |
| `404`  | Resource or route not found                 |
| `409`  | Resource state conflict                     |
| `500`  | Internal server error                       |

## Database Tables

The server automatically creates these PostgreSQL tables when it starts:

- `users`
- `events`
- `bookings`

## Project Structure

```text
src/
├── app.ts
├── server.ts
├── config/
│   ├── db.ts
│   └── env.ts
├── middleware/
│   ├── auth.middleware.ts
│   ├── error.middleware.ts
│   ├── index.d.ts
│   └── validate.middleware.ts
├── modules/
│   ├── auth/
│   ├── booking/
│   └── event/
├── types/
└── utils/
```
