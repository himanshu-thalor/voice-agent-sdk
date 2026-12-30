// Screen 1: search box, food types, and all the restaurants.
import { cravings } from "../data/choices.ts";
import { dishes } from "../data/menus.ts";
import { restaurants, sellerOf } from "../data/restaurants.ts";
import type { Restaurant } from "../data/types.ts";
import DishRow from "../parts/DishRow.tsx";
import Photo from "../parts/Photo.tsx";
import RestaurantCard from "../parts/RestaurantCard.tsx";
import { useShop } from "../shop.tsx";

// True when every word typed is somewhere in the text. "spicy dosa" needs both words.
function matches(text: string, search: string) {
  const words = search.toLowerCase().trim().split(/\s+/);          // "Spicy Dosa" -> ["spicy", "dosa"]
  return words.every((word) => text.toLowerCase().includes(word));
}

// For each way of sorting: the number we look at. The smallest number comes first, so a minus puts the highest first.
// A dish has its own price, but the rating and the time are those of its restaurant.
const sorts: Record<string, (restaurant: Restaurant, price: number) => number> = {
  "Best match": () => 0,
  "Highest rating": (restaurant) => -restaurant.rating,
  "Fastest delivery": (restaurant) => restaurant.minutes,
  "Lowest price": (_, price) => price,
  "Highest price": (_, price) => -price,
};

export default function Home() {
  const { search, setSearch, filters, setFilters } = useShop();      // not kept here, or they are lost when you open a menu
  const searching = search.trim() !== "";
  const numberFor = sorts[filters.sort];

  // True when a restaurant fits the boxes you ticked. "Pure veg" is checked below, because a dish has its own veg mark.
  function fits(item: Restaurant) {
    return (!filters.topRated || item.rating >= 4.5) && (!filters.fast || item.minutes <= 30)
      && (!filters.cheap || item.forTwo < 300) && (!filters.offers || item.offer);
  }

  const foundDishes = dishes
    .filter((dish) => matches(`${dish.name} ${dish.about} ${dish.section} ${dish.spicy ? "spicy" : ""}`, search))
    .filter((dish) => (dish.veg || !filters.pureVeg) && fits(sellerOf(dish)!))
    .sort((a, b) => Number(matches(b.name, search)) - Number(matches(a.name, search)))       // a match in the name comes first
    .sort((a, b) => numberFor(sellerOf(a)!, a.price) - numberFor(sellerOf(b)!, b.price));

  const foundRestaurants = restaurants
    .filter((item) => matches(`${item.name} ${item.food}`, search))
    .filter((item) => (item.veg || !filters.pureVeg) && fits(item))
    .sort((a, b) => numberFor(a, a.forTwo) - numberFor(b, b.forTwo));

  return (
    <>
      <div className="hero">
        <label htmlFor="search">What do you want to eat?</label>
        <input
          id="search"
          type="search"
          placeholder="Try “spicy dosa” or “brown bread”"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <main>
        {!searching && (
          <section>
            <h2>What's on your mind?</h2>
            <div className="cravings">
              {cravings.map((item) => (
                <button key={item.word} onClick={() => setSearch(item.word)}>
                  <Photo name={item.picture} />
                  {item.word}
                </button>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2>Restaurants with online food delivery in Bangalore</h2>
          <div className="filters">
            <label className="sort">
              Sort by
              <select value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value })}>
                <option>Best match</option>
                <option>Highest rating</option>
                <option>Fastest delivery</option>
                <option>Lowest price</option>
                <option>Highest price</option>
              </select>
            </label>
            <label className="chip">
              <input type="checkbox" checked={filters.pureVeg} onChange={(event) => setFilters({ ...filters, pureVeg: event.target.checked })} />
              Pure veg
            </label>
            <label className="chip">
              <input type="checkbox" checked={filters.topRated} onChange={(event) => setFilters({ ...filters, topRated: event.target.checked })} />
              Rated 4.5 or more
            </label>
            <label className="chip">
              <input type="checkbox" checked={filters.fast} onChange={(event) => setFilters({ ...filters, fast: event.target.checked })} />
              Within 30 minutes
            </label>
            <label className="chip">
              <input type="checkbox" checked={filters.cheap} onChange={(event) => setFilters({ ...filters, cheap: event.target.checked })} />
              Under ₹300 for two
            </label>
            <label className="chip">
              <input type="checkbox" checked={filters.offers} onChange={(event) => setFilters({ ...filters, offers: event.target.checked })} />
              With offers
            </label>
          </div>

          {searching && foundDishes.length > 0 && (
            <>
              <section>
                <h2>Dishes</h2>
                <ul className="dishes">
                  {foundDishes.map((dish) => <DishRow key={dish.id} dish={dish} from={sellerOf(dish)} />)}
                </ul>
              </section>
              <h2>Restaurants</h2>
            </>
          )}

          {foundRestaurants.length === 0 && (
            <p>No {searching && foundDishes.length === 0 && "dish or "}restaurant fits{searching && ` “${search}”`}. Try another word, or untick a box.</p>
          )}
          <div className="restaurants">
            {foundRestaurants.map((item) => <RestaurantCard key={item.id} restaurant={item} />)}
          </div>
        </section>
      </main>
    </>
  );
}
