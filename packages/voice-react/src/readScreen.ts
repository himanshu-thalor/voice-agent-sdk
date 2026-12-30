// Looks at the page and lists everything a person could tap or fill in. No React here.
// It reads the page React has drawn, so the app does not have to tell us anything.

export interface Control {
  id: string;               // its name in the app map, like "Header.button2". Empty if it is not in the map
  kind: "button" | "text box" | "search box" | "list" | "choice";   // a choice is a tick box or a round option
  name: string;             // what a person would call it, like "Add Blue Shirt"
  value: string;            // what is in it now, empty for buttons
  options: string[];        // what it can be set to: the values of a list, or on and off for a tick box
  about: string;            // the words next to it in the same row, like a price or a description
  group: string;            // the heading above it, like "Size"
  off: boolean;             // true when the app has switched it off, so it cannot be used now
  element: HTMLElement;     // the real thing on the page, so we can tap it later
}

const CAN_USE = "button, a[href], input, select, textarea, [data-voice-id]";   // what counts as usable
const NOT_WORDS = "select, svg, [aria-hidden='true']";                 // parts that are not words to read
const OUR_OWN = "[data-voice-ui]";                                     // the voice button itself

// Joins all the words inside something.
function wordsIn(node: Node): string {
  let words = "";
  for (const child of node.childNodes) {
    if (child instanceof Text) words += child.data;                    // plain words, take them
    else if (child instanceof Element && !child.matches(NOT_WORDS)) words += ` ${wordsIn(child)} `;   // look inside
  }
  return words.replace(/\s+/g, " ").trim();                            // turn long gaps into one space
}

// Finds the name of a control. Tries the best place first, then the next one.
function nameOf(element: HTMLElement): string {
  const label = (element as HTMLInputElement).labels?.[0];             // the <label> next to a box
  return (
    element.getAttribute("aria-label") ||
    (label && wordsIn(label)) ||
    element.getAttribute("placeholder") ||
    wordsIn(element)
  );
}

// The heading of the part of the page it is in.
function headingOf(element: HTMLElement): string {
  const heading = element.closest("section, fieldset")?.querySelector("legend, h2, h3");
  return heading ? wordsIn(heading) : "";
}

function describe(element: HTMLElement): Control {
  const control: Control = { id: element.dataset.voiceId ?? "", kind: "button", name: nameOf(element), value: "", options: [], about: "", group: headingOf(element), off: element.matches(":disabled"), element };
  const row = element.closest("li, tr, article") ?? (control.off ? element.parentElement : null);   // the words next to it often say why it is off
  if (row) control.about = wordsIn(row).slice(0, 110);

  if (element instanceof HTMLSelectElement) {
    control.kind = "list";
    control.value = element.selectedOptions[0]?.text ?? "";
    control.options = [...element.options].filter((option) => !option.disabled).map((option) => option.text);
  } else if (element instanceof HTMLInputElement && ["checkbox", "radio"].includes(element.type)) {
    control.kind = "choice";
    control.value = element.checked ? "on" : "off";
    if (element.type === "checkbox") control.options = ["on", "off"];
  } else if (element instanceof HTMLTextAreaElement) {
    control.kind = "text box";
    control.value = element.value;
  } else if (element instanceof HTMLInputElement && !["button", "submit", "reset"].includes(element.type)) {
    control.kind = element.type === "search" ? "search box" : "text box";
    control.value = element.type === "password" ? "" : element.value;  // never read a password
  }
  return control;
}

export function readScreen(): Control[] {
  return [...document.querySelectorAll<HTMLElement>(CAN_USE)]          // find everything usable
    .filter((element) => !element.closest(OUR_OWN))                    // not our own voice button
    .filter((element) => element.checkVisibility())                    // not hidden
    .map(describe)                                                     // describe each one
    .filter((control) => control.name !== "");                         // skip things with no name
}

// The name of what you tapped yourself. Nothing if it was an empty spot, or our own button.
export function nameOfTapped(spot: EventTarget | null): string | undefined {
  const control = spot instanceof Element ? spot.closest<HTMLElement>(CAN_USE) : null;
  return control && !control.closest(OUR_OWN) ? nameOf(control) : undefined;
}

// If the app has a question box open, like "Leave without saving?", gives its text and its buttons.
// warning: the app marked it as one, with the role "alertdialog".
export function readQuestion(): { text: string; buttons: Control[]; warning: boolean } | null {
  const boxes = [...document.querySelectorAll<HTMLElement>("[role='alertdialog'], [role='dialog'], dialog[open]")];
  const box = boxes.find((item) => item.checkVisibility() && !item.closest(OUR_OWN));
  if (!box) return null;

  const buttons = readScreen().filter((control) => control.kind === "button" && box.contains(control.element));
  if (buttons.length === 0) return null;
  const title = document.getElementById(box.getAttribute("aria-labelledby") ?? "");
  return { text: title ? wordsIn(title) : box.getAttribute("aria-label") ?? "", buttons, warning: box.getAttribute("role") === "alertdialog" };
}
