// Finds the controls in the app's code: everything a person can press or fill in.
// Each gets a steady name, like "Header.button2": the component, the tag, and its number in that component.
// The map and the real page both use this name, so the two can be matched.
import path from "node:path";
import { parseSync } from "vite";

export type Node = any;        // one piece of code, as Vite's own reader gives it

const TAGS = ["button", "a", "input", "select", "textarea"];
export const LINKS = ["Link", "NavLink"];                  // React Router's links. On the page each becomes an <a>
export const isRouter = (source = "") => /^react-router(-dom|\/dom)?$/.test(source);

// Goes through a piece of code and everything inside it.
export function* walk(node: Node): Generator<Node> {
  if (Array.isArray(node)) {
    for (const item of node) yield* walk(item);
  } else if (typeof node?.type === "string") {
    yield node;
    for (const key in node) yield* walk(node[key]);
  }
}

// Puts the steady name on every control in a file, and returns those controls.
export function nameControls(program: Node, file: string): Node[] {
  const controls: Node[] = [];
  const fromPackages = program.body
    .filter((line: Node) => line.type === "ImportDeclaration" && !line.source.value.startsWith("."))
    .flatMap((line: Node) => line.specifiers.map((item: Node) => item.local.name));
  const links = program.body                       // also with another name: import { Link as A } from "react-router"
    .filter((line: Node) => line.type === "ImportDeclaration" && isRouter(line.source.value))
    .flatMap((line: Node) => line.specifiers.filter((item: Node) => LINKS.includes(item.imported?.name)).map((item: Node) => item.local.name));

  function isControl(tag: Node) {
    const name = tag.name.name ?? "";
    const has = (prop: string) => tag.attributes.some((item: Node) => item.name?.name === prop);
    if (/^[a-z]/.test(name)) return TAGS.includes(name) || has("onClick");
    if (links.includes(name)) return true;
    return fromPackages.includes(name) && (has("onClick") || has("onChange"));    // <Button onClick={...}> from a package
  }

  function visit(node: Node, component: string, count: Record<string, number>) {
    if (Array.isArray(node)) return node.forEach((item) => visit(item, component, count));
    if (typeof node?.type !== "string") return;

    if (/^[A-Z]/.test(node.id?.name ?? "")) {       // a component starts here, so count from 1 again
      component = node.id.name;
      count = {};
    }
    if (node.type === "JSXOpeningElement" && isControl(node)) {
      const tag = node.name.name;
      count[tag] = (count[tag] ?? 0) + 1;
      node.voiceId = `${component}.${tag}${count[tag]}`;
      controls.push(node);
    }
    for (const key in node) visit(node[key], component, count);
  }

  visit(program, path.parse(file).name, {});
  return controls;
}

// Writes data-voice-id="Header.button2" into each control, so the running page carries the same names as the map.
export function stamp(code: string, file: string) {
  const controls = nameControls(parseSync(file, code).program, file);
  controls.sort((a, b) => b.start - a.start);       // from the end, so the earlier places stay right
  for (const tag of controls) {
    const end = (tag.typeArguments ?? tag.name).end;
    code = `${code.slice(0, end)} data-voice-id="${tag.voiceId}"${code.slice(end)}`;
  }
  return code;
}
