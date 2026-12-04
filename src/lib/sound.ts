"use client";

/**
 * Lightweight Web Audio API sound effects for Cấp 1 celebratory feedback
 * (zero external assets required).
 */
export function playChime(type: "success" | "wrong" | "complete") {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    const notes =
      type === "success"
        ? [523.25, 659.25] // C5 -> E5
        : type === "complete"
          ? [523.25, 659.25, 783.99, 1046.5] // C5 -> E5 -> G5 -> C6
          : [311.13, 277.18]; // gentle low tone

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === "wrong" ? "triangle" : "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.1;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  } catch {
    // Ignore audio context restriction errors
  }
}
