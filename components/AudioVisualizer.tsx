import React, { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  analyser: AnalyserNode | null;
  isActive: boolean;
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ analyser, isActive }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resize = () => {
        canvas.width = canvas.parentElement?.clientWidth || 300;
        canvas.height = canvas.parentElement?.clientHeight || 100;
    };
    resize();
    window.addEventListener('resize', resize);

    const dataArray = new Uint8Array(analyser ? analyser.frequencyBinCount : 0);

    const draw = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isActive && analyser) {
        analyser.getByteFrequencyData(dataArray);
      }

      const barWidth = (canvas.width / dataArray.length) * 2.5;
      let barHeight;
      let x = 0;

      // Draw center line
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      for (let i = 0; i < dataArray.length; i++) {
        barHeight = isActive ? dataArray[i] / 2 : 2; // Default low hum
        
        // Dynamic coloring
        const gradient = ctx.createLinearGradient(0, canvas.height/2 - barHeight, 0, canvas.height/2 + barHeight);
        gradient.addColorStop(0, 'rgba(0, 255, 255, 0)');
        gradient.addColorStop(0.5, 'rgba(0, 255, 255, 0.8)');
        gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');

        ctx.fillStyle = gradient;
        
        // Mirror effect
        ctx.fillRect(x, (canvas.height / 2) - barHeight, barWidth, barHeight * 2);

        x += barWidth + 1;
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [analyser, isActive]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
};

export default AudioVisualizer;
