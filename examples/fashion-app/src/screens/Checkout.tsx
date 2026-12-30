// Where to send it and how to pay.
import type { BagItem } from "../App.tsx";
import BillBox from "../parts/BillBox.tsx";

interface Props {
  bag: BagItem[];
  coupon: string;
  giftWrap: boolean;
  address: string;
  onAddress: (name: string) => void;
  payment: string;
  onPayment: (name: string) => void;
  onBack: () => void;
  onOrder: () => void;
}

const addresses = [
  { name: "Home", details: "12, 4th Cross, Indiranagar, Bangalore" },
  { name: "Office", details: "3rd Floor, Lake View Tower, Koramangala, Bangalore" },
  { name: "Parents", details: "Flat 7, Rose Apartments, Jayanagar, Bangalore" },
];
const payments = ["UPI", "Credit or debit card", "Net banking", "Cash on delivery"];

export default function Checkout({ bag, coupon, giftWrap, address, onAddress, payment, onPayment, onBack, onOrder }: Props) {
  return (
    <main className="two">
      <div>
        <button className="plain" onClick={onBack}>Back to the bag</button>
        <h1>Checkout</h1>
        <fieldset>
          <legend>Deliver to</legend>
          {addresses.map((item) => (
            <label key={item.name} className="tick">
              <input type="radio" name="address" checked={item.name === address} onChange={() => onAddress(item.name)} />
              <span><strong>{item.name}</strong><br />{item.details}</span>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Pay with</legend>
          {payments.map((name) => (
            <label key={name} className="tick">
              <input type="radio" name="payment" checked={name === payment} onChange={() => onPayment(name)} />
              {name}
            </label>
          ))}
        </fieldset>
      </div>
      <div>
        <BillBox bag={bag} coupon={coupon} giftWrap={giftWrap} />
        <button className="main wide" onClick={onOrder}>Place order</button>
        <p className="quiet">This is a demo, so no real money is taken.</p>
      </div>
    </main>
  );
}
