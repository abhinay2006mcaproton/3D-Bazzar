// BroadcastChannel-based real-time synchronizer for multi-tab / local network testing
import { useCartStore } from '../store/cartStore';
import { useSocialStore } from '../store/socialStore';

export class LiveStoreSync {
  private channel: BroadcastChannel | null = null;
  private channelName = 'bazaar_3d_sync_v1';

  init() {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;

    this.channel = new BroadcastChannel(this.channelName);

    this.channel.onmessage = (event) => {
      const data = event.data;
      if (!data || !data.type) return;

      const socialStore = useSocialStore.getState();
      const cartStore = useCartStore.getState();

      if (data.type === 'PARTNER_JOIN') {
        if (!socialStore.partner) {
          socialStore.joinRoom(data.roomId, data.senderName);
        }
      } else if (data.type === 'PARTNER_MOVE') {
        if (socialStore.roomId) {
          socialStore.updatePartnerPosition(data.position, data.rotation);
        }
      } else if (data.type === 'CART_ADD') {
        // Sync item added by peer tab
        const existing = cartStore.items.find((i) => i.productId === data.productId);
        if (!existing) {
          useCartStore.setState({
            items: [...cartStore.items, { productId: data.productId, qty: data.qty || 1, addedBy: data.senderName }]
          });
        }
      } else if (data.type === 'PARTNER_PING') {
        socialStore.sendPing(data.emoji);
      }
    };
  }

  broadcastMove(position: [number, number, number], rotation: number) {
    if (!this.channel) return;
    this.channel.postMessage({
      type: 'PARTNER_MOVE',
      position,
      rotation
    });
  }

  broadcastCartAdd(productId: string, senderName: string) {
    if (!this.channel) return;
    this.channel.postMessage({
      type: 'CART_ADD',
      productId,
      qty: 1,
      senderName
    });
  }

  broadcastPing(emoji: string) {
    if (!this.channel) return;
    this.channel.postMessage({
      type: 'PARTNER_PING',
      emoji
    });
  }
}

export const liveSync = new LiveStoreSync();
