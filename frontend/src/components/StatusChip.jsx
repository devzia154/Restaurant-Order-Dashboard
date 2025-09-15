import React from "react";
import { Chip } from "@mui/material";

export default function StatusChip({ status, ...rest }) {
  const color =
    status === "pending" ? "default" :
    status === "preparing" ? "warning" :
    status === "ready" ? "info" :
    "success";

  return <Chip label={status} color={color} size="small" {...rest} />;
}
