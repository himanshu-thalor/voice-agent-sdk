// What each restaurant sells: restaurant, then the part of the menu, then the dishes.
import type { Dish, Extra, MenuItem } from "./types.ts";

const pizzaSizes: Extra[] = [{ name: "Regular", price: 0 }, { name: "Medium", price: 110 }, { name: "Large", price: 220 }];
const cupSizes: Extra[] = [{ name: "Small", price: 0 }, { name: "Large", price: 50 }];
const scoops: Extra[] = [{ name: "One scoop", price: 0 }, { name: "Two scoops", price: 60 }, { name: "Family tub", price: 240 }];
const cakeSizes: Extra[] = [{ name: "Half kilo", price: 0 }, { name: "One kilo", price: 450 }];
const plates: Extra[] = [{ name: "Six pieces", price: 0 }, { name: "Ten pieces", price: 60 }];

const pizzaExtras: Extra[] = [{ name: "Extra cheese", price: 50 }, { name: "Olives", price: 30 }, { name: "Jalapenos", price: 30 }];
const burgerExtras: Extra[] = [{ name: "Cheese slice", price: 25 }, { name: "Extra patty", price: 70 }];
const dosaExtras: Extra[] = [{ name: "Extra ghee", price: 20 }, { name: "Extra chutney", price: 10 }];
const biryaniExtras: Extra[] = [{ name: "Extra raita", price: 25 }, { name: "Boiled egg", price: 20 }];

