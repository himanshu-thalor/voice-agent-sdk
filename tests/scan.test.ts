// Checks that the map is right for the food app, and for small made-up apps written in other common ways.
// Run with: npm test
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { scan } from "../packages/voice-server/src/scan.ts";

// Writes a small app to a temporary folder and scans it. Gives lines like "home | button | Cart -> cart".
function mapOf(app: string, others: Record<string, string> = {}) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "voice-map-"));
  const files = { "main.tsx": `import App from "./App"; createRoot(root).render(<StrictMode><App /></StrictMode>);`, "App.tsx": app, ...others };
  for (const [name, code] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
    fs.writeFileSync(path.join(folder, name), code);
  }
  const { controls, problems } = scan(path.join(folder, "main.tsx"));
  fs.rmSync(folder, { recursive: true });
  return [...controls.map((c) => `${c.place} | ${c.kind} | ${c.name}${c.leadsTo ? ` -> ${c.leadsTo}` : ""}`), ...problems].sort();
}

// The same two screens, with a different way of choosing between them each time.
const screens = `
  import { useState } from "react";
  const Home = ({ onCart }) => <button onClick={onCart}>Open cart</button>;
  const Cart = ({ onBack }) => <button onClick={onBack}>Go back</button>;
`;
const twoScreens = ["cart | button | Go back -> home", "home | button | Open cart -> cart"];
const state = `const [screen, setScreen] = useState("home"); const home = <Home onCart={() => setScreen("cart")} />; const cart = <Cart onBack={() => setScreen("home")} />;`;

const ways: Record<string, string> = {
  "and": `return <>{screen === "home" && home}{screen === "cart" && cart}</>;`,
  "question mark": `return <main>{screen === "home" ? home : cart}</main>;`,
  "one-line if": `if (screen === "home") return home; return cart;`,
  "if and else": `if (screen !== "home") { return cart; } else { return home; }`,
  "switch": `switch (screen) { case "cart": return cart; default: return home; }`,
  "saved in a variable": `let page; if (screen === "home") { page = home; } else { page = cart; } return <main>{page}</main>;`,
  "a list of pages": `const pages = { home, cart }; return <main>{pages[screen]}</main>;`,
};
for (const [name, code] of Object.entries(ways)) {
  test(`finds the screens, written with ${name}`, () => {
    assert.deepEqual(mapOf(`${screens} export default function App() { ${state} ${code} }`), twoScreens);
  });
}

test("a list of components", () => {
  assert.deepEqual(mapOf(`${screens}
    const pages = { home: Home, cart: Cart };
    export default function App() {
      const [screen, setScreen] = useState("home");
      const Page = pages[screen];
      return <Page onCart={() => setScreen("cart")} onBack={() => setScreen("home")} />;
    }`), twoScreens);
});

test("one part on several screens", () => {
  assert.deepEqual(mapOf(`${screens} export default function App() { ${state}
    return <>
      {screen === "home" && home}{screen === "cart" && cart}{screen === "done" && <button onClick={() => setScreen("done")}>Done</button>}
      {(screen === "home" || screen === "cart") && <button>Help</button>}
      {screen !== "done" && <button>Menu</button>}
      <button>Share</button>
    </>; }`), ["* | button | Share", "cart | button | Go back -> home", "cart | button | Help", "cart | button | Menu", "done | button | Done -> done", "home | button | Help", "home | button | Menu", "home | button | Open cart -> cart"]);
});

test("cases that share a page", () => {
  assert.deepEqual(mapOf(`import { useState } from "react"; export default function App() { const [step, setStep] = useState("one");
    switch (step) { case "one": case "two": return <button onClick={() => setStep("two")}>Next</button>; case "three": return <button onClick={() => setStep("one")}>Again</button>; } }`),
  ["one | button | Next -> two", "three | button | Again -> one", "two | button | Next -> two"]);
});

test("the app's own button, hooks, context and files that pass things on", () => {
  assert.deepEqual(mapOf(`
    import { createContext, useCallback, useContext, useState } from "react";
    import { Button, useScreen } from "./ui";
    const Go = createContext(null);
    function Tabs() { const go = useContext(Go); return [{ id: "home", label: "Home" }, { id: "cart", label: "Cart" }].map((tab) => <Button key={tab.id} onClick={() => go(tab.id)}>{tab.label}</Button>); }
    export default function App() {
      const [screen, setScreen] = useScreen("home");
      const done = useCallback(() => setScreen("home"), []);
      return <Go.Provider value={setScreen}><Tabs />{screen === "home" ? <p>Hi</p> : <Button onClick={done} label="Close" />}</Go.Provider>;
    }`, {
    "ui/index.ts": `export { default as Button } from "./Button"; export * from "./useScreen";`,
    "ui/Button.tsx": `import { memo } from "react"; export default memo(function Button({ children, label, ...rest }) { return <button aria-label={label} {...rest}>{children}</button>; });`,
    "ui/useScreen.ts": `import { useState } from "react"; export function useScreen(first) { const [now, setNow] = useState(first); return [now, setNow]; }`,
  }), ["* | button | Cart -> cart", "* | button | Home -> home", "cart | button | Close -> home"]);
});

test("forms, labels, lists and buttons from a package", () => {
  assert.deepEqual(mapOf(`
    import { useState } from "react"; import { lazy } from "react"; import { createPortal } from "react-dom"; import { Button } from "some-package";
    const Results = lazy(() => import("./Results"));
    export default function App() {
      const [page, setPage] = useState("search"), [open, setOpen] = useState(false);
      if (page === "results") return <Results onBack={() => setPage("search")} />;
      return <>
        <form onSubmit={(event) => { event.preventDefault(); setPage("results"); }}>
          <label>Your city <input /></label><label htmlFor="when">Date</label><input id="when" />
          <button>Search</button><button type="button">Clear</button>
        </form>
        <button onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"} filters</button>
        <Button onClick={() => setPage("results")}>See all</Button>
        {open && createPortal(<div role="dialog" aria-label="Filters"><input type="checkbox" aria-label="Cheap" /></div>, document.body)}
      </>;
    }`, { "Results.tsx": `export default function Results({ onBack }) { return <a onClick={onBack}>New search</a>; }` }),
  ["dialog1 | choice | Cheap", "results | button | New search -> search", "search | button | Clear", "search | button | Hide / Show filters", "search | button | Search -> results", "search | button | See all -> results", "search | text box | Date", "search | text box | Your city"]);
});

test("says so when something cannot be used", () => {
  assert.deepEqual(mapOf(`export default function App() { return <button><svg /></button>; }`), [
    "* | button | ",
    "App.button1 has no name, so voice cannot use it. Give it words or an aria-label.",
    "No screens found. This app changes screens in a way the scan does not know yet.",
  ]);
});

test("collects the names an app shows from its lists, and leaves out the rest", () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "voice-names-"));
  fs.writeFileSync(path.join(folder, "main.tsx"), `import App from "./App"; createRoot(root).render(<App />);`);
  fs.writeFileSync(path.join(folder, "books.ts"), `const common = { shop: "Main" }; export const books = [${Array.from({ length: 20 }, (_, i) => `{ ...common, id: "b${i}", title: "Book ${i}", secret: "Never shown ${i}" }`)}];`);
  fs.writeFileSync(path.join(folder, "App.tsx"), `import { books } from "./books"; export default function App() { return books.map((book) => <button>Borrow {book.title}</button>); }`);
  const { names } = scan(path.join(folder, "main.tsx"));
  fs.rmSync(folder, { recursive: true });
  assert.equal(names.length, 20);
  assert.equal(names[7], "Book 7");
});
