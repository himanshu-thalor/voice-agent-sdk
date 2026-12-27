// Screen 5: the thank you screen after ordering.
import type { Address, Restaurant } from "../data.ts";

// A copy of the order, kept because the cart is emptied after ordering.
export interface Order {
  restaurant: Restaurant;
  items: string[];       // like ["2 x Masala Dosa"]
  address: Address;
  payment: string;
  total: number;
}

export default function OrderPlaced({ order, onHome }: { order: Order; onHome: () => void }) {
  return (
    <main className="placed">
      <span className="plate" aria-hidden="true">{order.restaurant.picture}</span>
      <h1>Order placed</h1>
      <p>
        {order.restaurant.name} is making your food. It will reach {order.address.name} in
        about {order.restaurant.minutes} minutes.
      </p>
      <ul>
        {order.items.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <p className="line to-pay"><span>{order.payment}</span><span>₹{order.total}</span></p>
      <button className="main-button" onClick={onHome}>Order something else</button>
    </main>
  );
}