const menus: Record<string, Record<string, MenuItem[]>> = {
  anna: {
    Dosas: [
      { name: "Masala Dosa", about: "Crisp dosa with potato filling", picture: "masala-dosa", price: 120, veg: true, best: true, extras: dosaExtras },
      { name: "Mysore Masala Dosa", about: "Red chilli chutney spread inside", picture: "mysore-dosa", price: 140, veg: true, spicy: true, extras: dosaExtras },
      { name: "Podi Dosa", about: "Gunpowder spice and ghee", picture: "podi-dosa", price: 130, veg: true, spicy: true, extras: dosaExtras },
      { name: "Ghee Roast Dosa", about: "Thin, long and golden", picture: "ghee-roast-dosa", price: 150, veg: true, best: true, extras: dosaExtras },
      { name: "Rava Onion Dosa", about: "Lacy semolina dosa with onion", picture: "rava-dosa", price: 145, veg: true, extras: dosaExtras },
      { name: "Set Dosa", about: "Three soft, spongy dosas", picture: "set-dosa", price: 110, veg: true },
    ],
    "Idli and vada": [
      { name: "Idli Sambar", about: "Three soft idlis with sambar", picture: "idli", price: 80, veg: true, best: true },
      { name: "Medu Vada", about: "Two crisp lentil rings", picture: "medu-vada", price: 85, veg: true },
      { name: "Thatte Idli", about: "One big flat idli with butter", picture: "idli", price: 70, veg: true },
    ],
    Drinks: [
      { name: "Filter Coffee", about: "Strong and milky", picture: "indian-filter-coffee", price: 45, veg: true, best: true },
      { name: "Buttermilk", about: "With ginger and curry leaves", picture: "chaas", price: 40, veg: true },
    ],
  },
  biryani: {
    Biryanis: [
      { name: "Chicken Dum Biryani", about: "Slow cooked, with raita", picture: "hyderabadi-biryani", price: 280, veg: false, spicy: true, best: true, extras: biryaniExtras },
      { name: "Mutton Biryani", about: "Tender mutton, long grain rice", picture: "biryani", price: 360, veg: false, spicy: true, extras: biryaniExtras },
      { name: "Veg Biryani", about: "Seasonal vegetables and mint", picture: "veg-biryani", price: 220, veg: true, extras: biryaniExtras },
      { name: "Egg Biryani", about: "Two boiled eggs, spiced rice", picture: "kolkata-biryani", price: 230, veg: false, extras: biryaniExtras },
      { name: "Paneer Biryani", about: "Soft paneer cubes in dum rice", picture: "biryani", price: 260, veg: true, extras: biryaniExtras },
    ],
    Starters: [
      { name: "Chicken 65", about: "Fried chicken with curry leaves", picture: "chicken-65", price: 210, veg: false, spicy: true, best: true },
      { name: "Paneer 65", about: "Crisp paneer, red masala", picture: "chilli-paneer", price: 200, veg: true, spicy: true },
      { name: "Mirchi Bajji", about: "Stuffed green chilli fritters", picture: "mirchi-bada", price: 110, veg: true, spicy: true },
    ],
    "Sides and sweets": [
      { name: "Mirchi Ka Salan", about: "Peanut and chilli gravy", picture: "mirchi-ka-salan", price: 90, veg: true, spicy: true },
      { name: "Double Ka Meetha", about: "Bread pudding with saffron", picture: "double-ka-meetha", price: 100, veg: true },
    ],
  },
  rasoi: {
    "Main course": [
      { name: "Paneer Butter Masala", about: "Creamy tomato gravy", picture: "paneer-makhani", price: 240, veg: true, best: true },
      { name: "Butter Chicken", about: "Tandoori chicken in butter gravy", picture: "butter-chicken", price: 290, veg: false, best: true },
      { name: "Dal Makhani", about: "Black lentils cooked overnight", picture: "dal-makhani", price: 190, veg: true },
      { name: "Kadai Paneer", about: "Peppers and crushed spices", picture: "kadai-paneer", price: 250, veg: true, spicy: true },
      { name: "Chole Bhature", about: "Chickpeas with two puffed breads", picture: "chole-bhature", price: 170, veg: true },
      { name: "Rajma Chawal", about: "Kidney beans with rice", picture: "rajma", price: 160, veg: true },
    ],
    Breads: [
      { name: "Garlic Naan", about: "Fresh from the tandoor", picture: "naan", price: 60, veg: true, best: true },
      { name: "Butter Roti", about: "Whole wheat, brushed with butter", picture: "roti", price: 30, veg: true },
      { name: "Aloo Paratha", about: "Potato filling, with curd", picture: "aloo-paratha", price: 90, veg: true },
    ],
    Drinks: [
      { name: "Sweet Lassi", about: "Thick, with malai on top", picture: "lassi", price: 80, veg: true },
    ],
  },
  wok: {
    "Noodles and rice": [
      { name: "Hakka Noodles", about: "Tossed with vegetables", picture: "chow-mein", price: 170, veg: true, best: true },
      { name: "Schezwan Fried Rice", about: "Hot garlic and red chilli", picture: "fried-rice", price: 190, veg: true, spicy: true },
      { name: "Chicken Chow Mein", about: "Egg noodles, soy and scallion", picture: "chow-mein", price: 210, veg: false },
      { name: "Burnt Garlic Rice", about: "Golden garlic, spring onion", picture: "yangzhou-fried-rice", price: 180, veg: true },
    ],
    "Starters and mains": [
      { name: "Chilli Chicken", about: "Green chilli and soy", picture: "chilli-chicken", price: 230, veg: false, spicy: true, best: true },
      { name: "Gobi Manchurian", about: "Crisp cauliflower, dark sauce", picture: "gobi-manchurian", price: 180, veg: true },
      { name: "Veg Spring Rolls", about: "Four crisp rolls", picture: "spring-roll", price: 150, veg: true },
      { name: "Honey Chilli Potato", about: "Sweet, sticky and hot", picture: "patatas-bravas", price: 160, veg: true, spicy: true },
    ],
    Soups: [
      { name: "Hot and Sour Soup", about: "Mushroom, tofu and pepper", picture: "hot-and-sour-soup", price: 120, veg: true, spicy: true },
      { name: "Sweet Corn Soup", about: "Mild and thick", picture: "corn-soup", price: 110, veg: true },
    ],
  },
  pizza: {
    Pizzas: [
      { name: "Margherita Pizza", about: "Tomato, mozzarella and basil", picture: "pizza-margherita", price: 220, veg: true, best: true, sizes: pizzaSizes, extras: pizzaExtras },
      { name: "Peri Peri Paneer Pizza", about: "Paneer, onion and peri peri", picture: "pizza", price: 290, veg: true, spicy: true, sizes: pizzaSizes, extras: pizzaExtras },
      { name: "Chicken Tikka Pizza", about: "Smoky chicken and onion", picture: "california-style-pizza", price: 330, veg: false, sizes: pizzaSizes, extras: pizzaExtras },
      { name: "Farmhouse Pizza", about: "Mushroom, corn and capsicum", picture: "new-york-style-pizza", price: 280, veg: true, best: true, sizes: pizzaSizes, extras: pizzaExtras },
      { name: "Pepperoni Pizza", about: "Pork pepperoni, double cheese", picture: "pepperoni", price: 370, veg: false, sizes: pizzaSizes, extras: pizzaExtras },
    ],
    Sides: [
      { name: "Garlic Bread", about: "Baked with herb butter", picture: "garlic-bread", price: 120, veg: true, best: true },
      { name: "Cheese Dip", about: "One small tub", picture: "dipping-sauce", price: 40, veg: true },
      { name: "Choco Lava Cake", about: "Warm, with a melting centre", picture: "molten-chocolate-cake", price: 110, veg: true },
    ],
  },
  chaat: {
    Chaat: [
      { name: "Pani Puri", about: "Six pieces with mint water", picture: "panipuri", price: 60, veg: true, spicy: true, best: true },
      { name: "Dahi Puri", about: "Filled with sweet curd", picture: "dahi-puri", price: 80, veg: true },
      { name: "Aloo Tikki Chaat", about: "Potato patties and chutney", picture: "aloo-tikki", price: 90, veg: true },
      { name: "Samosa", about: "Two pieces with chutney", picture: "samosa", price: 40, veg: true, best: true },
      { name: "Papdi Chaat", about: "Crisp, tangy and sweet", picture: "papri-chaat", price: 85, veg: true },
    ],
    "Street food": [
      { name: "Schezwan Dosa", about: "Street style, hot garlic sauce", picture: "schezwan-dosa", price: 110, veg: true, spicy: true },
      { name: "Onion Pakoda", about: "Hot onion fritters", picture: "pakora", price: 70, veg: true },
    ],
    Tea: [
      { name: "Masala Chai", about: "Ginger and cardamom", picture: "masala-chai", price: 30, veg: true, best: true },
      { name: "Lemon Tea", about: "Black tea, no milk", picture: "iced-tea", price: 35, veg: true },
    ],
  },
  burger: {
    Burgers: [
      { name: "Classic Chicken Burger", about: "Grilled patty and house sauce", picture: "chicken-sandwich", price: 190, veg: false, best: true, extras: burgerExtras },
      { name: "Crispy Veg Burger", about: "Vegetable patty and lettuce", picture: "veggie-burger", price: 140, veg: true, extras: burgerExtras },
      { name: "Paneer Tikka Burger", about: "Smoky paneer and mint mayo", picture: "slider", price: 180, veg: true, best: true, extras: burgerExtras },
      { name: "Fiery Zinger Burger", about: "Fried chicken, ghost pepper sauce", picture: "hamburger", price: 220, veg: false, spicy: true, extras: burgerExtras },
      { name: "Double Lamb Burger", about: "Two patties, caramel onion", picture: "cheeseburger", price: 320, veg: false, extras: burgerExtras },
    ],
    "Fries and shakes": [
      { name: "Salted Fries", about: "Thin and crisp", picture: "french-fries", price: 99, veg: true, best: true },
      { name: "Peri Peri Fries", about: "Shaken with hot spice", picture: "french-fries", price: 119, veg: true, spicy: true },
      { name: "Chicken Wings", about: "Six wings, barbecue glaze", picture: "buffalo-wing", price: 210, veg: false },
      { name: "Oreo Shake", about: "Thick, with crushed biscuit", picture: "date-shake", price: 160, veg: true },
    ],
  },
  rolls: {
    Rolls: [
      { name: "Chicken Kathi Roll", about: "Flaky paratha, onion and lime", picture: "kati-roll", price: 150, veg: false, best: true },
      { name: "Double Egg Roll", about: "Two eggs on a crisp paratha", picture: "kati-roll", price: 100, veg: false },
      { name: "Paneer Tikka Roll", about: "Tandoori paneer and mint", picture: "kati-roll", price: 140, veg: true, best: true },
      { name: "Mutton Seekh Roll", about: "Charcoal kebab inside", picture: "kati-roll", price: 190, veg: false, spicy: true },
      { name: "Aloo Roll", about: "Spiced potato", picture: "kati-roll", price: 90, veg: true },
    ],
    "On the side": [
      { name: "Masala Fries", about: "Dusted with chaat masala", picture: "cheese-fries", price: 95, veg: true },
      { name: "Mint Lemonade", about: "Fresh and cold", picture: "lemonade", price: 70, veg: true },
    ],
  },
  momo: {
    Momos: [
      { name: "Steamed Veg Momos", about: "Cabbage, carrot and spring onion", picture: "momo", price: 110, veg: true, best: true, sizes: plates },
      { name: "Steamed Chicken Momos", about: "Juicy, with red chutney", picture: "momo", price: 140, veg: false, best: true, sizes: plates },
      { name: "Fried Paneer Momos", about: "Golden and crisp", picture: "fried-momos", price: 150, veg: true, sizes: plates },
      { name: "Tandoori Momos", about: "Smoky, with cream", picture: "momo", price: 170, veg: false, spicy: true, sizes: plates },
      { name: "Jhol Momos", about: "In a hot sesame broth", picture: "momo", price: 180, veg: false, spicy: true },
    ],
    "Bowls and soup": [
      { name: "Chicken Thukpa", about: "Noodle soup from the hills", picture: "thukpa", price: 190, veg: false },
      { name: "Veg Thukpa", about: "Clear broth and greens", picture: "thukpa", price: 160, veg: true },
      { name: "Shapta", about: "Stir-fried slices with chilli", picture: "bulgogi", price: 230, veg: false, spicy: true },
    ],
  },
  thali: {
    Thalis: [
      { name: "South Indian Thali", about: "Rice, sambar, rasam, two vegetables", picture: "thali", price: 180, veg: true, best: true },
      { name: "North Indian Thali", about: "Paneer, dal, roti, rice and sweet", picture: "thali", price: 220, veg: true },
      { name: "Mini Meals", about: "A smaller plate for one", picture: "andhra-cuisine", price: 120, veg: true },
      { name: "Sunday Feast Thali", about: "Fourteen items on a leaf", picture: "sadhya", price: 320, veg: true, best: true },
    ],
    "Rice and more": [
      { name: "Bisi Bele Bath", about: "Lentil rice with ghee", picture: "bisi-bele-bath", price: 110, veg: true },
      { name: "Curd Rice", about: "Cooling, with pomegranate", picture: "curd-rice", price: 90, veg: true },
      { name: "Lemon Rice", about: "Peanuts and curry leaves", picture: "pulihora", price: 90, veg: true },
      { name: "Payasam", about: "Vermicelli and cashew", picture: "kheer", price: 70, veg: true },
    ],
  },
  kerala: {
    "From the sea": [
      { name: "Karimeen Pollichathu", about: "Pearl spot baked in leaf", picture: "fried-fish", price: 380, veg: false, spicy: true, best: true },
      { name: "Prawn Moilee", about: "Coconut milk and turmeric", picture: "fish-moolie", price: 360, veg: false },
      { name: "Meen Curry", about: "Red fish curry with kokum", picture: "fish-curry", price: 290, veg: false, spicy: true },
    ],
    "Breads and curries": [
      { name: "Malabar Parotta", about: "Two flaky layered breads", picture: "parotta", price: 50, veg: true, best: true },
      { name: "Appam with Stew", about: "Lace pancakes, vegetable stew", picture: "appam", price: 170, veg: true },
      { name: "Beef Ularthiyathu", about: "Slow roasted with coconut", picture: "kerala-beef-fry", price: 310, veg: false, spicy: true },
      { name: "Kadala Curry", about: "Black chickpeas", picture: "chana-masala", price: 140, veg: true },
      { name: "Puttu", about: "Steamed rice and coconut", picture: "puttu", price: 90, veg: true },
    ],
  },
  bengal: {
    Mains: [
      { name: "Kosha Mangsho", about: "Dark, slow cooked mutton", picture: "kosha-mangsho", price: 370, veg: false, spicy: true, best: true },
      { name: "Shorshe Ilish", about: "Hilsa in mustard gravy", picture: "shorshe-ilish", price: 420, veg: false },
      { name: "Chingri Malai Curry", about: "Prawns in coconut cream", picture: "chingri-malai-curry", price: 390, veg: false },
      { name: "Aloo Posto", about: "Potato in poppy seed", picture: "bombay-potatoes", price: 170, veg: true },
      { name: "Luchi Alur Dom", about: "Puffed breads, spiced potato", picture: "luchi", price: 150, veg: true, best: true },
    ],
    Sweets: [
      { name: "Mishti Doi", about: "Caramel curd in a clay cup", picture: "mishti-doi", price: 60, veg: true, best: true },
      { name: "Rosogolla", about: "Two pieces in syrup", picture: "rasgulla", price: 50, veg: true },
    ],
  },
  gujarat: {
    Snacks: [
      { name: "Khaman Dhokla", about: "Steamed, soft and tangy", picture: "khaman", price: 90, veg: true, best: true },
      { name: "Methi Thepla", about: "Four soft flatbreads", picture: "thepla", price: 80, veg: true },
      { name: "Khandvi", about: "Rolled gram flour ribbons", picture: "khandvi", price: 100, veg: true },
      { name: "Fafda Jalebi", about: "Crisp and sweet together", picture: "jalebi", price: 110, veg: true, best: true },
    ],
    Meals: [
      { name: "Undhiyu", about: "Winter vegetables, slow cooked", picture: "undhiyu", price: 190, veg: true },
      { name: "Gujarati Kadhi", about: "Sweet and sour curd curry", picture: "kadhi", price: 120, veg: true },
      { name: "Dal Dhokli", about: "Wheat strips in lentils", picture: "dal-dhokli", price: 140, veg: true },
      { name: "Aamras", about: "Mango pulp, chilled", picture: "aamras", price: 130, veg: true, soldOut: true },
    ],
  },
  tandoor: {
    Kebabs: [
      { name: "Chicken Seekh Kebab", about: "Minced, on a skewer", picture: "seekh-kebab", price: 280, veg: false, spicy: true, best: true },
      { name: "Galouti Kebab", about: "Melts in the mouth", picture: "galouti-kebab", price: 340, veg: false },
      { name: "Paneer Tikka", about: "Charred, with peppers", picture: "paneer-tikka", price: 260, veg: true, best: true },
      { name: "Hara Bhara Kebab", about: "Spinach and pea patties", picture: "aloo-tikki", price: 210, veg: true },
      { name: "Tandoori Chicken", about: "Half a chicken", picture: "tandoori-chicken", price: 320, veg: false, spicy: true, best: true },
    ],
    "Curries and breads": [
      { name: "Mutton Rogan Josh", about: "Kashmiri chilli gravy", picture: "rogan-josh", price: 390, veg: false, spicy: true },
      { name: "Chicken Korma", about: "Mild, with cashew", picture: "korma", price: 310, veg: false },
      { name: "Rumali Roti", about: "Thin as a handkerchief", picture: "rumali-roti", price: 40, veg: true },
      { name: "Phirni", about: "Ground rice pudding", picture: "rice-pudding", price: 90, veg: true },
    ],
  },
  italian: {
    Pasta: [
      { name: "Penne Arrabbiata", about: "Tomato, garlic and chilli", picture: "arrabbiata-sauce", price: 310, veg: true, spicy: true, best: true },
      { name: "Alfredo Pasta", about: "Cream, butter and parmesan", picture: "fettuccine-alfredo", price: 340, veg: true, best: true },
      { name: "Spaghetti Bolognese", about: "Slow cooked lamb mince", picture: "bolognese-sauce", price: 390, veg: false },
      { name: "Pesto Gnocchi", about: "Potato dumplings and basil", picture: "gnocchi", price: 360, veg: true },
      { name: "Lasagne", about: "Baked in layers", picture: "lasagna", price: 380, veg: false },
    ],
    "Small plates": [
      { name: "Bruschetta", about: "Tomato on toasted bread", picture: "bruschetta", price: 220, veg: true },
      { name: "Minestrone Soup", about: "Vegetables and beans", picture: "minestrone", price: 210, veg: true },
      { name: "Tiramisu", about: "Coffee, mascarpone and cocoa", picture: "tiramisu", price: 260, veg: false, best: true },
    ],
  },
  japan: {
    Sushi: [
      { name: "California Roll", about: "Crab stick, avocado, cucumber", picture: "california-roll", price: 420, veg: false, best: true },
      { name: "Salmon Nigiri", about: "Four pieces", picture: "sushi", price: 520, veg: false },
      { name: "Avocado Maki", about: "Eight small rolls", picture: "california-roll", price: 360, veg: true },
    ],
    "Hot food": [
      { name: "Chicken Katsu Curry", about: "Crumbed chicken, thick curry", picture: "japanese-curry", price: 460, veg: false, best: true },
      { name: "Tonkotsu Ramen", about: "Rich pork broth and egg", picture: "tonkotsu-ramen", price: 490, veg: false },
      { name: "Vegetable Tempura", about: "Light and crisp", picture: "tempura", price: 340, veg: true },
      { name: "Teriyaki Bento", about: "Chicken, rice, salad, soup", picture: "bento", price: 550, veg: false },
      { name: "Miso Soup", about: "Tofu and seaweed", picture: "miso-soup", price: 160, veg: true },
    ],
  },
  thai: {
    "Curries and noodles": [
      { name: "Thai Green Curry", about: "Coconut, basil and rice", picture: "green-curry", price: 360, veg: false, spicy: true, best: true },
      { name: "Red Curry Tofu", about: "Bamboo shoots and lime leaf", picture: "red-curry", price: 330, veg: true, spicy: true },
      { name: "Pad Thai", about: "Rice noodles, peanut, tamarind", picture: "pad-thai", price: 340, veg: false, best: true },
      { name: "Basil Chicken Rice", about: "With a fried egg", picture: "phat-kaphrao", price: 330, veg: false, spicy: true },
    ],
    "Small plates": [
      { name: "Tom Yum Soup", about: "Hot, sour, with prawns", picture: "tom-yum", price: 240, veg: false, spicy: true },
      { name: "Raw Papaya Salad", about: "Crunchy, lime and chilli", picture: "green-papaya-salad", price: 220, veg: true, spicy: true },
      { name: "Chicken Satay", about: "Peanut sauce", picture: "satay", price: 290, veg: false },
      { name: "Mango Sticky Rice", about: "Sweet coconut rice", picture: "mango-sticky-rice", price: 230, veg: true },
    ],
  },
  mexican: {
    "Tacos and burritos": [
      { name: "Chicken Tacos", about: "Three soft tacos, salsa", picture: "taco", price: 260, veg: false, best: true },
      { name: "Paneer Tacos", about: "Three tacos, chipotle", picture: "fish-taco", price: 240, veg: true },
      { name: "Bean Burrito", about: "Rice, beans and cheese", picture: "burrito", price: 230, veg: true, best: true },
      { name: "Chicken Burrito Bowl", about: "No wrap, extra salad", picture: "burrito-bowl", price: 290, veg: false },
      { name: "Cheese Quesadilla", about: "Toasted and gooey", picture: "quesadilla", price: 220, veg: true },
    ],
    Sides: [
      { name: "Loaded Nachos", about: "Cheese, beans, jalapeno", picture: "nachos", price: 210, veg: true, spicy: true, best: true },
      { name: "Guacamole", about: "Avocado and lime", picture: "guacamole", price: 150, veg: true },
      { name: "Churros", about: "Cinnamon sugar, chocolate dip", picture: "churro", price: 170, veg: true },
    ],
  },
  salad: {
    Bowls: [
      { name: "Quinoa Power Bowl", about: "Chickpea, beetroot, tahini", picture: "buddha-bowl", price: 290, veg: true, best: true },
      { name: "Greek Salad", about: "Feta, olive and cucumber", picture: "greek-salad", price: 260, veg: true },
      { name: "Caesar Salad", about: "Crisp lettuce, croutons", picture: "caesar-salad", price: 250, veg: true },
      { name: "Tofu Buddha Bowl", about: "Brown rice and sesame", picture: "buddha-bowl", price: 300, veg: true, best: true },
      { name: "Sprout Chaat Bowl", about: "Moong, onion and lemon", picture: "bhelpuri", price: 180, veg: true },
    ],
    "Something light": [
      { name: "Hummus and Carrots", about: "With pita chips", picture: "crudites", price: 190, veg: true },
      { name: "Fruit Bowl", about: "Cut fresh today", picture: "fruit-salad", price: 160, veg: true },
      { name: "Overnight Oats", about: "Chia, banana and honey", picture: "kheer", price: 170, veg: true },
    ],
  },
  cafe: {
    Coffee: [
      { name: "Cappuccino", about: "Double shot, thick foam", picture: "cappuccino", price: 160, veg: true, best: true, sizes: cupSizes },
      { name: "Cafe Latte", about: "Milky and mild", picture: "latte", price: 170, veg: true, sizes: cupSizes },
      { name: "Cold Brew", about: "Steeped for eighteen hours", picture: "cold-brew-coffee", price: 190, veg: true, best: true, sizes: cupSizes },
      { name: "Hot Chocolate", about: "Dark chocolate and milk", picture: "hot-chocolate", price: 180, veg: true, sizes: cupSizes },
    ],
    "Sandwiches and bakes": [
      { name: "Grilled Cheese Sandwich", about: "Three cheeses, sourdough", picture: "grilled-cheese", price: 210, veg: true, best: true },
      { name: "Chicken Club Sandwich", about: "Egg, bacon and lettuce", picture: "club-sandwich", price: 280, veg: false },
      { name: "Avocado Toast", about: "Chilli flakes and lemon", picture: "avocado-toast", price: 260, veg: true },
      { name: "Butter Croissant", about: "Baked this morning", picture: "croissant", price: 130, veg: false },
      { name: "Banana Bread", about: "One thick slice", picture: "banana-bread", price: 120, veg: false },
    ],
  },
  cakes: {
    Cakes: [
      { name: "Chocolate Truffle Cake", about: "Dark and rich", picture: "chocolate-cake", price: 550, veg: false, best: true, sizes: cakeSizes },
      { name: "Black Forest Cake", about: "Cherry and cream", picture: "black-forest-gateau", price: 500, veg: false, sizes: cakeSizes },
      { name: "Red Velvet Cake", about: "Cream cheese frosting", picture: "red-velvet-cake", price: 600, veg: false, best: true, sizes: cakeSizes },
      { name: "Eggless Pineapple Cake", about: "Light, with fresh fruit", picture: "cheesecake", price: 480, veg: true, sizes: cakeSizes },
    ],
    "Small bakes": [
      { name: "Blueberry Cheesecake Slice", about: "Baked, not set", picture: "cheesecake", price: 220, veg: false, best: true },
      { name: "Walnut Brownie", about: "Chewy edges", picture: "chocolate-brownie", price: 110, veg: false },
      { name: "Vanilla Cupcake", about: "Buttercream swirl", picture: "cupcake", price: 80, veg: false },
      { name: "Glazed Doughnut", about: "Soft ring, sugar glaze", picture: "doughnut", price: 90, veg: true },
      { name: "Choco Chip Cookies", about: "Pack of four", picture: "chocolate-chip-cookie", price: 140, veg: true },
    ],
  },
  icecream: {
    "Ice creams": [
      { name: "Belgian Chocolate Ice Cream", about: "Very dark", picture: "chocolate-ice-cream", price: 110, veg: true, best: true, sizes: scoops },
      { name: "Tender Coconut Ice Cream", about: "With soft coconut pieces", picture: "vanilla-ice-cream", price: 100, veg: true, best: true, sizes: scoops },
      { name: "Alphonso Mango Ice Cream", about: "Real mango pulp", picture: "ice-cream", price: 120, veg: true, sizes: scoops },
      { name: "Vanilla Bean Ice Cream", about: "Simple and creamy", picture: "vanilla-ice-cream", price: 90, veg: true, sizes: scoops },
      { name: "Butterscotch Ice Cream", about: "Crunchy praline", picture: "ice-cream", price: 100, veg: true, sizes: scoops },
    ],
    Sundaes: [
      { name: "Hot Fudge Sundae", about: "Nuts and warm chocolate", picture: "sundae", price: 210, veg: true, best: true },
      { name: "Banana Split", about: "Three scoops and fruit", picture: "banana-split", price: 240, veg: true },
      { name: "Malai Kulfi", about: "On a stick", picture: "kulfi", price: 70, veg: true },
    ],
  },
  sweets: {
    Sweets: [
      { name: "Gulab Jamun", about: "Four pieces, warm syrup", picture: "gulab-jamun", price: 90, veg: true, best: true },
      { name: "Kaju Katli", about: "Quarter kilo box", picture: "kaju-katli", price: 280, veg: true, best: true },
      { name: "Rasmalai", about: "Two pieces in saffron milk", picture: "ras-malai", price: 110, veg: true },
      { name: "Motichoor Laddu", about: "Quarter kilo box", picture: "laddu", price: 160, veg: true },
      { name: "Mysore Pak", about: "Ghee, sugar and gram flour", picture: "mysore-pak", price: 190, veg: true },
      { name: "Gajar Halwa", about: "Red carrots and khoya", picture: "gajar-ka-halwa", price: 130, veg: true, soldOut: true },
    ],
    Savouries: [
      { name: "Bikaneri Bhujia", about: "200 gram pack", picture: "bhujia", price: 80, veg: true },
      { name: "Dry Fruit Kachori", about: "Eight small pieces", picture: "kachori", price: 120, veg: true },
    ],
  },
  juice: {
    Juices: [
      { name: "Fresh Orange Juice", about: "No sugar added", picture: "orange-juice", price: 110, veg: true, best: true },
      { name: "Watermelon Juice", about: "Cold, with mint", picture: "vegetable-juice", price: 90, veg: true },
      { name: "Sugarcane Juice", about: "Ginger and lime", picture: "sugarcane-juice", price: 60, veg: true, best: true },
      { name: "Green Detox Juice", about: "Spinach, apple and celery", picture: "smoothie", price: 140, veg: true },
    ],
    Shakes: [
      { name: "Mango Milkshake", about: "Thick and yellow", picture: "aamras", price: 130, veg: true, best: true },
      { name: "Cold Coffee", about: "Blended with ice cream", picture: "iced-coffee", price: 120, veg: true },
      { name: "Dates and Nut Shake", about: "No sugar, very filling", picture: "iced-coffee", price: 150, veg: true },
      { name: "Banana Smoothie", about: "Curd, honey and oats", picture: "date-shake", price: 120, veg: true },
    ],
  },
  eggs: {
    Breakfast: [
      { name: "Masala Omelette", about: "Three eggs, onion, chilli", picture: "omelette", price: 120, veg: false, spicy: true, best: true },
      { name: "Eggs Benedict", about: "Poached, on a muffin", picture: "eggs-benedict", price: 260, veg: false },
      { name: "Akuri on Toast", about: "Parsi scrambled eggs", picture: "scrambled-eggs", price: 170, veg: false, best: true },
      { name: "Blueberry Pancakes", about: "Stack of three, maple syrup", picture: "pancake", price: 230, veg: false },
      { name: "Belgian Waffle", about: "Butter and honey", picture: "belgian-waffle", price: 210, veg: false, best: true },
      { name: "French Toast", about: "Cinnamon and berries", picture: "french-toast", price: 200, veg: false },
    ],
    "On the side": [
      { name: "Hash Browns", about: "Two crisp potato cakes", picture: "hash-browns", price: 100, veg: true },
      { name: "Chicken Sausages", about: "Three, pan fried", picture: "sausage", price: 160, veg: false },
    ],
  },
  lebanon: {
    "Shawarma and grills": [
      { name: "Chicken Shawarma", about: "Garlic sauce and pickle", picture: "shawarma", price: 150, veg: false, best: true },
      { name: "Falafel Wrap", about: "Chickpea fritters, tahini", picture: "falafel", price: 140, veg: true, best: true },
      { name: "Mixed Grill Platter", about: "Three kebabs and rice", picture: "mixed-grill", price: 480, veg: false },
      { name: "Shish Tawook", about: "Lemon garlic chicken", picture: "shish-taouk", price: 310, veg: false },
    ],
    "Dips and sweets": [
      { name: "Hummus with Pita", about: "Smooth, with olive oil", picture: "hummus", price: 180, veg: true },
      { name: "Baba Ganoush", about: "Smoked aubergine", picture: "baba-ghanoush", price: 190, veg: true },
      { name: "Fattoush Salad", about: "Crisp bread and sumac", picture: "fattoush", price: 170, veg: true },
      { name: "Baklava", about: "Three pieces, pistachio", picture: "baklava", price: 160, veg: true },
    ],
  },
  andhra: {
    Mains: [
      { name: "Guntur Chicken Fry", about: "Very hot red chilli", picture: "chicken-65", price: 270, veg: false, spicy: true, best: true },
      { name: "Gongura Mutton", about: "Sour sorrel leaves", picture: "mutton-curry", price: 370, veg: false, spicy: true, best: true },
      { name: "Andhra Veg Meals", about: "Pappu, podi, rice and curd", picture: "andhra-cuisine", price: 190, veg: true },
      { name: "Gutti Vankaya", about: "Stuffed aubergine", picture: "baingan-bharta", price: 180, veg: true, spicy: true },
      { name: "Natu Kodi Pulusu", about: "Country chicken curry", picture: "chicken-curry", price: 320, veg: false, spicy: true },
    ],
    "Snacks and sweets": [
      { name: "Pesarattu", about: "Green gram crepe, ginger chutney", picture: "pesarattu", price: 100, veg: true },
      { name: "Punugulu", about: "Crisp batter balls", picture: "punugulu", price: 80, veg: true },
      { name: "Bobbatlu", about: "Sweet flatbread, ghee", picture: "puran-poli", price: 90, veg: true },
    ],
  },
  bombay: {
    "Street food": [
      { name: "Vada Pav", about: "Potato fritter in a bun", picture: "vada-pav", price: 45, veg: true, spicy: true, best: true },
      { name: "Pav Bhaji", about: "Buttery mashed vegetables", picture: "pav-bhaji", price: 130, veg: true, best: true },
      { name: "Misal Pav", about: "Sprouts in hot gravy", picture: "misal", price: 110, veg: true, spicy: true },
      { name: "Bombay Sandwich", about: "Beetroot, chutney, cheese", picture: "bombay-sandwich", price: 100, veg: true },
      { name: "Bhel Puri", about: "Puffed rice, tamarind", picture: "bhelpuri", price: 70, veg: true },
      { name: "Sabudana Khichdi", about: "Peanut and cumin", picture: "pulihora", price: 100, veg: true },
    ],
    Drinks: [
      { name: "Cutting Chai", about: "Half a glass, full taste", picture: "masala-chai", price: 20, veg: true, best: true },
      { name: "Kokum Sharbat", about: "Sour, cold and pink", picture: "sharbat", price: 50, veg: true },
    ],
  },

  mart: {
    "Fruits and vegetables": [
      { name: "Bananas", about: "Six pieces", picture: "banana", price: 40, veg: true, best: true },
      { name: "Royal Gala Apples", about: "Four pieces", picture: "gala", price: 140, veg: true },
      { name: "Tomatoes", about: "Half a kilo", picture: "tomato", price: 30, veg: true, best: true },
      { name: "Onions", about: "One kilo", picture: "onion", price: 45, veg: true, best: true },
      { name: "Potatoes", about: "One kilo", picture: "potato", price: 38, veg: true },
    ],
    "Milk, bread and eggs": [
      { name: "Toned Milk", about: "One litre", picture: "milk", price: 56, veg: true, best: true },
      { name: "Brown Bread", about: "400 gram loaf", picture: "whole-wheat-bread", price: 50, veg: true, best: true },
      { name: "Farm Eggs", about: "Pack of six", picture: "eggs-as-food", price: 60, veg: false },
      { name: "Salted Butter", about: "100 gram", picture: "butter", price: 58, veg: true },
      { name: "Fresh Paneer", about: "200 gram", picture: "paneer", price: 95, veg: true },
      { name: "Plain Curd", about: "400 gram cup", picture: "dahi", price: 40, veg: true },
    ],
    "Snacks and drinks": [
      { name: "Salted Potato Chips", about: "One big bag", picture: "potato-chip", price: 50, veg: true, best: true },
      { name: "Dark Chocolate Bar", about: "70% cocoa", picture: "dark-chocolate", price: 120, veg: true },
      { name: "Digestive Biscuits", about: "250 gram", picture: "digestive-biscuit", price: 45, veg: true },
      { name: "Roasted Almonds", about: "200 gram", picture: "almond", price: 240, veg: true },
      { name: "Cola", about: "750 ml bottle", picture: "cola", price: 40, veg: true },
      { name: "Coconut Water", about: "One carton", picture: "coconut-water", price: 60, veg: true },
    ],
    "Cooking needs": [
      { name: "Basmati Rice", about: "One kilo", picture: "basmati", price: 130, veg: true },
      { name: "Wheat Flour", about: "Five kilos", picture: "wheat-flour", price: 260, veg: true },
      { name: "Toor Dal", about: "One kilo", picture: "lentils", price: 165, veg: true },
      { name: "Sunflower Oil", about: "One litre", picture: "sunflower-oil", price: 145, veg: true },
      { name: "Instant Noodles", about: "Pack of four", picture: "instant-noodles", price: 56, veg: true, best: true },
      { name: "Tea Leaves", about: "250 gram", picture: "black-tea", price: 135, veg: true },
    ],
    "Home and care": [
      { name: "Dishwash Liquid", about: "500 ml", picture: "dishwashing-liquid", price: 110, veg: true },
      { name: "Laundry Powder", about: "One kilo", picture: "laundry-detergent", price: 125, veg: true },
      { name: "Hand Soap", about: "Pack of three", picture: "soap", price: 99, veg: true },
      { name: "Toothpaste", about: "150 gram", picture: "toothpaste", price: 95, veg: true },
      { name: "Tissue Roll", about: "Pack of four", picture: "toilet-paper", price: 120, veg: true },
    ],
  },
};

// Turns the menus above into one long list, where each dish knows its restaurant and its part of the menu.
export const dishes: Dish[] = Object.entries(menus).flatMap(([restaurantId, menu]) =>
  Object.entries(menu).flatMap(([section, items]) =>
    items.map((item) => ({ ...item, id: `${restaurantId}: ${item.name}`, restaurantId, section })),
  ),
);
