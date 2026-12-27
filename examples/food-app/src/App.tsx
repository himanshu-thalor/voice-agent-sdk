// The boss of the app. It remembers everything important and picks which screen to show.
import { useState } from "react";
import { getBill, type Cart } from "./bill.ts";
import { addresses, dishes, payments, restaurants, type Coupon, type Dish, type Restaurant } from "./data.ts";
import Header from "./parts/Header.tsx";
import CartScreen from "./screens/CartScreen.tsx";
import Checkout from "./screens/Checkout.tsx";
import Home from "./screens/Home.tsx";
import Menu from "./screens/Menu.tsx";
import OrderPlaced, { type Order } from "./screens/OrderPlaced.tsx";

type Screen = "home" | "menu" | "cart" | "checkout" | "placed";    // the only screens allowed

export default function App() {
  // 1. STATE: what the app remembers. When one of these changes, React redraws the page.
  const [screen, setScreen] = useState<Screen>("home");            // which screen is open
  const [restaurant, setRestaurant] = useState(restaurants[0]);    // whose menu is open
  const [cart, setCart] = useState<Cart>({});                      // like { "masala-dosa": 2 }
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [address, setAddress] = useState(addresses[0]);
  const [payment, setPayment] = useState(payments[0]);
  const [waitingDish, setWaitingDish] = useState<Dish | null>(null);   // a dish waiting for a yes or no
  const [order, setOrder] = useState<Order | null>(null);              // the last order placed

  // 2. WORKED OUT from the state, so there is nothing extra to remember.
  const cartDishes = dishes.filter((dish) => cart[dish.id] > 0);
  const cartRestaurant = restaurants.find((item) => item.id === cartDishes[0]?.restaurantId);
  const bill = getBill(cartDishes, cart, coupon);

  // 3. ACTIONS: what happens when someone clicks.
  function goTo(next: Screen) {
    setScreen(next);
    window.scrollTo(0, 0);          // start at the top of the new screen
  }

  function openMenu(picked: Restaurant) {
    setRestaurant(picked);
    goTo("menu");
  }

  function changeQuantity(dish: Dish, change: number) {
    if (cartRestaurant && cartRestaurant.id !== dish.restaurantId) {
      setWaitingDish(dish);         // from a different restaurant, so ask first
      return;
    }
    const quantity = cart[dish.id] ?? 0;
    setCart({ ...cart, [dish.id]: quantity + change });    // copy the cart, change one dish
    setWaitingDish(null);           // forget any question that was still open
  }

  function startNewCart(dish: Dish) {
    setCart({ [dish.id]: 1 });      // throw away the old cart, keep only this dish
    setCoupon(null);
    setWaitingDish(null);
  }

  function placeOrder() {
    if (!cartRestaurant) return;    // nothing to order
    setOrder({
      restaurant: cartRestaurant,
      items: cartDishes.map((dish) => `${cart[dish.id]} x ${dish.name}`),
      address,
      payment,
      total: bill.toPay,
    });
    setCart({});                    // empty the cart
    setCoupon(null);
    goTo("placed");
  }

  // 4. WHAT TO SHOW: the header, then one screen.
  return (
    <>
      <Header
        address={address}
        count={bill.count}
        onAddress={setAddress}
        onHome={() => goTo("home")}
        onCart={() => goTo("cart")}
      />

      {screen === "home" && <Home cart={cart} onOpen={openMenu} onChange={changeQuantity} />}

      {screen === "menu" && (
        <Menu restaurant={restaurant} cart={cart} onBack={() => goTo("home")} onChange={changeQuantity} />
      )}

      {screen === "cart" && (
        <CartScreen
          restaurant={cartRestaurant}
          cartDishes={cartDishes}
          cart={cart}
          bill={bill}
          coupon={coupon}
          onChange={changeQuantity}
          onCoupon={setCoupon}
          onHome={() => goTo("home")}
          onAddMore={openMenu}
          onCheckout={() => goTo("checkout")}
        />
      )}

      {screen === "checkout" && (
        <Checkout
          address={address}
          payment={payment}
          bill={bill}
          onAddress={setAddress}
          onPayment={setPayment}
          onBack={() => goTo("cart")}
          onPlaceOrder={placeOrder}
        />
      )}

      {screen === "placed" && order && <OrderPlaced order={order} onHome={() => goTo("home")} />}

      {waitingDish && cartRestaurant && (
        <div className="ask" role="alertdialog" aria-labelledby="ask-text">
          <p id="ask-text">
            Your cart has food from {cartRestaurant.name}. Empty it and add {waitingDish.name}?
          </p>
          <button className="add" autoFocus onClick={() => setWaitingDish(null)}>Keep my cart</button>
          <button className="main-button" onClick={() => startNewCart(waitingDish)}>Start a new cart</button>
        </div>
      )}
    </>
  );
}
