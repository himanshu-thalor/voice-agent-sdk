# Voice Agent SDK

The goal is a small library that lets people use any React app by voice.
Say "I want a spicy dosa", and the app searches, asks which one you want, and takes it to checkout.

**Status:** early. The example app works by touch. The voice library can hear you and show your words. It does not act on them yet.

[Open the live food app](https://himanshu-thalor.github.io/voice-agent-sdk/)

## What is here

| Folder | What it is |
|---|---|
| `packages/voice-react` | The voice library |
| `packages/voice-server` | A small helper that keeps the Deepgram key secret |
| `examples/food-app` | A food ordering website with made-up data, used to test the voice library |

## Adding voice to an app

```tsx
import { VoiceButton, VoiceProvider } from "@voice-native/react";

<VoiceProvider>
  <App />
  <VoiceButton />
</VoiceProvider>
```

Tap the microphone and speak. Your words appear beside the button. Tap again to stop.

[Deepgram](https://deepgram.com) turns speech into text, so your voice is sent to Deepgram while the microphone is on. Two seconds of quiet end a sentence.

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

Voice needs a Deepgram key with the Member permission. Make a file called `.env` in the main folder. It is never uploaded.

```
DEEPGRAM_KEY=your-key
```

Voice works only with `npm run dev` for now. The live website has no helper to keep the key secret, so the food app hides the microphone there.

### Where to look in the code

| File or folder | What it does |
|---|---|
| `src/App.tsx` | Remembers the cart, address and open screen |
| `src/screens` | The five screens: home, menu, cart, checkout, order placed |
| `src/parts` | Small pieces shared by the screens |
| `src/data.ts` | The made-up restaurants, dishes, addresses and coupons |
| `src/bill.ts` | Works out the bill |

## Plan

- [x] Build the food ordering app
- [x] Hear what the user says, added in 10 lines or fewer
- [ ] Act on it: search, choose, move between screens
- [ ] Test spoken tasks: order a dosa, change the address, apply a coupon
- [ ] Use the same library in a second app without changing it
