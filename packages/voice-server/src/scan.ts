// Draws the app on paper. It starts where the app starts and goes into every component React would draw.
// On the way it writes down each control, the screen it is on, and the screen it leads to.
// Nothing in here knows about food, carts or any other app.
import { posix } from "node:path";
import { LINKS, walk, type Node } from "./controls.ts";
import { addAll, changesOf, codeOf, enter, fixedWords, hasPage, load, meaning, pathsOf, remember, textOf, tidy, type Change, type Names, type Project, type Props, type State, type Value } from "./meaning.ts";

export interface Place { id: string; kind: string; title: string }
export interface MapControl {
  id: string;            // the same name as on the real page, like "Header.button2"
  place: string;         // the screen it is on. "*" means every screen
  kind: string;          // button, text box, search box, list or choice
  name: string;          // what a person would call it. {gaps} are known only while the app runs
  group?: string;        // the heading above it
  options?: string[];    // the values of a list
  many?: true;           // there is one for each item in a list
  leadsTo?: string;      // the screen it opens
  finds?: true;          // it only fills in the search box, like a "Popular: Shoes" button
  ask?: true;            // voice must always ask before this one
}

interface Check { test: Node; is: boolean; names: Names }       // "screen === 'home'" has to be true here, or not true

// One <Route> of React Router.
interface Route {
  base: string;          // its full path, without a "*" at the end. Links inside it start from here
  up?: Route;            // the route that ".." goes to
  children?: Value;      // the routes inside it, drawn where its <Outlet /> is
  screens: Set<string>;  // the full paths of the screens at and below it, filled in while drawing
  goesTo?: Value;        // it only sends you on: <Route path="/" element={<Navigate to="/home" />} />
}

// Where we are while drawing.
interface Spot {
  checks: Check[];       // what has to be true for this part to show
  dialog: string;        // the question box we are inside
  group: string;         // the heading above
  label: string;         // the words of the <label> around it
  many: boolean;         // inside a list
  options: string[];     // collects the values of a list
  submit?: Value;        // what the form around it does
  route: Route;          // the route we are inside
}

const SHORT_LIST = 12;   // a list written in the code, like tabs or ways to pay, is drawn item by item up to this length

