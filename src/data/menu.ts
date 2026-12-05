export interface Category {
  id: string;
  name: string;
  alt: string;
  items: { name: string; price: number }[];
}
export const menu: Category[] = [
  {
    id: "coffee",
    name: "Specialty Coffee",
    alt: "A latte in a HALF PAST. cup",
    items: [
      {
        name: "Espresso",
        price: 120,
      },
      {
        name: "Americano",
        price: 150,
      },
      {
        name: "Cappuccino",
        price: 180,
      },
      {
        name: "Flat White",
        price: 190,
      },
      {
        name: "Spanish Latte",
        price: 240,
      },
      {
        name: "Mocha",
        price: 220,
      },
      {
        name: "Classic Cold Brew",
        price: 210,
      },
      {
        name: "Vanilla Iced Latte",
        price: 240,
      },
    ],
  },
  {
    id: "breakfast",
    name: "All-Day Breakfast",
    alt: "Poached eggs and avocado on toast",
    items: [
      {
        name: "Avocado & Poached Egg Toast",
        price: 340,
      },
      {
        name: "Turkish Eggs",
        price: 320,
      },
      {
        name: "Mushroom & Cheese Omelette",
        price: 260,
      },
      {
        name: "Classic French Toast",
        price: 290,
      },
      {
        name: "Berry Pancakes",
        price: 320,
      },
      {
        name: "The Half Past Breakfast",
        price: 450,
      },
    ],
  },
  {
    id: "sandwich",
    name: "Sandwiches & Toasties",
    alt: "A toasted sandwich on a ceramic plate",
    items: [
      {
        name: "Pesto Chicken Sourdough",
        price: 340,
      },
      {
        name: "Truffle Mushroom Toastie",
        price: 320,
      },
      {
        name: "Burrata & Tomato Toast",
        price: 390,
      },
      {
        name: "Grilled Cheese",
        price: 260,
      },
      {
        name: "Roasted Vegetable Sandwich",
        price: 290,
      },
      {
        name: "Chicken & Mozzarella Toastie",
        price: 340,
      },
    ],
  },
  {
    id: "pasta",
    name: "Pasta & Salads",
    alt: "A bowl of pasta with mushrooms",
    items: [
      {
        name: "Creamy Mushroom Pasta",
        price: 380,
      },
      {
        name: "Basil Pesto Pasta",
        price: 360,
      },
      {
        name: "Arrabbiata",
        price: 340,
      },
      {
        name: "Mediterranean Salad",
        price: 320,
      },
      {
        name: "Burrata Salad",
        price: 390,
      },
      {
        name: "Grilled Chicken Salad",
        price: 360,
      },
    ],
  },
  {
    id: "bakery",
    name: "Bakery & Desserts",
    alt: "A golden butter croissant",
    items: [
      {
        name: "Butter Croissant",
        price: 160,
      },
      {
        name: "Pain au Chocolat",
        price: 190,
      },
      {
        name: "Basque Cheesecake",
        price: 280,
      },
      {
        name: "Dark Chocolate Brownie",
        price: 220,
      },
      {
        name: "Tiramisu",
        price: 290,
      },
      {
        name: "Cinnamon Roll",
        price: 180,
      },
    ],
  },
];
export const priceLabel = (price: number) => "₹" + price;
