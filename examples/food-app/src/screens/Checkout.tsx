// Choose the address, the time and the payment, then place the order.
import { useState, type FormEvent } from "react";
import { doorNotes, laterTimes, payments, times } from "../data/choices.ts";
import { arrives } from "../data/orders.ts";
import BillBox from "../parts/BillBox.tsx";
import { useShop } from "../shop.tsx";

export default function Checkout() {
  const { addresses, address, setAddress, saveAddress, payment, setPayment, time, setTime, atDoor, toggleAtDoor, bill, goTo, placeOrder } = useShop();
  const [name, setName] = useState("");              // the new address you are typing
  const [details, setDetails] = useState("");
  const [problem, setProblem] = useState("");        // why the address could not be saved
  const later = laterTimes(new Date());

  function save(event: FormEvent) {
    event.preventDefault();                          // a form normally reloads the page, so stop that
    const added = { name: name.trim(), details: details.trim() };
    if (!added.name || !added.details) {
      setProblem("Fill in both boxes first.");
    } else if (addresses.some((item) => item.name.toLowerCase() === added.name.toLowerCase())) {
      setProblem(`You already have an address called ${added.name}. Choose another name.`);
    } else {
      saveAddress(added);
      setName("");
      setDetails("");
      setProblem("");
    }
  }

  return (
    <main>
      <button className="back" onClick={() => goTo("cart")}>Back to cart</button>
      <h1>Checkout</h1>

      <div className="two-columns">
        <div>
          <fieldset>
            <legend>Deliver to</legend>
            {addresses.map((item) => (
              <label className="choice" key={item.name}>
                <input
                  type="radio"
                  name="address"
                  checked={item.name === address.name}        // ticked if this is the chosen one
                  onChange={() => setAddress(item)}
                />
                <span>
                  <strong>{item.name}</strong>
                  <span className="quiet">{item.details}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <form onSubmit={save}>
            <h2>Add an address</h2>
            <label className="field">
              Name of the place
              <input value={name} placeholder="Like “Gym”" onChange={(event) => setName(event.target.value)} />
            </label>
            <label className="field">
              Full address
              <input value={details} placeholder="House, street and area" onChange={(event) => setDetails(event.target.value)} />
            </label>
            {problem && <p className="problem" role="alert">{problem}</p>}
            <button className="add">Save address</button>
          </form>

          <fieldset>
            <legend>Delivery time</legend>
            {times.map((item) => (
              <label className="choice" key={item}>
                <input type="radio" name="time" checked={item === time} onChange={() => setTime(item)} />
                {item}
              </label>
            ))}
            <label className={times.includes(time) ? "later" : "later picked"}>
              Pick a time
              <select value={times.includes(time) ? "" : time} onChange={(event) => setTime(event.target.value)}>
                <option value="" disabled>Choose</option>
                {later.today.map((item) => <option key={item}>Today at {item}</option>)}
                {later.tomorrow.map((item) => <option key={item}>Tomorrow at {item}</option>)}
              </select>
            </label>
          </fieldset>

          <fieldset>
            <legend>At the door</legend>
            {doorNotes.map((item) => (
              <label className="choice" key={item}>
                <input type="checkbox" checked={atDoor.includes(item)} onChange={() => toggleAtDoor(item)} />
                {item}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Pay with</legend>
            {payments.map((item) => (
              <label className="choice" key={item}>
                <input type="radio" name="payment" checked={item === payment} onChange={() => setPayment(item)} />
                {item}
              </label>
            ))}
          </fieldset>
        </div>

        <div>
          <BillBox />
          <p className="promise">To {address.name}, <strong>{arrives(time)}</strong>. Pay with {payment}.</p>
          <button className="main-button" onClick={placeOrder}>Place order for ₹{bill.toPay}</button>
          <p className="quiet">This is a demo, so no real money is taken.</p>
        </div>
      </div>
    </main>
  );
}
