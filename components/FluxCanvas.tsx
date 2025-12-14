import React, { useRef, useEffect } from 'react';
import { noise2D } from '../utils/noise';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  history: { x: number; y: number }[];
  hue: number;
  life: number;
  maxLife: number;
  size: number;
  baseHue: number;
}

const FluxCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let time = 0;
    
    // Interaction State
    const mouse = { x: -9999, y: -9999, active: false };

    // Configuration
    const particleCount = 2500; // Increased for density
    const noiseScale = 0.0025; // Slightly larger patterns
    const baseSpeed = 1.0;
    const maxSpeed = 8.0; // Maximum speed under interaction
    const trailLength = 12; // Slightly shorter for sharper look
    const interactionRadius = 250;
    const interactionForce = 0.8;
    
    // Resize handler
    const handleResize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = width;
      canvas.height = height;
      initParticles();
    };

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push(createParticle());
      }
    };

    const createParticle = (resetX?: number, resetY?: number): Particle => {
      const baseHue = Math.random() * 40 + 210; // Blue to Purple range
      return {
        x: resetX ?? Math.random() * width,
        y: resetY ?? Math.random() * height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        history: [],
        baseHue: baseHue,
        hue: baseHue,
        life: 0,
        maxLife: Math.random() * 200 + 150,
        size: Math.random() * 1.8 + 0.5,
      };
    };

    // Interaction Handlers
    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches[0];
      mouse.x = touch.clientX - rect.left;
      mouse.y = touch.clientY - rect.top;
      mouse.active = true;
    };
    
    const onMouseLeave = () => {
        mouse.active = false;
        mouse.x = -9999;
        mouse.y = -9999;
    }

    const animate = () => {
      if (!ctx) return;

      // Trail effect - fade out previous frame
      // Using a slightly lower opacity for longer, smoother trails
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(2, 2, 5, 0.12)'; 
      ctx.fillRect(0, 0, width, height);

      // Additive blending for neon glow
      ctx.globalCompositeOperation = 'lighter';
      
      time += 0.003;
      // Global slow hue shift for variety
      const globalHueShift = Math.sin(time * 0.5) * 20;

      particles.forEach((p, index) => {
        // 1. Base Flow Field (Perlin Noise)
        const angle = noise2D(p.x * noiseScale, p.y * noiseScale + time * 0.5) * Math.PI * 4;
        
        // Desired velocity based on noise
        const targetVx = Math.cos(angle) * baseSpeed;
        const targetVy = Math.sin(angle) * baseSpeed;

        // Apply noise force gently
        p.vx += (targetVx - p.vx) * 0.1;
        p.vy += (targetVy - p.vy) * 0.1;

        // 2. Interaction (Mouse/Touch repulsion)
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distSq = dx * dx + dy * dy;
          
          if (distSq < interactionRadius * interactionRadius) {
            const dist = Math.sqrt(distSq);
            const force = (interactionRadius - dist) / interactionRadius;
            
            // Repulsion vector
            const fx = (dx / dist) * force * interactionForce;
            const fy = (dy / dist) * force * interactionForce;

            p.vx += fx;
            p.vy += fy;
          }
        }

        // 3. Physics Limits & Friction
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > maxSpeed) {
            const scale = maxSpeed / speed;
            p.vx *= scale;
            p.vy *= scale;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.life++;

        // History Management
        p.history.push({ x: p.x, y: p.y });
        if (p.history.length > trailLength) {
          p.history.shift();
        }

        // Drawing
        if (p.history.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.history[0].x, p.history[0].y);
          // Quadratic bezier for smoother curves
          for (let i = 1; i < p.history.length - 1; i++) {
             const xc = (p.history[i].x + p.history[i + 1].x) / 2;
             const yc = (p.history[i].y + p.history[i + 1].y) / 2;
             ctx.quadraticCurveTo(p.history[i].x, p.history[i].y, xc, yc);
          }
           // Connect last point
          ctx.lineTo(p.history[p.history.length-1].x, p.history[p.history.length-1].y);
          
          // Dynamic Coloring based on Velocity
          // Faster particles = Brighter & Shifted towards Cyan/White
          const velocityFactor = Math.min(speed / (maxSpeed * 0.6), 1); // 0 to 1
          
          const hue = (p.baseHue + globalHueShift - (velocityFactor * 30)) % 360; 
          const saturation = 70 + velocityFactor * 30; // 70% -> 100%
          const lightness = 50 + velocityFactor * 40; // 50% -> 90%
          const opacity = (1 - (p.life / p.maxLife)) * (0.3 + velocityFactor * 0.7);
          
          ctx.strokeStyle = `hsla(${hue}, ${saturation}%, ${lightness}%, ${opacity})`;
          ctx.lineWidth = p.size * (1 + velocityFactor); // Expand slightly when fast
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        // Reset
        const isOutOfBounds = p.x < -50 || p.x > width + 50 || p.y < -50 || p.y > height + 50;
        const isDead = p.life > p.maxLife;

        if (isOutOfBounds || isDead) {
          particles[index] = createParticle(
            Math.random() * width, 
            Math.random() * height
          );
        }
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    // Initial setup
    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchmove', onTouchMove);
    window.addEventListener('touchend', onMouseLeave);
    
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onMouseLeave);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full bg-[#020205] cursor-crosshair">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};

export default FluxCanvas;