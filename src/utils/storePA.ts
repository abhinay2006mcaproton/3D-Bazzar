// Indian Supermarket P.A. Voice Synthesizer & Mall Audio Announcements

import { soundFX } from './soundFX';

const ANNOUNCEMENTS = [
  "Attention shoppers, welcome to Bazaar 3D Mega Mart! Special festive discounts on Daily Staples and Atta on Floor G.",
  "Looking for ethnic sarees, kurtis or men's kurta pajamas? Visit our Fashion Department on Floor 1.",
  "Check out the Kids and Toy zone on Floor 2 for educational board games and remote control cars.",
  "Flash deal at the Electronics Island on Floor 3: Flat 20% cashback on wireless audio and smartwatches!",
  "Take advantage of free home delivery on all supermarket baskets placed today.",
  "Please keep children close and watch your step while using the escalators.",
  "Fresh batch of warm bakery items and daily breads just arrived in Aisle 4."
];

class StorePublicAddress {
  private synth: SpeechSynthesis | null = null;
  private intervalTimer: any = null;
  public isAnnouncing = false;

  init() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  // Speak a custom announcement with polite supermarket two-tone chime
  async announce(text?: string) {
    if (!this.synth) this.init();
    if (!this.synth) return;

    const message = text || ANNOUNCEMENTS[Math.floor(Math.random() * ANNOUNCEMENTS.length)];

    try {
      this.synth.cancel(); // Clear any ongoing speech
      await soundFX.playPAChime(); // Play the warm retail chime first

      const utterance = new SpeechSynthesisUtterance(message);
      utterance.rate = 0.95; // Friendly cadence
      utterance.pitch = 1.05;

      // Try selecting an Indian English voice if available
      const voices = this.synth.getVoices();
      const inVoice = voices.find((v) => v.lang.includes('en-IN') || v.name.includes('India'));
      if (inVoice) {
        utterance.voice = inVoice;
      }

      this.isAnnouncing = true;
      utterance.onend = () => {
        this.isAnnouncing = false;
      };

      this.synth.speak(utterance);
    } catch {
      // SpeechSynthesis may require user gesture on some browsers
    }
  }

  startPeriodicAnnouncements() {
    if (this.intervalTimer) return;
    // Play announcement every 2.5 minutes
    this.intervalTimer = setInterval(() => {
      this.announce();
    }, 150000);
  }

  stop() {
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }
    this.synth?.cancel();
  }
}

export const storePA = new StorePublicAddress();
