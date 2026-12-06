// Cloudflare Worker + Durable Object for Bazaar 3D "Shop Together" WebSocket Relay
// Serves static Vite dist/ assets and upgrades /ws?room=<id> to a Durable Object room

interface CfWebSocket extends WebSocket {
  accept(): void;
}

declare const WebSocketPair: {
  new (): { 0: CfWebSocket; 1: CfWebSocket };
};

interface DurableObjectStub {
  fetch(request: Request): Promise<Response>;
}

interface DurableObjectNamespace {
  idFromName(name: string): unknown;
  get(id: unknown): DurableObjectStub;
}

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  SHOP_ROOM: DurableObjectNamespace;
}

interface PeerMeta {
  clientId?: string;
  senderName?: string;
}

export class ShopTogetherRoom {
  private sessions = new Map<CfWebSocket, PeerMeta>();

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    server.accept();
    this.sessions.set(server, {});

    server.addEventListener('message', (event: MessageEvent) => {
      try {
        const raw = typeof event.data === 'string' ? event.data : '';
        if (!raw) return;
        const msg = JSON.parse(raw);
        if (!msg || !msg.type) return;

        if (msg.type === 'PARTNER_JOIN') {
          this.sessions.set(server, {
            clientId: msg.clientId,
            senderName: msg.senderName || 'Shopper',
          });

          // Notify existing peers & send existing peers back to new joiner
          for (const [peer, meta] of this.sessions.entries()) {
            if (peer !== server) {
              try {
                peer.send(raw);
                if (meta.clientId) {
                  server.send(
                    JSON.stringify({
                      type: 'PARTNER_JOIN',
                      roomId: msg.roomId,
                      clientId: meta.clientId,
                      senderName: meta.senderName || 'Shopper',
                    })
                  );
                }
              } catch {
                // ignore broken socket
              }
            }
          }
          return;
        }

        // Relay all other events to peers in the room
        for (const [peer] of this.sessions.entries()) {
          if (peer !== server) {
            try {
              peer.send(raw);
            } catch {
              // ignore broken socket
            }
          }
        }
      } catch {
        // ignore malformed JSON
      }
    });

    const handleDisconnect = () => {
      const meta = this.sessions.get(server);
      this.sessions.delete(server);
      if (meta?.clientId) {
        const leavePayload = JSON.stringify({
          type: 'PARTNER_LEAVE',
          clientId: meta.clientId,
          senderName: meta.senderName || 'Partner',
        });
        for (const [peer] of this.sessions.entries()) {
          try {
            peer.send(leavePayload);
          } catch {
            // ignore
          }
        }
      }
    };

    server.addEventListener('close', handleDisconnect);
    server.addEventListener('error', handleDisconnect);

    return new Response(null, { status: 101, webSocket: client } as ResponseInit);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/ws' && request.headers.get('Upgrade') === 'websocket') {
      const room = url.searchParams.get('room') || 'default';
      const id = env.SHOP_ROOM.idFromName(room);
      const stub = env.SHOP_ROOM.get(id);
      return stub.fetch(request);
    }

    return env.ASSETS.fetch(request);
  },
};
