import React, { useEffect, useMemo, useState } from "react";
import { Grid, Tab, Tabs, Box, Snackbar, Alert, Button } from "@mui/material";
import {
  fetchOrders,
  updateOrderStatus,
  createOrder,
  deleteOrder as apiDeleteOrder,
  deleteDelivered,
} from "../api.js";
import { socket } from "../socket.js";
import OrderCard from "../components/OrderCard.jsx";
import OrderDetailsDialog from "../components/OrderDetailsDialog.jsx";
import Header from "../components/Header.jsx";
import NewOrderDialog from "../components/NewOrderDialog.jsx";

const STATUSES = ["pending", "preparing", "ready", "delivered"];

export default function OrdersPage() {
  const [active, setActive] = useState(0);
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState(null);
  const [newOpen, setNewOpen] = useState(false);

  const statusFilter = STATUSES[active];

  const grouped = useMemo(() => {
    const by = { pending: [], preparing: [], ready: [], delivered: [] };
    for (const o of orders) by[o.status]?.push(o);
    return by;
  }, [orders]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const data = await fetchOrders();
      if (mounted) setOrders(data);
    };
    load();

    socket.on("order:created", (o) => {
      setOrders((prev) => {
        const exists = prev.some((p) => p.id === o.id);
        return exists ? prev.map((p) => (p.id === o.id ? o : p)) : [o, ...prev];
      });
      setToast("New order created");
    });

    socket.on("order:updated", (o) => {
      setOrders((prev) => prev.map((p) => (p.id === o.id ? o : p)));
      setToast(`Order updated to ${o.status}`);
    });

    return () => {
      mounted = false;
      socket.off("order:created");
      socket.off("order:updated");
    };
  }, []);

  const handleAdvance = async (order) => {
    const next = nextStatus(order.status);
    if (!next) return;
    const updated = await updateOrderStatus(order.id, next);
    setOrders((prev) => prev.map((p) => (p.id === order.id ? updated : p)));
  };

  const handleSetStatus = async (id, status) => {
    const updated = await updateOrderStatus(id, status);
    setOrders((prev) => prev.map((p) => (p.id === id ? updated : p)));
    setSelected(updated);
  };

  const handleCreate = async (payload) => {
    await createOrder(payload);
    setToast("Order created");
  };
  const handleDelete = async (id) => {
    await apiDeleteOrder(id);
    setOrders((prev) => prev.filter((o) => o.id !== id));
    setSelected(null);
    setToast("Order deleted");
  };

  const handleCleanupDelivered = async () => {
    const res = await deleteDelivered();
    setOrders((prev) => prev.filter((o) => o.status !== "delivered"));
    setToast(`Deleted ${res.deleted} delivered`);
  };

  const handleTrimTo = async (n) => {
    const res = await trimOrders(n);
    const fresh = await fetchOrders();
    setOrders(fresh);
    setToast(`Deleted ${res.deleted}, keeping newest ${n}`);
  };

  return (
    <Box>
      <Header onCreateClick={() => setNewOpen(true)} />

      <Box sx={{ px: { xs: 2, md: 6 }, mt: 2 }}>
        <Tabs
          value={active}
          onChange={(_e, v) => setActive(v)}
          variant="scrollable"
          allowScrollButtonsMobile
        >
          {STATUSES.map((s) => (
            <Tab key={s} label={s.toUpperCase()} />
          ))}
        </Tabs>
        <Box
          sx={{ display: "flex", gap: 1, justifyContent: "flex-end", mb: 1 }}
        >
          <Button
            size="small"
            variant="outlined"
            onClick={handleCleanupDelivered}
          >
            Delete delivered
          </Button>
        </Box>

        <Box sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            {grouped[statusFilter].map((o) => (
              <Grid key={o.id} item xs={12} sm={6} md={4}>
                <OrderCard
                  order={o}
                  onOpen={() => setSelected(o)}
                  onAdvance={() => handleAdvance(o)}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      </Box>

      <OrderDetailsDialog
        order={selected}
        onClose={() => setSelected(null)}
        onUpdateStatus={handleSetStatus}
      />

      <NewOrderDialog
        open={newOpen}
        onClose={() => setNewOpen(false)}
        onCreate={handleCreate}
      />
      <OrderDetailsDialog
        order={selected}
        onClose={() => setSelected(null)}
        onUpdateStatus={handleSetStatus}
        onDelete={handleDelete}
      />

      <Snackbar
        open={!!toast}
        autoHideDuration={2000}
        onClose={() => setToast(null)}
      >
        <Alert severity="info" onClose={() => setToast(null)}>
          {toast}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function nextStatus(s) {
  if (s === "pending") return "preparing";
  if (s === "preparing") return "ready";
  if (s === "ready") return "delivered";
  return null;
}
