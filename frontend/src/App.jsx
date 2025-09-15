import React from "react";
import { CssBaseline, Container, ThemeProvider, createTheme, Box } from "@mui/material";
import Header from "./components/Header.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";

const theme = createTheme({
  palette: { mode: "light" },
  shape: { borderRadius: 12 }
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Header />
      <Box sx={{ py: 3 }}>
        <Container maxWidth="lg">
          <OrdersPage />
        </Container>
      </Box>
    </ThemeProvider>
  );
}
