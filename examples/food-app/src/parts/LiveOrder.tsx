// A bar under the header while your food is on its way, so you can follow it from every screen.
import { whereIsIt } from "../data/orders.ts";
import { useShop } from "../shop.tsx";

export default function LiveOrder() {
  const { screen, orders, followOrder } = useShop();
  const order = orders.find((item) => item.step < 3 && !item.cancelled);
  if (!order || screen === "placed") return null;                    // nothing on its way, or you are already following it

  return (
    <aside className="live-order">
      <p><strong>{order.restaurant.name}:</strong> {whereIsIt(order)}</p>
      <button className="add" onClick={() => followOrder(order.id)}>Track your order</button>
    </aside>
  );
}
