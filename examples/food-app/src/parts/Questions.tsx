// The boxes that pop up when the app needs an answer: which size, and whether to empty the cart.
import { nameOf } from "../bill.ts";
import { useShop } from "../shop.tsx";

export default function Questions() {
  const { sizeDish, setSizeDish, pickSize, waiting, setWaiting, startNewCart, cartRestaurant } = useShop();

  if (sizeDish) {
    return (
      <div className="ask" role="dialog" aria-labelledby="size-text">
        <p id="size-text">Which size of {sizeDish.name}?</p>
        {sizeDish.sizes?.map((size) => (
          <button className="add" key={size.name} onClick={() => pickSize(size)}>
            {size.name} ₹{sizeDish.price + size.price}
          </button>
        ))}
        <button className="back" onClick={() => setSizeDish(null)}>Not now</button>
      </div>
    );
  }

  if (waiting && cartRestaurant) {
    return (
      <div className="ask" role="alertdialog" aria-labelledby="ask-text">
        <p id="ask-text">
          Your cart has food from {cartRestaurant.name}. Empty it and add {waiting.map(nameOf).join(", ")}?
        </p>
        <button className="add" autoFocus onClick={() => setWaiting(null)}>Keep my cart</button>
        <button className="main-button" onClick={startNewCart}>Start a new cart</button>
      </div>
    );
  }

  return null;
}
