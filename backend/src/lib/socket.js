import { Server } from "socket.io";

let io = null;

export function initSocket(httpServer, clientOrigin) {
  io = new Server(httpServer, {
    cors: {
      origin: clientOrigin,
      methods: ["GET", "POST", "PATCH"]
    }
  });

  io.on("connection", (socket) => {
    socket.on("disconnect", () => {
    });
  });
}

export function emitOrderEvent(eventType, payload) {
  if (io) io.emit(eventType, payload);
}
