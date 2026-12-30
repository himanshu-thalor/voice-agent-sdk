// Dishes grouped by their part of the menu, like "Dosas" and "Drinks".
import type { Dish } from "../data/types.ts";
import DishRow from "./DishRow.tsx";

export default function DishList({ dishes }: { dishes: Dish[] }) {
  const sections = [...new Set(dishes.map((dish) => dish.section))];     // a Set drops the repeats

  if (dishes.length === 0) return <p>Nothing here fits. Untick a box to see more.</p>;

  return (
    <>
      {sections.map((section) => (
        <section key={section}>
          <h2>{section}</h2>
          <ul className="dishes">
            {dishes.filter((dish) => dish.section === section).map((dish) => <DishRow key={dish.id} dish={dish} />)}
          </ul>
        </section>
      ))}
    </>
  );
}
