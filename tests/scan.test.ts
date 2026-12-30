// Checks that the map is right for the food app, and for small made-up apps written in other common ways.
// Run with: npm test
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { stamp } from "../packages/voice-server/src/controls.ts";
import { scan } from "../packages/voice-server/src/scan.ts";

// Writes a small app to a temporary folder and scans it.
function scanApp(app: string, others: Record<string, string> = {}) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "voice-map-"));
  const files = { "main.tsx": `import App from "./App"; createRoot(root).render(<StrictMode><App /></StrictMode>);`, "App.tsx": app, ...others };
  for (const [name, code] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
    fs.writeFileSync(path.join(folder, name), code);
  }
  const map = scan(path.join(folder, "main.tsx"));
  fs.rmSync(folder, { recursive: true });
  return map;
}

// Gives lines like "home | button | Cart -> cart".
function mapOf(app: string, others: Record<string, string> = {}) {
  const { controls, problems } = scanApp(app, others);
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

// ---- React Router ----

// The same two screens again, now with React Router.
const routedScreens = ["/ | button | Open cart -> /cart", "/cart | button | Go back -> /"];
const routed = (from: string) => `
  import { Routes, Route, Link, NavLink } from "${from}";
  const Home = () => <Link to="/cart">Open cart</Link>;
  const Cart = () => <NavLink to="/">Go back</NavLink>;
  export default function App() { return <Routes><Route path="/" element={<Home />} /><Route path="/cart" element={<Cart />} /></Routes>; }`;

for (const from of ["react-router", "react-router-dom"]) {
  test(`routes with Link and NavLink, from ${from}`, () => {
    assert.deepEqual(mapOf(routed(from), { "main.tsx": `import { BrowserRouter } from "${from}"; import App from "./App"; createRoot(root).render(<BrowserRouter><App /></BrowserRouter>);` }), routedScreens);
  });
}

test("React Router's parts with other names, and a Link that is not from React Router", () => {
  assert.deepEqual(mapOf(`
    import { Routes as Screens, Route as Screen, Link as A, useNavigate as useGo } from "react-router";
    import { Link } from "some-package";
    const Home = () => <><A to="/cart">Open cart</A><Link to="/cart">Not ours</Link></>;
    const Cart = () => { const go = useGo(); return <button onClick={() => go("/")}>Go back</button>; };
    export default function App() { return <Screens><Screen path="/" element={<Home />} /><Screen path="/cart" element={<Cart />} /></Screens>; }`), routedScreens);
});

test("navigate in a click, in a form, and passed on through props, context, a hook and a helper", () => {
  assert.deepEqual(mapOf(`
    import { createContext, useContext } from "react"; import { Routes, Route, useNavigate } from "react-router";
    const Go = createContext(null);
    const openCart = (go) => go("/cart");
    function useOpen() { const navigate = useNavigate(); return { search: () => navigate("/search", { replace: true }) }; }
    const Row = ({ onOpen }) => <button onClick={onOpen}>By prop</button>;
    const Deep = () => { const go = useContext(Go); return <button onClick={() => go("/cart")}>By context</button>; };
    function Home() {
      const navigate = useNavigate(); const { search } = useOpen();
      return <>
        <button onClick={() => { console.log("hi"); navigate("/cart"); }}>By click</button><Row onOpen={() => navigate("/cart")} />
        <Go.Provider value={navigate}><Deep /></Go.Provider><button onClick={search}>By hook</button><button onClick={() => openCart(navigate)}>By helper</button>
        <form onSubmit={(event) => { event.preventDefault(); navigate("/search?q=tea"); }}><input type="search" aria-label="Find" /><button>Search</button></form>
      </>;
    }
    const Back = () => { const navigate = useNavigate(); return <><button onClick={() => navigate(-1)}>Back</button><button onClick={() => navigate(1)}>Forward</button></>; };
    export default function App() { return <Routes><Route path="/" element={<Home />} /><Route path="/cart" element={<Back />} /><Route path="/search" element={<p>Found</p>} /></Routes>; }`),
  ["/ | button | By click -> /cart", "/ | button | By context -> /cart", "/ | button | By helper -> /cart", "/ | button | By hook -> /search", "/ | button | By prop -> /cart", "/ | button | Search -> /search", "/ | search box | Find", "/cart | button | Back", "/cart | button | Forward"]);
});

test("index and nested routes with a shared header, a layout without a path, and a page for everything else", () => {
  const { places, controls } = scanApp(`
    import { Routes, Route, Link, Outlet } from "react-router";
    const Layout = () => <><header><Link to="shop">Shop</Link></header><main><Outlet /></main></>;
    const Members = ({ user }) => user ? <><button>Log out</button><Outlet /></> : <Link to="/">Log in first</Link>;
    export default function App() {
      return <><button>Help</button><Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<h1>Welcome</h1>} />
          <Route path="shop"><Route index element={<Link to="sale">Sale</Link>} /><Route path="sale" element={<Link to="..">All</Link>} /></Route>
          <Route element={<Members />}><Route path="orders" element={<button>Reorder</button>} /></Route>
        </Route>
        <Route path="*" element={<Link to="/">Start again</Link>} />
      </Routes></>;
    }`);
  assert.deepEqual(places.map((place) => `${place.id} ${place.title}`), ["/ Welcome", "/shop /shop", "/shop/sale /shop/sale", "/orders /orders", "/* /*"]);
  const placesOf = (name: string) => controls.filter((control) => control.name === name).map((control) => `${control.place} -> ${control.leadsTo}`);
  assert.deepEqual(placesOf("Help"), ["* -> undefined"]);
  assert.deepEqual(placesOf("Shop"), ["/ -> /shop", "/shop -> /shop", "/shop/sale -> /shop", "/orders -> /shop"]);
  assert.deepEqual(placesOf("Sale"), ["/shop -> /shop/sale"]);
  assert.deepEqual(placesOf("All"), ["/shop/sale -> /shop"]);
  assert.deepEqual(placesOf("Log out"), ["/orders -> undefined"]);
  assert.deepEqual(placesOf("Reorder"), ["/orders -> undefined"]);
  assert.deepEqual(placesOf("Start again"), ["/* -> /"]);
});

test("a screen for each item, opened from a list", () => {
  const { controls } = scanApp(`
    import { Routes, Route, Link, useNavigate } from "react-router";
    function Home({ dishes }) { const navigate = useNavigate(); return dishes.map((dish) => <li><Link to={\`/product/\${dish.id}\`}>{dish.name}</Link><button onClick={() => navigate("/product/" + dish.id + "?from=home")}>See {dish.name}</button></li>); }
    const Product = () => <><Link to="reviews">Reviews</Link><Link to="/product/new">Add a dish</Link></>;
    export default function App() { return <Routes>
      <Route path="/" element={<Home />} /><Route path="/product/:id" element={<Product />} /><Route path="/product/:id/reviews" element={<p>Good</p>} /><Route path="/product/new" element={<p>New</p>} />
    </Routes>; }`);
  assert.deepEqual(controls.map(({ name, many, leadsTo }) => [name, many, leadsTo]), [
    ["{dish.name}", true, "/product/:id"], ["See {dish.name}", true, "/product/:id"], ["Reviews", undefined, "/product/:id/reviews"], ["Add a dish", undefined, "/product/new"],
  ]);
});

test("every way to write where a link goes", () => {
  const goes = (to: string) => scanApp(`
    import { Routes, Route, Link } from "react-router";
    export default function App() { return <Routes>
      <Route path="/" element={<p>Home</p>} /><Route path="/cart" element={<p>Cart</p>} /><Route path="/menu/:kind?" element={<p>Menu</p>} />
      <Route path="/shop"><Route path="now" element={<Link to=${to}>Go</Link>} /></Route><Route path="*" element={<p>Lost</p>} />
    </Routes>; }`).controls[0].leadsTo;
  assert.equal(goes(`"/cart?coupon=TEN#bill"`), "/cart");
  assert.equal(goes(`"/cart/"`), "/cart");
  assert.equal(goes(`{{ pathname: "/cart", search: "?coupon=TEN" }}`), "/cart");
  assert.equal(goes(`{full ? "/cart" : "/"}`), "/cart");
  assert.equal(goes(`"/menu"`), "/menu/:kind?");
  assert.equal(goes(`"/menu/veg"`), "/menu/:kind?");
  assert.equal(goes(`"../../cart"`), "/cart");
  assert.equal(goes(`"."`), "/shop/now");
  assert.equal(goes(`"/no/such/page"`), "/*");
  for (const to of [`"?sort=price"`, `"#top"`, `"https://example.com/cart"`, `{item.url}`, "{`/${tab}`}", "{`/${a ? \"cart\" : \"menu\"}`}"]) assert.equal(goes(to), undefined, to);      // stays here, another website, or not known
});

test("a route that only sends you on is not a screen", () => {
  assert.deepEqual(mapOf(`
    import { Routes, Route, Link, Navigate } from "react-router";
    const Home = ({ user }) => user ? <Link to="/old">Open cart</Link> : <Navigate to="/cart" />;
    export default function App() { return <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} /><Route path="/home" element={<Home />} /><Route path="/cart" element={<Link to="/">Go back</Link>} />
      <Route path="/old" element={<Navigate to="/cart" />} /><Route path="/round" element={<Navigate to="/round" />} /><Route path="*" element={<Navigate to="/" />} />
    </Routes>; }`), ["/cart | button | Go back -> /home", "/home | button | Open cart -> /cart"]);
});

test("a list of routes for createBrowserRouter, and routes inside the page of another route", () => {
  assert.deepEqual(mapOf("", { "main.tsx": `
    import { createBrowserRouter, Link, Outlet, Route, Routes } from "react-router"; import { RouterProvider } from "react-router/dom";
    const Layout = () => <><Link to="/shop/shoes">Shoes</Link><Outlet /></>;
    const Home = () => <button>Hello</button>;
    const Shop = () => <Routes><Route index element={<Link to="shoes">See shoes</Link>} /><Route path="shoes" element={<button>Buy</button>} /></Routes>;
    const router = createBrowserRouter([{ path: "/", element: <Layout />, children: [{ index: true, Component: Home }, { path: "about", lazy: () => import("./About") }] }, { path: "/shop/*", element: <Shop /> }]);
    createRoot(root).render(<RouterProvider router={router} />);` }),
  ["/ | button | Hello", "/ | button | Shoes -> /shop/shoes", "/about | button | Shoes -> /shop/shoes", "/shop | button | See shoes -> /shop/shoes", "/shop/shoes | button | Buy"]);
});

test("the routes are the screens, also when a tab is kept in a state", () => {
  assert.deepEqual(mapOf(`
    import { useState } from "react"; import { Routes, Route, NavLink } from "react-router";
    function Home() {
      const [tab, setTab] = useState("all");
      return <>{["all", "veg", "new"].map((item) => <button onClick={() => setTab(item)}>{item}</button>)}{tab === "veg" && <button>Only green</button>}{tab === "new" && <button>Only new</button>}</>;
    }
    export default function App() { return <><NavLink to="/cart">{({ isActive }) => isActive ? <b>Cart</b> : <span>Cart</span>}</NavLink><Routes><Route path="/" element={<Home />} /><Route path="/cart" element={<p>Empty</p>} /></Routes></>; }`),
  ["* | button | Cart -> /cart", "/ | button | Only green", "/ | button | Only new", "/ | button | all", "/ | button | new", "/ | button | veg"]);
});

test("says so when the path of a route is not in the code", () => {
  assert.ok(mapOf(`import { Routes, Route } from "react-router"; export default function App() { return <Routes>{load().map((page) => <Route path={page.path} element={<p>Hi</p>} />)}</Routes>; }`)
    .includes('The path of the route "{page.path}" is known only while the app runs, so its screen is not in the map.'));
});

test("puts the names on the links of React Router too", () => {
  const code = `import { Link as A, NavLink, Route } from "react-router"; import { Link } from "some-package"; const Menu = () => <><A to="/">Home</A><NavLink to="/cart">Cart</NavLink><Link to="/">Other</Link><Route path="/" /></>;`;
  assert.equal(stamp(code, "Menu.tsx"), code.replace("<A ", `<A data-voice-id="Menu.A1" `).replace("<NavLink ", `<NavLink data-voice-id="Menu.NavLink1" `));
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

test("a list that is only sometimes there is in the map too", () => {
  const map = mapOf(`export default function App() { const [extras] = useState(); return <ul>{extras?.map((extra) => <button>Add {extra.name}</button>)}</ul>; }`);
  assert.ok(map.some((line) => line.includes("| button | Add {extra.name}")), map.join("\n"));
});

test("a button that only fills in the search box is marked", () => {
  const { controls } = scanApp(`export default function App() {
    const [search, setSearch] = useState(""), [liked, setLiked] = useState(false), [page, setPage] = useState("home");
    if (page === "cart") return <button onClick={() => setPage("home")}>Back</button>;
    return <><input type="search" aria-label="Find" onChange={(event) => setSearch(event.target.value)} />
      <button onClick={() => setSearch("shoes")}>Shoes</button><button onClick={() => setSearch("")}>Clear</button>
      <button onClick={() => setLiked(true)}>Like</button><button onClick={() => { setSearch("bags"); setPage("cart"); }}>Bags</button></>;
  }`);
  assert.deepEqual(controls.filter((control) => control.finds).map((control) => control.name), ["Shoes"]);
});
