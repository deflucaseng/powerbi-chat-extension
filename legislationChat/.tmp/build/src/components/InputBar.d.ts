import * as React from "react";
interface Props {
    onSend: (text: string) => void;
    onStop: () => void;
    isStreaming: boolean;
    disabled: boolean;
}
export declare const InputBar: React.FC<Props>;
export {};
