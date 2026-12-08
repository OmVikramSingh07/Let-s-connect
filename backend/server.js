import 'dotenv/config';
import http from 'node:http';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { registerChatSocket } from './sockets/chatSocket.js';
import { seedData } from './utils/seed.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  const { isInMemory } = await connectDB();

  if (isInMemory) {
    await seedData({ clearExisting: false });
  }

  const app = createApp();
  const server = http.createServer(app);

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim());

  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  registerChatSocket(io);

  server.listen(PORT, () => {
    console.log(`Let's Connect API listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
