// Works out what a piece of code stands for, without running the app.
// For example, in <Header onCart={() => goTo("cart")} /> the name onCart stands for the function () => goTo("cart").
import fs from "node:fs";
import path from "node:path";
import { parseSync } from "vite";
import { isRouter, nameControls, walk, type Node } from "./controls.ts";

export interface State { name: string; start: Value }                      // one useState in the app
export interface Change { state: State; to?: Value }                       // a button sets this state to this
export type Props = Map<string, Value>;

export type Value =
  | { kind: "fixed"; value: unknown }                                       // "home", 1 or null
  | { kind: "words"; text: string }                                         // `Add ${dish.name}`
  | { kind: "function"; node: Node; names: Names }
  | { kind: "page"; node: Node; names: Names }                              // <Home />, to be drawn later
  | { kind: "pages"; key: Node; names: Names; from: Props }                 // pages[screen]
  | { kind: "object"; parts: Props }                                        // { home: ..., cart: ... }
  | { kind: "list"; items: Value[] }                                        // ["UPI", "Card"]
  | { kind: "either"; options: Value[] }                                    // open ? "Hide" : "Show"
  | { kind: "state"; state: State }                                         // screen
  | { kind: "setter"; state: State }                                        // setScreen
  | { kind: "router"; name: string }                                        // Link, Route or useNavigate, from React Router
  | { kind: "unknown"; text: string; sum?: () => string };                  // known only while the app runs. sum is how "/product/" + id reads

// Shared by the whole scan: the files read so far, what each React context holds, and the open path, for apps with React Router.
// The path works like one more useState: navigate("/cart") sets it to "/cart".
export interface Project { files: Map<string, File>; contexts: Props; path: State }
interface File { program: Node; names: Names; exports: Map<string, () => Value | undefined> }

// The names that can be used at one place in the code. A name that is not here is looked up further out.
export class Names {
  project: Project;
  outer?: Names;
  private list = new Map<string, () => Value>();

  constructor(project: Project, outer?: Names) {
    this.project = project;
    this.outer = outer;
  }
  set(name: string, work: () => Value) {
    this.list.set(name, once(work));
  }
  get(name: string): Value | undefined {
    return this.list.get(name)?.() ?? this.outer?.get(name);
  }
}

const unknown = (text: string): Value => ({ kind: "unknown", text });
const NOTHING: Value = { kind: "fixed", value: undefined };                 // for example a prop that was not passed
export const hasPage = (node: Node) => [...walk(node)].some((item) => item.type === "JSXElement" || item.type === "JSXFragment");
export const tidy = (text: string) => text.replace(/\s+/g, " ").trim();
export const codeOf = (node: Node) => tidy(node.file.code.slice(node.start, node.end));

// Does the work the first time only. A useState must stay one state, however often it is looked at.
function once<T>(work: () => T): () => T {
  let done: { result: T } | undefined;
  return () => (done ??= { result: work() }).result;
}

// ---- Files ----

export function load(file: string, project: Project): File {
  const known = project.files.get(file);
  if (known) return known;

  const code = fs.readFileSync(file, "utf8");
  const { program, errors } = parseSync(file, code) as Node;
  if (errors.length) throw new Error(`${path.basename(file)} has a mistake in it: ${errors[0].message}`);
  for (const node of walk(program)) node.file = { name: file, code };        // so each piece knows where it came from
  nameControls(program, file);

  const names = new Names(project);
  const exports: File["exports"] = new Map();
  const result = { program, names, exports };
  project.files.set(file, result);                                          // before going on, because files can import each other

  for (const line of program.body) {
    const target = line.source && findFile(file, line.source.value);
    const from = (name: string): Value | undefined => (isRouter(line.source?.value) ? { kind: "router", name } : target && load(target, project).exports.get(name)?.());

    if (line.type === "ImportDeclaration") {
      for (const item of line.specifiers) {
        const wanted = item.type === "ImportDefaultSpecifier" ? "default" : item.imported?.name;
        names.set(item.local.name, () => from(wanted) ?? unknown(item.local.name));
      }
    } else if (line.type === "ExportDefaultDeclaration") {
      remember(line.declaration, names);
      exports.set("default", () => meaning(line.declaration, names));
    } else if (line.type === "ExportAllDeclaration") {
      if (target) load(target, project).exports.forEach((value, name) => exports.set(name, value));
    } else if (line.type === "ExportNamedDeclaration") {
      remember(line.declaration, names);
      for (const made of [line.declaration, ...(line.declaration?.declarations ?? [])]) {
        if (made?.id) exports.set(made.id.name, () => names.get(made.id.name));
      }
      for (const { local, exported } of line.specifiers) {
        exports.set(exported.name, () => (line.source ? from(local.name) : names.get(local.name)));
      }
    } else {
      remember(line, names);
    }
  }
  return result;
}

