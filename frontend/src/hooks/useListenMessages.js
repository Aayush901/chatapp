import { useSocketContext } from "../context/SocketContext";
import useConversation from "../zustand/useConversation";
import { useEffect } from "react";
import notificationSound from "../assets/sounds/notification.mp3";

const useListenMessages = () => {
  const { socket } = useSocketContext();
  const { messages, setMessages } = useConversation();

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage) => {

      // SOUND
      const sound = new Audio(notificationSound);
      sound.volume = 0.5;

      sound.play().catch((err) => {
        console.log("Sound blocked:", err);
      });

      // UPDATE MESSAGES
      setMessages([...messages, newMessage]);
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [socket, messages, setMessages]);
};

export default useListenMessages;