export type Role = "user" | "assistant";
export interface Message {
    id: string;
    role: Role;
    content: string;
    timestamp: number;
    streaming?: boolean;
}
export interface ChatState {
    messages: Message[];
}
