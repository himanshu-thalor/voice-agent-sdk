// Picks which screen to show. What the app remembers is in shop.tsx.
import Header from "./parts/Header.tsx";
import LiveOrder from "./parts/LiveOrder.tsx";
import Questions from "./parts/Questions.tsx";
import CartScreen from "./screens/CartScreen.tsx";
import Checkout from "./screens/Checkout.tsx";
import Favourites from "./screens/Favourites.tsx";
import Groceries from "./screens/Groceries.tsx";
import Home from "./screens/Home.tsx";
import Menu from "./screens/Menu.tsx";
import OrderPlaced from "./screens/OrderPlaced.tsx";
import Orders from "./screens/Orders.tsx";
import { useShop } from "./shop.tsx";

export default function App() {
  const { screen } = useShop();

  return (
    <>
      <Header />
      <LiveOrder />
      {screen === "home" && <Home />}
      {screen === "menu" && <Menu />}
      {screen === "groceries" && <Groceries />}
      {screen === "favourites" && <Favourites />}
      {screen === "orders" && <Orders />}
      {screen === "cart" && <CartScreen />}
      {screen === "checkout" && <Checkout />}
      {screen === "placed" && <OrderPlaced />}
      <Questions />
    </>
  );
}
