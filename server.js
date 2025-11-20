// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

const users = {}; // username -> socket.id
const userIps = {}; // username -> IP

io.on('connection', (socket) => {
  console.log('🟢 New connection:', socket.id);

  // Capture IP address from handshake
  const ip = socket.handshake.headers['x-forwarded-for'] || socket.handshake.address;

  // Register username
  socket.on('register', (username) => {
    users[username] = socket.id;
    userIps[username] = ip;

    // ✅ Log username + IP
    console.log(`✅ ${username} joined from IP: ${ip}`);

    // Send updated user list
    io.emit('userList', Object.keys(users));
  });

  // Handle private message
  socket.on('privateMessage', ({ from, to, text }) => {
    const targetSocket = users[to];
    console.log(`💬 ${from} → ${to}: ${text}`);
    if (targetSocket) {
      io.to(targetSocket).emit('privateMessage', { from, text });
      io.to(users[from]).emit('privateMessage', { from, text });
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    const username = Object.keys(users).find((u) => users[u] === socket.id);
    if (username) {
      console.log(`🔴 ${username} (${userIps[username]}) disconnected`);
      delete users[username];
      delete userIps[username];
      io.emit('userList', Object.keys(users));
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 Chat running at http://localhost:${PORT}`));


