// The bar at the top of every page.
import type { Page } from "../App.tsx";
import { groups } from "../products.ts";

interface Props {
  search: string;
  onSearch: (words: string) => void;
  group: string;
  onGroup: (name: string) => void;
  onOpen: (page: Page) => void;
  wished: number;
  inBag: number;
}

export default function Header({ search, onSearch, group, onGroup, onOpen, wished, inBag }: Props) {
  return (
    <header>
      <button className="logo" aria-label="All clothes" onClick={() => onGroup("")}>
        <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 32V8h9c9 0 15 4 15 12s-6 12-15 12zM14 13v14h3c6 0 9-2 9-7s-3-7-9-7z" /></svg>
        Dhaaga
      </button>
      <nav>
        {groups.map((name) => (
          <button key={name} className={name === group ? "open" : ""} onClick={() => onGroup(name)}>{name}</button>
        ))}
      </nav>
      <input type="search" aria-label="Search for clothes, shoes and more" placeholder="Search for clothes, shoes and more" value={search} onChange={(event) => onSearch(event.target.value)} />
      <div className="mine">
        <button onClick={() => onOpen("wishlist")}>Wishlist ({wished})</button>
        <button onClick={() => onOpen("bag")}>Bag ({inBag})</button>
      </div>
    </header>
  );
}
