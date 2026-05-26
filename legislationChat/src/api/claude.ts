import { Message } from "../types";

const DIRECT_ENDPOINT = "https://api.anthropic.com/v1/messages";

interface StreamArgs {
  apiKey: string;
  apiEndpoint: string;
  model: string;
  systemPrompt: string;
  messages: Message[];
  onToken: (text: string) => void;
  onDone: () => void;
  onError: (err: Error) => void;
  signal?: AbortSignal;
}

export async function streamClaude(args: StreamArgs): Promise<void> {
  const { apiKey, apiEndpoint, model, systemPrompt, messages, onToken, onDone, onError, signal } = args;

  const useProxy = !!apiEndpoint && apiEndpoint !== DIRECT_ENDPOINT;
  const endpoint = apiEndpoint || DIRECT_ENDPOINT;

  const apiMessages = messages
    .filter(m => m.content.trim().length > 0)
    .map(m => ({ role: m.role, content: m.content }));

  // When calling via proxy, no auth headers needed (server holds the key)
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (!useProxy) {
    headers["x-api-key"] = apiKey;
    headers["anthropic-version"] = "2023-06-01";
    headers["anthropic-dangerous-direct-browser-access"] = "true";
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        max_tokens: 2048,
        system: systemPrompt,
        messages: apiMessages,
        stream: true,
      }),
      signal,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`API ${res.status}: ${text}`);
    }
    if (!res.body) throw new Error("No response body");

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const payload = line.slice(6).trim();
        if (!payload) continue;
        try {
          const evt = JSON.parse(payload) as { type: string; delta?: { type: string; text: string } };
          if (evt.type === "content_block_delta" && evt.delta?.type === "text_delta") {
            onToken(evt.delta.text);
          }
        } catch {
          // ignore partial chunks
        }
      }
    }
    onDone();
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      onDone();
      return;
    }
    onError(err as Error);
  }
}
