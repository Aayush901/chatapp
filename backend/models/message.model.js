import mongoose from "mongoose";
import CryptoJS from "crypto-js";

const SECRET_KEY = process.env.AES_SECRET || "myaeskey123";

const messageSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// 🔐 ENCRYPT MESSAGE
messageSchema.methods.encryptMessage = function () {
  if (this.message) {
    this.message = CryptoJS.AES.encrypt(
      this.message,
      SECRET_KEY
    ).toString();
  }
};

// 🔓 DECRYPT MESSAGE (SAFE - NO CRASH)
messageSchema.methods.decryptMessage = function () {
  try {
    if (this.message) {
      const bytes = CryptoJS.AES.decrypt(this.message, SECRET_KEY);
      const decrypted = bytes.toString(CryptoJS.enc.Utf8);

      // fallback if corrupt
      if (!decrypted) return this.message;

      this.message = decrypted;
    }
  } catch (error) {
    return this.message;
  }
};

const Message = mongoose.model("Message", messageSchema);

export default Message;