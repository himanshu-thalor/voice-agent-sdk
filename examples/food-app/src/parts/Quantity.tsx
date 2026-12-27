// The "Add" button. Once the dish is in the cart it becomes  − 1 +
import type { Dish } from "../data.ts";

interface Props {
  dish: Dish;
  quantity: number;
  onChange: (dish: Dish, change: number) => void;   // change is +1 or -1
}

export default function Quantity({ dish, quantity, onChange }: Props) {
  if (quantity === 0) {
    return (
      <button className="add" aria-label={`Add ${dish.name}`} onClick={() => onChange(dish, 1)}>
        Add
      </button>
    );
  }

  return (
    <div className="quantity">
      <button aria-label={`Remove one ${dish.name}`} onClick={() => onChange(dish, -1)}>−</button>
      <span>{quantity}</span>
      <button aria-label={`Add one more ${dish.name}`} onClick={() => onChange(dish, 1)}>+</button>
    </div>
  );
}
