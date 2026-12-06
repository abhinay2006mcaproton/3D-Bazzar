import React, { useState, useEffect } from 'react';
import { HelpCircle, X, ChevronRight } from 'lucide-react';
import { useInteractionStore } from '../../store/interactionStore';

export const TutorialModal: React.FC = () => {
  const [step, setStep] = useState(0);
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (isOpen) {
      useInteractionStore.getState().releasePointerLock();
    }
  }, [isOpen]);

  const steps = [
    {
      title: '1. Walk Through The Supermarket',
      desc: 'Use W A S D or Arrow keys to walk. Drag with your mouse or finger to look around. On mobile, use the on-screen joystick.',
      icon: '🛒'
    },
    {
      title: '2. Tap Racks to Zoom & Inspect',
      desc: 'Walk up to any grocery rack and tap it to enter shelf view. You can inspect products, prices, and brands up close.',
      icon: '🔍'
    },
    {
      title: '3. Add to Trolley & Search',
      desc: "Tap the '+' button on any product to drop it into your trolley. Use the top search bar to find an item and let the camera 'Walk You There'.",
      icon: '⚡'
    }
  ];

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="absolute bottom-5 right-5 z-30 bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700 p-2.5 rounded-full shadow-lg transition flex items-center gap-1.5 text-xs font-semibold"
      >
        <HelpCircle className="w-4 h-4 text-emerald-400" />
        <span className="hidden sm:inline">Store Guide</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-slate-100 relative">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-4xl mb-3 text-center">{steps[step].icon}</div>

        <h3 className="text-base font-bold text-center text-slate-100">
          {steps[step].title}
        </h3>

        <p className="text-xs text-slate-300 text-center mt-2 leading-relaxed">
          {steps[step].desc}
        </p>

        {/* Step dots */}
        <div className="flex justify-center gap-1.5 my-4">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all ${
                i === step ? 'w-5 bg-emerald-400' : 'bg-slate-700'
              }`}
            />
          ))}
        </div>

        <div className="flex gap-2 mt-2">
          {step < steps.length - 1 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 shadow"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => setIsOpen(false)}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 rounded-xl text-xs shadow"
            >
              Start Shopping!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
