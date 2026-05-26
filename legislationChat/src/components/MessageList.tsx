import * as React from "react";
import { useEffect, useRef } from "react";
import { Message as MessageType } from "../types";
import { Message } from "./Message";

export const MessageList: React.FC<{ messages: MessageType[] }> = ({ messages }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  return (
    <div className="msg-list" ref={scrollRef}>
      <div className="msg-list-inner">
        {messages.map(m => <Message key={m.id} message={m} />)}
      </div>
    </div>
  );
};
