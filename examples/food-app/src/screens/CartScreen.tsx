// What you picked, with extras, a note for the kitchen, a tip, coupons and the bill.
import { nameOf, priceOf } from "../bill.ts";
import { tips } from "../data/choices.ts";
import { groceryShop } from "../data/restaurants.ts";
import BillBox from "../parts/BillBox.tsx";
import Coupons from "../parts/Coupons.tsx";
import Quantity from "../parts/Quantity.tsx";
import { useShop } from "../shop.tsx";

export default function CartScreen() {
  const shop = useShop();
  const { cart, cartRestaurant, note, cutlery, tip } = shop;

  if (!cartRestaurant) {            // nothing in the cart, so show this and stop here
    return (
      <main>
        <h1>Your cart is empty</h1>
        <p>Pick a restaurant and add a dish to start an order.</p>
        <button className="main-button" onClick={shop.goHome}>See restaurants</button>
      </main>
    );
  }

  return (
    <main>
      {cartRestaurant.id === groceryShop.id ? (
        <button className="back" onClick={() => shop.goTo("groceries")}>Add more groceries</button>
      ) : (
        <button className="back" onClick={() => shop.openMenu(cartRestaurant)}>Add more from {cartRestaurant.name}</button>
      )}
      <h1>Your cart</h1>

      <div className="two-columns">
        <div>
          <ul>
            {cart.map((item) => (
              <li className="dish" key={item.key}>
                <div>
                  <h3>{nameOf(item)}</h3>
                  <p className="price">₹{priceOf(item)}</p>
                  {item.dish.extras?.map((extra) => (
                    <label className="choice" key={extra.name}>
                      <input
                        type="checkbox"
                        aria-label={`${extra.name} for ${nameOf(item)}`}
                        checked={item.extras.includes(extra)}
                        onChange={() => shop.toggleExtra(item.key, extra)}
                      />
                      {extra.name} (₹{extra.price})
                    </label>
                  ))}
                </div>
                <Quantity
                  name={nameOf(item)}
                  quantity={item.quantity}
                  onAdd={() => shop.changeItem(item.key, 1)}
                  onRemove={() => shop.changeItem(item.key, -1)}
                />
              </li>
            ))}
          </ul>

          <section>
            <h2>For this order</h2>
            <label className="field">
              Note for the kitchen
              <input value={note} placeholder="Like “less spicy, no onion”" onChange={(event) => shop.setNote(event.target.value)} />
            </label>
            <label className="choice">
              <input type="checkbox" checked={cutlery} onChange={(event) => shop.setCutlery(event.target.checked)} />
              Send spoons and tissues
            </label>
          </section>

          <fieldset>
            <legend>Tip for the rider</legend>
            <div className="filters">
              <label className="chip">
                <input type="radio" name="tip" checked={tip === 0} onChange={() => shop.setTip(0)} />
                No tip
              </label>
              {tips.map((amount) => (
                <label className="chip" key={amount}>
                  <input type="radio" name="tip" checked={tip === amount} onChange={() => shop.setTip(amount)} />
                  Tip {amount} rupees
                </label>
              ))}
            </div>
          </fieldset>

          <Coupons />
        </div>

        <div>
          <BillBox />
          <button className="main-button" onClick={() => shop.goTo("checkout")}>Go to checkout</button>
        </div>
      </div>
    </main>
  );
}
