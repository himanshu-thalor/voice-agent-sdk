// One product: a big picture, the sizes, and the buttons to buy or save it.
import { useState } from "react";
import { off, rupees, type Product } from "../products.ts";
import Picture from "../parts/Picture.tsx";

interface Props {
  product: Product;
  wished: boolean;
  onWish: (product: Product) => void;
  onAdd: (product: Product, size?: string) => void;
  onBack: () => void;
}

export default function ProductPage({ product, wished, onWish, onAdd, onBack }: Props) {
  const [size, setSize] = useState("");

  return (
    <main>
      <button className="plain" onClick={onBack}>Back to all clothes</button>
      <div className="product">
        <Picture product={product} />
        <div>
          <p className="brand">{product.brand}</p>
          <h1>{product.name}</h1>
          <p className="stars">{product.rating.toFixed(1)} ★</p>
          <p className="price">
            {rupees(product.price)} <s>{rupees(product.before)}</s> <em>{off(product)}% off</em>
          </p>

          {product.sizes.length > 0 && (
            <fieldset className="sizes">
              <legend>Select size</legend>
              {product.sizes.map((item) => (
                <label key={item} className="size">
                  <input type="radio" name="size" checked={item === size} onChange={() => setSize(item)} />
                  {item}
                </label>
              ))}
            </fieldset>
          )}

          <div className="buttons">
            <button className="main" onClick={() => onAdd(product, size)}>Add to bag</button>
            <button className="second" onClick={() => onWish(product)}>{wished ? "Remove from wishlist" : "Save to wishlist"}</button>
          </div>
          <p className="quiet">Free delivery above ₹999. Easy returns for 14 days.</p>
        </div>
      </div>
    </main>
  );
}
