import express from "express";
import userRoutes from "./routes/userRoutes.js";
import pollRoutes from "./routes/pollRoutes.js";

const app = express();

// Middlewares
app.use(express.json()); // To parse JSON bodies

// Function to attach io to the request
const attachIo = (io) => (req, res, next) => {
  req.io = io;
  next();
};

export const configureApp = (io) => {
  // Make io available in routes
  app.use(attachIo(io));

  // Routes
  app.use("/api/users", userRoutes);
  app.use("/api/polls", pollRoutes);

  // Basic error handling
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send("Something broke!");
  });

  return app;
};
