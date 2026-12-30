// The list of charges. Used on the cart and checkout screens.
import { useShop } from "../shop.tsx";

export default function BillBox() {
  const { bill } = useShop();

  return (
    <section>
      <h2>Bill</h2>
      <p className="line"><span>Food total</span><span>₹{bill.foodTotal}</span></p>
      <p className="line"><span>Delivery</span><span>{bill.delivery === 0 ? "Free" : `₹${bill.delivery}`}</span></p>
      <p className="line"><span>Packing</span><span>₹{bill.packing}</span></p>
      <p className="line"><span>Tax (5%)</span><span>₹{bill.tax}</span></p>
      {bill.tip > 0 && <p className="line"><span>Tip for the rider</span><span>₹{bill.tip}</span></p>}
      {bill.discount > 0 && (
        <p className="line saved"><span>Coupon</span><span>−₹{bill.discount}</span></p>
      )}
      <p className="line to-pay"><span>To pay</span><span>₹{bill.toPay}</span></p>
    </section>
  );
}
