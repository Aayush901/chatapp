import { createContext, useContext, useState, useEffect } from "react";
import { useAuthContext } from "./AuthContext";
import io from "socket.io-client";

const SocketContext = createContext();

export const useSocketContext = () => {
  return useContext(SocketContext);
};

export const SocketContextProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const { authUser } = useAuthContext();

  useEffect(() => {
    if (authUser) {
      // LOCAL BACKEND SOCKET CONNECTION
      const newSocket = io("http://localhost:5000", {
        query: {
          userId: authUser._id,
        },
        transports: ["websocket"],
      });

      setSocket(newSocket);

      // ONLINE USERS
      newSocket.on("getOnlineUsers", (users) => {
        setOnlineUsers(users);
      });

      // CONNECT SUCCESS
      newSocket.on("connect", () => {
        console.log("✅ Socket Connected:", newSocket.id);
      });

      // DISCONNECT
      newSocket.on("disconnect", () => {
        console.log("❌ Socket Disconnected");
      });

      return () => {
        newSocket.close();
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [authUser]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};