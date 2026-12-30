// The cart, and how much to pay for it. No React here, only maths.
import type { Coupon, Dish, Extra } from "./data/types.ts";

// One line in the cart. A large pizza and a small pizza are two different lines.
export interface CartItem {
  key: string;         // the dish and its size together
  dish: Dish;
  size?: Extra;
  extras: Extra[];     // like extra cheese
  quantity: number;
}

export interface Bill {
  count: number;       // how many items
  foodTotal: number;
  delivery: number;
  packing: number;
  tax: number;
  tip: number;
  discount: number;
  toPay: number;
}

export function newItem(dish: Dish, size?: Extra, quantity = 1): CartItem {
  return { key: `${dish.id} ${size?.name ?? ""}`, dish, size, extras: [], quantity };
}

// "Large Margherita Pizza", or just "Samosa" when it has no sizes
export function nameOf({ dish, size }: CartItem) {
  return size ? `${size.name} ${dish.name}` : dish.name;
}

export function priceOf({ dish, size, extras, quantity }: CartItem) {
  let one = dish.price + (size?.price ?? 0);
  for (const extra of extras) one += extra.price;
  return one * quantity;
}

export function getBill(cart: CartItem[], coupon: Coupon | null, tip: number, km: number): Bill {
  let count = 0;
  let foodTotal = 0;
  for (const item of cart) {
    count += item.quantity;
    foodTotal += priceOf(item);
  }

  let delivery = 20 + Math.round(km * 5);          // further away costs more
  const packing = 10;
  const tax = Math.round(foodTotal * 0.05);        // 5% tax, rounded to a full rupee

  let discount = 0;
  if (coupon && foodTotal >= coupon.minimum) {     // the coupon counts only above its minimum
    discount = coupon.discount ?? 0;
    if (coupon.percent) discount = Math.min(Math.round((foodTotal * coupon.percent) / 100), coupon.most ?? Infinity);
    if (coupon.freeDelivery) delivery = 0;
  }

  return { count, foodTotal, delivery, packing, tax, tip, discount, toPay: foodTotal + delivery + packing + tax + tip - discount };
}
