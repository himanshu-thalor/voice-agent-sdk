// The coupons on the cart screen. A coupon can be used once the food total is high enough.
import { coupons } from "../data/choices.ts";
import { useShop } from "../shop.tsx";

export default function Coupons() {
  const { bill, coupon, setCoupon } = useShop();

  return (
    <section>
      <h2>Coupons</h2>
      {coupons.map((item) => {
        const missing = item.minimum - bill.foodTotal;      // how much more food is needed
        const applied = coupon?.code === item.code;
        return (
          <div className="coupon" key={item.code}>
            <div>
              <strong>{item.code}</strong>
              <p className="quiet">
                {item.about}. {missing > 0 ? `Add ₹${missing} more food to use it.` : "Ready to use."}
              </p>
            </div>
            {applied ? (
              <button className="add" aria-label={`Remove ${item.code}`} onClick={() => setCoupon(null)}>
                Remove
              </button>
            ) : (
              <button
                className="add"
                aria-label={`Apply ${item.code}`}
                disabled={missing > 0}                      // cannot be clicked yet
                onClick={() => setCoupon(item)}
              >
                Apply
              </button>
            )}
          </div>
        );
      })}
    </section>
  );
}
