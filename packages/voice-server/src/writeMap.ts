// Saves the app map as voice.map.json, next to the file where the app starts.
import fs from "node:fs";
import path from "node:path";
import { scan } from "./scan.ts";

export function writeMap(root: string, ask: string[]) {
  try {
    const page = fs.readFileSync(path.join(root, "index.html"), "utf8");
    const start = /<script[^>]*src="([^"]+)"/.exec(page)?.[1];                // like /src/main.tsx
    if (!start) throw new Error("index.html has no script, so it is not clear where the app starts");
    const { places, controls, names, problems } = scan(path.join(root, start));

    for (const words of ask) {
      const marked = controls.filter((control) => control.name.includes(words));
      marked.forEach((control) => (control.ask = true));
      if (marked.length === 0) problems.push(`No button says "${words}", so voice will not ask before it.`);
    }
    problems.forEach((problem) => console.warn(`App map: ${problem}`));

    const lines = (items: object[]) => items.map((item) => `    ${JSON.stringify(item)}`).join(",\n");
    const text = `{\n  "places": [\n${lines(places)}\n  ],\n  "controls": [\n${lines(controls)}\n  ],\n  "names": ${JSON.stringify(names)}\n}\n`;
    const file = path.join(root, path.dirname(start), "voice.map.json");
    if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== text) fs.writeFileSync(file, text);      // only when it changed
  } catch (error) {
    console.warn(`App map: kept the old one. ${(error as Error).message}`);   // half-typed code must not wipe the map
  }
}
