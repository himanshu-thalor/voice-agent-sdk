// The grocery shop: everything it sells on one screen.
import { dishes } from "../data/menus.ts";
import { groceryShop } from "../data/restaurants.ts";
import DishList from "../parts/DishList.tsx";
import Rating from "../parts/Rating.tsx";
import { useShop } from "../shop.tsx";

export default function Groceries() {
  const { goTo } = useShop();

  return (
    <main className="menu">
      <button className="back" onClick={() => goTo("home")}>Back to restaurants</button>
      <h1>Groceries</h1>
      <div className="menu-top">
        <div>
          <Rating of={groceryShop} />
          <p className="quiet">From {groceryShop.name}, {groceryShop.km} km away</p>
        </div>
      </div>
      <p className="deal"><span aria-hidden="true">%</span>{groceryShop.offer}</p>
      <DishList dishes={dishes.filter((dish) => dish.restaurantId === groceryShop.id)} />
    </main>
  );
}
