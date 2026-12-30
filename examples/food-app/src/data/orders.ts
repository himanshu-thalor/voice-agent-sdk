// What an order looks like, and two old orders so the Orders screen is not empty at the start.
import { newItem, type CartItem } from "../bill.ts";
import { orderSteps, startAddresses, times } from "./choices.ts";
import { dishes } from "./menus.ts";
import { sellerOf } from "./restaurants.ts";
import type { Address, Restaurant } from "./types.ts";

export interface Order {
  id: number;
  restaurant: Restaurant;
  items: CartItem[];
  address: Address;
  payment: string;
  time: string;          // when it should arrive
  total: number;
  when: string;          // when it was ordered
  step: number;          // how far it is: 0 is "Order received", 3 is "Delivered"
  cancelled: boolean;
  stars: number;         // 0 means not rated yet
}

// "today at 8 pm", to use inside a sentence
export const arrives = (time: string) => time[0].toLowerCase() + time.slice(1);

// Is it for later? Then the kitchen waits.
export const isLater = ({ time }: Order) => time !== times[0];

// Where the food is now, in one sentence. The minutes get fewer with every step.
export function whereIsIt(order: Order) {
  const { step, time, address, restaurant, cancelled } = order;
  if (cancelled) return "This order was cancelled.";
  if (step === 3) return `Delivered to ${address.name}.`;
  if (isLater(order)) return `${orderSteps[step]}. It will reach ${address.name} ${arrives(time)}.`;
  return `${orderSteps[step]}. It will reach ${address.name} in about ${Math.ceil((restaurant.minutes * (3 - step)) / 3)} minutes.`;
}

function oldOrder(id: number, when: string, names: string[], total: number, stars: number): Order {
  const items = names.map((name) => newItem(dishes.find((dish) => dish.name === name)!));
  return {
    id, when, items, total, stars,
    restaurant: sellerOf(items[0].dish)!,
    address: startAddresses[0],
    payment: "UPI",
    time: times[0],
    step: 3,
    cancelled: false,
  };
}

export const oldOrders: Order[] = [
  oldOrder(1042, "Saturday, 8:40 pm", ["Butter Chicken", "Garlic Naan", "Sweet Lassi"], 511, 0),
  oldOrder(1036, "21 December, 9:15 am", ["Masala Dosa", "Filter Coffee"], 212, 5),
];
