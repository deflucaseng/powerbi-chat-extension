import powerbi from "powerbi-visuals-api";
import DataView = powerbi.DataView;

const DEFAULT_SYSTEM_PROMPT = `You are a legislative analyst assistant for legal professionals tracking upcoming legislation. Provide concise, well-cited answers. When uncertain, say so. Format responses with markdown: use headings for major sections, bullet lists for enumerations, and bold for bill numbers or key dates. Keep responses focused and skimmable.`;

export class VisualSettings {
  apiKey: string = "";
  apiEndpoint: string = "http://localhost:5000/v1/messages";
  model: string = "claude-opus-4-5";
  systemPrompt: string = DEFAULT_SYSTEM_PROMPT;

  static parse(dv?: DataView): VisualSettings {
    const s = new VisualSettings();
    const obj = dv?.metadata?.objects as Record<string, Record<string, unknown>> | undefined;
    if (obj?.apiSettings) {
      s.apiKey = (obj.apiSettings.apiKey as string) ?? s.apiKey;
      s.apiEndpoint = (obj.apiSettings.apiEndpoint as string) ?? s.apiEndpoint;
      s.model = (obj.apiSettings.model as string) ?? s.model;
      s.systemPrompt = (obj.apiSettings.systemPrompt as string) ?? s.systemPrompt;
    }
    return s;
  }
}
