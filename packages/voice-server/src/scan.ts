// Draws the app on paper. It starts where the app starts and goes into every component React would draw.
// On the way it writes down each control, the screen it is on, and the screen it leads to.
// Nothing in here knows about food, carts or any other app.
import { walk, type Node } from "./controls.ts";
import { addAll, changesOf, codeOf, enter, fixedWords, hasPage, load, meaning, remember, textOf, tidy, type Change, type Names, type Project, type Props, type State, type Value } from "./meaning.ts";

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
  ask?: true;            // voice must always ask before this one
}

interface Check { test: Node; is: boolean; names: Names }       // "screen === 'home'" has to be true here, or not true

// Where we are while drawing.
interface Spot {
  checks: Check[];       // what has to be true for this part to show
  dialog: string;        // the question box we are inside
  group: string;         // the heading above
  label: string;         // the words of the <label> around it
  many: boolean;         // inside a list
  options: string[];     // collects the values of a list
  submit?: Value;        // what the form around it does
}

const SHORT_LIST = 12;   // a list written in the code, like tabs or ways to pay, is drawn item by item up to this length

export function scan(entry: string) {
  const project: Project = { files: new Map(), contexts: new Map() };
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
    if (component && props.has("value")) project.contexts.set(name.replace(".Provider", ""), props.get("value")!);      // a React context being filled

    if (name === "dialog" || /dialog$/.test(textOf(props.get("role")))) spot = { ...spot, dialog: addDialog(node, names, props) };
    if (name === "h1") titles.push({ spot, text: tidy(wordsIn(node, names)) });
    if (name === "section" || name === "fieldset") spot = { ...spot, group: heading(node, names, ["legend", "h2", "h3"]) || spot.group };
    if (name === "form") spot = { ...spot, submit: props.get("onSubmit") };
    if (name === "option") spot.options.push(tidy(wordsIn(node, names)));
    if (name === "label") {
      spot = { ...spot, label: tidy(wordsIn(node, names, true)) };
      labels.set(textOf(props.get("htmlFor")), spot.label);
    }
    if (tag.voiceId) spot = addControl(node, names, name, props, spot);

    node.children.forEach((child: Node) => draw(child, names, spot));
  }

  function addControl(node: Node, names: Names, tag: string, props: Props, spot: Spot): Spot {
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
      changes: actions.flatMap((action) => changesOf(action)),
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
    const words = main ? [...new Set([...fixedWords(main.start), ...comparedWith(main), ...setTo(main)])] : [];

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

    const lines = new Set<string>();                             // a set, so nothing is listed twice
    for (const { spot, control, htmlId, changes } of found) {
      const name = (htmlId && labels.get(htmlId)) || control.name;
      const leadsTo = changes.filter((change) => change.state === main).flatMap((change) => fixedWords(change.to))[0];
      if (!name) problems.add(`${control.id} has no name, so voice cannot use it. Give it words or an aria-label.`);
      for (const place of placesOf(spot)) {
        const { id, kind, group, options, many } = control;
        lines.add(JSON.stringify({ id, place, kind, name, group, options: options?.length ? options : undefined, many, leadsTo }));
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
  function findScreenState(): State | undefined {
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
  draw(render?.arguments[0], start.names, { checks: [], dialog: "", group: "", label: "", many: false, options: [] });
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
      return value.kind === "page" ? wordsIn(value.node, value.names, skipControls) : textOf(value);
    }
  }
}

function heading(node: Node, names: Names, tags: string[]): string {
  const title = [...walk(node.children)].find((item) => item.type === "JSXElement" && tags.includes(codeOf(item.openingElement.name)));
  return title ? tidy(wordsIn(title, names)) : "";
}
