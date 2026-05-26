import * as React from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { Message as MessageType } from "../types";
import { StreamingCursor } from "./StreamingCursor";

marked.use({ breaks: true, gfm: true });

export const Message: React.FC<{ message: MessageType }> = ({ message }) => {
  const isUser = message.role === "user";
  const html = isUser
    ? null
    : DOMPurify.sanitize(marked.parse(message.content || "") as string);

  return (
    <div className={`msg msg-${message.role}`}>
      <div className="msg-content">
        {isUser ? (
          <p>{message.content}</p>
        ) : (
          <>
            <div className="msg-markdown" dangerouslySetInnerHTML={{ __html: html! }} />
            {message.streaming && <StreamingCursor />}
          </>
        )}
      </div>
    </div>
  );
};
