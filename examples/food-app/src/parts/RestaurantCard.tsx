// One restaurant in a grid. Used on the home and favourites screens.
import type { Restaurant } from "../data/types.ts";
import { useShop } from "../shop.tsx";
import Photo from "./Photo.tsx";
import Rating from "./Rating.tsx";

export default function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  const { openMenu, favourites } = useShop();

  return (
    <button className="restaurant" onClick={() => openMenu(restaurant)}>
      <span className="cover" aria-hidden="true">
        <Photo name={restaurant.picture} />
        {restaurant.offer && <span className="offer">{restaurant.offer}</span>}
        {favourites.includes(restaurant.id) && <span className="heart">♥</span>}
      </span>
      <strong>{restaurant.name}</strong>
      <Rating of={restaurant} />
      <span className="quiet">{restaurant.food}, ₹{restaurant.forTwo} for two</span>
      <span className="quiet">{restaurant.area}</span>
    </button>
  );
}
