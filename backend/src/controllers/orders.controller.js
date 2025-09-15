import {
  allowedStatuses, listOrders, getOrderById, createOrder, updateOrderStatus,
  deleteOrderById, deleteDeliveredOrders, trimOrdersKeep
} from "../services/orders.service.js";import { emitOrderEvent } from "../lib/socket.js";

function parseNumberMaybe(x) {
  const n = Number(x);
  return Number.isFinite(n) ? n : x;
}

function normalizeOrder(o) {
  if (!o) return o;
  return {
    ...o,
    total: parseNumberMaybe(o.total),
    items: o.items?.map((it) => ({ ...it, price: parseNumberMaybe(it.price) }))
  };
}

export async function getOrders(req, res, next) {
  try {
    const { status } = req.query;
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    const orders = await listOrders(status);
    res.json(orders.map(normalizeOrder));
  } catch (err) {
    next(err);
  }
}

export async function getOrder(req, res, next) {
  try {
    const { id } = req.params;
    const order = await getOrderById(id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(normalizeOrder(order));
  } catch (err) {
    next(err);
  }
}

export async function postOrder(req, res, next) {
  try {
    const { customerName, orderType, status, items } = req.body;

    if (!customerName || !orderType) {
      return res.status(400).json({ error: "customerName and orderType are required" });
    }
    if (orderType !== "delivery" && orderType !== "pickup") {
      return res.status(400).json({ error: "orderType must be delivery or pickup" });
    }
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "items must be a non empty array" });
    }

    const order = await createOrder({ customerName, orderType, status, items });
    const payload = normalizeOrder(order);
    emitOrderEvent("order:created", payload);
    res.status(201).json(payload);
  } catch (err) {
    next(err);
  }
}

export async function patchOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const existing = await getOrderById(id);
    if (!existing) return res.status(404).json({ error: "Order not found" });

    const updated = await updateOrderStatus(id, status);
    const payload = normalizeOrder(updated);
    emitOrderEvent("order:updated", payload);
    res.json(payload);
  } catch (err) {
    next(err);
  }
}
export async function deleteOrder(req, res, next) {
  try {
    const { id } = req.params;
    const exists = await getOrderById(id);
    if (!exists) return res.status(404).json({ error: "Order not found" });
    await deleteOrderById(id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}


export async function deleteManyOrders(req, res, next) {
  try {
    const { deliveredOnly, keep } = req.query;

    if (keep !== undefined) {
      const n = Number(keep);
      if (!Number.isFinite(n) || n < 0) return res.status(400).json({ error: "keep must be a non negative number" });
      const deleted = await trimOrdersKeep(n);
      return res.json({ deleted });
    }

    if (String(deliveredOnly) === "true") {
      const deleted = await deleteDeliveredOrders();
      return res.json({ deleted });
    }

    return res.status(400).json({ error: "Provide deliveredOnly=true or keep=<number>" });
  } catch (err) {
    next(err);
  }
}
