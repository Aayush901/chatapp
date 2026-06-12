import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import { getReceiverSocketId, io } from "../socket/socket.js";

// ======================
// SEND MESSAGE
// ======================
export const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // find or create conversation
    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
      });
    }

    // create message
    const newMessage = new Message({
      senderId,
      receiverId,
      message,
    });

    // encrypt
    if (typeof newMessage.encryptMessage === "function") {
      newMessage.encryptMessage();
    }

    await newMessage.save();

    // add message to conversation
    conversation.messages.push(newMessage._id);

    await Promise.all([conversation.save()]);

    // ======================
    // REALTIME SOCKET FIX
    // ======================

    const receiverSocketId = getReceiverSocketId(receiverId.toString());

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    // ALSO SEND TO SENDER
    const senderSocketId = getReceiverSocketId(senderId.toString());

    if (senderSocketId) {
      io.to(senderSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.log("❌ SendMessage Error:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// ======================
// GET MESSAGES
// ======================
export const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params;
    const senderId = req.user._id;

    const conversation = await Conversation.findOne({
      participants: { $all: [senderId, userToChatId] },
    }).populate("messages");

    if (!conversation) {
      return res.status(200).json([]);
    }

    const messages = conversation.messages.map((msg) => {
      return msg.toObject();
    });

    res.status(200).json(messages);
  } catch (error) {
    console.log("❌ GetMessages Error:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};