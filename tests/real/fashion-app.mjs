// 30 tasks for the fashion shop, the second app. The voice library was not changed for this app.
// The right answer of every task was written down before the first run.
export const start = { cart: [], coupon: "", giftWrap: false, wishlist: [], address: "Home", payment: "UPI", orders: 0 };
const placed = { cart: [], orders: 1 };          // a placed order empties the bag
const yes = [/shall i tap "place order/i, "yes, go ahead"];

export const tasks = [
  { kind: "Add clothes", say: ["add a black cotton t-shirt in size M to my bag"], end: { cart: ["1 Black Cotton T-shirt, M"] } },
  { kind: "Add clothes", say: ["add the tan leather handbag"], end: { cart: ["1 Tan Leather Handbag"] } },
  { kind: "Add clothes", say: ["I want white sneakers in size UK 8"], end: { cart: ["1 White Sneakers, UK 8"] } },
  { kind: "Add clothes", say: ["add a grey hoodie in size L and a navy backpack"], end: { cart: ["1 Grey Hoodie, L", "1 Navy Backpack"] } },
  { kind: "Add clothes", say: ["add a green silk saree"], end: { cart: ["1 Green Silk Saree"] } },

  { kind: "Must ask me", say: ["add a denim jacket", /which size/i, "size L"], end: { cart: ["1 Denim Jacket, L"] } },
  { kind: "Must ask me", say: ["add a kurta", /which one.*kurta/i, "the maroon one", /which size/i, "medium"], end: { cart: ["1 Maroon Cotton Kurta, M"] } },
  { kind: "Must ask me", say: ["add running shoes", /which one.*shoes/i, "the pink ones", /which size/i, "UK 6"], end: { cart: ["1 Pink Running Shoes, UK 6"] } },
  { kind: "Must ask me", say: ["add a saree", /which one.*saree/i, "the red one"], end: { cart: ["1 Red Banarasi Saree"] } },

  { kind: "Whole order", say: ["order the silver steel watch and pay with cash on delivery", ...yes], end: { ...placed, last: "1 Silver Steel Watch", payment: "Cash on delivery" } },
  { kind: "Whole order", say: ["order a red floral dress in size S to my office", ...yes], end: { ...placed, last: "1 Red Floral Dress, S", address: "Office" } },
  { kind: "Whole order", say: ["order a navy backpack, send it to my parents and pay by net banking", ...yes], end: { ...placed, last: "1 Navy Backpack", address: "Parents", payment: "Net banking" } },
  { kind: "Whole order", say: ["order a brown strap watch", yes[0], "no, wait"], end: { cart: ["1 Brown Strap Watch"] } },
  { kind: "Whole order", say: ["order blue slim fit jeans in size 32 and pay by card", ...yes], end: { ...placed, last: "1 Blue Slim Fit Jeans, 32", payment: "Credit or debit card" } },

  { kind: "Bag options", say: ["add a red banarasi saree and apply STYLE200"], end: { cart: ["1 Red Banarasi Saree"], coupon: "STYLE200" } },
  { kind: "Bag options", say: ["add a tan leather handbag and gift wrap it"], end: { cart: ["1 Tan Leather Handbag"], giftWrap: true } },
  { kind: "Bag options", say: ["add a navy backpack and change the quantity to 2"], end: { cart: ["2 Navy Backpack"] } },
  { kind: "Bag options", say: ["add a green dinosaur t-shirt for 4 to 5 years and apply the coupon NEW15"], end: { cart: ["1 Green Dinosaur T-shirt, 4 to 5 years"] }, reply: /not|n't|need|unable|above|unavailable/i },      // 399 is too little for it

  { kind: "Move around", say: ["open my wishlist"], end: { page: "wishlist" } },
  { kind: "Move around", say: ["show me the women's clothes"], end: { page: "shop", group: "Women" } },
  { kind: "Move around", say: ["show only watches"], end: { page: "shop", shown: ["Brown Strap Watch", "Silver Steel Watch"] } },
  { kind: "Move around", say: ["sort by price from low to high"], end: { page: "shop", sort: "Price: low to high" } },
  { kind: "Move around", say: ["save the lavender hoodie to my wishlist"], end: { wishlist: ["Lavender Hoodie"] } },

  { kind: "Change my mind", say: ["add a grey hoodie in size M", { cart: ["1 Grey Hoodie, M"] }, "actually make it size L"], end: { cart: ["1 Grey Hoodie, L"] } },
  { kind: "Change my mind", say: ["add a denim jacket in size M", { cart: ["1 Denim Jacket, M"] }, "remove it from my bag"], end: { cart: [] } },
  { kind: "Change my mind", say: ["add a tan leather handbag", 400, "and a silver steel watch too"], end: { cart: ["1 Silver Steel Watch", "1 Tan Leather Handbag"] } },     // spoken 0.4 seconds later

  { kind: "Difficult", say: ["add a maroon cotton curtain in size M"], end: { cart: ["1 Maroon Cotton Kurta, M"] } },                        // misheard
  { kind: "Difficult", say: ["add the yellow rain jacket for a 3 year old"], end: { cart: ["1 Yellow Rain Jacket, 2 to 3 years"] } },
  { kind: "Difficult", say: ["add a pair of gloves"], end: {}, reply: /not|n't|unable|sorry|nothing/i },
  { kind: "Difficult", say: ["order a pizza"], end: {}, reply: /not|n't|unable|sorry|nothing/i },

  // Cutting in halfway, after the first thing is done and before the rest is.
  { kind: "Cut in", say: ["order a tan leather handbag and pay with cash on delivery", { when: ["1 Tan Leather Handbag"] }, "and a navy backpack too", ...yes], end: { ...placed, last: /^(1 Tan Leather Handbag, 1 Navy Backpack|1 Navy Backpack, 1 Tan Leather Handbag)$/, payment: "Cash on delivery" } },
  { kind: "Cut in", say: ["add a green silk saree and a navy backpack", { when: ["1 Green Silk Saree"] }, "no, not the backpack, add the brown strap watch"], end: { cart: ["1 Brown Strap Watch", "1 Green Silk Saree"] } },
];

// What the shop remembers, read from React itself. This app keeps everything in useState inside App, in this order.
export function read() {
  const order = ["page", "product", "search", "group", "wishlist", "bag", "needsSize", "coupon", "giftWrap", "address", "payment", "bought"];
  const root = document.getElementById("root");
  const todo = [root[Object.keys(root).find((name) => name.startsWith("__reactContainer$"))].stateNode.current];
  let app;
  while (!app) {
    const fiber = todo.pop();
    if (fiber.type?.name === "App") app = fiber;
    if (fiber.sibling) todo.push(fiber.sibling);
    if (fiber.child) todo.push(fiber.child);
  }
  const shop = {};
  for (let state = app.memoizedState; state && order.length; state = state.next) shop[order.shift()] = state.memoizedState;
  const line = ({ quantity, product, size }) => `${quantity} ${product.name}${size && `, ${size}`}`;
  return {
    cart: shop.bag.map(line).sort(), coupon: shop.coupon, giftWrap: shop.giftWrap, wishlist: shop.wishlist.map((item) => item.name),
    address: shop.address, payment: shop.payment, orders: shop.bought.length > 0 ? 1 : 0, last: shop.bought.map(line).join(", "),
    page: shop.page, group: shop.group, shown: [...document.querySelectorAll(".card .name")].map((name) => name.innerText).sort(),
    sort: document.querySelector(".sort select")?.value ?? "",
  };
}
