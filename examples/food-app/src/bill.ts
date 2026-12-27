// Works out how much to pay. No React here, only maths.
import type { Coupon, Dish } from "./data.ts";

// The cart remembers how many of each dish, like { "masala-dosa": 2 }
export type Cart = Record<string, number>;

export interface Bill {
  count: number;       // how many items
  foodTotal: number;
  delivery: number;
  tax: number;
  discount: number;
  toPay: number;
}

export function getBill(cartDishes: Dish[], cart: Cart, coupon: Coupon | null): Bill {
  let count = 0;
  let foodTotal = 0;

  for (const dish of cartDishes) {              // go through each dish in the cart
    count += cart[dish.id];
    foodTotal += dish.price * cart[dish.id];    // price x how many
  }

  const delivery = 35;
  const tax = Math.round(foodTotal * 0.05);     // 5% tax, rounded to a full rupee

  let discount = 0;
  if (coupon && foodTotal >= coupon.minimum) {  // the coupon counts only above its minimum
    discount = coupon.discount;
  }

  return { count, foodTotal, delivery, tax, discount, toPay: foodTotal + delivery + tax - discount };
}