export function scan(entry: string) {
  const project: Project = { files: new Map(), contexts: new Map(), path: { name: "path", start: { kind: "unknown", text: "" } } };
  const allRoutes: Route = { base: "/", screens: new Set() };
  const sendsOn = new Map<string, Route>();                      // the routes that only send you on, by their full path
  const found: { spot: Spot; control: Omit<MapControl, "place">; htmlId: string; changes: Change[] }[] = [];
  const titles: { spot: Spot; text: string }[] = [];
  const dialogs: Place[] = [];
  const labels = new Map<string, string>();                      // <label htmlFor="search">: its words, by id
  const drawing: Node[] = [];
  const problems = new Set<string>();

  // ---- Drawing ----

  function draw(node: Node, names: Names, spot: Spot): void {
    switch (node?.type) {
      case "JSXFragment":
        return node.children.forEach((child: Node) => draw(child, names, spot));
      case "JSXElement":
        return drawTag(node, names, spot);
      case "JSXExpressionContainer":
      case "ParenthesizedExpression":
      case "ChainExpression":                                    // dish.extras?.map(...)
        return draw(node.expression, names, spot);
      case "LogicalExpression":                                  // screen === "home" && <Home />
        return draw(node.right, names, node.operator === "&&" ? when(spot, node.left, true, names) : spot);
      case "ConditionalExpression":                              // applied ? <Remove /> : <Apply />
        draw(node.consequent, names, when(spot, node.test, true, names));
        return draw(node.alternate, names, when(spot, node.test, false, names));
      case "CallExpression":
        return drawCall(node, names, spot);
      default:
        return drawValue(meaning(node, names), spot);
    }
  }

  function drawValue(value: Value, spot: Spot, props: Props = new Map()): void {
    if (value.kind === "page") draw(value.node, value.names, spot);
    if (value.kind === "list") value.items.forEach((item) => drawValue(item, spot));
    if (value.kind === "function") drawBody(value.node.body, enter(value, [{ kind: "object", parts: props }]), spot);
    if (value.kind === "pages") {                                // pages[screen]: each page shows for its own word
      for (const [word, page] of value.from) drawValue(page, when(spot, equals(value.key, { type: "Literal", value: word }), true, value.names), props);
    }
  }

  // dishes.map((dish) => <DishRow ... />), or a function that gives back a piece of page
  function drawCall(node: Node, names: Names, spot: Spot) {
    const isLoop = node.callee.property?.name === "map";
    const called = meaning(isLoop ? node.arguments[0] : node.callee, names);
    if (called.kind !== "function") return node.arguments.filter(hasPage).forEach((item: Node) => draw(item, names, spot));

    const list = isLoop ? meaning(node.callee.object, names) : undefined;
    if (list?.kind === "list" && list.items.length <= SHORT_LIST) {
      list.items.forEach((item) => drawBody(called.node.body, enter(called, [item]), spot));
    } else {
      const args = isLoop ? [] : node.arguments.map((item: Node) => meaning(item, names));
      drawBody(called.node.body, enter(called, args), isLoop ? { ...spot, many: true } : spot);
    }
  }

  // The inside of a component: goes line by line, and follows "if" and "switch".
  function drawBody(body: Node, names: Names, spot: Spot) {
    if (body.type === "BlockStatement") drawLines(body.body, names, spot);
    else draw(body, names, spot);
  }

  function drawLines(lines: Node[], names: Names, spot: Spot): void {
    lines.forEach((line) => remember(line, names));
    for (const line of lines) {
      if (line.type === "ReturnStatement") return draw(line.argument, names, spot);
      if (line.type === "BlockStatement") drawLines(line.body, names, spot);
      if (line.expression?.type === "AssignmentExpression") {    // page = <Home />
        const value = meaning(line.expression.right, names);
        if (value.kind === "page") drawValue(value, spot);
      }
      if (line.type === "IfStatement") {
        const otherwise = when(spot, line.test, false, names);
        drawLines([line.consequent], names, when(spot, line.test, true, names));
        if (line.alternate) drawLines([line.alternate], names, otherwise);
        else if (stops(line.consequent)) spot = otherwise;       // "if (...) return": the rest shows only when it is not so
      }
      if (line.type === "SwitchStatement") drawSwitch(line, names, spot);
    }
  }

  function drawSwitch(line: Node, names: Names, spot: Spot) {
    const tests = line.cases.filter((item: Node) => item.test).map((item: Node) => equals(line.discriminant, item.test));
    let test: Node;
    for (const item of line.cases) {
      const here = item.test ? equals(line.discriminant, item.test) : { type: "UnaryExpression", operator: "!", argument: tests.reduce(or) };      // default: none of the others
      test = test ? or(test, here) : here;                       // case "a": case "b": share what comes next
      if (item.consequent.length) {
        drawLines(item.consequent, names, when(spot, test, true, names));
        test = undefined;
      }
    }
  }

  // ---- React Router ----

  // <Route> tags, or a list like [{ path: "/cart", element: <Cart /> }]
  function drawRoutes(routes: Value | undefined, spot: Spot) {
    if (routes?.kind === "list") routes.items.forEach((item) => item.kind === "object" && drawRoute(item.parts, spot));
    else if (routes) drawValue(routes, spot);
  }

  // One route. What it draws shows only on the screens at and below its path.
  function drawRoute(props: Props, spot: Spot) {
    const above = spot.route;
    const path = textOf(props.get("path"));
    if (path.includes("{")) return void problems.add(`The path of the route "${path}" is known only while the app runs, so its screen is not in the map.`);

    const full = posix.resolve(path.startsWith(above.base) ? path : posix.join(above.base, path));
    const route: Route = { base: posix.resolve(full.replace(/\*$/, "")), up: path ? above : above.up, children: props.get("children"), screens: new Set() };
    const inside = { ...when(spot, { type: "Route", state: project.path, screens: route.screens }, true, start.names), route };
    const page = props.get("element") ?? props.get("Component");
    if (page) drawValue(page, inside);
    if (route.screens.size === 0) drawRoutes(route.children, inside);      // it has no element, or we did not find the <Outlet /> in it

    // Its own path is a screen too, but not when it only groups other routes or sends you on.
    if (route.goesTo) sendsOn.set(full, route);
    else if ((page || !route.children) && (props.has("path") || props.has("index")) && !sendsOn.has(full)) route.screens.add(full);
    route.screens.forEach((screen) => above.screens.add(screen));
  }

  // The screens that a link or navigate(...) can open. None when that is not known, like navigate(-1).
  function screensAt(to: Value | undefined, route: Route, steps = 0): string[] {
    return pathsOf(to).flatMap((text) => {
      const path = fullPath(text, route);
      const [screen] = [...allRoutes.screens, ...sendsOn.keys()].filter((item) => path && opens(path, item)).sort((a, b) => exactness(b) - exactness(a));
      const next = sendsOn.get(screen);
      if (next) return steps < 8 ? screensAt(next.goesTo, next, steps + 1) : [];      // 8 is enough, and stops two routes that send you to each other
      return screen ? [screen] : [];
    });
  }

  // ---- One tag ----

  function drawTag(node: Node, names: Names, spot: Spot): void {
    const tag = node.openingElement;
    const name = codeOf(tag.name);                               // "button", "Header" or "CartContext.Provider"
    const props: Props = new Map();
    for (const item of tag.attributes) {
      if (item.type === "JSXSpreadAttribute") addAll(props, meaning(item.argument, names));
      else props.set(item.name.name, item.value ? meaning(item.value, names) : { kind: "fixed", value: true });
    }
    if (node.children.length) props.set("children", { kind: "page", node: { type: "JSXFragment", children: node.children }, names });

    const component = /^[a-z]/.test(name) ? undefined : meaning(tag.name, names);
    if (component && ["function", "page", "pages"].includes(component.kind)) {
      if (drawing.filter((item) => item === node).length > 3) return;        // a component that draws itself
      drawing.push(node);
      drawValue(component, spot, props);
      drawing.pop();
      return;
    }
    const router = component?.kind === "router" ? component.name : "";
    if (router === "Route") return drawRoute(props, spot);
    if (router === "Outlet") return drawRoutes(spot.route.children, spot);
    if (router === "RouterProvider") return drawRoutes(props.get("router"), spot);
    if (router === "Navigate" && spot.checks.at(-1)?.test.type === "Route") spot.route.goesTo = props.get("to");      // always, not only when an "if" is true
    const isLink = LINKS.includes(router);
    if (isLink) node = { ...node, children: node.children.map((child: Node) => (child.expression?.body ? { ...child, expression: child.expression.body } : child)) };      // {({ isActive }) => <b>Cart</b>}: take what the function gives
    if (component && props.has("value")) project.contexts.set(name.replace(".Provider", ""), props.get("value")!);      // a React context being filled

    if (name === "dialog" || /dialog$/.test(textOf(props.get("role")))) spot = { ...spot, dialog: addDialog(node, names, props) };
    if (name === "h1") titles.push({ spot, text: tidy(wordsIn(node, names)) });
    if (name === "section" || name === "fieldset") spot = { ...spot, group: heading(node, names, ["legend", "h2", "h3"]) || spot.group };
    if (name === "form") spot = { ...spot, submit: props.get("onSubmit") };
    if (name === "option" && !props.has("disabled")) spot.options.push(tidy(wordsIn(node, names)));
    if (name === "label") {
      spot = { ...spot, label: tidy(wordsIn(node, names, true)) };
      labels.set(textOf(props.get("htmlFor")), spot.label);
    }
    if (tag.voiceId) spot = addControl(node, names, isLink ? "a" : name, props, spot, isLink ? [{ state: project.path, to: props.get("to") }] : []);

    node.children.forEach((child: Node) => draw(child, names, spot));
  }

  function addControl(node: Node, names: Names, tag: string, props: Props, spot: Spot, toScreen: Change[]): Spot {
    const type = textOf(props.get("type"));
    const isBox = tag === "textarea" || (tag === "input" && !["button", "submit", "reset"].includes(type)) || (/^[A-Z]/.test(tag) && !props.has("onClick"));
    const kind = tag === "select" ? "list" : ["checkbox", "radio"].includes(type) ? "choice" : type === "search" ? "search box" : isBox ? "text box" : "button";
    const says = [props.get("aria-label"), props.get("label")].map(textOf).find(Boolean) || spot.label;
    const inside = kind === "button" ? tidy(wordsIn(node, names)) : "";

    const actions = [...props].filter(([key]) => /^on[A-Z]/.test(key)).map(([, value]) => value);
    if (spot.submit && tag === "button" && type !== "button") actions.push(spot.submit);       // a button in a form sends the form

    const options: string[] = [];
    found.push({
      spot,
      htmlId: textOf(props.get("id")),
      changes: [...actions.flatMap((action) => changesOf(action)), ...toScreen],
      control: { id: node.openingElement.voiceId, kind, name: says || inside || textOf(props.get("placeholder")), group: spot.group || undefined, options, many: spot.many || undefined },
    });
    return { ...spot, options };
  }

  function addDialog(node: Node, names: Names, props: Props) {
    const titleId = textOf(props.get("aria-labelledby"));
    const title = titleId && [...walk(node.children)].find((item) => item.type === "JSXElement" && item.openingElement.attributes.some((prop: Node) => prop.name?.name === "id" && prop.value?.value === titleId));
    const id = `dialog${dialogs.length + 1}`;
    dialogs.push({ id, kind: "dialog", title: title ? tidy(wordsIn(title, names)) : textOf(props.get("aria-label")) || heading(node, names, ["h1", "h2", "h3"]) });
    return id;
  }

  // ---- The end: which screen is each control on? ----

  function finish() {
    const main = findScreenState();
    const words = main === project.path ? [...allRoutes.screens] : main ? [...new Set([...fixedWords(main.start), ...comparedWith(main), ...setTo(main)])] : [];

    // Crosses out the screens where a check cannot be true. What is left is where this part shows.
    const placesOf = (spot: Spot) => {
      if (spot.dialog) return [spot.dialog];
      const left = words.filter((word) => spot.checks.every((check) => isTrue(check.test, check.names, main!, word) !== !check.is));
      return left.length === words.length ? ["*"] : left;
    };

    const places: Place[] = words.map((word) => ({ id: word, kind: "screen", title: word }));
    for (const { spot, text } of titles) {
      for (const place of places) if (text && placesOf(spot).includes(place.id)) place.title = text;
    }

    // What people type in a search box is kept in a state too. A button that only changes that state is a search.
    const typed = new Set(found.filter(({ control }) => control.kind === "search box").flatMap(({ changes }) => changes.map((change) => change.state)));
    const isSearch = (changes: Change[]) => changes.length > 0 && changes.every(({ state, to }) => state !== main && typed.has(state) && textOf(to) !== "");      // "" only empties the box

    const lines = new Set<string>();                             // a set, so nothing is listed twice
    for (const { spot, control, htmlId, changes } of found) {
      const name = (htmlId && labels.get(htmlId)) || control.name;
      const leadsTo = changes.filter((change) => change.state === main).flatMap((change) => (main === project.path ? screensAt(change.to, spot.route) : fixedWords(change.to)))[0];
      if (!name) problems.add(`${control.id} has no name, so voice cannot use it. Give it words or an aria-label.`);
      for (const place of placesOf(spot)) {
        const { id, kind, group, options, many } = control;
        lines.add(JSON.stringify({ id, place, kind, name, group, options: options?.length ? options : undefined, many, leadsTo, finds: (kind === "button" && isSearch(changes)) || undefined }));
      }
    }
    if (!main) problems.add("No screens found. This app changes screens in a way the scan does not know yet.");
    const controls = [...lines].map((line): MapControl => JSON.parse(line));
    return { places: [...places, ...dialogs], controls, names: namesIn(controls), problems: [...problems] };
  }

  // The app's own words, like the names of its products, so speech to text can listen for them.
  // A control called "Add {dish.name}" tells us that "name" matters. Then we take every name from the lists in the code.
  function namesIn(controls: MapControl[]): string[] {
    const shown = controls.map((control) => control.name).join("\n");
    const parts = new Set([...shown.matchAll(/\.(\w+)\}/g)].map(([, part]) => part));
    const lists = [...project.files.values()].flatMap((file) => [...walk(file.program)]).filter((node) => node.type === "ArrayExpression");
    const items = lists.flatMap((list) => list.elements).filter((item) => item?.type === "ObjectExpression").flatMap((item) => item.properties);
    const words = items.filter((item) => typeof item.value?.value === "string" && (parts.has(item.key.name) || shown.includes(item.value.value))).map((item) => item.value.value);
    return [...new Set<string>(words)];
  }

  // The app's screens hang on one state. It is the one that buttons set to the most different words.
  // With React Router it is the path, whatever else the app keeps in a state.
  function findScreenState(): State | undefined {
    if (allRoutes.screens.size > 1) return project.path;
    const states = new Set(allChecks().flatMap(({ test, names }) => comparisons(test, names).map(({ state }) => state)));
    const count = (state: State) => new Set([...fixedWords(state.start), ...setTo(state)]).size;
    const [best] = [...states].sort((a, b) => count(b) - count(a));
    return best && count(best) > 1 ? best : undefined;
  }
  const allChecks = () => [...found, ...titles].flatMap(({ spot }) => spot.checks);
  const setTo = (state: State) => found.flatMap(({ changes }) => changes).filter((change) => change.state === state).flatMap((change) => fixedWords(change.to));
  const comparedWith = (state: State) => allChecks().flatMap(({ test, names }) => comparisons(test, names)).filter((item) => item.state === state).map((item) => item.word);

  const start = load(entry, project);
  const render = [...walk(start.program)].find((node) => node.type === "CallExpression" && node.callee.property?.name === "render");
  draw(render?.arguments[0], start.names, { checks: [], dialog: "", group: "", label: "", many: false, options: [], route: allRoutes });
  return finish();
}

