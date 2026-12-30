// The memory of the whole app. Every screen can read it and change it with useShop().
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getBill, newItem, type CartItem } from "./bill.ts";
import { payments, startAddresses, times } from "./data/choices.ts";
import { isLater, oldOrders, type Order } from "./data/orders.ts";
import { restaurants, sellerOf } from "./data/restaurants.ts";
import type { Address, Coupon, Dish, Extra, Restaurant } from "./data/types.ts";

export type Screen = "home" | "menu" | "groceries" | "favourites" | "orders" | "cart" | "checkout" | "placed";    // the only screens allowed

function useMemory() {
  // 1. STATE: what the app remembers. When one of these changes, React redraws the page.
  const [screen, setScreen] = useState<Screen>("home");              // which screen is open
  const [restaurant, setRestaurant] = useState(restaurants[0]);      // whose menu is open
  const [favourites, setFavourites] = useState<string[]>([]);        // the ids of the restaurants you like
  const [search, setSearch] = useState("");                          // what you typed on the home screen
  const [filters, setFilters] = useState({ sort: "Best match", pureVeg: false, topRated: false, fast: false, cheap: false, offers: false });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [tip, setTip] = useState(0);
  const [note, setNote] = useState("");                              // a message for the kitchen
  const [cutlery, setCutlery] = useState(false);
  const [atDoor, setAtDoor] = useState<string[]>([]);                // the boxes you ticked under "At the door"

  const [addresses, setAddresses] = useState(startAddresses);
  const [address, setAddress] = useState(startAddresses[0]);
  const [payment, setPayment] = useState(payments[0]);
  const [time, setTime] = useState(times[0]);

  const [orders, setOrders] = useState(oldOrders);                   // the newest one is first
  const [openOrder, setOpenOrder] = useState(0);                     // the id of the order you are following

  const [sizeDish, setSizeDish] = useState<Dish | null>(null);       // a dish waiting for you to pick a size
  const [waiting, setWaiting] = useState<CartItem[] | null>(null);   // food waiting for a yes or no

  // 2. WORKED OUT from the state, so there is nothing extra to remember.
  const cartRestaurant = sellerOf(cart[0]?.dish);                    // missing when the cart is empty
  const bill = getBill(cart, coupon, tip, cartRestaurant?.km ?? 0);

  // Every 20 seconds, orders that are not finished move one step on. An order for later waits.
  useEffect(() => {
    const timer = setInterval(() => {
      setOrders((all) => all.map((order) => (order.step < 3 && !order.cancelled && !isLater(order) ? { ...order, step: order.step + 1 } : order)));
    }, 20000);
    return () => clearInterval(timer);
  }, [orders.length]);                                               // a new order starts the 20 seconds again

  // 3. ACTIONS: what happens when someone clicks.
  function goTo(next: Screen) {
    setScreen(next);
    setSizeDish(null);              // a question that is still open belongs to the old screen
    setWaiting(null);
    window.scrollTo(0, 0);          // start at the top of the new screen
  }

  // The home page without your last search. The sorting and the ticked boxes stay.
  function goHome() {
    setSearch("");
    goTo("home");
  }

  function openMenu(picked: Restaurant) {
    setRestaurant(picked);
    goTo("menu");
  }

  function toggleFavourite({ id }: Restaurant) {
    setFavourites(favourites.includes(id) ? favourites.filter((item) => item !== id) : [...favourites, id]);
  }

  // The "Add" button. A dish with sizes needs an answer first.
  function add(dish: Dish) {
    if (dish.sizes) setSizeDish(dish);
    else put(newItem(dish));
  }

  function pickSize(size: Extra) {
    if (sizeDish) put(newItem(sizeDish, size));
    setSizeDish(null);
  }

  function put(item: CartItem) {
    if (cartRestaurant && cartRestaurant.id !== item.dish.restaurantId) {
      setWaiting([item]);           // from a different restaurant, so ask first
    } else if (cart.some((old) => old.key === item.key)) {
      changeItem(item.key, 1);      // already in the cart, so one more
    } else {
      setCart([...cart, item]);
    }
  }

  function changeItem(key: string, change: number) {
    const changed = cart.map((item) => (item.key === key ? { ...item, quantity: item.quantity + change } : item));
    const left = changed.filter((item) => item.quantity > 0);      // zero means it is gone
    if (left.length > 0) setCart(left);
    else newCart([]);
  }

  // On a menu we know only the dish, so take away the last one that was added.
  function removeOne(dish: Dish) {
    const last = cart.findLast((item) => item.dish.id === dish.id);
    if (last) changeItem(last.key, -1);
  }

  function toggleExtra(key: string, extra: Extra) {
    setCart(cart.map((item) => {
      if (item.key !== key) return item;
      const has = item.extras.includes(extra);
      return { ...item, extras: has ? item.extras.filter((old) => old !== extra) : [...item.extras, extra] };
    }));
  }

  // Start again with this food. The coupon, the tip and the notes were for the old order.
  function newCart(items: CartItem[]) {
    setCart(items);
    setCoupon(null);
    setTip(0);
    setNote("");
    setCutlery(false);
    setAtDoor([]);
  }

  function startNewCart() {
    newCart(waiting ?? []);         // throw away the old cart, keep only what was waiting
    setWaiting(null);
  }

  function toggleAtDoor(item: string) {
    setAtDoor(atDoor.includes(item) ? atDoor.filter((old) => old !== item) : [...atDoor, item]);
  }

  function saveAddress(added: Address) {
    setAddresses([...addresses, added]);
    setAddress(added);              // and use it for this order
  }

  function placeOrder() {
    if (!cartRestaurant) return;    // nothing to order
    const id = orders[0].id + 1;
    const order: Order = { id, restaurant: cartRestaurant, items: cart, address, payment, time, total: bill.toPay, when: "Just now", step: 0, cancelled: false, stars: 0 };
    setOrders([order, ...orders]);
    setOpenOrder(id);
    newCart([]);
    setTime(times[0]);              // the next order is for now again
    goTo("placed");
  }

  function changeOrder(id: number, change: Partial<Order>) {
    setOrders(orders.map((order) => (order.id === id ? { ...order, ...change } : order)));
  }

  function followOrder(id: number) {
    setOpenOrder(id);
    goTo("placed");
  }

  function orderAgain(order: Order) {
    goTo("cart");
    if (cart.length > 0) setWaiting(order.items);      // the cart has something in it, so ask first
    else setCart(order.items);
  }

  return {
    screen, goTo, goHome, restaurant, openMenu, favourites, toggleFavourite, search, setSearch, filters, setFilters,
    cart, cartRestaurant, bill, add, removeOne, changeItem, toggleExtra,
    coupon, setCoupon, tip, setTip, note, setNote, cutlery, setCutlery, atDoor, toggleAtDoor,
    addresses, address, setAddress, saveAddress, payment, setPayment, time, setTime, placeOrder,
    orders, openOrder, changeOrder, followOrder, orderAgain,
    sizeDish, setSizeDish, pickSize, waiting, setWaiting, startNewCart,
  };
}

// The rest passes this memory around, so each screen does not need a long list of props.
const ShopContext = createContext<ReturnType<typeof useMemory> | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const shop = useMemory();
  return <ShopContext value={shop}>{children}</ShopContext>;
}

export function useShop() {
  return useContext(ShopContext)!;      // the ! means: we promise it is there, because main.tsx puts it around the app
}
