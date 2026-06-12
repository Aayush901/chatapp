import useGetMessages from "../../hooks/useGetMessages";
import useListenMessages from "../../hooks/useListenMessages";
import { useRef, useEffect } from "react";
import Message from "./Message";
import MessageSkeleton from "../skeletons/MessageSkeleton";

// 🔥 FIXED IMPORT PATH (IMPORTANT)
import { decryptMessage } from "../../utils/decrypt";

const Messages = () => {
  const { messages, loading } = useGetMessages();

  useListenMessages();

  const lastMessageRef = useRef();

  useEffect(() => {
    setTimeout(() => {
      lastMessageRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, [messages]);

  return (
    <div className="px-4 flex-1 overflow-auto">
      {!loading &&
        messages.length > 0 &&
        messages.map((message, index) => (
          <div
            key={message._id || index}
            ref={index === messages.length - 1 ? lastMessageRef : null}
          >
            <Message
              message={{
                ...message,
                message: decryptMessage(message.message),
              }}
            />
          </div>
        ))}

      {loading &&
        [...Array(3)].map((_, idx) => (
          <MessageSkeleton key={idx} />
        ))}

      {!loading && messages.length === 0 && (
        <p className="text-center">Send a message to start the conversation</p>
      )}
    </div>
  );
};

export default Messages;