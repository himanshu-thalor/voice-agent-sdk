// Taps and types on the page, the way a person would.

// Waits until nothing on the page has changed for a quarter of a second, but never longer than 2 seconds.
function pageSettled(): Promise<void> {
  return new Promise((resolve) => {
    let quiet = setTimeout(finish, 250);
    const limit = setTimeout(finish, 2000);
    const watcher = new MutationObserver(() => {         // something changed, so wait again
      clearTimeout(quiet);
      quiet = setTimeout(finish, 250);
    });
    watcher.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true });

    function finish() {
      watcher.disconnect();
      clearTimeout(quiet);
      clearTimeout(limit);
      resolve();
    }
  });
}

export async function tap(element: HTMLElement) {
  element.scrollIntoView({ block: "center" });
  const settled = pageSettled();
  element.click();
  await settled;
}

// Puts text in a box, or picks a value in a list.
export async function fill(element: HTMLElement, value: string) {
  element.scrollIntoView({ block: "center" });
  const settled = pageSettled();
  // React ignores a plain "element.value = value", so we use the browser's own setter and announce the change.
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), "value")?.set?.call(element, value);
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
  await settled;
}
