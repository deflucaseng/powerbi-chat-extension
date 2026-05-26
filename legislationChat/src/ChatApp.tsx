import * as React from "react";
import { useEffect, useRef, useState, useCallback } from "react";
import powerbi from "powerbi-visuals-api";
import { MessageList } from "./components/MessageList";
import { InputBar } from "./components/InputBar";
import { Message, ChatState } from "./types";
import { streamClaude } from "./api/claude";
import { VisualSettings } from "./settings";

interface Props {
  host: powerbi.extensibility.visual.IVisualHost;
  settings: VisualSettings;
  width: number;
  height: number;
  persistedState: string | null;
  onPersist: (serialized: string) => void;
}

export const ChatApp: React.FC<Props> = ({ settings, width, height, persistedState, onPersist }) => {
  const [messages, setMessages] = useState<Message[]>(() => {
    if (!persistedState) return [];
    try {
      return (JSON.parse(persistedState) as ChatState).messages;
    } catch {
      return [];
    }
  });
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Whether the visual is ready to accept messages
  const isReady = !!settings.apiEndpoint || !!settings.apiKey;

  useEffect(() => {
    const t = setTimeout(() => {
      onPersist(JSON.stringify({ messages } satisfies ChatState));
    }, 400);
    return () => clearTimeout(t);
  }, [messages, onPersist]);

  const handleSend = useCallback(async (text: string) => {
    if (!isReady) {
      setError("Set an API endpoint or API key in the format pane to begin.");
      return;
    }
    setError(null);

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      timestamp: Date.now(),
    };
    const assistantMsg: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      timestamp: Date.now(),
      streaming: true,
    };

    setMessages(prev => [...prev, userMsg, assistantMsg]);
    setIsStreaming(true);

    abortRef.current = new AbortController();

    await streamClaude({
      apiKey: settings.apiKey,
      apiEndpoint: settings.apiEndpoint,
      model: settings.model,
      systemPrompt: settings.systemPrompt,
      messages: [...messages, userMsg],
      onToken: (delta) => {
        setMessages(prev => prev.map(m =>
          m.id === assistantMsg.id ? { ...m, content: m.content + delta } : m
        ));
      },
      onDone: () => {
        setMessages(prev => prev.map(m =>
          m.id === assistantMsg.id ? { ...m, streaming: false } : m
        ));
        setIsStreaming(false);
      },
      onError: (err) => {
        setError(err.message);
        setMessages(prev => prev.filter(m => m.id !== assistantMsg.id));
        setIsStreaming(false);
      },
      signal: abortRef.current.signal,
    });
  }, [messages, settings, isReady]);

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleClear = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return (
    <div className="chat-root" style={{ width, height }}>
      <div className="chat-header">
        <span className="chat-title">Legislation Assistant</span>
        {messages.length > 0 && (
          <button className="chat-clear" onClick={handleClear} aria-label="Clear conversation">
            Clear
          </button>
        )}
      </div>

      {messages.length === 0 ? (
        <EmptyState />
      ) : (
        <MessageList messages={messages} />
      )}

      {error && <div className="chat-error">{error}</div>}

      <InputBar
        onSend={handleSend}
        onStop={handleStop}
        isStreaming={isStreaming}
        disabled={!isReady}
      />
    </div>
  );
};

const EmptyState: React.FC = () => (
  <div className="chat-empty">
    <div className="chat-empty-inner">
      <h2>Ask about pending legislation</h2>
      <p>Question bills by jurisdiction, topic, sponsor, or status. Responses cite source material when available.</p>
      <div className="chat-suggestions">
        <Suggestion text="What healthcare bills are advancing in committee this week?" />
        <Suggestion text="Summarize HR 4521 and its current status" />
        <Suggestion text="Which states are considering data privacy legislation?" />
      </div>
    </div>
  </div>
);

const Suggestion: React.FC<{ text: string }> = ({ text }) => (
  <div className="chat-suggestion">{text}</div>
);
