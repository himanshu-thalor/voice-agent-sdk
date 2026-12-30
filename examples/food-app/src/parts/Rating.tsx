// A green star, the rating and the delivery time.
import type { Restaurant } from "../data/types.ts";

export default function Rating({ of }: { of: Restaurant }) {
  return (
    <span className="rating">
      <span className="star" aria-hidden="true">★</span>
      {of.rating.toFixed(1)} • {of.minutes} min
    </span>
  );
}
