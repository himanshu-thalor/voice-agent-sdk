// Screen 1: search box and the list of restaurants.
import { useState } from "react";
import type { Cart } from "../bill.ts";
import { dishes, restaurants, type Dish, type Restaurant } from "../data.ts";
import DishRow from "../parts/DishRow.tsx";

interface Props {
  cart: Cart;
  onOpen: (restaurant: Restaurant) => void;
  onChange: (dish: Dish, change: number) => void;
}

// True when every word typed is somewhere in the text. "spicy dosa" needs both words.
function matches(text: string, search: string) {
  const words = search.toLowerCase().trim().split(/\s+/);          // "Spicy Dosa" -> ["spicy", "dosa"]
  return words.every((word) => text.toLowerCase().includes(word));
}

export default function Home({ cart, onOpen, onChange }: Props) {
  const [search, setSearch] = useState("");      // remembers what you type
  const searching = search.trim() !== "";

  const foundRestaurants = restaurants.filter((item) => matches(`${item.name} ${item.food}`, search));
  const foundDishes = dishes.filter((dish) =>
    matches(`${dish.name} ${dish.about} ${dish.spicy ? "spicy" : ""}`, search),
  );

  return (
    <>
      <div className="leaf">
        <label htmlFor="search">What do you want to eat?</label>
        <input
          id="search"
          type="search"
          placeholder="Try “spicy dosa”"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <main>
        {searching && foundDishes.length > 0 && (
          <section>
            <h2>Dishes</h2>
            <ul>
              {foundDishes.map((dish) => (
                <DishRow
                  key={dish.id}
                  dish={dish}
                  from={restaurants.find((item) => item.id === dish.restaurantId)?.name}
                  quantity={cart[dish.id] ?? 0}      // ?? 0 means "or 0 if it is not in the cart"
                  onChange={onChange}
                />
              ))}
            </ul>
          </section>
        )}

        {foundRestaurants.length > 0 && (
          <section>
            <h2>Restaurants</h2>
            <div className="restaurants">
              {foundRestaurants.map((item) => (
                <button key={item.id} className="restaurant" onClick={() => onOpen(item)}>
                  <span className="plate" aria-hidden="true">{item.picture}</span>
                  <strong>{item.name}</strong>
                  <span className="quiet">{item.food}</span>
                  <span className="quiet">★ {item.rating}, {item.minutes} min</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {searching && foundDishes.length === 0 && foundRestaurants.length === 0 && (
          <p>Nothing matches “{search}”. Try a dish like biryani, or a type of food like Chinese.</p>
        )}
      </main>
    </>
  );
}
