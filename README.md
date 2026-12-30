# Voice Agent SDK

The goal is a small library that lets people use any React app by voice.
Say "I want a spicy dosa", and the app searches, asks which one you want, and takes it to checkout.

**Status:** early, but one sentence can do a whole order in the example app: "order one masala dosa and pay with cash". It asks before it places the order.

[Open the live food app](https://himanshu-thalor.github.io/voice-agent-sdk/)

## What is here

| Folder | What it is |
|---|---|
| `packages/voice-react` | The voice library |
| `packages/voice-server` | A helper for Vite. It keeps the keys secret, and makes the app map |
| `examples/food-app` | A food ordering website with made-up data, used to test the voice library |
| `examples/fashion-app` | A clothes shop with made-up data, the second app, to check that the library is not made for one app |
| `tests` | Automatic tests, run with `npm test` |

## Adding voice to an app

```tsx
import { VoiceButton, VoiceProvider } from "@voice-native/react";
import appMap from "./voice.map.json";

<VoiceProvider appMap={appMap}>
  <App />
  <VoiceButton />
</VoiceProvider>
```

And one line in `vite.config.ts`. `ask` names the buttons that voice may press only after a clear "yes":

```ts
plugins: [react(), voiceServer({ ask: ["Place order"] })]
```

Tap the microphone and speak. It stays on until you tap again. Two seconds of quiet end a sentence. To cut in, start talking or touch the screen.

### How it works

1. [Deepgram](https://deepgram.com) turns your voice into text. It is set to Indian English, and it gets the names used in the app, such as "Podi Dosa", so it listens for them.
2. A language model repairs names that were still misheard, and splits the sentence into small requests: "add a masala dosa", "pay with cash", "place the order".
3. For each request, the library lists everything it could do now. That list comes from the open screen, and from the app map for the other screens.
4. Xor, a decision model, says how likely each one is. A clear winner is done. If two are close, the app asks you which one.
5. The library taps or types, looks at the new screen, and goes on until nothing is left.
6. The language model writes one sentence about what happened, and Deepgram says it aloud.

While you use it, your voice goes to Deepgram, and your words and the text on the screen go to the two models.

### The app map

`voice.map.json` lists the screens, what is on them, which button leads where, and the names used in the app. The Vite plugin makes it from the app's code each time you run or build the app. Commit it with the app, because the type check needs it.

It understands apps that keep the open screen in one `useState`, and apps that use React Router.

Add `?voice-debug` to the page address to see the map, the open screen and what Xor thought.

## The food app

It covers a full order: choose an address, search, open a menu, fill the cart, apply a coupon, check out.
The restaurants and prices are made up, and no real payment is taken.

Its screens have no voice code. The voice library is added once, in `src/main.tsx`.

Built with React, TypeScript and Vite.

### Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

Voice needs a file called `.env` in the main folder. It is never uploaded.

```
DEEPGRAM_KEY=a key with the Member permission
GLM_URL=address of the language model, ending in /v1
GLM_KEY=its key
GLM_MODEL=its name
XOR_URL=address of Xor
XOR_MODEL=its name
```

Run the tests with `npm test`. They need Chrome, but no keys and no microphone.

Voice works only with `npm run dev` for now. The live website has no helper to keep the key secret, so the food app hides the microphone there.

### Where to look in the code

| File or folder | What it does |
|---|---|
| `src/shop.tsx` | Remembers the cart, address, orders and open screen |
| `src/screens` | The eight screens: home, menu, groceries, favourites, orders, cart, checkout, following an order |
| `src/parts` | Small pieces shared by the screens |
| `src/data` | The made-up restaurants, dishes, addresses, delivery times and coupons |
| `src/bill.ts` | Works out the bill |

## Plan

- [x] Build the food ordering app
- [x] Hear what the user says, added in 10 lines or fewer
- [x] Act on it: search, choose, move between screens
- [ ] Test spoken tasks: order a dosa, change the address, apply a coupon
- [ ] Use the same library in a second app without changing it