// ---- Checks ----

const when = (spot: Spot, test: Node, is: boolean, names: Names): Spot => ({ ...spot, checks: [...spot.checks, { test, is, names }] });
const equals = (left: Node, right: Node): Node => ({ type: "BinaryExpression", operator: "===", left, right });
const or = (left: Node, right: Node): Node => ({ type: "LogicalExpression", operator: "||", left, right });
const stops = (node: Node) => [...walk(node)].some((item) => item.type === "ReturnStatement");

// Every place where a check compares a state with a fixed word, like screen === "home".
function comparisons(test: Node, names: Names) {
  return [...walk(test)].flatMap((node) => {
    if (node.type !== "BinaryExpression" || !/^[!=]==?$/.test(node.operator)) return [];
    const left = meaning(node.left, names);
    return left.kind === "state" ? fixedWords(meaning(node.right, names)).map((word) => ({ state: left.state, word, node })) : [];
  });
}

// Is this check true when the open screen is this word? Gives undefined when the screen alone cannot tell.
function isTrue(test: Node, names: Names, main: State, screen: string): boolean | undefined {
  if (test.type === "Route") return test.state === main ? test.screens.has(screen) : undefined;
  if (test.type === "ParenthesizedExpression") return isTrue(test.expression, names, main, screen);
  if (test.type === "UnaryExpression" && test.operator === "!") {
    const inside = isTrue(test.argument, names, main, screen);
    return inside === undefined ? undefined : !inside;
  }
  if (test.type === "LogicalExpression") {
    const sides = [isTrue(test.left, names, main, screen), isTrue(test.right, names, main, screen)];
    const decides = test.operator === "||";                      // one true side is enough for "||", one false side for "&&"
    if (sides.includes(decides)) return decides;
    return sides.includes(undefined) ? undefined : !decides;
  }
  const same = comparisons(test, names).find((item) => item.node === test && item.state === main);
  return same ? (same.word === screen) === (test.operator[0] === "=") : undefined;
}

