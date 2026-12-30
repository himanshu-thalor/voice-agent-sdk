// The bar at the top of every screen: app name, delivery address and the main buttons.
import { useShop } from "../shop.tsx";
import Icon from "./Icon.tsx";

export default function Header() {
  const { address, addresses, setAddress, bill, goTo, goHome } = useShop();

  function pickAddress(name: string) {
    const picked = addresses.find((item) => item.name === name);   // find the address with this name
    if (picked) setAddress(picked);
  }

  return (
    <header>
      <button className="logo" aria-label="Go to the home page" onClick={goHome}>Tiffin</button>
      <label className="deliver">
        <span className="only-read">Deliver to</span>
        <select value={address.name} onChange={(event) => pickAddress(event.target.value)}>
          {addresses.map((item) => (
            <option key={item.name}>{item.name}</option>
          ))}
        </select>
      </label>
      <span className="where">{address.details}</span>
      <nav>
        <button onClick={() => goTo("groceries")}><Icon name="basket" />Groceries</button>
        <button onClick={() => goTo("favourites")}><Icon name="heart" />Favourites</button>
        <button onClick={() => goTo("orders")}><Icon name="orders" />Orders</button>
        <button className={bill.count > 0 ? "full" : ""} onClick={() => goTo("cart")}><Icon name="cart" />Cart ({bill.count})</button>
      </nav>
    </header>
  );
}
