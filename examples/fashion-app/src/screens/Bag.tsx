// What you want to buy: change the size or how many, use a coupon, and go to the checkout.
import type { BagItem } from "../App.tsx";
import { coupons, getBill } from "../bill.ts";
import BillBox from "../parts/BillBox.tsx";
import Picture from "../parts/Picture.tsx";
import { rupees } from "../products.ts";

interface Props {
  bag: BagItem[];
  coupon: string;
  onCoupon: (code: string) => void;
  giftWrap: boolean;
  onGiftWrap: (on: boolean) => void;
  onChange: (item: BagItem, change: Partial<BagItem>) => void;
  onRemove: (item: BagItem) => void;
  onShop: () => void;
  onCheckout: () => void;
}

export default function Bag({ bag, coupon, onCoupon, giftWrap, onGiftWrap, onChange, onRemove, onShop, onCheckout }: Props) {
  if (bag.length === 0) {
    return (
      <main>
        <h1>Your bag is empty</h1>
        <p>Add something you like, and it will show up here.</p>
        <button className="main" onClick={onShop}>Start shopping</button>
      </main>
    );
  }

  const { price } = getBill(bag, coupon, giftWrap);

  return (
    <main className="two">
      <div>
        <h1>Your bag <small>{bag.length} items</small></h1>
        <ul>
          {bag.map((item) => (
            <li key={`${item.product.id} ${item.size}`} className="line">
              <Picture product={item.product} />
              <div>
                <strong>{item.product.brand}</strong>
                <p>{item.product.name}</p>
                <div className="pick">
                  {item.size && (
                    <label>
                      Size
                      <select aria-label={`Size of ${item.product.name}`} value={item.size} onChange={(event) => onChange(item, { size: event.target.value })}>
                        {item.product.sizes.map((size) => <option key={size}>{size}</option>)}
                      </select>
                    </label>
                  )}
                  <label>
                    Quantity
                    <select aria-label={`Quantity of ${item.product.name}`} value={item.quantity} onChange={(event) => onChange(item, { quantity: Number(event.target.value) })}>
                      {[1, 2, 3, 4, 5].map((count) => <option key={count}>{count}</option>)}
                    </select>
                  </label>
                </div>
                <p className="price">{rupees(item.product.price * item.quantity)}</p>
              </div>
              <button className="plain" aria-label={`Remove ${item.product.name}`} onClick={() => onRemove(item)}>Remove</button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <section>
          <h2>Coupons</h2>
          {coupons.map(({ code, about, from }) => (
            <div key={code} className="coupon">
              <span><strong>{code}</strong><br />{about}</span>
              {code === coupon
                ? <button className="second" aria-label={`Remove ${code}`} onClick={() => onCoupon("")}>Remove</button>
                : <button className="second" aria-label={`Apply ${code}`} disabled={price < from} onClick={() => onCoupon(code)}>Apply</button>}
            </div>
          ))}
        </section>
        <label className="tick">
          <input type="checkbox" checked={giftWrap} onChange={(event) => onGiftWrap(event.target.checked)} />
          Gift wrap for ₹30
        </label>
        <BillBox bag={bag} coupon={coupon} giftWrap={giftWrap} />
        <button className="main wide" onClick={onCheckout}>Continue to checkout</button>
      </div>
    </main>
  );
}
