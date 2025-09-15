import http from "http";
import { Server } from "socket.io";
import { configureApp } from "./app.js";
import "dotenv/config";

const PORT = process.env.PORT || 3000;

const server = http.createServer(); // Create a raw http server
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for simplicity in this challenge
    methods: ["GET", "POST"],
  },
});

const app = configureApp(io);
server.on("request", app); // Attach express app to the server

// WebSocket Logic
io.on("connection", (socket) => {
  console.log(`A user connected: ${socket.id}`);

  // Client joins a room for a specific poll
  socket.on("joinPoll", (pollId) => {
    socket.join(pollId);
    console.log(`User ${socket.id} joined poll room: ${pollId}`);
  });

  // Client leaves a room
  socket.on("leavePoll", (pollId) => {
    socket.leave(pollId);
    console.log(`User ${socket.id} left poll room: ${pollId}`);
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
