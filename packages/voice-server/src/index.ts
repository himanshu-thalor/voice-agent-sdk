// The part that runs on your computer, inside "npm run dev" and "npm run build". It does two jobs.
// 1. It keeps the keys secret: the website asks this helper, and never sees a real key.
// 2. It makes the app map, voice.map.json, from the app's code.
import path from "node:path";
import { loadEnv, type Plugin } from "vite";
import { stamp } from "./controls.ts";
import { askXorInTurn, getShortKey, getSound, reply, split, type Env } from "./models.ts";
import { writeMap } from "./writeMap.ts";

// envFolder is where the .env file is, starting from the app's folder.
// ask lists the words on buttons that voice must never press without asking first, like "Place order".
export function voiceServer({ envFolder = ".", ask = [] as string[] } = {}): Plugin {
  let root = "";                                             // the app's folder
  const isCode = (file: string) => /\.[jt]sx?$/.test(file);

  return {
    name: "voice-server",
    enforce: "pre",                                          // before React's own plugin changes the code
    configResolved(config) { root = config.root; },

    buildStart() { writeMap(root, ask); },                   // dev or build starts: make the map
    hotUpdate({ file }) {                                    // you saved a file: make it again
      if (isCode(file) && this.environment.name === "client") writeMap(root, ask);
    },
    transform(code, file) {                                  // put the map's names on the real page too
      const isOurs = file.startsWith(`${root}/`) && !file.includes("node_modules");
      if (isOurs && isCode(file)) return { code: stamp(code, file), map: null };
    },

    configureServer(server) {
      const readEnv = () => loadEnv("development", path.resolve(root, envFolder), ["DEEPGRAM_", "XOR_", "GLM_"]);

      // Another website must not be able to use our keys.
      server.middlewares.use("/voice-api", (request, response, next) => {
        if (request.headers["sec-fetch-site"] !== "cross-site") return next();
        response.statusCode = 403;
        response.end();
      });

      function answer(address: string, work: (env: Env, body: any) => Promise<object>, ifItFails: string) {
        server.middlewares.use(address, async (request, response) => {
          let result: object = { problem: "Use POST." };
          if (request.method === "POST") {
            try {
              let body = "";
              for await (const piece of request) body += piece;
              result = await work(readEnv(), JSON.parse(body || "{}"));
            } catch (error) {
              server.config.logger.warn(`${address}: ${(error as Error).message}`);   // the details, for us
              result = { problem: ifItFails };                                        // plain words, for the user
            }
          }
          response.setHeader("Content-Type", "application/json");
          response.end(JSON.stringify(result));
        });
      }

      answer("/voice-api/speech-key", getShortKey, "Could not reach Deepgram. Check your internet.");
      answer("/voice-api/decide", askXorInTurn, "Could not reach Xor. Check that its link is open.");
      answer("/voice-api/split", split, "Could not reach the LLM. Check your internet.");
      answer("/voice-api/reply", reply, "Could not reach the LLM. Check your internet.");

      // The sound is passed on piece by piece, so it starts playing before all of it is made.
      server.middlewares.use("/voice-api/sound", async (request, response) => {
        const text = new URL(request.url!, "http://localhost").searchParams.get("text") ?? "";
        const sound = await getSound(readEnv(), text).catch(() => undefined);
        response.statusCode = sound?.ok ? 200 : 502;
        response.setHeader("Content-Type", "audio/mpeg");
        try {
          for await (const piece of (sound?.ok && sound.body) || []) response.write(piece);
        } catch { /* you interrupted it, or the internet dropped */ }
        response.end();
      });
    },
  };
}
