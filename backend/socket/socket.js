import express from "express";
import { Server } from "socket.io";
import http from "http";

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// STORE ONLINE USERS
const userSocketMap = {};

// GET RECEIVER SOCKET ID
export const getReceiverSocketId = (receiverId) => {
  return userSocketMap[receiverId];
};

io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  const userId = socket.handshake.query.userId;

  // SAVE USER SOCKET
  if (userId && userId !== "undefined") {
    userSocketMap[userId] = socket.id;
  }

  // SEND ONLINE USERS
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // RECEIVE MESSAGE
  socket.on("sendMessage", (data) => {
    const receiverSocketId = getReceiverSocketId(
      data.receiverId
    );

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", data);
    }
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);

    if (userId) {
      delete userSocketMap[userId];
    }

    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { app, io, server };