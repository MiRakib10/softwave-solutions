import "dotenv/config";
import http from "node:http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import { connectChatDB } from "./db.js";
import { verifyHandshakeToken, type SocketIdentity } from "./auth.js";
import { registerChatHandlers } from "./handlers.js";

const PORT = Number(process.env.PORT || 4001);
const ALLOWED_ORIGIN = process.env.CHAT_ALLOWED_ORIGIN || "http://localhost:3000";

const server = http.createServer(async (req, res) => {
  if (req.url === "/health") {
    const dbUp = mongoose.connection.readyState === 1;
    res.writeHead(dbUp ? 200 : 503, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: dbUp ? "ok" : "degraded", db: dbUp ? "up" : "down" }));
    return;
  }
  res.writeHead(404);
  res.end();
});

const io = new Server(server, {
  cors: {
    origin: ALLOWED_ORIGIN,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.use(async (socket, next) => {
  const identity = await verifyHandshakeToken(socket.handshake.auth?.token);
  if (!identity) {
    return next(new Error("UNAUTHORIZED"));
  }
  socket.data.identity = identity;
  next();
});

io.on("connection", (socket) => {
  const identity = socket.data.identity as SocketIdentity;
  registerChatHandlers(io, socket, identity);
});

async function start() {
  await connectChatDB();
  server.listen(PORT, () => {
    console.log(`Softwave Socket.IO chat-server listening on :${PORT} (CORS: ${ALLOWED_ORIGIN})`);
  });
}

start().catch((err) => {
  console.error("Failed to start chat-server:", err);
  process.exit(1);
});
