import http from "http";
import dotenv from "dotenv";
import { createApp } from "./app.js";
import { initSocket } from "./lib/socket.js";

dotenv.config();

const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

const app = createApp({ clientOrigin: CLIENT_ORIGIN });
const server = http.createServer(app);

initSocket(server, CLIENT_ORIGIN);

server.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
