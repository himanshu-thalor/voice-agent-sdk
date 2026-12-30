// Pops up when you add something to the bag without a size.
import type { Product } from "../products.ts";

interface Props {
  product: Product;
  onPick: (size: string) => void;
  onClose: () => void;
}

export default function SizeQuestion({ product, onPick, onClose }: Props) {
  return (
    <div className="behind">
      <div className="question" role="dialog" aria-labelledby="size-question">
        <h2 id="size-question">Which size of {product.name}?</h2>
        <div className="sizes">
          {product.sizes.map((size) => <button key={size} className="size" onClick={() => onPick(size)}>{size}</button>)}
        </div>
        <button className="plain" onClick={onClose}>Not now</button>
      </div>
    </div>
  );
}
