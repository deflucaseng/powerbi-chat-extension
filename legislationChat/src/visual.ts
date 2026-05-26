import "core-js/stable";
import "./../style/visual.less";
import powerbi from "powerbi-visuals-api";
import * as React from "react";
import { createRoot, Root } from "react-dom/client";
import { ChatApp } from "./ChatApp";
import { VisualSettings } from "./settings";

import IVisual = powerbi.extensibility.visual.IVisual;
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;

export class Visual implements IVisual {
  private root: Root;
  private host: IVisualHost;
  private settings: VisualSettings = new VisualSettings();

  constructor(options: VisualConstructorOptions) {
    this.host = options.host;
    this.root = createRoot(options.element);
  }

  public update(options: VisualUpdateOptions) {
    this.settings = VisualSettings.parse(options.dataViews?.[0]);

    this.root.render(
      React.createElement(ChatApp, {
        host: this.host,
        settings: this.settings,
        width: options.viewport.width,
        height: options.viewport.height,
        persistedState: this.readPersistedState(options),
        onPersist: (state: string) => this.persistState(state),
      })
    );
  }

  private readPersistedState(options: VisualUpdateOptions): string | null {
    const obj = options.dataViews?.[0]?.metadata?.objects as Record<string, Record<string, { value?: unknown }>> | undefined;
    return (obj?.chatState?.serialized?.value as string) ?? null;
  }

  private persistState(serialized: string) {
    this.host.persistProperties({
      merge: [{
        objectName: "chatState",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        selector: null as any,
        properties: { serialized },
      }],
    });
  }

  public destroy() {
    this.root.unmount();
  }
}
