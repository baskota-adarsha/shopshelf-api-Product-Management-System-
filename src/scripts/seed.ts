import { sequelize } from "../config/database";
import { createProduct } from "../services/product.service";

const items = [
  {
    name: "Wireless Mouse",
    description: "Quiet clicks, USB receiver",
    price: 19.99,
    stock: 25,
    category: "Electronics",
  },
  {
    name: "Mechanical Keyboard",
    description: "Blue switches, backlit",
    price: 59.5,
    stock: 3,
    category: "Electronics",
  },
  {
    name: "Notebook A5",
    description: "Dotted pages, hard cover",
    price: 4.25,
    stock: 120,
    category: "Stationery",
  },
  {
    name: "Desk Lamp",
    description: "Warm light, adjustable arm",
    price: 24,
    stock: 4,
    category: "Home",
  },
  {
    name: "Coffee Mug",
    description: "Ceramic mug, 350ml",
    price: 7.8,
    stock: 60,
    category: "Kitchen",
  },
  {
    name: "Phone Stand",
    description: "Folding aluminium stand",
    price: 9.99,
    stock: 15,
    category: "Electronics",
  },
];
async function main() {
  for (const item of items) await createProduct(item);
  console.log(`Seeded ${items.length} products`);
  await sequelize.close();
  process.exit(0);
}
main().catch((err) => {
  console.log("Seed failed", err);
  process.exit(1);
});
