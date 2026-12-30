// Your orders, the newest first. You can follow one, order it again, or give it stars.
import { nameOf } from "../bill.ts";
import { orderSteps } from "../data/choices.ts";
import Photo from "../parts/Photo.tsx";
import { useShop } from "../shop.tsx";

export default function Orders() {
  const { orders, followOrder, orderAgain, changeOrder } = useShop();

  return (
    <main>
      <h1>Your orders</h1>
      <ul className="orders">
        {orders.map((order) => {
          const name = order.restaurant.name;
          const delivered = order.step === 3;
          return (
            <li key={order.id} className="order">
              <Photo name={order.restaurant.picture} />
              <div>
                <h3>{name}</h3>
                <p>{order.items.map((item) => `${item.quantity} x ${nameOf(item)}`).join(", ")}</p>
                <p className="quiet">
                  {order.when}, ₹{order.total}, {order.cancelled ? "Cancelled" : orderSteps[order.step]}
                </p>
                {delivered && (
                  <label className="stars">
                    Your rating
                    <select
                      aria-label={`Your rating for ${name}`}
                      value={order.stars}
                      onChange={(event) => changeOrder(order.id, { stars: Number(event.target.value) })}
                    >
                      <option value={0}>Not rated</option>
                      <option value={5}>5 stars</option>
                      <option value={4}>4 stars</option>
                      <option value={3}>3 stars</option>
                      <option value={2}>2 stars</option>
                      <option value={1}>1 star</option>
                    </select>
                  </label>
                )}
              </div>
              {delivered || order.cancelled ? (
                <button className="add" aria-label={`Order again from ${name}`} onClick={() => orderAgain(order)}>Order again</button>
              ) : (
                <button className="add" aria-label={`Track the order from ${name}`} onClick={() => followOrder(order.id)}>Track</button>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
