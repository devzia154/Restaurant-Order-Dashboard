import React from "react";
import { Card, CardContent, CardHeader, CardActions, Button, Typography, Stack } from "@mui/material";
import StatusChip from "./StatusChip.jsx";

export default function OrderCard({ order, onOpen, onAdvance }) {
  const itemCount = order.items?.reduce((n, it) => n + Number(it.quantity), 0) ?? 0;
  const total = Number(order.total);

  return (
    <Card>
      <CardHeader
        title={order.customerName}
        subheader={`${order.orderType}, ${new Date(order.createdAt).toLocaleString()}`}
        action={<StatusChip status={order.status} />}
      />
      <CardContent>
        <Typography variant="body2">Items, {itemCount}</Typography>
        <Typography variant="body1" fontWeight={600}>Total, ${total.toFixed(2)}</Typography>
      </CardContent>
      <CardActions>
        <Stack direction="row" spacing={1}>
          <Button onClick={onOpen} variant="outlined">Details</Button>
          {order.status !== "delivered" && (
            <Button onClick={onAdvance} variant="contained">Advance Status</Button>
          )}
        </Stack>
      </CardActions>
    </Card>
  );
}
