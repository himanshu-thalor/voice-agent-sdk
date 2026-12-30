// The price list beside the bag and the checkout.
import type { BagItem } from "../App.tsx";
import { getBill } from "../bill.ts";
import { rupees } from "../products.ts";

export default function BillBox({ bag, coupon, giftWrap }: { bag: BagItem[]; coupon: string; giftWrap: boolean }) {
  const bill = getBill(bag, coupon, giftWrap);
  return (
    <dl className="bill">
      <dt>Price before discount</dt><dd>{rupees(bill.before)}</dd>
      <dt>Discount</dt><dd className="good">−{rupees(bill.saved)}</dd>
      {bill.couponOff > 0 && <><dt>Coupon {coupon}</dt><dd className="good">−{rupees(bill.couponOff)}</dd></>}
      {bill.wrapping > 0 && <><dt>Gift wrap</dt><dd>{rupees(bill.wrapping)}</dd></>}
      <dt>Delivery</dt><dd>{bill.delivery ? rupees(bill.delivery) : "Free"}</dd>
      <dt className="total">To pay</dt><dd className="total">{rupees(bill.toPay)}</dd>
    </dl>
  );
}
