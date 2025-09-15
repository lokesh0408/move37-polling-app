# Move37 Ventures - Real-Time Polling API

This project is a backend service for a real-time polling application built with Node.js, Express, PostgreSQL, Prisma, and Socket.IO.

## Features

- CRUD operations for Users, Polls, and Votes.
- Real-time vote updates using WebSockets.
- Correctly modeled database schema with one-to-many and many-to-many relationships.
- Password hashing for user security.

## Project Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.x or later)
- [PostgreSQL](https://www.postgresql.org/)
- A code editor like [VS Code](https://code.visualstudio.com/)

### Installation

1.  **Clone the repository:**

    ```bash
    git clone [https://github.com/lokesh0408/move37-polling-app](https://github.com/lokesh0408/move37-polling-app)
    cd move37-polling-app
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root directory and add your PostgreSQL connection URL.

    ```
    DATABASE_URL="postgresql://your_user:your_password@localhost:5432/polling_db"
    ```

4.  **Run database migrations:**
    This will create the necessary tables in your database based on the Prisma schema.
    ```bash
    npx prisma migrate dev --name initial-schema
    ```
5.  **Open Prisma Studio:**
    Open Prisma Studio in a separate terminal.
    ```bash
    npx prisma studio
    ```

### Running the Application

To start the development server with live-reloading:

```bash
npm run dev
```

The server will be running at `http://localhost:3000`.

## API Endpoints

### Users

- **Create User**
  - `POST /api/users`
  - Body: `{ "name": "John Doe", "email": "john@example.com", "password": "securepassword123" }`
- **Get User by ID**
  - `GET /api/users/:id`

### Polls

- **Create Poll**
  - `POST /api/polls`
  - Body: `{ "question": "What is your favorite color?", "creatorId": "user_id_here", "options": ["Red", "Blue", "Green"] }`
- **Get Poll by ID**
  - `GET /api/polls/:id`
  - Returns the poll, its options, and the vote count for each option.

### Votes

- **Submit a Vote**
  - `POST /api/polls/:pollId/vote`
  - Body: `{ "userId": "voter_user_id", "optionId": "poll_option_id" }`

## WebSocket Events

The WebSocket server handles real-time updates for poll results.

- **`joinPoll` (Client to Server)**
  - A client should emit this event after connecting to receive live updates for a specific poll.
  - Payload: `pollId` (string)
- **`updateVotes` (Server to Client)**
  - The server broadcasts this event to all clients in a poll's room whenever a new vote is cast.
  - Payload: An array of option objects with updated vote counts.
  - Example Payload: `[{ "id": "option_id_1", "text": "Red", "voteCount": 5 }, { "id": "option_id_2", "text": "Blue", "voteCount": 11 }]`

## Testing

### Users

- **Create User**
  - `POST /api/users`
  - Body: `{ "name": "Alice Creator", "email": "alice@example.com", "password": "password123" }`
- **Duplicate User (Error Case)**
  - `POST /api/users`
  - Body: `{ "name": "Alice Again", "email": "alice@example.com", "password": "password123" }`
  - Returns `409 Conflict` if email already exists.

### Polls

- **Create Poll**
  - `POST /api/polls`
  - Body: `{ "question": "Which backend framework is best for Node.js?", "creatorId": "user_id_here", "options": ["Express.js", "Fastify", "Koa.js"] }`
- **Get Poll by ID**
  - `GET /api/polls/:id`
  - Returns the poll, its options, and the vote count for each option.
- **Invalid Poll (Error Case)**
  - `POST /api/polls`
  - Body: `{ "creatorId": "user_id_here", "options": ["OnlyOneOption"] }`
  - Returns `400 Bad Request` if question is missing or less than two options.

### Votes

- **Submit Vote**
  - `POST /api/polls/:pollId/vote`
  - Body: `{ "userId": "voter_user_id", "optionId": "poll_option_id" }`
- **Duplicate Vote (Error Case)**
  - `POST /api/polls/:pollId/vote`
  - Same user voting again for same option.
  - Returns `409 Conflict`.

### WebSockets

- **Connect**
  - `http://localhost:3000` or `ws://localhost:3000`
- **Join Poll Room**
  - Event: `joinPoll`
  - Payload: `"pollId_here"`
- **Receive Updates**
  - Event: `updateVotes`
  - Payload Example: `[{ "id": "option_id_1", "text": "Express.js", "voteCount": 2 }, { "id": "option_id_2", "text": "Fastify", "voteCount": 1 }]`

### Database Verification

- Run `npx prisma studio` in a separate terminal.
- Check `User`, `Poll`, `PollOption`, and `Vote` tables update after each operation.

---
