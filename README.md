# Voice Agent SDK

The goal is a small library that lets people use any React app by voice.
Say "I want a spicy dosa", and the app searches, asks which one you want, and takes it to checkout.

**Status:** early. The example app works by touch. The voice library is not built yet.

[Open the live food app](https://himanshu-thalor.github.io/voice-agent-sdk/)

## What is here

| Folder | What it is |
|---|---|
| `examples/food-app` | A food ordering website with made-up data, used to test the voice library |

## The food app

It covers a full order: choose an address, search, open a menu, fill the cart, apply a coupon, check out.
The restaurants and prices are made up, and no real payment is taken.

It has no voice code inside. The voice library should work with it from the outside, with only a few lines added.

Built with React, TypeScript and Vite.

### Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
cd examples/food-app
npm install
npm run dev
```

Then open http://localhost:5173.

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
- [ ] Add voice in 10 lines or fewer
- [ ] Test spoken tasks: order a dosa, change the address, apply a coupon
- [ ] Use the same library in a second app without changing it
