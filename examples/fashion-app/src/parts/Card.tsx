// One product in the grid.
import { off, rupees, type Product } from "../products.ts";
import Picture from "./Picture.tsx";

interface Props {
  product: Product;
  wished: boolean;
  onOpen: (product: Product) => void;
  onWish: (product: Product) => void;
}

export default function Card({ product, wished, onOpen, onWish }: Props) {
  return (
    <li className="card">
      <button className="open-card" onClick={() => onOpen(product)}>
        <Picture product={product} />
        <span className="stars" aria-hidden="true">{product.rating.toFixed(1)} ★</span>
        <strong>{product.brand}</strong>
        <span className="name">{product.name}</span>
        <span className="price">
          {rupees(product.price)} <s aria-hidden="true">{rupees(product.before)}</s> <em>{off(product)}% off</em>
        </span>
      </button>
      <button className={wished ? "heart full" : "heart"} aria-label={wished ? `Remove ${product.name} from the wishlist` : `Save ${product.name} to the wishlist`} onClick={() => onWish(product)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9.200A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.200C20 15 12 20 12 20z" /></svg>
      </button>
    </li>
  );
}
