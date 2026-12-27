// Screen 4: choose the address and payment, then place the order.
import type { Bill } from "../bill.ts";
import { addresses, payments, type Address } from "../data.ts";
import BillBox from "../parts/BillBox.tsx";

interface Props {
  address: Address;
  payment: string;
  bill: Bill;
  onAddress: (address: Address) => void;
  onPayment: (payment: string) => void;
  onBack: () => void;
  onPlaceOrder: () => void;
}

export default function Checkout(props: Props) {
  const { address, payment, bill } = props;

  return (
    <main>
      <button className="back" onClick={props.onBack}>Back to cart</button>
      <h1>Checkout</h1>

      <div className="two-columns">
        <div>
          <fieldset>
            <legend>Deliver to</legend>
            {addresses.map((item) => (
              <label className="choice" key={item.name}>
                <input
                  type="radio"
                  name="address"
                  checked={item.name === address.name}        // ticked if this is the chosen one
                  onChange={() => props.onAddress(item)}
                />
                <span>
                  <strong>{item.name}</strong>
                  <span className="quiet">{item.details}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Pay with</legend>
            {payments.map((item) => (
              <label className="choice" key={item}>
                <input
                  type="radio"
                  name="payment"
                  checked={item === payment}
                  onChange={() => props.onPayment(item)}
                />
                {item}
              </label>
            ))}
          </fieldset>
        </div>

        <div>
          <BillBox bill={bill} />
          <button className="main-button" onClick={props.onPlaceOrder}>Place order for ₹{bill.toPay}</button>
          <p className="quiet">This is a demo, so no real money is taken.</p>
        </div>
      </div>
    </main>
  );
}
