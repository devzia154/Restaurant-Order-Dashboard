import React from "react";
import { AppBar, Toolbar, Typography, Button } from "@mui/material";

export default function Header({ onCreateClick }) {
  return (
    <AppBar position="sticky" elevation={1}>
      <Toolbar sx={{ gap: 2 }}>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Restaunax, Order Dashboard
        </Typography>
        <Button color="inherit" variant="outlined" onClick={onCreateClick}>
          New Order
        </Button>
      </Toolbar>
    </AppBar>
  );
}
