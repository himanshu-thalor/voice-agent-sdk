// The whole shop: what it remembers, and which page is open. The pages get what they need as props.
import { useState } from "react";
import { products, type Product } from "./products.ts";
import Header from "./parts/Header.tsx";
import SizeQuestion from "./parts/SizeQuestion.tsx";
import Bag from "./screens/Bag.tsx";
import Checkout from "./screens/Checkout.tsx";
import Placed from "./screens/Placed.tsx";
import ProductPage from "./screens/ProductPage.tsx";
import Shop from "./screens/Shop.tsx";
import Wishlist from "./screens/Wishlist.tsx";

export type Page = "shop" | "product" | "wishlist" | "bag" | "checkout" | "placed";

// One line in the bag. The same shirt in M and in L are two lines.
export interface BagItem {
  product: Product;
  size: string;
  quantity: number;
}

export default function App() {
  const [page, setPage] = useState<Page>("shop");
  const [product, setProduct] = useState(products[0]);              // the one that is open
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("");                           // Men, Women, Kids, or empty for all
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [needsSize, setNeedsSize] = useState<Product | null>(null); // you want this one, but did not pick a size yet
  const [coupon, setCoupon] = useState("");
  const [giftWrap, setGiftWrap] = useState(false);
  const [address, setAddress] = useState("Home");
  const [payment, setPayment] = useState("UPI");
  const [order, setOrder] = useState<BagItem[]>([]);                // what you bought last

  function open(next: Page) {
    setPage(next);
    window.scrollTo(0, 0);
  }

  function openProduct(picked: Product) {
    setProduct(picked);
    open("product");
  }

  function openGroup(name: string) {
    setGroup(name);
    setSearch("");
    open("shop");
  }

  function lookFor(words: string) {
    setSearch(words);
    setGroup("");
    setPage("shop");
  }

  function toggleWish(picked: Product) {
    setWishlist(wishlist.includes(picked) ? wishlist.filter((item) => item !== picked) : [...wishlist, picked]);
  }

  function addToBag(picked: Product, size = "") {
    if (picked.sizes.length > 0 && !size) return setNeedsSize(picked);
    const same = bag.find((item) => item.product === picked && item.size === size);
    if (same) changeItem(same, { quantity: same.quantity + 1 });
    else setBag([...bag, { product: picked, size, quantity: 1 }]);
    setNeedsSize(null);
  }

  function changeItem(item: BagItem, change: Partial<BagItem>) {
    setBag(bag.map((old) => (old === item ? { ...old, ...change } : old)));
  }

  function removeItem(item: BagItem) {
    setBag(bag.filter((old) => old !== item));
  }

  function placeOrder() {
    setOrder(bag);
    setBag([]);
    setCoupon("");
    setGiftWrap(false);
    open("placed");
  }

  return (
    <>
      <Header search={search} onSearch={lookFor} group={group} onGroup={openGroup} onOpen={open} wished={wishlist.length} inBag={bag.length} />

      {page === "shop" && <Shop search={search} group={group} wishlist={wishlist} onProduct={openProduct} onWish={toggleWish} />}
      {page === "product" && <ProductPage key={product.id} product={product} wished={wishlist.includes(product)} onWish={toggleWish} onAdd={addToBag} onBack={() => open("shop")} />}
      {page === "wishlist" && <Wishlist wishlist={wishlist} onProduct={openProduct} onWish={toggleWish} onAdd={addToBag} onShop={() => open("shop")} />}
      {page === "bag" && <Bag bag={bag} coupon={coupon} onCoupon={setCoupon} giftWrap={giftWrap} onGiftWrap={setGiftWrap} onChange={changeItem} onRemove={removeItem} onShop={() => open("shop")} onCheckout={() => open("checkout")} />}
      {page === "checkout" && <Checkout bag={bag} coupon={coupon} giftWrap={giftWrap} address={address} onAddress={setAddress} payment={payment} onPayment={setPayment} onBack={() => open("bag")} onOrder={placeOrder} />}
      {page === "placed" && <Placed order={order} address={address} payment={payment} onShop={() => open("shop")} />}

      {needsSize && <SizeQuestion product={needsSize} onPick={(size) => addToBag(needsSize, size)} onClose={() => setNeedsSize(null)} />}
    </>
  );
}
