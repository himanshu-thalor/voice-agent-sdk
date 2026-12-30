// Every place you can order from. All of them are made up.
import type { Dish, Restaurant } from "./types.ts";

export const restaurants: Restaurant[] = [
  { id: "anna", name: "Anna's Dosa House", food: "South Indian", picture: "masala-dosa", area: "Indiranagar", rating: 4.6, minutes: 25, km: 1.8, forTwo: 250, veg: true, offer: "₹50 off above ₹199" },
  { id: "biryani", name: "Biryani Junction", food: "Hyderabadi", picture: "hyderabadi-biryani", area: "Frazer Town", rating: 4.4, minutes: 35, km: 4.2, forTwo: 500, veg: false, offer: "₹100 off above ₹499" },
  { id: "rasoi", name: "Punjabi Rasoi", food: "North Indian", picture: "butter-chicken", area: "Domlur", rating: 4.3, minutes: 30, km: 2.9, forTwo: 450, veg: false },
  { id: "wok", name: "Red Wok", food: "Chinese", picture: "chow-mein", area: "Koramangala", rating: 4.1, minutes: 30, km: 3.4, forTwo: 400, veg: false, offer: "20% off up to ₹80" },
  { id: "pizza", name: "Slice Street", food: "Pizza", picture: "pizza", area: "Indiranagar", rating: 4.2, minutes: 40, km: 2.2, forTwo: 600, veg: false, offer: "₹100 off above ₹499" },
  { id: "chaat", name: "Chai and Chaat", food: "Snacks and tea", picture: "samosa", area: "Jayanagar", rating: 4.5, minutes: 20, km: 1.2, forTwo: 150, veg: true },
  { id: "burger", name: "Bun Theory", food: "Burgers", picture: "hamburger", area: "Church Street", rating: 4.3, minutes: 28, km: 3.1, forTwo: 400, veg: false, offer: "20% off up to ₹80" },
  { id: "rolls", name: "Roll Call", food: "Kathi rolls", picture: "kati-roll", area: "HSR Layout", rating: 4.0, minutes: 26, km: 3.9, forTwo: 300, veg: false },
  { id: "momo", name: "Momo Monk", food: "Tibetan", picture: "momo", area: "Koramangala", rating: 4.4, minutes: 24, km: 2.7, forTwo: 250, veg: false, offer: "Free delivery above ₹149" },
  { id: "thali", name: "Banana Leaf Meals", food: "Thalis", picture: "thali", area: "Malleshwaram", rating: 4.7, minutes: 38, km: 6.1, forTwo: 350, veg: true },
  { id: "kerala", name: "Malabar Coast", food: "Kerala", picture: "appam", area: "Ulsoor", rating: 4.5, minutes: 36, km: 4.8, forTwo: 550, veg: false },
  { id: "bengal", name: "Howrah Kitchen", food: "Bengali", picture: "shorshe-ilish", area: "Bellandur", rating: 4.2, minutes: 45, km: 7.5, forTwo: 500, veg: false },
  { id: "gujarat", name: "Surti Table", food: "Gujarati", picture: "khaman", area: "Jayanagar", rating: 4.4, minutes: 34, km: 5.0, forTwo: 300, veg: true, offer: "₹50 off above ₹199" },
  { id: "tandoor", name: "Tandoor Tales", food: "Kebabs", picture: "tandoori-chicken", area: "Frazer Town", rating: 4.6, minutes: 42, km: 4.4, forTwo: 700, veg: false, offer: "₹200 off above ₹999" },
  { id: "italian", name: "Basil and Olive", food: "Italian", picture: "arrabbiata-sauce", area: "Lavelle Road", rating: 4.5, minutes: 44, km: 5.6, forTwo: 800, veg: false, offer: "₹200 off above ₹999" },
  { id: "japan", name: "Tokyo Bento", food: "Japanese", picture: "sushi", area: "Indiranagar", rating: 4.3, minutes: 48, km: 2.0, forTwo: 1100, veg: false },
  { id: "thai", name: "Bangkok Street", food: "Thai", picture: "green-curry", area: "Koramangala", rating: 4.2, minutes: 39, km: 3.7, forTwo: 750, veg: false },
  { id: "mexican", name: "Taco Town", food: "Mexican", picture: "taco", area: "HSR Layout", rating: 4.1, minutes: 33, km: 4.1, forTwo: 500, veg: false, offer: "20% off up to ₹80" },
  { id: "salad", name: "Green Bowl", food: "Healthy bowls", picture: "buddha-bowl", area: "Domlur", rating: 4.4, minutes: 27, km: 2.5, forTwo: 500, veg: true },
  { id: "cafe", name: "Third Cup", food: "Coffee and sandwiches", picture: "club-sandwich", area: "Indiranagar", rating: 4.6, minutes: 22, km: 1.1, forTwo: 450, veg: false },
  { id: "cakes", name: "The Cake Room", food: "Cakes and bakes", picture: "black-forest-gateau", area: "Ulsoor", rating: 4.7, minutes: 32, km: 3.3, forTwo: 500, veg: false },
  { id: "icecream", name: "Scoop Club", food: "Ice cream", picture: "chocolate-ice-cream", area: "Koramangala", rating: 4.8, minutes: 23, km: 2.8, forTwo: 300, veg: true, offer: "Free delivery above ₹149" },
  { id: "sweets", name: "Mithai Ghar", food: "Indian sweets", picture: "gulab-jamun", area: "Malleshwaram", rating: 4.5, minutes: 37, km: 5.9, forTwo: 250, veg: true },
  { id: "juice", name: "Fresh Press", food: "Juices and shakes", picture: "orange-juice", area: "Jayanagar", rating: 4.3, minutes: 21, km: 1.6, forTwo: 250, veg: true },
  { id: "eggs", name: "Sunny Side", food: "All-day breakfast", picture: "eggs-benedict", area: "Church Street", rating: 4.0, minutes: 29, km: 3.0, forTwo: 350, veg: false },
  { id: "lebanon", name: "Beirut Grill", food: "Lebanese", picture: "shish-taouk", area: "Frazer Town", rating: 4.4, minutes: 31, km: 4.0, forTwo: 400, veg: false },
  { id: "andhra", name: "Guntur Spice", food: "Andhra", picture: "sadhya", area: "Marathahalli", rating: 4.2, minutes: 46, km: 8.3, forTwo: 450, veg: false },
  { id: "bombay", name: "Bombay Local", food: "Mumbai street food", picture: "pav-bhaji", area: "HSR Layout", rating: 4.1, minutes: 25, km: 3.6, forTwo: 200, veg: true },
];

// The grocery shop. It works like a restaurant, but it has its own button at the top.
export const groceryShop: Restaurant = {
  id: "mart", name: "Tiffin Mart", food: "Groceries", picture: "tomato", area: "Indiranagar", rating: 4.6, minutes: 12, km: 0.9, forTwo: 300, veg: false, offer: "Free delivery above ₹149",
};

// The restaurant or shop that sells this dish.
export function sellerOf(dish?: Dish) {
  return [...restaurants, groceryShop].find((item) => item.id === dish?.restaurantId);
}
