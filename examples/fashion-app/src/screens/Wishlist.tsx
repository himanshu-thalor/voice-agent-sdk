// What you saved for later.
import type { Product } from "../products.ts";
import Card from "../parts/Card.tsx";

interface Props {
  wishlist: Product[];
  onProduct: (product: Product) => void;
  onWish: (product: Product) => void;
  onAdd: (product: Product) => void;
  onShop: () => void;
}

export default function Wishlist({ wishlist, onProduct, onWish, onAdd, onShop }: Props) {
  return (
    <main>
      <h1>My wishlist <small>{wishlist.length} items</small></h1>
      {wishlist.length === 0 && <p>Nothing saved yet. Press the heart on something you like.</p>}
      <ul className="grid">
        {wishlist.map((product) => (
          <div key={product.id}>
            <Card product={product} wished onOpen={onProduct} onWish={onWish} />
            <button className="second wide" aria-label={`Add ${product.name} to the bag`} onClick={() => onAdd(product)}>Add to bag</button>
          </div>
        ))}
      </ul>
      <button className="plain" onClick={onShop}>Keep shopping</button>
    </main>
  );
}
