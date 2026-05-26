import { Message } from "../types";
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
export declare function streamClaude(args: StreamArgs): Promise<void>;
export {};
