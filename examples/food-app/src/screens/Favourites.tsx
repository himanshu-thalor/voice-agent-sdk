// The restaurants you saved.
import { restaurants } from "../data/restaurants.ts";
import RestaurantCard from "../parts/RestaurantCard.tsx";
import { useShop } from "../shop.tsx";

export default function Favourites() {
  const { favourites, goHome } = useShop();
  const saved = restaurants.filter((item) => favourites.includes(item.id));

  return (
    <main>
      <h1>Favourites</h1>
      {saved.length === 0 && <p>Nothing saved yet. Open a restaurant and press “Save to favourites”.</p>}
      <div className="restaurants">
        {saved.map((item) => <RestaurantCard key={item.id} restaurant={item} />)}
      </div>
      <button className="main-button" onClick={goHome}>Find more restaurants</button>
    </main>
  );
}