// "./screens/Home" -> the real file. Returns nothing for a package, because that is not the app's own code.
function findFile(from: string, wanted: string) {
  if (!wanted.startsWith(".")) return undefined;
  const start = path.resolve(path.dirname(from), wanted);
  const endings = ["", ".tsx", ".ts", ".jsx", ".js", "/index.tsx", "/index.ts", "/index.jsx", "/index.js"];
  return endings.map((ending) => start + ending).find((file) => /\.[jt]sx?$/.test(file) && fs.existsSync(file));
}

// ---- Names ----

// Takes in a line such as "const x = ..." or "function x() {}".
export function remember(line: Node, names: Names) {
  if (line?.type === "FunctionDeclaration" && line.id) names.set(line.id.name, () => meaning(line, names));
  if (line?.type === "VariableDeclaration") {
    for (const item of line.declarations) bind(item.id, once(() => meaning(item.init, names)), names);
  }
}

// Gives a value its name. Also takes apart { dish, onChange } and [screen, setScreen].
function bind(target: Node, value: () => Value | undefined, names: Names) {
  if (target.type === "Identifier") {
    names.set(target.name, () => {
      const result = value() ?? NOTHING;
      if (result.kind === "state") result.state.name ||= target.name;
      return result.kind === "unknown" && !isShort(result.text) ? { ...result, text: target.name } : result;
    });
  } else if (target.type === "AssignmentPattern") {                         // { size = "big" }
    bind(target.left, () => value() ?? meaning(target.right, names), names);
  } else if (target.type === "ArrayPattern") {
    target.elements.forEach((item: Node, i: number) => {
      const pick = () => { const all = value(); return all?.kind === "list" ? all.items[i] : unknown(item.name ?? ""); };
      if (item) bind(item, pick, names);
    });
  } else if (target.type === "ObjectPattern") {
    const taken = target.properties.map((item: Node) => item.key?.name);
    for (const item of target.properties) {
      if (item.type === "RestElement") bind(item.argument, () => without(value(), taken), names);      // { dish, ...rest }
      else bind(item.value, () => partOf(value(), item.key.name), names);
    }
  }
}

// props.dish or bill.count. Gives undefined when it is not there.
function partOf(owner: Value | undefined, key: string): Value | undefined {
  if (owner?.kind === "object") return owner.parts.get(key);
  const from = owner?.kind === "state" ? owner.state.name : owner?.kind === "unknown" && isShort(owner.text) ? owner.text : "";
  return unknown(from ? `${from}.${key}` : key);
}

function without(owner: Value | undefined, taken: string[]): Value | undefined {
  if (owner?.kind !== "object") return undefined;
  return { kind: "object", parts: new Map([...owner.parts].filter(([key]) => !taken.includes(key))) };
}

// ---- Values ----

export function meaning(node: Node, names: Names): Value {
  switch (node?.type) {
    case "Identifier":
    case "JSXIdentifier":
      return names.get(node.name) ?? unknown(node.name);
    case "Literal":
      return { kind: "fixed", value: node.value };
    case "JSXElement":
    case "JSXFragment":
      return { kind: "page", node, names };
    case "ArrowFunctionExpression":
    case "FunctionExpression":
    case "FunctionDeclaration":
      return { kind: "function", node, names };
    case "TemplateLiteral":
      return { kind: "words", text: tidy(node.quasis.map((part: Node, i: number) => part.value.cooked + textOf(node.expressions[i] && meaning(node.expressions[i], names))).join("")) };
    case "ConditionalExpression":
      if (hasPage(node)) return { kind: "page", node, names };
      return { kind: "either", options: [meaning(node.consequent, names), meaning(node.alternate, names)] };
    case "LogicalExpression":
      if (hasPage(node)) return { kind: "page", node, names };
      return node.operator === "&&" ? meaning(node.right, names) : { kind: "either", options: [meaning(node.left, names), meaning(node.right, names)] };
    case "ArrayExpression":
      if (node.elements.some((item: Node) => item?.type === "SpreadElement")) return unknown(codeOf(node));
      return { kind: "list", items: node.elements.map((item: Node) => meaning(item, names)) };
    case "ObjectExpression": {
      const parts: Props = new Map();
      for (const item of node.properties) {
        if (item.type === "SpreadElement") addAll(parts, meaning(item.argument, names));
        else if (!item.computed) parts.set(item.key.name ?? String(item.key.value), meaning(item.value, names));
      }
      return { kind: "object", parts };
    }
    case "MemberExpression": {
      const owner = meaning(node.object, names);
      if (!node.computed) return partOf(owner, node.property.name) ?? NOTHING;
      return owner.kind === "object" ? { kind: "pages", key: node.property, names, from: owner.parts } : unknown(codeOf(node));
    }
    case "CallExpression":
      return resultOf(node, names);
    case "BinaryExpression": {
      const sides = () => [node.left, node.right].map((side) => meaning(side, names));
      const sum = () => sides().map((side) => pathsOf(side)[0] ?? textOf(side)).join("");
      return { ...unknown(node.file ? codeOf(node) : ""), ...(node.operator === "+" && { sum }) };
    }
    case "JSXExpressionContainer":
    case "ParenthesizedExpression":
    case "ChainExpression":
    case "TSAsExpression":
    case "TSNonNullExpression":
    case "TSSatisfiesExpression":
      return meaning(node.expression, names);
    default:
      return unknown(node?.file ? codeOf(node) : "");
  }
}

