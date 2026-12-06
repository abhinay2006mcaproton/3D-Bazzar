// Zero-dependency WebSocket Room Relay Server for Bazaar 3D "Shop Together"
// Supports RFC 6455 WebSocket connections across LAN / Wi-Fi / Internet
// Run with: node scripts/sync-server.cjs (or npm run sync)

const http = require('http');
const crypto = require('crypto');

const PORT = Number(process.env.SYNC_PORT || 8086);
const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

// Map<roomId, Set<SocketClient>>
const rooms = new Map();

function encodeWsFrame(text) {
  const payload = Buffer.from(text, 'utf8');
  const len = payload.length;
  let header;

  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81; // FIN + text frame
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }

  return Buffer.concat([header, payload]);
}

function sendWs(socket, obj) {
  if (socket.destroyed || !socket.writable) return;
  try {
    socket.write(encodeWsFrame(JSON.stringify(obj)));
  } catch {
    // ignore closed socket
  }
}

function broadcastToRoom(roomId, senderSocket, messageObj) {
  const clients = rooms.get(roomId);
  if (!clients) return;
  for (const client of clients) {
    if (client !== senderSocket) {
      sendWs(client, messageObj);
    }
  }
}

function removeFromRoom(socket) {
  const roomId = socket._roomId;
  if (!roomId) return;
  const clients = rooms.get(roomId);
  if (clients) {
    clients.delete(socket);
    if (clients.size === 0) {
      rooms.delete(roomId);
    } else {
      broadcastToRoom(roomId, socket, {
        type: 'PARTNER_LEAVE',
        roomId,
        clientId: socket._clientId,
        senderName: socket._senderName || 'Partner',
      });
    }
  }
  socket._roomId = null;
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify({ status: 'ok', service: 'Bazaar 3D Shop Together Sync', rooms: rooms.size }));
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.destroy();
    return;
  }

  const acceptKey = crypto
    .createHash('sha1')
    .update(key + WS_MAGIC)
    .digest('base64');

  socket.write(
    [
      'HTTP/1.1 101 Switching Protocols',
      'Upgrade: websocket',
      'Connection: Upgrade',
      `Sec-WebSocket-Accept: ${acceptKey}`,
      '\r\n',
    ].join('\r\n')
  );

  let buffer = Buffer.alloc(0);

  socket.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);

    while (buffer.length >= 2) {
      const byte1 = buffer[0];
      const byte2 = buffer[1];
      const opcode = byte1 & 0x0f;
      const isMasked = (byte2 & 0x80) !== 0;
      let payloadLen = byte2 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (buffer.length < 4) return;
        payloadLen = buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buffer.length < 10) return;
        payloadLen = Number(buffer.readBigUInt64BE(2));
        offset = 10;
      }

      const maskOffset = offset;
      if (isMasked) offset += 4;

      if (buffer.length < offset + payloadLen) return;

      const payload = Buffer.alloc(payloadLen);
      for (let i = 0; i < payloadLen; i++) {
        payload[i] = isMasked
          ? buffer[offset + i] ^ buffer[maskOffset + (i % 4)]
          : buffer[offset + i];
      }

      buffer = buffer.subarray(offset + payloadLen);

      if (opcode === 0x8) {
        // Close frame
        removeFromRoom(socket);
        socket.end();
        return;
      } else if (opcode === 0x9) {
        // Ping -> Pong
        const pong = Buffer.alloc(2);
        pong[0] = 0x8a;
        pong[1] = 0;
        socket.write(pong);
        continue;
      } else if (opcode === 0x1) {
        // Text frame
        try {
          const msg = JSON.parse(payload.toString('utf8'));
          if (!msg || !msg.type) continue;

          if (msg.type === 'PARTNER_JOIN' && msg.roomId) {
            removeFromRoom(socket);
            socket._roomId = msg.roomId;
            socket._clientId = msg.clientId;
            socket._senderName = msg.senderName || 'Shopper';
            if (!rooms.has(msg.roomId)) {
              rooms.set(msg.roomId, new Set());
            }
            const clients = rooms.get(msg.roomId);
            clients.add(socket);

            // Notify existing peers and tell the new joiner about existing peers
            for (const peer of clients) {
              if (peer !== socket) {
                sendWs(peer, msg);
                sendWs(socket, {
                  type: 'PARTNER_JOIN',
                  roomId: msg.roomId,
                  clientId: peer._clientId,
                  senderName: peer._senderName || 'Shopper',
                });
              }
            }
          } else if (socket._roomId) {
            broadcastToRoom(socket._roomId, socket, msg);
          }
        } catch {
          // ignore malformed JSON
        }
      }
    }
  });

  socket.on('close', () => removeFromRoom(socket));
  socket.on('error', () => removeFromRoom(socket));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Bazaar 3D Shop Together WebSocket server listening on ws://0.0.0.0:${PORT}`);
});
