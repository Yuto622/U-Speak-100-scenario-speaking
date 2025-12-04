import React, { useState, useEffect } from 'react';

interface GlassCubeProps {
  onExplode: () => void;
}

const GlassCube: React.FC<GlassCubeProps> = ({ onExplode }) => {
  const [isExploding, setIsExploding] = useState(false);

  const handleClick = () => {
    setIsExploding(true);
    setTimeout(() => {
      onExplode();
    }, 800); // Wait for explosion animation
  };

  return (
    <div className="relative w-full h-full flex items-center justify-content-center flex-col">
       <div className={`scene ${isExploding ? 'explode' : ''}`} onClick={handleClick}>
        <div className="cube">
          <div className="cube-face front">U</div>
          <div className="cube-face back">SPEAK</div>
          <div className="cube-face right">AI</div>
          <div className="cube-face left">FUTURE</div>
          <div className="cube-face top"></div>
          <div className="cube-face bottom"></div>
        </div>
      </div>
      
      {!isExploding && (
        <div className="mt-24 text-center animate-pulse">
           <p className="text-cyan-400 font-orbitron tracking-widest text-sm">CLICK THE CUBE TO INITIALIZE</p>
        </div>
      )}
    </div>
  );
};

export default GlassCube;
