import React, { useEffect, useState } from 'react';

const Overlay: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Fade in text after a short delay
    const timer = setTimeout(() => setVisible(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-12">
      {/* Top Left: Title */}
      <div 
        className={`transition-opacity duration-[3000ms] ease-out ${visible ? 'opacity-80' : 'opacity-0'}`}
      >
        <h1 className="font-['Cinzel'] text-4xl text-white tracking-[0.2em] font-light drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
          AETHER FLUX
        </h1>
        <div className="h-[1px] w-24 bg-gradient-to-r from-cyan-400 to-transparent mt-4 opacity-50" />
      </div>

      {/* Center: Subtle Abstract Message */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-[5000ms] delay-1000 ${visible ? 'opacity-30' : 'opacity-0'}`}>
         <div className="text-white font-['Inter'] tracking-[0.5em] text-xs text-center">
            INTERACTIVE FLUX FIELD // 084
         </div>
      </div>

      {/* Bottom Right: Status/Credits */}
      <div className={`flex flex-col items-end transition-opacity duration-[3000ms] delay-500 ease-out ${visible ? 'opacity-60' : 'opacity-0'}`}>
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_cyan]"></span>
          <span className="font-['Inter'] text-xs text-cyan-100 tracking-widest uppercase">
            Systems Online
          </span>
        </div>
        <p className="font-['Inter'] text-[10px] text-slate-400 mt-2 tracking-wide text-right">
          MOVE CURSOR TO DISRUPT FIELD
        </p>
      </div>

      {/* Vignette Overlay for cinematic depth */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)] pointer-events-none" />
    </div>
  );
};

export default Overlay;