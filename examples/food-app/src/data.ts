// All the made-up data for the app. A real app would get this from a server.

export interface Restaurant {
  id: string;
  name: string;
  food: string;      // what kind of food they make
  picture: string;
  rating: number;
  minutes: number;   // delivery time
}

export interface Dish {
  id: string;
  restaurantId: string;   // which restaurant makes it
  name: string;
  about: string;
  price: number;
  veg: boolean;
  spicy: boolean;
}

export interface Address {
  name: string;
  details: string;
}

export interface Coupon {
  code: string;
  discount: number;   // rupees taken off
  minimum: number;    // food total needed to use it
}

export const restaurants: Restaurant[] = [
  { id: "anna", name: "Anna's Dosa House", food: "South Indian", picture: "🥥", rating: 4.6, minutes: 25 },
  { id: "biryani", name: "Biryani Junction", food: "Hyderabadi", picture: "🍛", rating: 4.4, minutes: 35 },
  { id: "rasoi", name: "Punjabi Rasoi", food: "North Indian", picture: "🥘", rating: 4.3, minutes: 30 },
  { id: "wok", name: "Red Wok", food: "Chinese", picture: "🍜", rating: 4.1, minutes: 30 },
  { id: "pizza", name: "Slice Street", food: "Pizza", picture: "🍕", rating: 4.2, minutes: 40 },
  { id: "chaat", name: "Chai and Chaat", food: "Snacks and tea", picture: "☕", rating: 4.5, minutes: 20 },
];

export const dishes: Dish[] = [
  { id: "masala-dosa", restaurantId: "anna", name: "Masala Dosa", about: "Crisp dosa with potato filling", price: 120, veg: true, spicy: false },
  { id: "mysore-dosa", restaurantId: "anna", name: "Mysore Masala Dosa", about: "Red chilli chutney spread inside", price: 140, veg: true, spicy: true },
  { id: "podi-dosa", restaurantId: "anna", name: "Podi Dosa", about: "Gunpowder spice and ghee", price: 130, veg: true, spicy: true },
  { id: "idli-sambar", restaurantId: "anna", name: "Idli Sambar", about: "Three soft idlis with sambar", price: 80, veg: true, spicy: false },
  { id: "filter-coffee", restaurantId: "anna", name: "Filter Coffee", about: "Strong and milky", price: 45, veg: true, spicy: false },

  { id: "chicken-biryani", restaurantId: "biryani", name: "Chicken Dum Biryani", about: "Slow cooked, with raita", price: 280, veg: false, spicy: true },
  { id: "mutton-biryani", restaurantId: "biryani", name: "Mutton Biryani", about: "Tender mutton, long grain rice", price: 360, veg: false, spicy: true },
  { id: "veg-biryani", restaurantId: "biryani", name: "Veg Biryani", about: "Seasonal vegetables and mint", price: 220, veg: true, spicy: false },
  { id: "chicken-65", restaurantId: "biryani", name: "Chicken 65", about: "Fried chicken with curry leaves", price: 210, veg: false, spicy: true },

  { id: "paneer-butter", restaurantId: "rasoi", name: "Paneer Butter Masala", about: "Creamy tomato gravy", price: 240, veg: true, spicy: false },
  { id: "butter-chicken", restaurantId: "rasoi", name: "Butter Chicken", about: "Tandoori chicken in butter gravy", price: 290, veg: false, spicy: false },
  { id: "dal-makhani", restaurantId: "rasoi", name: "Dal Makhani", about: "Black lentils cooked overnight", price: 190, veg: true, spicy: false },
  { id: "garlic-naan", restaurantId: "rasoi", name: "Garlic Naan", about: "Fresh from the tandoor", price: 60, veg: true, spicy: false },

  { id: "hakka-noodles", restaurantId: "wok", name: "Hakka Noodles", about: "Tossed with vegetables", price: 170, veg: true, spicy: false },
  { id: "chilli-chicken", restaurantId: "wok", name: "Chilli Chicken", about: "Green chilli and soy", price: 230, veg: false, spicy: true },
  { id: "schezwan-rice", restaurantId: "wok", name: "Schezwan Fried Rice", about: "Hot garlic and red chilli", price: 190, veg: true, spicy: true },

  { id: "margherita", restaurantId: "pizza", name: "Margherita Pizza", about: "Tomato, mozzarella and basil", price: 220, veg: true, spicy: false },
  { id: "paneer-pizza", restaurantId: "pizza", name: "Peri Peri Paneer Pizza", about: "Paneer, onion and peri peri", price: 290, veg: true, spicy: true },
  { id: "chicken-pizza", restaurantId: "pizza", name: "Chicken Tikka Pizza", about: "Smoky chicken and onion", price: 330, veg: false, spicy: false },

  { id: "masala-chai", restaurantId: "chaat", name: "Masala Chai", about: "Ginger and cardamom", price: 30, veg: true, spicy: false },
  { id: "pani-puri", restaurantId: "chaat", name: "Pani Puri", about: "Six pieces with mint water", price: 60, veg: true, spicy: true },
  { id: "samosa", restaurantId: "chaat", name: "Samosa", about: "Two pieces with chutney", price: 40, veg: true, spicy: false },
  { id: "schezwan-dosa", restaurantId: "chaat", name: "Schezwan Dosa", about: "Street style, hot garlic sauce", price: 110, veg: true, spicy: true },
];

export const addresses: Address[] = [
  { name: "Home", details: "12, 4th Cross, Indiranagar" },
  { name: "Office", details: "3rd Floor, Lake View Tower, Koramangala" },
  { name: "Friend's place", details: "Flat 7, Rose Apartments, Jayanagar" },
];

export const coupons: Coupon[] = [
  { code: "FIRST50", discount: 50, minimum: 199 },
  { code: "FEAST100", discount: 100, minimum: 499 },
];

export const payments = ["UPI", "Card", "Cash on delivery"];
