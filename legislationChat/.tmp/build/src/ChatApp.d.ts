import * as React from "react";
import powerbi from "powerbi-visuals-api";
import { VisualSettings } from "./settings";
interface Props {
    host: powerbi.extensibility.visual.IVisualHost;
    settings: VisualSettings;
    width: number;
    height: number;
    persistedState: string | null;
    onPersist: (serialized: string) => void;
}
export declare const ChatApp: React.FC<Props>;
export {};
