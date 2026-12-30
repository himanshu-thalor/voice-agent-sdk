// How much there is to pay.
import type { BagItem } from "./App.tsx";

export const coupons = [
  { code: "STYLE200", about: "₹200 off above ₹1,499", from: 1499 },
  { code: "NEW15", about: "15% off above ₹999", from: 999 },
];

export function getBill(bag: BagItem[], coupon: string, giftWrap: boolean) {
  let before = 0;
  let price = 0;
  for (const { product, quantity } of bag) {
    before += product.before * quantity;
    price += product.price * quantity;
  }
  const allowed = coupons.find((item) => item.code === coupon && price >= item.from);
  const couponOff = !allowed ? 0 : coupon === "STYLE200" ? 200 : Math.round(price * 0.15);
  const delivery = price >= 999 ? 0 : 79;
  const wrapping = giftWrap ? 30 : 0;
  return { before, price, saved: before - price, couponOff, delivery, wrapping, toPay: price - couponOff + delivery + wrapping };
}
