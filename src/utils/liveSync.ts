// Cross-device real-time synchronizer for "Shop Together"
// Uses WebSocket relay (LAN / Internet) + BroadcastChannel (same-browser tabs fallback)
import { useCartStore } from '../store/cartStore';
import { useSocialStore } from '../store/socialStore';

interface SyncMessage {
  type:
    | 'PARTNER_JOIN'
    | 'PARTNER_LEAVE'
    | 'PARTNER_MOVE'
    | 'CART_ADD'
    | 'CART_UPDATE_QTY'
    | 'CART_REMOVE'
    | 'PARTNER_PING';
  roomId?: string;
  clientId: string;
  senderName?: string;
  position?: [number, number, number];
  rotation?: number;
  productId?: string;
  qty?: number;
  delta?: number;
  emoji?: string;
}

export class LiveStoreSync {
  private channel: BroadcastChannel | null = null;
  private ws: WebSocket | null = null;
  private channelName = 'bazaar_3d_sync_v1';
  private clientId = `cli_${Math.random().toString(36).slice(2, 10)}`;
  private lastMoveSentAt = 0;
  private wsRetryCount = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private initialized = false;

  private setupReconnect() {
    if (useSocialStore.getState().roomId && this.wsRetryCount < 2) {
      this.wsRetryCount += 1;
      if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
      this.reconnectTimer = setTimeout(() => this.connectWebSocket(), 3000);
    }
  }

  init() {
    if (typeof window === 'undefined' || this.initialized) return;
    this.initialized = true;

    // 1. Same-browser multi-tab fallback
    if ('BroadcastChannel' in window) {
      this.channel = new BroadcastChannel(this.channelName);
      this.channel.onmessage = (event) => this.handleIncoming(event.data);
    }
    // Note: WebSocket is only connected when joining a Shop Together room
  }

  private getWsUrl(): string | null {
    const customUrl = (import.meta as any).env?.VITE_SYNC_WS_URL;
    if (customUrl) return customUrl;

    const host = window.location.hostname || 'localhost';
    const isLocalLan =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('192.168.') ||
      host.startsWith('10.') ||
      host.endsWith('.local');

    if (isLocalLan) {
      return `ws://${host}:8086`;
    }

    // On hosted HTTPS (e.g. Cloudflare Workers), use standard port 443 (/ws?room=...) — never :8086
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const roomId = useSocialStore.getState().roomId || 'default';
    return `${protocol}//${host}/ws?room=${encodeURIComponent(roomId)}`;
  }

  private connectWebSocket() {
    if (typeof window === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const wsUrl = this.getWsUrl();
    if (!wsUrl) return;

    try {
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      ws.onopen = () => {
        this.wsRetryCount = 0;
        useSocialStore.getState().setLiveConnected(true);
        const { roomId, userName } = useSocialStore.getState();
        if (roomId) {
          this.sendRaw({
            type: 'PARTNER_JOIN',
            roomId,
            clientId: this.clientId,
            senderName: userName,
          });
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleIncoming(data);
        } catch {
          // ignore malformed payload
        }
      };

      ws.onclose = () => {
        useSocialStore.getState().setLiveConnected(false);
        this.ws = null;
        this.setupReconnect();
      };

      ws.onerror = () => {
        // Handled by onclose fallback
      };
    } catch {
      useSocialStore.getState().setLiveConnected(false);
    }
  }

  private sendRaw(msg: SyncMessage) {
    const { roomId } = useSocialStore.getState();
    const payload: SyncMessage = { ...msg, roomId: msg.roomId || roomId || undefined, clientId: this.clientId };

    if (this.channel) {
      try {
        this.channel.postMessage(payload);
      } catch {
        // ignore
      }
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(payload));
      } catch {
        // ignore
      }
    }
  }

  private handleIncoming(data: SyncMessage) {
    if (!data || !data.type || data.clientId === this.clientId) return;

    const socialStore = useSocialStore.getState();
    const cartStore = useCartStore.getState();

    // Ignore messages from other rooms
    if (data.roomId && socialStore.roomId && data.roomId !== socialStore.roomId) return;

    if (data.type === 'PARTNER_JOIN') {
      if (socialStore.roomId) {
        socialStore.setLivePartner(data.senderName || 'Friend', true);
      }
    } else if (data.type === 'PARTNER_LEAVE') {
      if (socialStore.roomId) {
        socialStore.setLivePartner(data.senderName || 'Friend', false);
      }
    } else if (data.type === 'PARTNER_MOVE' && data.position) {
      if (socialStore.roomId) {
        if (!socialStore.partnerJoinedLive) {
          socialStore.setLivePartner(data.senderName || 'Friend', true);
        }
        socialStore.updatePartnerPosition(data.position, data.rotation || 0);
      }
    } else if (data.type === 'CART_ADD' && data.productId) {
      if (socialStore.roomId) {
        cartStore.applyRemoteCartAdd(data.productId, data.senderName || 'Partner');
      }
    } else if (data.type === 'CART_UPDATE_QTY' && data.productId && typeof data.delta === 'number') {
      if (socialStore.roomId) {
        cartStore.applyRemoteUpdateQty(data.productId, data.delta);
      }
    } else if (data.type === 'CART_REMOVE' && data.productId) {
      if (socialStore.roomId) {
        cartStore.applyRemoteRemove(data.productId);
      }
    } else if (data.type === 'PARTNER_PING' && data.emoji) {
      if (socialStore.roomId) {
        socialStore.sendPing(data.emoji);
      }
    }
  }

  joinRoom(roomId: string, senderName: string) {
    this.init();
    this.connectWebSocket();
    this.sendRaw({
      type: 'PARTNER_JOIN',
      roomId,
      clientId: this.clientId,
      senderName,
    });
  }

  leaveRoom(roomId: string, senderName: string) {
    this.sendRaw({
      type: 'PARTNER_LEAVE',
      roomId,
      clientId: this.clientId,
      senderName,
    });
  }

  broadcastMove(position: [number, number, number], rotation: number) {
    const { roomId, userName } = useSocialStore.getState();
    if (!roomId) return;

    const now = performance.now();
    if (now - this.lastMoveSentAt < 50) return; // 20 Hz throttle
    this.lastMoveSentAt = now;

    this.sendRaw({
      type: 'PARTNER_MOVE',
      roomId,
      clientId: this.clientId,
      senderName: userName,
      position,
      rotation,
    });
  }

  broadcastCartAdd(productId: string, senderName: string) {
    const { roomId } = useSocialStore.getState();
    if (!roomId) return;
    this.sendRaw({
      type: 'CART_ADD',
      roomId,
      clientId: this.clientId,
      productId,
      qty: 1,
      senderName,
    });
  }

  broadcastUpdateQty(productId: string, delta: number) {
    const { roomId } = useSocialStore.getState();
    if (!roomId) return;
    this.sendRaw({
      type: 'CART_UPDATE_QTY',
      roomId,
      clientId: this.clientId,
      productId,
      delta,
    });
  }

  broadcastRemove(productId: string) {
    const { roomId } = useSocialStore.getState();
    if (!roomId) return;
    this.sendRaw({
      type: 'CART_REMOVE',
      roomId,
      clientId: this.clientId,
      productId,
    });
  }

  broadcastPing(emoji: string) {
    const { roomId, userName } = useSocialStore.getState();
    if (!roomId) return;
    this.sendRaw({
      type: 'PARTNER_PING',
      roomId,
      clientId: this.clientId,
      senderName: userName,
      emoji,
    });
  }
}

export const liveSync = new LiveStoreSync();
