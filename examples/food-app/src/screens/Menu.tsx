// Screen 2: the menu of one restaurant.
import { useState } from "react";
import { dishes } from "../data/menus.ts";
import DishList from "../parts/DishList.tsx";
import Rating from "../parts/Rating.tsx";
import { useShop } from "../shop.tsx";

export default function Menu() {
  const { restaurant, favourites, toggleFavourite, goTo } = useShop();
  const [vegOnly, setVegOnly] = useState(false);     // remembers if the box is ticked
  const [bestOnly, setBestOnly] = useState(false);

  const liked = favourites.includes(restaurant.id);
  const menu = dishes.filter(
    (dish) => dish.restaurantId === restaurant.id && (dish.veg || !vegOnly) && (dish.best || !bestOnly),
  );

  return (
    <main className="menu">
      <button className="back" onClick={() => goTo("home")}>Back to restaurants</button>
      <h1>{restaurant.name}</h1>
      <div className="menu-top">
        <div>
          <Rating of={restaurant} />
          <p className="food">{restaurant.food}, ₹{restaurant.forTwo} for two</p>
          <p className="quiet">{restaurant.area}, {restaurant.km} km away</p>
        </div>
        <button className="add" onClick={() => toggleFavourite(restaurant)}>
          {liked ? "Remove from favourites" : "Save to favourites"}
        </button>
      </div>
      {restaurant.offer && <p className="deal"><span aria-hidden="true">%</span>{restaurant.offer}</p>}

      <div className="filters">
        <label className="chip">
          <input type="checkbox" checked={vegOnly} onChange={(event) => setVegOnly(event.target.checked)} />
          Veg only
        </label>
        <label className="chip">
          <input type="checkbox" checked={bestOnly} onChange={(event) => setBestOnly(event.target.checked)} />
          Bestsellers only
        </label>
      </div>

      <DishList dishes={menu} />
    </main>
  );
}
