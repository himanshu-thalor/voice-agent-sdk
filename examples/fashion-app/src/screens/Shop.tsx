// The first page: filters on the left, all the products on the right.
import { useState } from "react";
import { off, products, types, type Product } from "../products.ts";
import Card from "../parts/Card.tsx";

interface Props {
  search: string;
  group: string;
  wishlist: Product[];
  onProduct: (product: Product) => void;
  onWish: (product: Product) => void;
}

// How to compare two products, for each way of sorting.
const sorts: Record<string, (a: Product, b: Product) => number> = {
  "Recommended": () => 0,
  "Price: low to high": (a, b) => a.price - b.price,
  "Price: high to low": (a, b) => b.price - a.price,
  "Biggest discount": (a, b) => off(b) - off(a),
  "Customer rating": (a, b) => b.rating - a.rating,
};

const prices: Record<string, (price: number) => boolean> = {
  "Any price": () => true,
  "Under ₹1,000": (price) => price < 1000,
  "₹1,000 to ₹2,000": (price) => price >= 1000 && price <= 2000,
  "Over ₹2,000": (price) => price > 2000,
};

export default function Shop({ search, group, wishlist, onProduct, onWish }: Props) {
  const [sort, setSort] = useState("Recommended");
  const [picked, setPicked] = useState<string[]>([]);              // the types that are ticked
  const [price, setPrice] = useState("Any price");

  function toggle(type: string) {
    setPicked(picked.includes(type) ? picked.filter((item) => item !== type) : [...picked, type]);
  }

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = products
    .filter((item) => words.every((word) => `${item.name} ${item.brand} ${item.type} ${item.group}`.toLowerCase().includes(word)))
    .filter((item) => (!group || item.group === group) && (picked.length === 0 || picked.includes(item.type)) && prices[price](item.price))
    .sort(sorts[sort]);

  return (
    <main className="shop">
      <div className="top">
        <h1>{search ? `Results for “${search}”` : group ? `${group}'s clothes` : "Clothes for everyone"} <small>{found.length} items</small></h1>
        <label className="sort">
          Sort by
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option>Recommended</option>
            <option>Price: low to high</option>
            <option>Price: high to low</option>
            <option>Biggest discount</option>
            <option>Customer rating</option>
          </select>
        </label>
      </div>

      <aside>
        <fieldset>
          <legend>Categories</legend>
          {types.map((type) => (
            <label key={type}>
              <input type="checkbox" checked={picked.includes(type)} onChange={() => toggle(type)} />
              {type}
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Price</legend>
          {["Any price", "Under ₹1,000", "₹1,000 to ₹2,000", "Over ₹2,000"].map((name) => (
            <label key={name}>
              <input type="radio" name="price" checked={name === price} onChange={() => setPrice(name)} />
              {name}
            </label>
          ))}
        </fieldset>
      </aside>

      <div>
        {found.length === 0 && <p>Nothing fits. Try another word, or untick a box.</p>}
        <ul className="grid">
          {found.map((item) => <Card key={item.id} product={item} wished={wishlist.includes(item)} onOpen={onProduct} onWish={onWish} />)}
        </ul>
      </div>
    </main>
  );
}
