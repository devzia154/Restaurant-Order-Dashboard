import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, List, ListItem, ListItemText, Divider, Typography, Stack,
  FormControl, InputLabel, Select, MenuItem
} from "@mui/material";
import StatusChip from "./StatusChip.jsx";

const ALL_STATUSES = ["pending", "preparing", "ready", "delivered"];

export default function OrderDetailsDialog({ order, onClose, onUpdateStatus, onDelete }) {
  if (!order) return null;

  const items = Array.isArray(order.items) ? order.items : [];
  const [status, setStatus] = useState(order.status || "pending");

  useEffect(() => {
    setStatus(order?.status || "pending");
  }, [order]);

  const total = useMemo(() => Number(order?.total ?? 0), [order]);

  const handleSave = async () => {
    if (status && status !== order.status && typeof onUpdateStatus === "function") {
      await onUpdateStatus(order.id, status);
    }
  };

  const handleDelete = async () => {
    if (typeof onDelete === "function") {
      await onDelete(order.id);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" keepMounted>
      <DialogTitle>Order Details</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={1} sx={{ mb: 2 }}>
          <Typography variant="subtitle1">{order.customerName ?? "Unknown"}</Typography>
          <Typography variant="body2">
            {order.orderType ?? "delivery"}, {new Date(order.createdAt ?? Date.now()).toLocaleString()}
          </Typography>

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <StatusChip status={order.status ?? "pending"} />
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel id="status-label">Set Status</InputLabel>
              <Select
                labelId="status-label"
                label="Set Status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {ALL_STATUSES.map((s) => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={!status || status === order.status}
            >
              Save
            </Button>
          </Stack>
        </Stack>

        <List dense>
          {items.map((it) => (
            <React.Fragment key={it.id ?? `${it.name}-${Math.random()}`}>
              <ListItem>
                <ListItemText
                  primary={`${it.name ?? "Item"} x ${Number(it.quantity ?? 0)}`}
                  secondary={`$${Number(it.price ?? 0).toFixed(2)} each`}
                />
              </ListItem>
              <Divider component="li" />
            </React.Fragment>
          ))}
        </List>

        <Typography variant="h6" sx={{ mt: 2 }}>
          Total, ${total.toFixed(2)}
        </Typography>
      </DialogContent>

      <DialogActions>
        {order.status === "delivered" && (
          <Button color="error" onClick={handleDelete}>
            Delete
          </Button>
        )}
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