// ---- Paths ----

// The full path of a link inside this route. As in React Router, each ".." at the start goes up one route.
// Gives undefined when the link stays on this screen, goes to another website, or is not known.
function fullPath(to: string, route: Route): string | undefined {
  const [path] = to.split(/[?#]/);
  if (!path || /^\{|\s|^\w+:|^\/\//.test(path)) return undefined;
  const parts = path.split("/");
  while (parts[0] === "..") {
    parts.shift();
    route = route.up ?? route;
  }
  return posix.resolve(route.base, parts.join("/"));
}

// Does this path open this screen? "/product/{dish.id}" opens "/product/:id".
function opens(path: string, screen: string): boolean {
  const parts = screen.split("/").slice(1).map((part) => {
    if (part === "*") return "(/[^{]*)?";                        // anything but a {gap}, because a gap could also be the name of another screen
    const one = part.startsWith(":") ? "/[^/]+" : `/${part.replace(/\?$/, "").replace(/\W/g, "\\$&")}`;
    return part.endsWith("?") ? `(${one})?` : one;               // "/menu/:kind?" is also open at "/menu"
  });
  return new RegExp(`^${parts.join("")}$`, "i").test(path);
}

// When a path fits more screens, the most exact one opens: "/product/new", then "/product/:id", then "/product/*". React Router counts like this too.
const exactness = (screen: string) => screen.split("/").reduce((sum, part) => sum + (part === "*" ? -1 : part.startsWith(":") ? 4 : 11), 0);

// ---- Words ----

// The words in a piece of page.
function wordsIn(node: Node, names: Names, skipControls = false): string {
  switch (node?.type) {
    case "JSXText":
      return node.value.replace(/\s+/g, " ");
    case "JSXFragment":
      return node.children.map((child: Node) => wordsIn(child, names, skipControls)).join("");
    case "JSXElement": {
      const tag = node.openingElement;
      const hidden = codeOf(tag.name) === "svg" || tag.attributes.some((item: Node) => item.name?.name === "aria-hidden");
      if (hidden || (skipControls && tag.voiceId)) return "";
      return ` ${node.children.map((child: Node) => wordsIn(child, names, skipControls)).join("")} `;
    }
    case "JSXExpressionContainer":
      return wordsIn(node.expression, names, skipControls);
    case "LogicalExpression":
      return wordsIn(node.right, names, skipControls);
    case "JSXEmptyExpression":
      return "";
    default: {
      const value = meaning(node, names);
      if (value.kind !== "page") return textOf(value);
      if (value.node !== node) return wordsIn(value.node, value.names, skipControls);
      const sides = [node.consequent, node.alternate].map((side) => tidy(wordsIn(side, names, skipControls)));      // open ? <b>Hide</b> : <b>Show</b>
      return [...new Set(sides)].filter(Boolean).join(" / ");
    }
  }
}

function heading(node: Node, names: Names, tags: string[]): string {
  const title = [...walk(node.children)].find((item) => item.type === "JSXElement" && tags.includes(codeOf(item.openingElement.name)));
  return title ? tidy(wordsIn(title, names)) : "";
}
