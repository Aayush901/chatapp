import path from "path";
import dotenv from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";

import { app, server } from "./socket/socket.js";
import authRoutes from "./routes/auth.routes.js";
import messageRoutes from "./routes/message.routes.js";
import userRoutes from "./routes/user.routes.js";
import connectToMongoDB from "./db/connectToMongoDB.js";

// ======================
// LOAD ENV VARIABLES
// ======================
dotenv.config({ path: "./backend/.env" });

// ======================
// CHECK ENV VARIABLES
// ======================
console.log("Mongo URI:", process.env.MONGO_URI);

// ======================
// APP CONFIG
// ======================
const PORT = process.env.PORT || 5000;

const __dirname = path.resolve();

// ======================
// MIDDLEWARES
// ======================
app.use(express.json());
app.use(cookieParser());

// ======================
// API ROUTES
// ======================
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);

// ======================
// FRONTEND STATIC FILES
// ======================
app.use(express.static(path.join(__dirname, "frontend/dist")));

// ======================
// REACT ROUTE
// ======================
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "dist", "index.html"));
});

// ======================
// START SERVER
// ======================
server.listen(PORT, async () => {
  try {
    await connectToMongoDB();

    console.log("✅ MongoDB Connected");
    console.log(`🚀 Server Running on port ${PORT}`);
  } catch (error) {
    console.log("❌ Error connecting to MongoDB");
    console.log(error.message);
  }
});