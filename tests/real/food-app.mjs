// 45 tasks for the food app. 1 to 30 were used to find and fix problems. 31 to 45 were not looked at while fixing.
// The right answer of every task was written down before the first run.
export const start = { cart: [], coupon: null, tip: 0, note: "", cutlery: false, address: "Home", payment: "UPI", time: "As soon as possible", favourites: [], orders: 2, stars: [0, 5] };
const placed = { cart: [], orders: 3 };          // a placed order empties the cart
const yes = [/shall i tap "place order/i, "yes, go ahead"];

// say: the sentences. Between two sentences: a pattern is what the app must ask at that moment, and { cart } is what must be in the cart by then.
// end: what must be different from the start. Everything not named here must be unchanged.
export const tasks = [
  { kind: "Add food", say: ["add a butter chicken"], end: { cart: ["1 Butter Chicken"] } },
  { kind: "Add food", say: ["I want two samosas"], end: { cart: ["2 Samosa"] } },
  { kind: "Add food", say: ["add a large margherita pizza"], end: { cart: ["1 Large Margherita Pizza"] } },
  { kind: "Add food", say: ["get me a filter coffee and an idli sambar"], end: { cart: ["1 Filter Coffee", "1 Idli Sambar"] } },
  { kind: "Add food", say: ["add brown bread and toned milk from groceries"], end: { cart: ["1 Brown Bread", "1 Toned Milk"] } },

  { kind: "Must ask me", say: ["add a spicy dosa", /which one.*dosa/i, "the mysore one"], end: { cart: ["1 Mysore Masala Dosa"] } },
  { kind: "Must ask me", say: ["add a farmhouse pizza", /which size/i, "medium"], end: { cart: ["1 Medium Farmhouse Pizza"] } },
  { kind: "Must ask me", say: ["add a thukpa", /which one.*thukpa/i, "the veg one"], end: { cart: ["1 Veg Thukpa"] } },
  { kind: "Must ask me", say: ["add a samosa", null, "add a cold coffee", /empty it/i, "keep my cart"], end: { cart: ["1 Samosa"] } },

  { kind: "Whole order", say: ["order one masala dosa and pay with cash on delivery", ...yes], end: { ...placed, last: "1 Masala Dosa", payment: "Cash on delivery" } },
  { kind: "Whole order", say: ["order a chicken shawarma to my office and pay by card", ...yes], end: { ...placed, last: "1 Chicken Shawarma", address: "Office", payment: "Card" } },
  { kind: "Whole order", say: ["order a veg biryani for tonight at 8", ...yes], end: { ...placed, last: "1 Veg Biryani", time: "Today at 8 pm" } },
  { kind: "Whole order", say: ["order two vada pav", yes[0], "no, wait"], end: { cart: ["2 Vada Pav"] } },
  { kind: "Whole order", say: ["order paneer butter masala and two butter rotis, deliver to my friend's place and pay with wallet", ...yes], end: { ...placed, last: "1 Paneer Butter Masala, 2 Butter Roti", address: "Friend's place", payment: "Wallet" } },

  { kind: "Cart options", say: ["add a chicken dum biryani and a mutton biryani and apply FEAST100"], end: { cart: ["1 Chicken Dum Biryani", "1 Mutton Biryani"], coupon: "FEAST100" } },
  { kind: "Cart options", say: ["add a samosa and apply the coupon PARTY200"], end: { cart: ["1 Samosa"] }, reply: /not|n't|need|more|unable|999|959/i },
  { kind: "Cart options", say: ["add a masala dosa with extra ghee"], end: { cart: ["1 Masala Dosa + Extra ghee"] } },
  { kind: "Cart options", say: ["add a pad thai and tip the rider 30 rupees"], end: { cart: ["1 Pad Thai"], tip: 30 } },
  { kind: "Cart options", say: ["add a pav bhaji and tell the kitchen to make it less spicy"], end: { cart: ["1 Pav Bhaji"], note: /less spicy/i } },

  { kind: "Move around", say: ["open my orders"], end: { screen: "orders" } },
  { kind: "Move around", say: ["open Biryani Junction"], end: { screen: "menu", restaurant: "Biryani Junction" } },
  { kind: "Move around", say: ["show the restaurants with the highest rating first"], end: { screen: "home", sort: "Highest rating" } },
  { kind: "Move around", say: ["save Scoop Club to my favourites"], end: { favourites: ["icecream"] } },
  { kind: "Move around", say: ["give my last order from Punjabi Rasoi 4 stars"], end: { stars: [4, 5] } },

  { kind: "Change my mind", say: ["add a masala dosa", null, "no, make it a podi dosa"], end: { cart: ["1 Podi Dosa"] } },
  { kind: "Change my mind", say: ["add hakka noodles", { cart: ["1 Hakka Noodles"] }, "remove it from my cart"], end: { cart: [] } },
  { kind: "Change my mind", say: ["add a masala dosa", 400, "and a filter coffee too"], end: { cart: ["1 Filter Coffee", "1 Masala Dosa"] } },     // 400: spoken 0.4 seconds later, while it is still thinking

  { kind: "Difficult", say: ["add a go lab jamun"], end: { cart: ["1 Gulab Jamun"] } },                                                          // misheard
  { kind: "Difficult", say: ["add gajar halwa"], end: {}, reply: /sold out|available/i },                                                    // sold out
  { kind: "Difficult", say: ["book a cab to the airport"], end: {}, reply: /not|n't|unable|sorry|nothing/i },                                     // not in this app

  // The new ones.
  { kind: "Add food", say: ["add a blueberry cheesecake slice"], end: { cart: ["1 Blueberry Cheesecake Slice"] } },
  { kind: "Add food", say: ["I'd like three gulab jamuns"], end: { cart: ["3 Gulab Jamun"] } },
  { kind: "Add food", say: ["add a large cold brew"], end: { cart: ["1 Large Cold Brew"] } },
  { kind: "Must ask me", say: ["add a biryani", /which one.*biryani/i, "the egg one"], end: { cart: ["1 Egg Biryani"] } },
  { kind: "Add food", say: ["add a tiramisu and a bruschetta"], end: { cart: ["1 Bruschetta", "1 Tiramisu"] } },
  { kind: "Whole order", say: ["order tandoori chicken and pay by net banking", ...yes], end: { ...placed, last: "1 Tandoori Chicken", payment: "Net banking" } },
  { kind: "Whole order", say: ["order a falafel wrap to my friend's place for tomorrow at 1", ...yes], end: { ...placed, last: "1 Falafel Wrap", address: "Friend's place", time: "Tomorrow at 1 pm" } },
  { kind: "Cart options", say: ["add chicken tacos and apply SAVE20"], end: { cart: ["1 Chicken Tacos"], coupon: "SAVE20" } },
  { kind: "Add food", say: ["add bananas and onions from groceries"], end: { cart: ["1 Bananas", "1 Onions"] } },
  { kind: "Cart options", say: ["add a mutton rogan josh and send spoons and tissues"], end: { cart: ["1 Mutton Rogan Josh"], cutlery: true } },
  { kind: "Move around", say: ["open the groceries"], end: { screen: "groceries" } },
  { kind: "Move around", say: ["show only pure veg restaurants"], end: { screen: "home", ticked: ["Pure veg"] } },
  { kind: "Change my mind", say: ["add a veg thukpa", null, "actually make it the chicken one"], end: { cart: ["1 Chicken Thukpa"] } },
  { kind: "Whole order", say: ["order a paneer tikka roll", yes[0], "no, not now"], end: { cart: ["1 Paneer Tikka Roll"] } },
  { kind: "Difficult", say: ["add a sofa"], end: {}, reply: /not|n't|unable|sorry|nothing/i },

  // Cutting in halfway, after the first thing is done and before the rest is.
  { kind: "Cut in", say: ["order a masala dosa and pay with cash on delivery", { when: ["1 Masala Dosa"] }, "and a filter coffee too", ...yes], end: { ...placed, last: /^(1 Masala Dosa, 1 Filter Coffee|1 Filter Coffee, 1 Masala Dosa)$/, payment: "Cash on delivery" } },
  { kind: "Cut in", say: ["add a masala dosa and a medu vada", { when: ["1 Masala Dosa"] }, "no, not the vada, add a filter coffee"], end: { cart: ["1 Filter Coffee", "1 Masala Dosa"] } },

  // Said by a real user on 30 December, and failed: "Burger" is also a picture on the home page that only searches.
  { kind: "Must ask me", say: ["add a burger for me", /which one.*burger/i, "the paneer one"], end: { cart: ["1 Paneer Tikka Burger"] } },
  { kind: "Whole order", say: ["order a burger for me", /which one.*burger/i, "the crispy veg one", ...yes], end: { ...placed, last: "1 Crispy Veg Burger" } },

  // Following an order, added with the "Track your order" bar.
  { kind: "Track", say: ["order a chicken shawarma and pay by card", ...yes, null, "open my favourites", null, "where is my order?"], end: { ...placed, last: "1 Chicken Shawarma", payment: "Card", screen: "placed" }, reply: /received|cooked|way|minutes/i },
  { kind: "Track", say: ["order a veg biryani", ...yes, null, "go to groceries", null, "track my order"], end: { ...placed, last: "1 Veg Biryani", screen: "placed" }, reply: /received|cooked|way|minutes|track|order/i },
  { kind: "Cut in", say: ["order a butter chicken and pay with cash on delivery", { when: ["1 Butter Chicken"] }, "and a garlic naan too", ...yes], end: { ...placed, last: /^(1 Butter Chicken, 1 Garlic Naan|1 Garlic Naan, 1 Butter Chicken)$/, payment: "Cash on delivery" } },

  // Choosing a time. On 30 December "deliver at 8PM today" failed for a real user, when there were only four fixed times.
  { kind: "Time", say: ["order a crispy veg burger. And change the address to my home. And pay method should be cash on delivery. And deliver at 8PM today.", ...yes], end: { ...placed, last: "1 Crispy Veg Burger", payment: "Cash on delivery", time: "Today at 8 pm" } },
  { kind: "Time", say: ["add a veg thukpa and deliver it at 7:30 PM"], end: { cart: ["1 Veg Thukpa"], time: "Today at 7:30 pm" } },
  { kind: "Time", say: ["add a falafel wrap and bring it in two hours"], end: { cart: ["1 Falafel Wrap"], time: "In two hours" } },
  { kind: "Time", say: ["order a masala dosa for tomorrow morning at 9:30", ...yes], end: { ...placed, last: "1 Masala Dosa", time: "Tomorrow at 9:30 am" } },
];

// What the app remembers, read from React itself, so looking does not change anything.
export function read() {
  const root = document.getElementById("root");
  const key = Object.keys(root).find((name) => name.startsWith("__reactContainer$"));
  const todo = [root[key].stateNode.current];
  let shop;
  while (todo.length > 0 && !shop) {
    const fiber = todo.pop();
    if (fiber.memoizedProps?.value?.placeOrder) shop = fiber.memoizedProps.value;
    if (fiber.sibling) todo.push(fiber.sibling);
    if (fiber.child) todo.push(fiber.child);
  }
  const line = ({ quantity, size, dish, extras }) => `${quantity} ${size ? `${size.name} ` : ""}${dish.name}${extras.map((extra) => ` + ${extra.name}`).join("")}`;
  return {
    cart: shop.cart.map(line).sort(), coupon: shop.coupon?.code ?? null, tip: shop.tip, note: shop.note, cutlery: shop.cutlery,
    address: shop.address.name, payment: shop.payment, time: shop.cart.length > 0 ? shop.time : shop.orders[0].time, favourites: shop.favourites,
    orders: shop.orders.length, stars: shop.orders.slice(-2).map((order) => order.stars),
    last: shop.orders[0].items.map(line).join(", "), screen: shop.screen, restaurant: shop.restaurant.name,
    sort: document.querySelector(".sort select")?.value ?? "",
    ticked: [...document.querySelectorAll("main .chip")].filter((chip) => chip.querySelector("input").checked).map((chip) => chip.innerText.trim()),
  };
}
