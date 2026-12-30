// One dish in a list. Used on menus, in the search results and in the grocery shop.
import type { Dish, Restaurant } from "../data/types.ts";
import { useShop } from "../shop.tsx";
import Photo from "./Photo.tsx";
import Quantity from "./Quantity.tsx";
import Rating from "./Rating.tsx";

interface Props {
  dish: Dish;
  from?: Restaurant;  // who sells it, shown only in search results (the ? means optional)
}

export default function DishRow({ dish, from }: Props) {
  const { cart, add, removeOne } = useShop();

  let quantity = 0;                                 // a small and a large one both count
  for (const item of cart) if (item.dish.id === dish.id) quantity += item.quantity;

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
        </h3>
        {(dish.best || dish.spicy) && (
          <p className="tags">
            {dish.best && <span className="best">Bestseller</span>}
            {dish.spicy && <span className="spicy">Spicy</span>}
          </p>
        )}
        <p className="price">₹{dish.price}</p>
        <p className="quiet">{dish.about}</p>
        {from && <p className="quiet">From {from.name}</p>}
        {from && <Rating of={from} />}
      </div>
      <div className="dish-side">
        <Photo name={dish.picture} />
        <Quantity name={dish.name} quantity={quantity} soldOut={dish.soldOut} onAdd={() => add(dish)} onRemove={() => removeOne(dish)} />
        {dish.sizes && <span className="quiet">{dish.sizes.length} sizes</span>}
      </div>
    </li>
  );
}
