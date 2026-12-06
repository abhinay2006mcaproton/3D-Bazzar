import React, { useState } from 'react';
import { Search, ShoppingCart, Eye, MapPin, Volume2, VolumeX, Sparkles, Sun, Moon, Mic, Bell, Compass } from 'lucide-react';
import productsData from '../../data/products.json';
import layoutDataRaw from '../../data/store-layout.json';
import type { Product, StoreLayout } from '../../types/store';
import { useCartStore } from '../../store/cartStore';
import { useCameraStore } from '../../store/cameraStore';
import { useThemeStore } from '../../store/themeStore';
import { useInteractionStore } from '../../store/interactionStore';
import { formatINR } from '../../utils/format';
import { storePA } from '../../utils/storePA';

const products = productsData as Product[];
const layout = layoutDataRaw as StoreLayout;

export const TopBar: React.FC = () => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const itemCount = useCartStore((s) => s.getItemCount());
  const totalPrice = useCartStore((s) => s.getTotalPrice());
  const setIsOpen = useCartStore((s) => s.setIsOpen);

  const currentTheme = useThemeStore((s) => s.currentTheme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const quality = useThemeStore((s) => s.quality);
  const toggleQuality = useThemeStore((s) => s.toggleQuality);
  const ambiencePlaying = useThemeStore((s) => s.ambiencePlaying);
  const toggleAmbience = useThemeStore((s) => s.toggleAmbience);

  const mouseLookMode = useInteractionStore((s) => s.mouseLookMode);
  const toggleMouseLookMode = useInteractionStore((s) => s.toggleMouseLookMode);
  const releasePointerLock = useInteractionStore((s) => s.releasePointerLock);

  const {
    viewMode,
    toggleViewMode,
    selectRack,
    setHighlightedProductId
  } = useCameraStore();

  // Voice Search Handler ("Bolo aur Paao")
  const handleVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice search is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      setShowDropdown(true);
    };

    recognition.start();
  };

  const filteredProducts = query.trim()
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(query.toLowerCase()) ||
            p.category.toLowerCase().includes(query.toLowerCase()) ||
            p.tags?.some((t) => t.toLowerCase().includes(query.toLowerCase()))
        )
        .slice(0, 6)
    : [];

  const handleSelectProduct = (product: Product) => {
    setShowDropdown(false);
    setQuery('');
    setHighlightedProductId(product.id);

    // Find rack containing this product
    const foundRack = layout.racks.find((r) =>
      r.shelves.some((s) => s.productIds.includes(product.id))
    );

    if (foundRack) {
      // Find shelf index
      const shelfIdx = foundRack.shelves.findIndex((s) =>
        s.productIds.includes(product.id)
      );
      selectRack(foundRack, Math.max(shelfIdx, 0));
    }
  };

  return (
    <header className="absolute top-0 left-0 right-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-700/60 px-4 py-2.5 flex items-center justify-between shadow-lg">
      {/* Brand logo & tagline */}
      <div className="flex items-center gap-3">
        <div className="bg-emerald-500 text-slate-950 font-black px-2.5 py-1 rounded-lg text-lg tracking-wider flex items-center gap-1.5 shadow">
          <span className="text-xl">🛒</span>
          <span>BAZAAR 3D</span>
        </div>
        <span className="hidden md:inline-block text-xs font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-700/50 px-2 py-0.5 rounded-full">
          Supermarket Experience
        </span>
      </div>

      {/* Search Bar with Autocomplete & Walk Me There */}
      <div className="relative flex-1 max-w-lg mx-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => {
              releasePointerLock();
              setShowDropdown(true);
            }}
            placeholder="Search atta, dal, biscuits, shampoo... ('Walk Me There')"
            className="w-full bg-slate-800/90 text-sm text-slate-100 placeholder-slate-400 pl-9 pr-10 py-2 rounded-full border border-slate-600 focus:outline-none focus:border-emerald-500 transition-all shadow-inner"
          />
          <button
            onClick={handleVoiceSearch}
            title="Voice Search (Speak to Find)"
            className={`absolute right-2.5 top-2 p-1 rounded-full transition ${
              isListening ? 'bg-rose-500 text-white animate-pulse' : 'text-slate-400 hover:text-emerald-400'
            }`}
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>

        {/* Dropdown Suggestions */}
        {showDropdown && filteredProducts.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-slate-800/95 border border-slate-700 rounded-xl shadow-2xl overflow-hidden divide-y divide-slate-700/60 z-50">
            {filteredProducts.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSelectProduct(p)}
                className="w-full px-3.5 py-2.5 text-left flex items-center justify-between hover:bg-slate-700/80 transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{ backgroundColor: p.imageColor }}
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-200 group-hover:text-emerald-400">
                      {p.name}
                    </div>
                    <div className="text-xs text-slate-400">
                      {p.category} • {p.weight}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-emerald-400">
                    {formatINR(p.price)}
                  </span>
                  <span className="text-xs bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 px-2 py-1 rounded-md flex items-center gap-1 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
                    <MapPin className="w-3 h-3" /> Walk
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Action buttons (PA Announcement + Theme + Ambience + Classic view toggle + Cart) */}
      <div className="flex items-center gap-2">
        {/* Mall P.A. Announcement trigger */}
        <button
          onClick={() => storePA.announce()}
          title="Play Mall Announcement"
          className="p-2 rounded-lg text-slate-300 hover:text-white bg-slate-800 border border-slate-700 transition"
        >
          <Bell className="w-4 h-4 text-amber-400" />
        </button>

        {/* Mouse Look Mode Toggle: Drag (Default) / Locked (Optional) */}
        <button
          onClick={toggleMouseLookMode}
          title="Toggle Mouse Look Mode: Drag (default) or Locked (Press L)"
          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
            mouseLookMode === 'locked'
              ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/50'
              : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span className="hidden md:inline">
            Mouse look: {mouseLookMode === 'drag' ? 'Drag' : 'Locked'}
          </span>
        </button>

        {/* 1st Person / 3rd Person Camera Toggle */}
        <button
          onClick={() => useCameraStore.getState().togglePerspective()}
          title="Switch between 1st Person (Push Trolley Directly) and 3rd Person Avatar"
          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition flex items-center gap-1.5 ${
            useCameraStore((s) => s.perspective) === 'first_person'
              ? 'bg-blue-600/40 text-blue-300 border-blue-500/60'
              : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
          }`}
        >
          <Eye className="w-3.5 h-3.5 text-blue-400" />
          <span className="hidden md:inline">
            {useCameraStore((s) => s.perspective) === 'first_person' ? '1st Person View' : '3rd Person View'}
          </span>
        </button>

        {/* Ambience audio toggle */}
        <button
          onClick={toggleAmbience}
          title={ambiencePlaying ? 'Mute Store Ambience' : 'Play Supermarket Ambient Sound'}
          className="p-2 rounded-lg text-slate-300 hover:text-white bg-slate-800 border border-slate-700 transition"
        >
          {ambiencePlaying ? (
            <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
          ) : (
            <VolumeX className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {/* Theme mode switcher */}
        <div className="hidden sm:flex items-center bg-slate-800 border border-slate-700 rounded-lg p-0.5 text-xs">
          <button
            onClick={() => setTheme('modern')}
            title="Modern Store Lighting"
            className={`p-1.5 rounded-md transition ${
              currentTheme === 'modern' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setTheme('festive')}
            title="Festive Indian Diwali Warm Glow"
            className={`p-1.5 rounded-md transition ${
              currentTheme === 'festive' ? 'bg-amber-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setTheme('night')}
            title="Cozy Late Night Supermarket"
            className={`p-1.5 rounded-md transition ${
              currentTheme === 'night' ? 'bg-indigo-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quality Mode Toggle (High / Medium / Low) */}
        <button
          onClick={toggleQuality}
          title={`Rendering Quality: ${quality.toUpperCase()} (Click to cycle Low / Medium / High)`}
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700 transition cursor-pointer"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              quality === 'high' ? 'bg-emerald-400' : quality === 'medium' ? 'bg-amber-400' : 'bg-slate-500'
            }`}
          />
          <span>
            Quality: {quality === 'high' ? 'High' : quality === 'medium' ? 'Medium' : 'Low'}
          </span>
        </button>

        <button
          onClick={toggleViewMode}
          title="Toggle 2D / 3D Grid"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-600 transition"
        >
          <Eye className="w-4 h-4 text-emerald-400" />
          <span>{viewMode === '3d' ? 'Classic 2D' : '3D Store'}</span>
        </button>

        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 px-3.5 py-2 rounded-xl font-bold text-sm shadow-md transition transform active:scale-95"
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-rose-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-black animate-pulse">
                {itemCount}
              </span>
            )}
          </div>
          <span className="hidden sm:inline">{formatINR(totalPrice)}</span>
        </button>
      </div>
    </header>
  );
};
