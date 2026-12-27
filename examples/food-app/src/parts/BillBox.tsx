// The list of charges. Used on the cart and checkout screens.
import type { Bill } from "../bill.ts";

export default function BillBox({ bill }: { bill: Bill }) {
  return (
    <section>
      <h2>Bill</h2>
      <p className="line"><span>Food total</span><span>₹{bill.foodTotal}</span></p>
      <p className="line"><span>Delivery</span><span>₹{bill.delivery}</span></p>
      <p className="line"><span>Tax (5%)</span><span>₹{bill.tax}</span></p>
      {bill.discount > 0 && (
        <p className="line saved"><span>Coupon</span><span>−₹{bill.discount}</span></p>
      )}
      <p className="line to-pay"><span>To pay</span><span>₹{bill.toPay}</span></p>
    </section>
  );
}
