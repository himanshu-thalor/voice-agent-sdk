// One dish in a list. Used on the menu screen and in the search results.
import type { Dish } from "../data.ts";
import Quantity from "./Quantity.tsx";

interface Props {
  dish: Dish;
  from?: string;      // restaurant name, shown only in search results (the ? means optional)
  quantity: number;
  onChange: (dish: Dish, change: number) => void;
}

export default function DishRow({ dish, from, quantity, onChange }: Props) {
  return (
    <li className="dish">
      <div>
        <h3>
          <span
            className={dish.veg ? "mark veg" : "mark non-veg"}    // green or red food mark
            role="img"
            aria-label={dish.veg ? "Veg" : "Non-veg"}
          />
          {dish.name}
          {dish.spicy && <span className="spicy">Spicy</span>}    {/* shown only for spicy dishes */}
        </h3>
        <p className="price">₹{dish.price}</p>
        <p className="quiet">{dish.about}</p>
        {from && <p className="quiet">From {from}</p>}
      </div>
      <Quantity dish={dish} quantity={quantity} onChange={onChange} />
    </li>
  );
}
