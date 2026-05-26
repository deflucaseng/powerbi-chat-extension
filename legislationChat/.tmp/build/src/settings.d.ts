import powerbi from "powerbi-visuals-api";
import DataView = powerbi.DataView;
export declare class VisualSettings {
    apiKey: string;
    apiEndpoint: string;
    model: string;
    systemPrompt: string;
    static parse(dv?: DataView): VisualSettings;
}
