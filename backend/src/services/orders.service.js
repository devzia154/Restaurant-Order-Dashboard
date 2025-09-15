import { prisma } from "../lib/prisma.js";

export const allowedStatuses = ["pending", "preparing", "ready", "delivered"];

export async function listOrders(status) {
  return prisma.order.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { items: true }
  });
}

export async function getOrderById(id) {
  return prisma.order.findUnique({
    where: { id },
    include: { items: true }
  });
}

export async function createOrder(data) {
  const { customerName, orderType, status = "pending", items = [] } = data;

  const total = items.reduce((sum, it) => sum + Number(it.price) * Number(it.quantity), 0);

  return prisma.order.create({
    data: {
      customerName,
      orderType,
      status,
      total,
      items: {
        create: items.map((it) => ({
          name: it.name,
          quantity: Number(it.quantity),
          price: Number(it.price)
        }))
      }
    },
    include: { items: true }
  });
}

export async function updateOrderStatus(id, status) {
  return prisma.order.update({
    where: { id },
    data: { status },
    include: { items: true }
  });
}
export async function deleteOrderById(id) {
    return prisma.order.delete({ where: { id } });
  }
  
  export async function deleteDeliveredOrders() {
    const res = await prisma.order.deleteMany({ where: { status: "delivered" } });
    return res.count;
  }
  
  export async function trimOrdersKeep(keep = 4) {
    const toDelete = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true },
      skip: Number(keep)
    });
    if (toDelete.length === 0) return 0;
    const res = await prisma.order.deleteMany({
      where: { id: { in: toDelete.map((o) => o.id) } }
    });
    return res.count;
  }
  