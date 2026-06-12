import CryptoJS from "crypto-js";

const SECRET_KEY = "myaeskey123";

export const decryptMessage = (text) => {
  try {
    const bytes = CryptoJS.AES.decrypt(text, SECRET_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    return decrypted || text;
  } catch {
    return text;
  }
};