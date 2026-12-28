// A small helper that runs on your computer, inside "npm run dev".
// It keeps the Deepgram key secret: the website only gets a key that works for 30 seconds.
import path from "node:path";
import { loadEnv, type Plugin } from "vite";

const problems: Record<number, string> = {
  400: "Deepgram did not accept the key in the .env file.",
  401: "Deepgram did not accept the key in the .env file.",
  403: "The Deepgram key needs the Member permission.",
};

async function getShortKey(key: string | undefined) {
  if (!key) return { problem: "Paste your Deepgram key in the .env file, then tap again." };
  const response = await fetch("https://api.in.deepgram.com/v1/auth/grant", {
    method: "POST",
    headers: { Authorization: `Token ${key}` },
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) return { problem: problems[response.status] ?? `Deepgram answered with error ${response.status}.` };
  return { key: (await response.json()).access_token };
}

// envFolder is where the .env file is, starting from the app's folder.
export function voiceServer({ envFolder = "." } = {}): Plugin {
  return {
    name: "voice-server",
    configureServer(server) {
      server.middlewares.use("/voice-api/speech-key", async (request, response) => {
        const env = loadEnv("development", path.resolve(server.config.root, envFolder), "DEEPGRAM_");
        const answer = request.method === "POST"
          ? await getShortKey(env.DEEPGRAM_KEY).catch(() => ({ problem: "Could not reach Deepgram. Check your internet." }))
          : { problem: "Use POST." };
        response.setHeader("Content-Type", "application/json");
        response.end(JSON.stringify(answer));
      });
    },
  };
}
