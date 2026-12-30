// The page after buying.
import type { BagItem } from "../App.tsx";
import Picture from "../parts/Picture.tsx";

export default function Placed({ order, address, payment, onShop }: { order: BagItem[]; address: string; payment: string; onShop: () => void }) {
  return (
    <main className="placed">
      <h1>Order confirmed</h1>
      <p>It will reach {address} in 3 to 5 days. You pay with: {payment}.</p>
      <ul>
        {order.map((item) => (
          <li key={`${item.product.id} ${item.size}`} className="line">
            <Picture product={item.product} />
            <div><strong>{item.product.brand}</strong><p>{item.quantity} x {item.product.name}{item.size && `, size ${item.size}`}</p></div>
          </li>
        ))}
      </ul>
      <button className="main" onClick={onShop}>Keep shopping</button>
    </main>
  );
}
