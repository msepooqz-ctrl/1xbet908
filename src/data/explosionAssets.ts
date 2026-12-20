// Authentic 18-frame explosion sequence extracted at 14fps from the reference recording
export const EXPLOSION_FPS = 14;

export const EXPLOSION_FRAMES: readonly string[] = Array.from(
  { length: 18 },
  (_, idx) => `/assets/aistudio/crash/boom/frame_${String(idx).padStart(2, '0')}.png`
);
