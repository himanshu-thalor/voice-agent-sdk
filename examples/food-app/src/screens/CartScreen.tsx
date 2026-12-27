// Screen 3: what you picked, coupons and the bill.
import type { Bill, Cart } from "../bill.ts";
import { coupons, type Coupon, type Dish, type Restaurant } from "../data.ts";
import BillBox from "../parts/BillBox.tsx";
import Quantity from "../parts/Quantity.tsx";

interface Props {
  restaurant?: Restaurant;      // missing when the cart is empty
  cartDishes: Dish[];
  cart: Cart;
  bill: Bill;
  coupon: Coupon | null;        // null means no coupon is applied
  onChange: (dish: Dish, change: number) => void;
  onCoupon: (coupon: Coupon | null) => void;
  onHome: () => void;
  onAddMore: (restaurant: Restaurant) => void;
  onCheckout: () => void;
}

export default function CartScreen(props: Props) {
  const { restaurant, cartDishes, cart, bill, coupon } = props;

  if (!restaurant) {            // nothing in the cart, so show this and stop here
    return (
      <main>
        <h1>Your cart is empty</h1>
        <p>Pick a restaurant and add a dish to start an order.</p>
        <button className="main-button" onClick={props.onHome}>See restaurants</button>
      </main>
    );
  }

  return (
    <main>
      <button className="back" onClick={() => props.onAddMore(restaurant)}>Add more from {restaurant.name}</button>
      <h1>Your cart</h1>

      <div className="two-columns">
        <div>
          <ul>
            {cartDishes.map((dish) => (
              <li className="dish" key={dish.id}>
                <div>
                  <h3>{dish.name}</h3>
                  <p className="price">₹{dish.price * cart[dish.id]}</p>
                </div>
                <Quantity dish={dish} quantity={cart[dish.id]} onChange={props.onChange} />
              </li>
            ))}
          </ul>

          <section>
            <h2>Coupons</h2>
            {coupons.map((item) => {
              const missing = item.minimum - bill.foodTotal;      // how much more food is needed
              const applied = coupon?.code === item.code;
              return (
                <div className="coupon" key={item.code}>
                  <div>
                    <strong>{item.code}</strong>
                    <p className="quiet">
                      ₹{item.discount} off.{" "}
                      {missing > 0 ? `Add ₹${missing} more food to use it.` : "Ready to use."}
                    </p>
                  </div>
                  {applied ? (
                    <button className="add" aria-label={`Remove ${item.code}`} onClick={() => props.onCoupon(null)}>
                      Remove
                    </button>
                  ) : (
                    <button
                      className="add"
                      aria-label={`Apply ${item.code}`}
                      disabled={missing > 0}                      // cannot be clicked yet
                      onClick={() => props.onCoupon(item)}
                    >
                      Apply
                    </button>
                  )}
                </div>
              );
            })}
          </section>
        </div>

        <div>
          <BillBox bill={bill} />
          <button className="main-button" onClick={props.onCheckout}>Go to checkout</button>
        </div>
      </div>
    </main>
  );
}
