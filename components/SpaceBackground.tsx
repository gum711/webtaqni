import React, { useEffect, useRef } from 'react';
import { STAR_COUNT } from '../constants';

interface Star {
  x: number;
  y: number;
  z: number; // Depth factor (0 to 1)
  size: number;
  color: string;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
}

interface ShootingStar {
  x: number;
  y: number;
  len: number;
  speed: number;
  size: number;
  waitTime: number;
  active: boolean;
  dx: number;
  dy: number;
}

const STAR_COLORS = ['#FFFFFF', '#FFFFFF', '#F0F8FF', '#E0FFFF', '#FFFAFA', '#FFE4E1']; // White, AliceBlue, Azure, Snow, MistyRose

const SpaceBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let scrollY = window.scrollY;
    
    // Arrays to hold our entities
    let stars: Star[] = [];
    let shootingStar: ShootingStar | null = null;
    let animationFrameId: number;

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    window.addEventListener('scroll', handleScroll);

    // Initialize regular stars
    const initStars = () => {
      stars = [];
      for (let i = 0; i < STAR_COUNT; i++) {
        const z = Math.random();
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          z: z,
          size: z > 0.8 ? Math.random() * 2 + 1.5 : Math.random() * 1.5 + 0.5, // Closer stars are bigger
          color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
          alpha: Math.random(),
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: Math.random() * 0.02 + 0.005,
        });
      }
    };

    // Initialize or Reset Shooting Star
    const resetShootingStar = (): ShootingStar => {
      const startX = Math.random() * width;
      const startY = Math.random() * (height / 2); // Start mostly in top half
      const angle = 45 * (Math.PI / 180); // 45 degrees
      const speed = Math.random() * 10 + 5;
      
      return {
        x: startX,
        y: startY,
        len: Math.random() * 80 + 10,
        speed: speed,
        size: Math.random() * 1 + 0.1,
        waitTime: new Date().getTime() + Math.random() * 3000 + 1000, // Wait 1-4 seconds before appearing
        active: false,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
      };
    };

    shootingStar = resetShootingStar();

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      initStars();
    };

    const draw = () => {
      // 1. Clear & Background Gradient
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);
      
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#020010');   // Almost black (Deep Space)
      gradient.addColorStop(0.4, '#050714'); // Dark
      gradient.addColorStop(1, '#0e1c36');   // Navy hint at bottom

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw Stars
      stars.forEach((star) => {
        // Update twinkling
        star.twinklePhase += star.twinkleSpeed;
        const twinkleVal = Math.sin(star.twinklePhase);
        // Map sin (-1 to 1) to opacity range (0.3 to 1)
        const opacity = 0.3 + ((twinkleVal + 1) / 2) * 0.7;

        // Parallax Movement based on Scroll
        // Deeper stars (low z) move slower than closer stars (high z)
        const parallaxY = scrollY * 0.2 * star.z;
        
        // Continuous upward drift
        star.y -= 0.1 * star.z;
        
        let displayY = (star.y - parallaxY) % height;
        if (displayY < 0) displayY += height;

        ctx.beginPath();
        ctx.arc(star.x, displayY, star.size, 0, Math.PI * 2);
        
        // Glow effect for larger stars
        if (star.z > 0.8) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = star.color;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.fillStyle = star.color;
        ctx.globalAlpha = opacity;
        ctx.fill();
        ctx.globalAlpha = 1.0;
        ctx.shadowBlur = 0; // Reset
      });

      // 3. Draw Shooting Star
      if (shootingStar) {
        const now = new Date().getTime();
        
        if (!shootingStar.active && now > shootingStar.waitTime) {
          shootingStar.active = true;
        }

        if (shootingStar.active) {
          shootingStar.x -= shootingStar.dx;
          shootingStar.y += shootingStar.dy;

          // Draw trail
          const tailX = shootingStar.x + shootingStar.dx * 5;
          const tailY = shootingStar.y - shootingStar.dy * 5;

          const grad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tailX, tailY);
          grad.addColorStop(0, "rgba(255, 255, 255, 1)");
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");

          ctx.beginPath();
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          // Reset if out of bounds
          if (shootingStar.x < 0 || shootingStar.y > height) {
            shootingStar = resetShootingStar();
          }
        }
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    draw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};

export default SpaceBackground;