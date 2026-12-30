// Everything the shop sells. All the brands are made up.
export interface Product {
  id: number;
  brand: string;
  name: string;
  type: string;          // like "Kurtas"
  group: string;         // Men, Women or Kids
  price: number;
  before: number;        // the price before the discount
  rating: number;
  sizes: string[];       // empty when it has only one size
  drawing: string;       // which picture to draw
  colour: string;
  pattern?: string;
}

const tops = ["S", "M", "L", "XL"];
const waists = ["28", "30", "32", "34", "36"];
const shoes = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"];
const ages = ["2 to 3 years", "4 to 5 years", "6 to 7 years"];

const list: Omit<Product, "id">[] = [
  { brand: "Northbay", name: "Black Cotton T-shirt", type: "T-shirts", group: "Men", price: 499, before: 999, rating: 4.4, sizes: tops, drawing: "tshirt", colour: "#26272b" },
  { brand: "Meher", name: "Red Floral Dress", type: "Dresses", group: "Women", price: 1499, before: 2999, rating: 4.5, sizes: tops, drawing: "dress", colour: "#c2323f", pattern: "flowers" },
  { brand: "Oak and Ink", name: "Blue Checked Shirt", type: "Shirts", group: "Men", price: 1199, before: 1999, rating: 4.2, sizes: tops, drawing: "shirt", colour: "#4a78b5", pattern: "checks" },
  { brand: "Kaari", name: "Pink Anarkali Kurta", type: "Kurtas", group: "Women", price: 1799, before: 3599, rating: 4.6, sizes: tops, drawing: "anarkali", colour: "#e58aa5", pattern: "dots" },
  { brand: "Stride", name: "White Sneakers", type: "Shoes", group: "Men", price: 1999, before: 3499, rating: 4.3, sizes: shoes, drawing: "sneaker", colour: "#f4f4f2" },
  { brand: "Denim Yard", name: "Blue Slim Fit Jeans", type: "Jeans", group: "Men", price: 1599, before: 2999, rating: 4.1, sizes: waists, drawing: "jeans", colour: "#3f5f8a" },
  { brand: "Rangoli", name: "Green Silk Saree", type: "Sarees", group: "Women", price: 3499, before: 6999, rating: 4.7, sizes: [], drawing: "saree", colour: "#1f7a5a" },
  { brand: "Denim Yard", name: "Denim Jacket", type: "Jackets", group: "Men", price: 2499, before: 4499, rating: 4.5, sizes: tops, drawing: "jacket", colour: "#5b7ea8" },
  { brand: "Carry Co", name: "Tan Leather Handbag", type: "Bags", group: "Women", price: 2199, before: 3999, rating: 4.4, sizes: [], drawing: "handbag", colour: "#b8763f" },
  { brand: "Kaari", name: "Maroon Cotton Kurta", type: "Kurtas", group: "Men", price: 999, before: 1999, rating: 4.2, sizes: tops, drawing: "kurta", colour: "#7c2436" },
  { brand: "Northbay", name: "Navy Striped T-shirt", type: "T-shirts", group: "Men", price: 599, before: 1199, rating: 4.0, sizes: tops, drawing: "tshirt", colour: "#2b3c63", pattern: "stripes" },
  { brand: "Tickwell", name: "Silver Steel Watch", type: "Watches", group: "Men", price: 2999, before: 5999, rating: 4.6, sizes: [], drawing: "watch", colour: "#b9bec6" },
  { brand: "Northbay", name: "White Crew Neck T-shirt", type: "T-shirts", group: "Men", price: 449, before: 899, rating: 4.3, sizes: tops, drawing: "tshirt", colour: "#f6f6f4" },
  { brand: "Stride", name: "Black Running Shoes", type: "Shoes", group: "Men", price: 2499, before: 4499, rating: 4.5, sizes: shoes, drawing: "sneaker", colour: "#2b2d33" },
  { brand: "Meher", name: "Yellow Summer Dress", type: "Dresses", group: "Women", price: 1299, before: 2599, rating: 4.1, sizes: tops, drawing: "dress", colour: "#efc04a" },
  { brand: "Northbay", name: "Grey Hoodie", type: "Hoodies", group: "Men", price: 1399, before: 2499, rating: 4.4, sizes: tops, drawing: "hoodie", colour: "#9a9da3" },
  { brand: "Oak and Ink", name: "White Formal Shirt", type: "Shirts", group: "Men", price: 1299, before: 2199, rating: 4.4, sizes: tops, drawing: "shirt", colour: "#f7f7f5" },
  { brand: "Kaari", name: "Blue Printed Kurta", type: "Kurtas", group: "Women", price: 1099, before: 2199, rating: 4.3, sizes: tops, drawing: "kurta", colour: "#3a6ea5", pattern: "flowers" },
  { brand: "Denim Yard", name: "Black Straight Jeans", type: "Jeans", group: "Men", price: 1699, before: 2999, rating: 4.2, sizes: waists, drawing: "jeans", colour: "#2a2b30" },
  { brand: "Stride", name: "Black Block Heels", type: "Shoes", group: "Women", price: 1899, before: 3299, rating: 4.0, sizes: shoes, drawing: "heel", colour: "#26262a" },
  { brand: "Rangoli", name: "Red Banarasi Saree", type: "Sarees", group: "Women", price: 4999, before: 9999, rating: 4.8, sizes: [], drawing: "saree", colour: "#b01f34" },
  { brand: "Carry Co", name: "Navy Backpack", type: "Bags", group: "Men", price: 1499, before: 2999, rating: 4.3, sizes: [], drawing: "backpack", colour: "#2c3f66" },
  { brand: "Northbay", name: "Lavender Hoodie", type: "Hoodies", group: "Women", price: 1499, before: 2799, rating: 4.5, sizes: tops, drawing: "hoodie", colour: "#b6a4d8" },
  { brand: "Denim Yard", name: "Light Blue Mom Jeans", type: "Jeans", group: "Women", price: 1499, before: 2799, rating: 4.2, sizes: waists, drawing: "jeans", colour: "#8fb0d3" },
  { brand: "Oak and Ink", name: "Olive Linen Shirt", type: "Shirts", group: "Men", price: 1499, before: 2499, rating: 4.3, sizes: tops, drawing: "shirt", colour: "#7a7f4d" },
  { brand: "Meher", name: "Black Evening Dress", type: "Dresses", group: "Women", price: 1999, before: 3999, rating: 4.6, sizes: tops, drawing: "dress", colour: "#232327" },
  { brand: "Stride", name: "Pink Running Shoes", type: "Shoes", group: "Women", price: 2299, before: 4299, rating: 4.4, sizes: shoes, drawing: "sneaker", colour: "#e88ca8" },
  { brand: "Tickwell", name: "Brown Strap Watch", type: "Watches", group: "Women", price: 2499, before: 4999, rating: 4.3, sizes: [], drawing: "watch", colour: "#8a5a35" },
  { brand: "Northbay", name: "Black Bomber Jacket", type: "Jackets", group: "Men", price: 2299, before: 3999, rating: 4.2, sizes: tops, drawing: "jacket", colour: "#2d2e33" },
  { brand: "Carry Co", name: "Black Sling Bag", type: "Bags", group: "Women", price: 1299, before: 2499, rating: 4.1, sizes: [], drawing: "handbag", colour: "#2a2a2e" },
  { brand: "Northbay", name: "Pink Oversized T-shirt", type: "T-shirts", group: "Women", price: 549, before: 1099, rating: 4.2, sizes: tops, drawing: "tshirt", colour: "#f0a6b8" },
  { brand: "Little Loop", name: "Green Dinosaur T-shirt", type: "T-shirts", group: "Kids", price: 399, before: 799, rating: 4.7, sizes: ages, drawing: "tshirt", colour: "#5fa364", pattern: "dots" },
  { brand: "Little Loop", name: "Yellow Rain Jacket", type: "Jackets", group: "Kids", price: 1099, before: 1999, rating: 4.6, sizes: ages, drawing: "jacket", colour: "#f2c230" },
  { brand: "Little Loop", name: "Red Party Dress", type: "Dresses", group: "Kids", price: 899, before: 1799, rating: 4.5, sizes: ages, drawing: "dress", colour: "#cf3b46", pattern: "dots" },
  { brand: "Little Loop", name: "Blue Striped T-shirt", type: "T-shirts", group: "Kids", price: 349, before: 699, rating: 4.3, sizes: ages, drawing: "tshirt", colour: "#5b93cf", pattern: "stripes" },
];

export const products: Product[] = list.map((product, index) => ({ ...product, id: index + 1 }));

export const groups = ["Men", "Women", "Kids"];
export const types = ["T-shirts", "Shirts", "Jeans", "Jackets", "Hoodies", "Kurtas", "Dresses", "Sarees", "Shoes", "Bags", "Watches"];

export const off = (product: Product) => Math.round((1 - product.price / product.before) * 100);      // "50% off"
export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
