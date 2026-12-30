// The "Add" button. Once the dish is in the cart it becomes  − 1 +
interface Props {
  name: string;
  quantity: number;
  soldOut?: boolean;
  onAdd: () => void;
  onRemove: () => void;
}

export default function Quantity({ name, quantity, soldOut, onAdd, onRemove }: Props) {
  if (quantity === 0) {
    return (
      <button className="add" aria-label={`Add ${name}`} disabled={soldOut} onClick={onAdd}>
        {soldOut ? "Sold out" : "Add"}
      </button>
    );
  }

  return (
    <div className="quantity">
      <button aria-label={`Remove one ${name}`} onClick={onRemove}>−</button>
      <span>{quantity}</span>
      <button aria-label={`Add one more ${name}`} onClick={onAdd}>+</button>
    </div>
  );
}
