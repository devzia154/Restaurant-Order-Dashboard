import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const NAMES = [
  "Alex Johnson", "Maria Khan", "Omar Ali", "Fatima Noor",
  "John Smith", "Ayesha Ahmed", "Daniel Lee", "Sara Malik",
  "Hassan Raza", "Emily Clark", "Zainab Hussain", "Michael Chen",
  "Noor Fatima", "David Brown", "Amna Iqbal"
];

const PIZZAS = [
  ["Margherita Pizza", 15.99],
  ["Pepperoni Pizza", 17.49],
  ["BBQ Chicken Pizza", 18.99],
  ["Veggie Supreme", 16.99],
  ["Four Cheese Pizza", 17.99]
];

const SIDES = [
  ["Caesar Salad", 8.99],
  ["Garlic Bread", 5.49],
  ["Chicken Wings", 10.99],
  ["Fries", 4.99]
];

const TYPES = ["delivery", "pickup"];
const STATUSES = ["pending", "preparing", "ready", "delivered"];

function buildItems() {
  const itemCount = 1 + Math.floor(Math.random() * 3);
  const all = [...PIZZAS, ...SIDES];
  const chosen = [];
  for (let i = 0; i < itemCount; i++) {
    const [name, price] = pick(all);
    const quantity = 1 + Math.floor(Math.random() * 3);
    chosen.push({ name, price, quantity });
  }
  return chosen;
}

function computeTotal(items) {
  let sum = 0;
  for (const it of items) sum += Number(it.price) * it.quantity;
  return Number(sum.toFixed(2));
}

async function main() {
  console.log("Seeding orders");
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();

  const count = 12;
  for (let i = 0; i < count; i++) {
    const items = buildItems();
    const total = computeTotal(items);

    await prisma.order.create({
      data: {
        customerName: pick(NAMES),
        orderType: pick(TYPES),
        status: pick(STATUSES),
        total,
        items: {
          create: items.map((it) => ({
            name: it.name,
            quantity: it.quantity,
            price: it.price
          }))
        }
      }
    });
  }
  console.log("Seed complete");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => prisma.$disconnect());
