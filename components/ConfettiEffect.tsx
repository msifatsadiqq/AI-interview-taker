"use client";
import { useEffect } from "react";
import confetti from "canvas-confetti";

interface ConfettiEffectProps {
  score: number;
}

export const ConfettiEffect = ({ score }: ConfettiEffectProps) => {
  useEffect(() => {
    if (score >= 80) {
      // High score celebration
      const duration = 3000;
      const end = Date.now() + duration;

      const colors = ["#10b981", "#34d399", "#6ee7b7"];

      (function frame() {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors,
        });
        
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors,
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      })();
    } else if (score >= 60) {
      // Good score - single burst
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#f59e0b", "#fbbf24", "#fcd34d"],
      });
    }
  }, [score]);

  return null;
};
