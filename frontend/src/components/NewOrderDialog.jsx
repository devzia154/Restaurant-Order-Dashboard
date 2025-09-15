import React, { useMemo, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Stack, MenuItem, IconButton, Typography, Divider, Box
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";

const CATALOG = [
  { name: "Margherita Pizza", price: 15.99 },
  { name: "Pepperoni Pizza", price: 17.49 },
  { name: "BBQ Chicken Pizza", price: 18.99 },
  { name: "Veggie Supreme", price: 16.99 },
  { name: "Four Cheese Pizza", price: 17.99 },
  { name: "Caesar Salad", price: 8.99 },
  { name: "Garlic Bread", price: 5.49 },
  { name: "Chicken Wings", price: 10.99 },
  { name: "Fries", price: 4.99 }
];

const DEFAULT_ITEM = { name: "", quantity: 1, price: "" };

export default function NewOrderDialog({ open, onClose, onCreate }) {
  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState("delivery");
  const [status, setStatus] = useState("pending");
  const [items, setItems] = useState([{ ...DEFAULT_ITEM }]);

  const total = useMemo(() => {
    return items.reduce((s, it) => s + Number(it.price || 0) * Number(it.quantity || 0), 0);
  }, [items]);

  const addItem = () => setItems((prev) => [...prev, { ...DEFAULT_ITEM }]);
  const removeItem = (idx) => setItems((prev) => prev.filter((_, i) => i !== idx));

  const onSelectCatalog = (idx, value) => {
    const found = CATALOG.find((c) => c.name === value);
    setItems((prev) =>
      prev.map((it, i) =>
        i === idx ? { ...it, name: value, price: found ? found.price : it.price } : it
      )
    );
  };

  const changeItem = (idx, key, value) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [key]: value } : it)));
  };

  const canSubmit =
    customerName.trim().length > 0 &&
    items.length > 0 &&
    items.every((it) => it.name.trim().length > 0 && Number(it.quantity) > 0 && Number(it.price) >= 0);

  const handleSubmit = async () => {
    if (!canSubmit) return;
    await onCreate?.({
      customerName,
      orderType,
      status,
      items: items.map((it) => ({
        name: it.name.trim(),
        quantity: Number(it.quantity),
        price: Number(it.price)
      }))
    });
    setCustomerName("");
    setOrderType("delivery");
    setStatus("pending");
    setItems([{ ...DEFAULT_ITEM }]);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>New Order</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <TextField
            label="Customer Name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            fullWidth
          />

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Order Type"
              select
              value={orderType}
              onChange={(e) => setOrderType(e.target.value)}
              fullWidth
            >
              <MenuItem value="delivery">delivery</MenuItem>
              <MenuItem value="pickup">pickup</MenuItem>
            </TextField>

            <TextField
              label="Status"
              select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              fullWidth
            >
              <MenuItem value="pending">pending</MenuItem>
              <MenuItem value="preparing">preparing</MenuItem>
              <MenuItem value="ready">ready</MenuItem>
              <MenuItem value="delivered">delivered</MenuItem>
            </TextField>
          </Stack>

          <Divider />

          <Stack spacing={1}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle1">Items</Typography>
              <Button startIcon={<AddIcon />} onClick={addItem} variant="outlined">Add item</Button>
            </Stack>

            {items.map((it, idx) => (
              <Box key={idx} sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr 1fr auto" }, gap: 1, alignItems: "center" }}>
                <TextField
                  label="Item"
                  select
                  value={it.name}
                  onChange={(e) => onSelectCatalog(idx, e.target.value)}
                  fullWidth
                >
                  {CATALOG.map((c) => (
                    <MenuItem key={c.name} value={c.name}>
                      {c.name}  [${c.price.toFixed(2)}]
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  label="Qty"
                  type="number"
                  inputProps={{ min: 1 }}
                  value={it.quantity}
                  onChange={(e) => changeItem(idx, "quantity", e.target.value)}
                />

                <TextField
                  label="Price"
                  type="number"
                  inputProps={{ min: 0, step: "0.01" }}
                  value={it.price}
                  onChange={(e) => changeItem(idx, "price", e.target.value)}
                />

                <IconButton aria-label="remove item" onClick={() => removeItem(idx)}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}
          </Stack>

          <Typography variant="h6" sx={{ mt: 1 }}>
            Total, ${total.toFixed(2)}
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={() => { handleSubmit(); onClose?.(); }} disabled={!canSubmit} variant="contained">
          Create
        </Button>
      </DialogActions>
    </Dialog>
  );
}
