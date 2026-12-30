// The shapes of the data. TypeScript uses these to warn us when something is missing or misspelt.

export interface Restaurant {
  id: string;
  name: string;
  food: string;        // what kind of food they make
  picture: string;
  area: string;
  rating: number;
  minutes: number;     // delivery time
  km: number;          // how far away it is
  forTwo: number;      // what a meal for two costs
  veg: boolean;        // true when they cook only vegetarian food
  offer?: string;      // the ? means optional: not every restaurant has an offer
}

// One line on a menu, as it is written in menus.ts.
export interface MenuItem {
  name: string;
  about: string;
  picture: string;
  price: number;
  veg: boolean;
  spicy?: boolean;
  best?: boolean;      // a bestseller
  soldOut?: boolean;
  sizes?: Extra[];     // the first size costs the normal price, the others cost more
  extras?: Extra[];    // like extra cheese
}

export interface Dish extends MenuItem {
  id: string;
  restaurantId: string;
  section: string;     // the part of the menu it is in, like "Dosas"
}

export interface Extra {
  name: string;
  price: number;       // how much it adds to the price of the dish
}

export interface Address {
  name: string;
  details: string;
}

export interface Coupon {
  code: string;
  about: string;
  minimum: number;         // food total needed to use it
  discount?: number;       // rupees taken off
  percent?: number;        // or a part of the food total
  most?: number;           // but never more than this
  freeDelivery?: boolean;
}
