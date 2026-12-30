// The screen after ordering. It follows the food until it arrives.
import { nameOf } from "../bill.ts";
import { orderSteps, riders } from "../data/choices.ts";
import { whereIsIt } from "../data/orders.ts";
import Photo from "../parts/Photo.tsx";
import { useShop } from "../shop.tsx";

export default function OrderPlaced() {
  const { orders, openOrder, changeOrder, goTo, goHome } = useShop();
  const order = orders.find((item) => item.id === openOrder);
  if (!order) return null;

  return (
    <main className="placed">
      <Photo name={order.restaurant.picture} />
      <h1>Your order</h1>
      <p className="status" aria-live="polite">{whereIsIt(order)}</p>
      <p className="quiet">Order {order.id} from {order.restaurant.name}</p>

      {!order.cancelled && (
        <>
          <div className="road" aria-hidden="true">
            <span style={{ width: `${(order.step / 3) * 100}%` }} />
          </div>
          <ol className="steps">
            {orderSteps.map((step, index) => (
              <li key={step} className={index <= order.step ? "done" : ""} aria-current={index === order.step ? "step" : undefined}>
                {step}
              </li>
            ))}
          </ol>
          {order.step === 2 && <p className="rider">{riders[order.id % riders.length]} is bringing your food.</p>}
        </>
      )}

      <ul>
        {order.items.map((item) => (
          <li key={item.key}>{item.quantity} x {nameOf(item)}{item.extras.map((extra) => `, ${extra.name}`)}</li>
        ))}
      </ul>
      <p className="line to-pay"><span>{order.payment}</span><span>₹{order.total}</span></p>

      <div className="buttons">
        <button className="main-button" onClick={goHome}>Order something else</button>
        <button className="add" onClick={() => goTo("orders")}>See all orders</button>
        {order.step === 0 && !order.cancelled && (          // too late once the kitchen has started
          <button className="add" onClick={() => changeOrder(order.id, { cancelled: true })}>Cancel this order</button>
        )}
      </div>
    </main>
  );
}
