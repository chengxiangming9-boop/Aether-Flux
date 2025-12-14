import React from 'react';
import FluxCanvas from './components/FluxCanvas';
import Overlay from './components/Overlay';

const App: React.FC = () => {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black selection:bg-cyan-500 selection:text-white">
      {/* Background Visualizer */}
      <FluxCanvas />
      
      {/* Foreground Aesthetics */}
      <Overlay />
      
      {/* Grain Texture Overlay for Film Look */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none z-20 mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          transform: 'scale(1)',
        }}
      />
    </div>
  );
};

export default App;