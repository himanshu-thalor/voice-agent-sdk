// The bar at the top of every screen: app name, delivery address, cart button.
import { addresses, type Address } from "../data.ts";

interface Props {
  address: Address;
  count: number;                            // how many items are in the cart
  onAddress: (address: Address) => void;    // what to do when a new address is picked
  onHome: () => void;
  onCart: () => void;
}

export default function Header({ address, count, onAddress, onHome, onCart }: Props) {
  function pickAddress(name: string) {
    const picked = addresses.find((item) => item.name === name);   // find the address with this name
    if (picked) onAddress(picked);
  }

  return (
    <header>
      <button className="logo" aria-label="Go to the home page" onClick={onHome}>Tiffin</button>
      <label className="deliver">
        Deliver to
        <select value={address.name} onChange={(event) => pickAddress(event.target.value)}>
          {addresses.map((item) => (
            <option key={item.name}>{item.name}</option>
          ))}
        </select>
      </label>
      <button className="cart-button" onClick={onCart}>Cart ({count})</button>
    </header>
  );
}
