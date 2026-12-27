// Screen 2: the menu of one restaurant.
import { useState } from "react";
import type { Cart } from "../bill.ts";
import { dishes, type Dish, type Restaurant } from "../data.ts";
import DishRow from "../parts/DishRow.tsx";

interface Props {
  restaurant: Restaurant;
  cart: Cart;
  onBack: () => void;
  onChange: (dish: Dish, change: number) => void;
}

export default function Menu({ restaurant, cart, onBack, onChange }: Props) {
  const [vegOnly, setVegOnly] = useState(false);     // remembers if the box is ticked

  const menu = dishes.filter(
    (dish) => dish.restaurantId === restaurant.id && (dish.veg || !vegOnly),
  );

  return (
    <main>
      <button className="back" onClick={onBack}>Back to restaurants</button>
      <div className="menu-top">
        <span className="plate" aria-hidden="true">{restaurant.picture}</span>
        <div>
          <h1>{restaurant.name}</h1>
          <p className="quiet">{restaurant.food}</p>
          <p className="quiet">★ {restaurant.rating}, {restaurant.minutes} min</p>
        </div>
      </div>

      <label className="choice">
        <input type="checkbox" checked={vegOnly} onChange={(event) => setVegOnly(event.target.checked)} />
        Veg only
      </label>

      <ul>
        {menu.map((dish) => (
          <DishRow key={dish.id} dish={dish} quantity={cart[dish.id] ?? 0} onChange={onChange} />
        ))}
      </ul>
    </main>
  );
}
