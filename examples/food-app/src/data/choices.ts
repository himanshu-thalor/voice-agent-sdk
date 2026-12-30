// The short lists people choose from: food types, coupons, addresses and ways to pay.
import type { Address, Coupon } from "./types.ts";

export const cravings = [
  { word: "Biryani", picture: "hyderabadi-biryani" },
  { word: "Dosa", picture: "masala-dosa" },
  { word: "Pizza", picture: "pizza-margherita" },
  { word: "Burger", picture: "hamburger" },
  { word: "Noodles", picture: "chow-mein" },
  { word: "Momos", picture: "momo" },
  { word: "Roll", picture: "kati-roll" },
  { word: "Thali", picture: "thali" },
  { word: "Kebab", picture: "seekh-kebab" },
  { word: "Cake", picture: "chocolate-cake" },
  { word: "Ice cream", picture: "ice-cream" },
  { word: "Coffee", picture: "cappuccino" },
];

export const coupons: Coupon[] = [
  { code: "FIRST50", about: "₹50 off", minimum: 199, discount: 50 },
  { code: "FEAST100", about: "₹100 off", minimum: 499, discount: 100 },
  { code: "PARTY200", about: "₹200 off", minimum: 999, discount: 200 },
  { code: "SAVE20", about: "20% off, up to ₹80", minimum: 249, percent: 20, most: 80 },
  { code: "FREEDEL", about: "Free delivery", minimum: 149, freeDelivery: true },
];

export const startAddresses: Address[] = [
  { name: "Home", details: "12, 4th Cross, Indiranagar" },
  { name: "Office", details: "3rd Floor, Lake View Tower, Koramangala" },
  { name: "Friend's place", details: "Flat 7, Rose Apartments, Jayanagar" },
];

export const payments = ["UPI", "Card", "Net banking", "Wallet", "Cash on delivery"];

export const times = ["As soon as possible", "In one hour", "In two hours"];

// "8:30 pm" for 20.5
function clock(hour: number) {
  return `${Math.floor(hour) % 12 || 12}${hour % 1 ? ":30" : ""} ${hour < 12 ? "am" : "pm"}`;
}

// Every half hour from 8 in the morning to 11 at night. For today only the times that leave 45 minutes to cook and bring it.
export function laterTimes(now: Date) {
  const hours = Array.from({ length: 31 }, (_, index) => 8 + index / 2);
  const soonest = now.getHours() + (now.getMinutes() + 45) / 60;
  return { today: hours.filter((hour) => hour >= soonest).map(clock), tomorrow: hours.map(clock) };
}

export const doorNotes = ["Leave it at the door", "Do not ring the bell", "Call when you arrive"];

export const tips = [20, 30, 50];

export const orderSteps = ["Order received", "Being cooked", "On the way", "Delivered"];
export const riders = ["Ravi", "Asha", "Imran", "Divya"];           // who brings the food