// What a call such as useState("home") or useCart() gives back.
function resultOf(node: Node, names: Names): Value {
  const name = codeOf(node.callee).replace("React.", "");
  const first = node.arguments[0];

  if (name === "useState") {
    const state: State = { name: "", start: meaning(first, names) };
    return { kind: "list", items: [{ kind: "state", state }, { kind: "setter", state }] };
  }
  if (["memo", "forwardRef", "useCallback"].includes(name)) return meaning(first, names);
  if (name === "useContext" || name === "use") return names.project.contexts.get(codeOf(first)) ?? unknown(name);
  if (name === "lazy") {                                                    // lazy(() => import("./screens/Home"))
    const wanted = [...walk(first)].find((item) => item.type === "ImportExpression")?.source.value;
    const target = wanted && findFile(node.file.name, wanted);
    return (target && load(target, names.project).exports.get("default")?.()) || unknown(name);
  }

  const called = name === "useMemo" ? meaning(first, names) : meaning(node.callee, names);
  if (called.kind === "router" && called.name === "useNavigate") return { kind: "setter", state: names.project.path };
  if (called.kind === "router" && /^create(\w+Router|RoutesFrom\w+)$/.test(called.name)) return meaning(first, names);      // createBrowserRouter([...]): its list of routes
  if (!/^use[A-Z]/.test(name) || called.kind !== "function") return unknown(codeOf(node));

  // One of the app's own hooks: look at what it returns.
  const inner = enter(called, node.arguments.map((item: Node) => meaning(item, names)));
  const body = called.node.body;
  if (body.type !== "BlockStatement") return meaning(body, inner);
  for (const line of body.body) remember(line, inner);
  return meaning(body.body.findLast((line: Node) => line.type === "ReturnStatement")?.argument, inner);
}

// Steps into a function: its own names, with the parameters filled in.
export function enter(called: { node: Node; names: Names }, args: Value[]): Names {
  const inner = new Names(called.names.project, called.names);
  called.node.params.forEach((param: Node, i: number) => bind(param, () => args[i] ?? unknown(param.name ?? ""), inner));
  return inner;
}

// What a function changes in the end. Follows every call until it reaches a setter, such as setScreen("cart").
export function changesOf(value: Value | undefined, args: Value[] = [], depth = 0): Change[] {
  if (value?.kind === "setter") return [{ state: value.state, to: args[0] }];
  if (value?.kind === "either") return value.options.flatMap((option) => changesOf(option, args, depth));
  if (value?.kind !== "function" || depth > 8) return [];                   // 8 calls deep is enough, and stops endless loops

  const names = enter(value, args);
  const inside = [...walk(value.node.body)];
  for (const node of inside) remember(node, names);
  return inside
    .filter((node) => node.type === "CallExpression")
    .flatMap((node) => changesOf(meaning(node.callee, names), node.arguments.map((item: Node) => meaning(item, names)), depth + 1));
}

// Copies the parts of { ...props } into a list of parts.
export function addAll(parts: Props, more: Value) {
  if (more.kind === "object") more.parts.forEach((value, key) => parts.set(key, value));
}

// ---- Words ----

const isShort = (text: string) => /^[\w.]+$/.test(text);                    // a name like dish.name, not a long piece of code

// How a value reads. What is known only while the app runs becomes a gap, like {dish.name}.
export function textOf(value: Value | undefined): string {
  switch (value?.kind) {
    case "fixed":
      return ["string", "number"].includes(typeof value.value) ? String(value.value) : "";
    case "words":
      return value.text;
    case "either":
      return [...new Set(value.options.map(textOf))].filter(Boolean).join(" / ");
    case "state":
      return `{${value.state.name}}`;
    case "unknown":
      return isShort(value.text) ? `{${value.text}}` : value.text && "{…}";
    default:
      return "";
  }
}

// The fixed words a value can be. For open ? "cart" : "home" it gives both.
export function fixedWords(value: Value | undefined): string[] {
  if (value?.kind === "either") return value.options.flatMap(fixedWords);
  return value?.kind === "fixed" && typeof value.value === "string" ? [value.value] : [];
}

// The paths a link can go to. Unlike fixedWords, this also takes `/product/${dish.id}` and { pathname: "/cart" }.
export function pathsOf(value: Value | undefined): string[] {
  if (value?.kind === "either") return value.options.flatMap(pathsOf);
  if (value?.kind === "object") return pathsOf(value.parts.get("pathname"));
  if (value?.kind === "unknown") return value.sum ? [value.sum()] : [];
  return value?.kind === "words" ? [value.text] : fixedWords(value);
}
