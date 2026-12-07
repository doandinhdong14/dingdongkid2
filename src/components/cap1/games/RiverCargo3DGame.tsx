"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./RiverCargo3DGame.module.css";

export interface RiverBoatItem {
  id: string;
  value: number;
  quantity: number;
  color: string;
  shade: string;
}

export const DEFAULT_RIVER_BOATS: RiverBoatItem[] = [
  { id: "A", value: 200, quantity: 2, color: "#ffae6d", shade: "#db7e3d" },
  { id: "B", value: 300, quantity: 3, color: "#8ee0a9", shade: "#55b375" },
  { id: "C", value: 200, quantity: 4, color: "#c4aef8", shade: "#9478d8" },
  { id: "D", value: 400, quantity: 2, color: "#ffa7c2", shade: "#dd7193" },
  { id: "E", value: 100, quantity: 5, color: "#ffda66", shade: "#dbab2c" },
  { id: "F", value: 300, quantity: 2, color: "#8bd8f5", shade: "#4ea9cf" },
];

type BoatPhase = "entering" | "ready" | "sailing" | "docked" | "leaving" | "won";

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export function RiverCargo3DGame({
  boats = DEFAULT_RIVER_BOATS,
  onComplete,
}: {
  boats?: RiverBoatItem[];
  onComplete?: (score: number) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [phase, setPhase] = useState<BoatPhase>("ready");
  const [soundOn, setSoundOn] = useState(true);
  const [answer, setAnswer] = useState("");
  const [inputWrong, setInputWrong] = useState(false);
  const [boatWrong, setBoatWrong] = useState(false);
  const [hintText, setHintText] = useState("");
  const [status, setStatus] = useState<{ text: string; type: "" | "ok" | "err" }>({
    text: "",
    type: "",
  });
  const [guideMsg, setGuideMsg] = useState("");
  const [countedCrates, setCountedCrates] = useState<number[]>([]);
  const [popCrate, setPopCrate] = useState<number | null>(null);
  const [showVictory, setShowVictory] = useState(false);

  const worldWrapRef = useRef<HTMLElement | null>(null);
  const worldStageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boatElRef = useRef<HTMLDivElement | null>(null);
  const answerInputRef = useRef<HTMLInputElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<number[]>([]);
  const completedNotifiedRef = useRef(false);

  // Mutable animation state for 60fps canvas + boat transform
  const animRef = useRef({
    sceneW: 1000,
    sceneH: 440,
    boatProgress: 0,
    enterProgress: 1,
    leaveProgress: 0,
    sailStartTime: 0,
    enterStartTime: 0,
    leaveStartTime: 0,
    camX: -0.35,
    ptrX: 0,
    ptrY: 0,
    smoothPtrX: 0,
    smoothPtrY: 0,
    phase: "ready" as BoatPhase,
    currentIndex: 0,
    completedCount: 0,
    reducedMotion: false,
    wakeParticles: [] as { x: number; y: number; r: number; vx: number; life: number }[],
    steamParticles: [] as { x: number; y: number; r: number; vx: number; vy: number; life: number }[],
    fireworkParticles: [] as { x: number; y: number; vx: number; vy: number; size: number; color: string; life: number }[],
    clouds: [
      { x: 0.12, y: 0.12, s: 1.1, v: 0.008 },
      { x: 0.42, y: 0.07, s: 0.85, v: 0.005 },
      { x: 0.74, y: 0.15, s: 1.25, v: 0.01 },
      { x: 0.92, y: 0.09, s: 0.75, v: 0.006 },
    ],
    gulls: [
      { x: 0.25, y: 0.19, p: 0, v: 0.018 },
      { x: 0.29, y: 0.21, p: 1.7, v: 0.017 },
      { x: 0.68, y: 0.16, p: 3.1, v: 0.021 },
    ],
    distantBoats: [
      { x: 0.35, v: 0.005, s: 0.7, c: "#ff9c7a" },
      { x: 0.67, v: -0.004, s: 0.55, c: "#ffe27a" },
    ],
    dolphin: { active: false, timer: 2.5, t: 0, x: 0.5 },
  });

  const wrongTriesRef = useRef(0);
  const boat = boats[currentIndex] ?? boats[0];

  const addTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const playTone = useCallback(
    (freq: number, duration = 0.12, type: OscillatorType = "sine", delay = 0, gainVal = 0.08) => {
      if (!soundOn) return;
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
        if (audioCtxRef.current.state === "suspended") {
          void audioCtxRef.current.resume();
        }
        const t = audioCtxRef.current.currentTime + delay;
        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(gainVal, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        osc.connect(gain);
        gain.connect(audioCtxRef.current.destination);
        osc.start(t);
        osc.stop(t + duration + 0.02);
      } catch {
        // ignore audio errors
      }
    },
    [soundOn]
  );

  const sfxTap = useCallback(() => playTone(520, 0.06, "triangle", 0, 0.06), [playTone]);
  const sfxWrong = useCallback(() => {
    playTone(240, 0.14, "sawtooth", 0, 0.05);
    playTone(190, 0.18, "sawtooth", 0.11, 0.05);
  }, [playTone]);
  const sfxSail = useCallback(() => {
    playTone(440, 0.1, "sine", 0, 0.07);
    playTone(554, 0.1, "sine", 0.08, 0.07);
    playTone(659, 0.16, "sine", 0.16, 0.08);
  }, [playTone]);
  const sfxDock = useCallback(() => {
    playTone(523, 0.1, "triangle", 0, 0.08);
    playTone(659, 0.1, "triangle", 0.09, 0.08);
    playTone(784, 0.22, "triangle", 0.18, 0.09);
  }, [playTone]);
  const sfxWin = useCallback(() => {
    [523, 659, 784, 1046].forEach((f, i) => playTone(f, 0.22, "triangle", i * 0.11, 0.09));
  }, [playTone]);

  const loadBoat = useCallback(
    (index: number) => {
      const b = boats[index];
      wrongTriesRef.current = 0;
      setCurrentIndex(index);
      setAnswer("");
      setInputWrong(false);
      setBoatWrong(false);
      setHintText("");
      setStatus({ text: "", type: "" });
      setCountedCrates([]);
      setGuideMsg(
        `Thuyền ${b.id} (${index + 1}/${boats.length}) chở ${b.quantity} thùng ${b.value}. Tính tổng để thuyền vượt vịnh biển nhé!`
      );

      const anim = animRef.current;
      anim.currentIndex = index;
      anim.boatProgress = 0;
      anim.leaveProgress = 0;
      if (!anim.reducedMotion) {
        anim.phase = "entering";
        anim.enterProgress = 0;
        anim.enterStartTime = performance.now();
        setPhase("entering");
      } else {
        anim.phase = "ready";
        anim.enterProgress = 1;
        setPhase("ready");
      }
    },
    [boats]
  );

  const resetGame = useCallback(() => {
    clearTimers();
    completedNotifiedRef.current = false;
    setShowVictory(false);
    setCompletedCount(0);
    const anim = animRef.current;
    anim.completedCount = 0;
    anim.wakeParticles = [];
    anim.fireworkParticles = [];
    anim.steamParticles = [];
    loadBoat(0);
  }, [clearTimers, loadBoat]);

  useEffect(() => {
    animRef.current.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resetGame();
    return () => {
      clearTimers();
    };
  }, [resetGame, clearTimers]);

  // 3D Canvas & Boat Animation Loop
  useEffect(() => {
    const wrap = worldWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, rect.width);
      const h = Math.max(260, rect.height);
      animRef.current.sceneW = w;
      animRef.current.sceneH = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const drawMountainRange = (
      baseY: number,
      peaks: { x: number; h: number }[],
      colorTop: string,
      colorBot: string,
      parallax: number,
      camOffset: number
    ) => {
      const { sceneW, sceneH, smoothPtrX } = animRef.current;
      const grad = ctx.createLinearGradient(0, baseY - 120, 0, baseY + 12);
      grad.addColorStop(0, colorTop);
      grad.addColorStop(1, colorBot);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-80, baseY + 20);
      const shift = camOffset * parallax + smoothPtrX * parallax * 0.3;
      for (let i = 0; i < peaks.length; i++) {
        const p = peaks[i];
        const px = p.x * sceneW + shift;
        const py = baseY - p.h * sceneH;
        const nx = i < peaks.length - 1 ? peaks[i + 1].x * sceneW + shift : sceneW + 120;
        const ny = i < peaks.length - 1 ? baseY - peaks[i + 1].h * sceneH : baseY;
        ctx.quadraticCurveTo(px, py, (px + nx) * 0.5, (py + ny) * 0.5);
      }
      ctx.lineTo(sceneW + 140, baseY + 20);
      ctx.closePath();
      ctx.fill();
    };

    const drawCloud = (cx: number, cy: number, scale: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.fillStyle = "rgba(208, 236, 255, 0.78)";
      ctx.beginPath();
      ctx.ellipse(0, 8, 52, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
      [
        [-26, 2, 20],
        [0, -6, 28],
        [26, 3, 21],
        [42, 8, 13],
        [-42, 8, 14],
      ].forEach(([x, y, r]) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    };

    const drawDistantBoat = (x: number, y: number, s: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = "rgba(13, 73, 107, 0.25)";
      ctx.beginPath();
      ctx.ellipse(0, 12, 18, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(14, -2);
      ctx.lineTo(0, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#eef8ff";
      ctx.beginPath();
      ctx.moveTo(-2, -20);
      ctx.lineTo(-12, -2);
      ctx.lineTo(-2, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(16, 0);
      ctx.lineTo(11, 9);
      ctx.lineTo(-11, 9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let rafId = 0;
    let lastFrame = performance.now();

    const triggerDock = () => {
      const anim = animRef.current;
      if (anim.phase !== "sailing") return;
      anim.phase = "docked";
      anim.boatProgress = 1;
      anim.completedCount += 1;

      const curBoat = boats[anim.currentIndex];
      setPhase("docked");
      setCompletedCount(anim.completedCount);
      sfxDock();
      setStatus({ text: `🎉 Thuyền ${curBoat.id} đã cập bến an toàn!`, type: "ok" });

      if (boatElRef.current && worldWrapRef.current) {
        const rect = boatElRef.current.getBoundingClientRect();
        const wrapRect = worldWrapRef.current.getBoundingClientRect();
        if (!anim.reducedMotion) {
          const colors = ["#ffe159", "#2ee59d", "#ff7aa2", "#6bd4ff", "#c89bff"];
          const sx = rect.left - wrapRect.left + rect.width * 0.65;
          const sy = rect.top - wrapRect.top + 10;
          for (let i = 0; i < 34; i++) {
            const a = (i / 34) * Math.PI * 2 + Math.random() * 0.2;
            const sp = 90 + Math.random() * 190;
            anim.fireworkParticles.push({
              x: sx,
              y: sy,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp - 90,
              size: 4 + Math.random() * 4,
              color: colors[i % colors.length],
              life: 1,
            });
          }
        }
      }

      addTimer(() => {
        if (anim.completedCount >= boats.length) {
          anim.phase = "won";
          setPhase("won");
          sfxWin();
          setShowVictory(true);
          if (!completedNotifiedRef.current) {
            completedNotifiedRef.current = true;
            onComplete?.(100);
          }
        } else {
          anim.phase = "leaving";
          anim.leaveStartTime = performance.now();
          setPhase("leaving");
          addTimer(() => loadBoat(anim.currentIndex + 1), anim.reducedMotion ? 80 : 380);
        }
      }, anim.reducedMotion ? 220 : 950);
    };

    const renderFrame = (now: number) => {
      const anim = animRef.current;
      const dt = Math.min(0.05, (now - lastFrame) * 0.001);
      lastFrame = now;
      const t = now * 0.001;

      if (anim.phase === "entering") {
        anim.enterProgress = Math.min(1, (now - anim.enterStartTime) / 520);
        if (anim.enterProgress >= 1) {
          anim.phase = "ready";
          setPhase("ready");
        }
      } else if (anim.phase === "sailing") {
        const dur = anim.reducedMotion ? 220 : 1950;
        const rawP = Math.min(1, (now - anim.sailStartTime) / dur);
        anim.boatProgress = easeInOut(rawP);
        if (rawP >= 1) triggerDock();
      } else if (anim.phase === "leaving") {
        anim.leaveProgress = Math.min(1, (now - anim.leaveStartTime) / 360);
      }

      const targetCamX = -0.35 + anim.boatProgress * 0.7;
      anim.camX += (targetCamX - anim.camX) * Math.min(1, dt * 6);
      anim.smoothPtrX += (anim.ptrX - anim.smoothPtrX) * Math.min(1, dt * 7);
      anim.smoothPtrY += (anim.ptrY - anim.smoothPtrY) * Math.min(1, dt * 7);

      const { sceneW, sceneH } = anim;
      let boatX = 0;

      if (boatElRef.current) {
        const boatEl = boatElRef.current;
        const boatW = boatEl.offsetWidth || 230;
        const sideMargin =
          sceneW < 540 ? Math.max(8, sceneW * 0.04) : Math.max(96, sceneW * 0.11);
        const startX = sideMargin;
        const endX = Math.max(startX + 40, sceneW - boatW - sideMargin);

        let x = startX + (endX - startX) * anim.boatProgress;
        let opacity = 1;
        let extraScale = 1;
        let pitch = 0;

        if (anim.phase === "entering") {
          x = -boatW - 20 + (startX + boatW + 20) * easeOutBack(Math.min(1, anim.enterProgress));
          opacity = Math.min(1, anim.enterProgress * 2.2);
        } else if (anim.phase === "leaving") {
          x = endX + 44 * anim.leaveProgress;
          opacity = Math.max(0, 1 - anim.leaveProgress);
          extraScale = 1 - anim.leaveProgress * 0.08;
        }

        const bobY = anim.reducedMotion
          ? 0
          : Math.sin(t * 2.4) * (anim.phase === "sailing" ? 4 : 3);
        if (!anim.reducedMotion) {
          pitch =
            anim.phase === "sailing"
              ? Math.sin(t * 5.2) * 2.3 - 1.5
              : Math.sin(t * 1.9) * 1.2;
        }

        const arcDepth = 1 - Math.sin(anim.boatProgress * Math.PI) * 0.04;
        const panShift = -anim.camX * 34;
        if (worldStageRef.current) {
          worldStageRef.current.style.transform = `translate3d(${panShift.toFixed(1)}px, 0, 0) rotateY(${(anim.smoothPtrX * 1.2).toFixed(2)}deg)`;
        }

        boatEl.style.transform = `translate3d(${x.toFixed(1)}px, ${bobY.toFixed(1)}px, 0) scale(${(extraScale * arcDepth).toFixed(3)}) rotateZ(${pitch.toFixed(2)}deg)`;
        boatEl.style.opacity = String(opacity);
        boatX = x;
      }

      if (anim.phase === "sailing" && !anim.reducedMotion) {
        if (Math.random() < 0.72) {
          anim.wakeParticles.push({
            x: boatX + 12,
            y: sceneH * 0.87 + (Math.random() - 0.5) * 8,
            r: 4 + Math.random() * 5,
            vx: -48 - Math.random() * 32,
            life: 1,
          });
        }
        if (Math.random() < 0.38) {
          anim.steamParticles.push({
            x: boatX + 28,
            y: sceneH * 0.62,
            r: 4 + Math.random() * 4,
            vx: -24 - Math.random() * 14,
            vy: -24 - Math.random() * 16,
            life: 1,
          });
        }
      }

      const horizonY = sceneH * 0.49 + anim.smoothPtrY * 5;
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, "#50b7f5");
      skyGrad.addColorStop(0.58, "#9ce1ff");
      skyGrad.addColorStop(1, "#fff1cf");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, sceneW, horizonY + 2);

      const sunX = sceneW * 0.52 - anim.camX * 26 - anim.smoothPtrX * 14;
      const sunY = horizonY - sceneH * 0.27;
      ctx.save();
      ctx.translate(sunX, sunY);
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 + t * 0.06;
        ctx.save();
        ctx.rotate(angle);
        const rayGrad = ctx.createLinearGradient(0, 0, 0, sceneH * 0.55);
        rayGrad.addColorStop(0, "rgba(255, 246, 178, 0.24)");
        rayGrad.addColorStop(1, "rgba(255, 246, 178, 0)");
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(10, 0);
        ctx.lineTo(42, sceneH * 0.55);
        ctx.lineTo(-42, sceneH * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      const sunGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, 74);
      sunGlow.addColorStop(0, "#fffbe0");
      sunGlow.addColorStop(0.38, "#ffe06b");
      sunGlow.addColorStop(1, "rgba(255, 224, 107, 0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff9d6";
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      anim.clouds.forEach((c) => {
        if (!anim.reducedMotion) c.x = (c.x + c.v * dt) % 1.25;
        drawCloud(
          (c.x - 0.12) * sceneW - anim.camX * 18 * c.s,
          c.y * sceneH,
          c.s * (sceneW < 600 ? 0.72 : 1)
        );
      });

      ctx.strokeStyle = "#366b8c";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      anim.gulls.forEach((g) => {
        if (!anim.reducedMotion) g.x = (g.x + g.v * dt) % 1.15;
        const gx = (g.x - 0.07) * sceneW - anim.camX * 22;
        const gy = g.y * sceneH + Math.sin(t * 2 + g.p) * 5;
        const flap = Math.sin(t * 6 + g.p) * 4;
        ctx.beginPath();
        ctx.moveTo(gx - 9, gy + flap);
        ctx.quadraticCurveTo(gx - 4, gy - 4, gx, gy);
        ctx.quadraticCurveTo(gx + 4, gy - 4, gx + 9, gy + flap);
        ctx.stroke();
      });

      drawMountainRange(
        horizonY + 2,
        [
          { x: -0.1, h: 0.08 },
          { x: 0.08, h: 0.19 },
          { x: 0.24, h: 0.11 },
          { x: 0.42, h: 0.22 },
          { x: 0.62, h: 0.12 },
          { x: 0.78, h: 0.2 },
          { x: 0.96, h: 0.13 },
          { x: 1.15, h: 0.09 },
        ],
        "#9ed2eb",
        "#cbe8f7",
        -16,
        anim.camX
      );
      drawMountainRange(
        horizonY + 3,
        [
          { x: -0.1, h: 0.06 },
          { x: 0.14, h: 0.14 },
          { x: 0.32, h: 0.07 },
          { x: 0.52, h: 0.16 },
          { x: 0.72, h: 0.08 },
          { x: 0.9, h: 0.15 },
          { x: 1.12, h: 0.06 },
        ],
        "#6bc1a6",
        "#a4dfc6",
        -28,
        anim.camX
      );
      drawMountainRange(
        horizonY + 4,
        [
          { x: -0.1, h: 0.05 },
          { x: 0.18, h: 0.1 },
          { x: 0.38, h: 0.04 },
          { x: 0.63, h: 0.09 },
          { x: 0.86, h: 0.05 },
          { x: 1.1, h: 0.08 },
        ],
        "#57bf74",
        "#86dc8c",
        -42,
        anim.camX
      );

      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, sceneH);
      waterGrad.addColorStop(0, "#4bc2eb");
      waterGrad.addColorStop(0.28, "#2ca3d9");
      waterGrad.addColorStop(1, "#147eb8");
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, horizonY, sceneW, sceneH - horizonY);

      ctx.fillStyle = "rgba(255, 250, 224, 0.55)";
      ctx.fillRect(0, horizonY - 1, sceneW, 2.5);

      for (let i = 0; i < 24; i++) {
        const z = Math.pow(i / 24, 1.85);
        const wy = horizonY + 4 + z * (sceneH - horizonY - 8);
        const waveOffset = Math.sin(t * 2.5 + i * 1.4) * (4 + z * 12);
        const wWidth = 10 + z * 42 + Math.sin(t * 3.8 + i) * 6;
        ctx.fillStyle = `rgba(255, 247, 195, ${0.42 - z * 0.22})`;
        ctx.beginPath();
        ctx.ellipse(sunX + waveOffset, wy, wWidth, 1.4 + z * 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let row = 0; row < 12; row++) {
        const z = Math.pow((row + 0.5) / 12, 1.75);
        const wy = horizonY + 8 + z * (sceneH - horizonY - 12);
        const alpha = 0.14 + z * 0.22;
        const amp = 1.5 + z * 5.5;
        const freq = 0.025 - z * 0.013;
        const speed = (row % 2 === 0 ? 1 : -0.8) * (1.2 + z * 1.4);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 1 + z * 2;
        ctx.beginPath();
        for (let x = -20; x <= sceneW + 20; x += 26) {
          const yOff = Math.sin(x * freq + t * speed + row) * amp;
          if (x === -20) ctx.moveTo(x, wy + yOff);
          else ctx.lineTo(x, wy + yOff);
        }
        ctx.stroke();
      }

      anim.distantBoats.forEach((db) => {
        if (!anim.reducedMotion) {
          db.x += db.v * dt;
          if (db.x > 1.08) db.x = -0.08;
          if (db.x < -0.08) db.x = 1.08;
        }
        drawDistantBoat(db.x * sceneW - anim.camX * 36, horizonY + 14, db.s, db.c);
      });

      if (!anim.reducedMotion) {
        if (!anim.dolphin.active) {
          anim.dolphin.timer -= dt;
          if (anim.dolphin.timer <= 0) {
            anim.dolphin.active = true;
            anim.dolphin.t = 0;
            anim.dolphin.x = 0.34 + Math.random() * 0.32;
          }
        } else {
          anim.dolphin.t += dt * 1.1;
          if (anim.dolphin.t >= 1) {
            anim.dolphin.active = false;
            anim.dolphin.timer = 3.2 + Math.random() * 3;
          } else {
            const dx = (anim.dolphin.x + anim.dolphin.t * 0.08) * sceneW - anim.camX * 32;
            const baseWaterY = horizonY + (sceneH - horizonY) * 0.35;
            const arc = Math.sin(anim.dolphin.t * Math.PI);
            const dy = baseWaterY - arc * 36;
            const rot = (0.5 - anim.dolphin.t) * 1.4;
            ctx.save();
            ctx.translate(dx, dy);
            ctx.rotate(-rot);
            ctx.fillStyle = "#4f9ec7";
            ctx.strokeStyle = "#255e7e";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-2, -6);
            ctx.lineTo(3, -13);
            ctx.lineTo(5, -5);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      }

      for (let i = anim.wakeParticles.length - 1; i >= 0; i--) {
        const p = anim.wakeParticles[i];
        p.x += p.vx * dt;
        p.r += 16 * dt;
        p.life -= dt * 1.35;
        if (p.life <= 0) {
          anim.wakeParticles.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255, 255, 255, ${p.life * 0.72})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r * 1.8, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let i = anim.steamParticles.length - 1; i >= 0; i--) {
        const p = anim.steamParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += 10 * dt;
        p.life -= dt * 1.1;
        if (p.life <= 0) {
          anim.steamParticles.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${p.life * 0.75})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = anim.fireworkParticles.length - 1; i >= 0; i--) {
        const p = anim.fireworkParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 310 * dt;
        p.life -= dt * 0.9;
        if (p.life <= 0) {
          anim.fireworkParticles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 7);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.3);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.cancelAnimationFrame(rafId);
    };
  }, [addTimer, boats, loadBoat, onComplete, sfxDock, sfxWin]);

  const showHint = () => {
    const addition = Array(boat.quantity).fill(boat.value).join(" + ");
    setHintText(`💡 Gợi ý: ${boat.quantity} thùng ${boat.value} là ${addition} = ?`);
    Array.from({ length: boat.quantity }, (_, i) => i).forEach((idx) => {
      addTimer(() => {
        setCountedCrates((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
      }, idx * 110);
    });
  };

  const handleCrateClick = (idx: number) => {
    sfxTap();
    setPopCrate(idx);
    addTimer(() => setPopCrate((c) => (c === idx ? null : c)), 220);

    setCountedCrates((prev) => {
      const next = prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx];
      if (next.length > 0) {
        setStatus({
          text: `Đang đếm: ${next.length} thùng (${Array(next.length).fill(boat.value).join(" + ")})`,
          type: "",
        });
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== "ready" && phase !== "entering") return;
    const raw = answer.trim();
    if (raw === "") {
      sfxWrong();
      setInputWrong(true);
      addTimer(() => setInputWrong(false), 320);
      setStatus({
        text: "Bé hãy nhập đáp án trước rồi bấm Cho thuyền chạy nhé!",
        type: "err",
      });
      return;
    }

    const expected = boat.value * boat.quantity;
    if (!/^\d+$/.test(raw) || Number(raw) !== expected) {
      wrongTriesRef.current += 1;
      sfxWrong();
      setInputWrong(true);
      setBoatWrong(true);
      addTimer(() => {
        setInputWrong(false);
        setBoatWrong(false);
      }, 360);
      setStatus({
        text: `Chưa đúng rồi! Bé đếm lại ${boat.quantity} thùng ${boat.value} nhé!`,
        type: "err",
      });
      setGuideMsg(
        `Không sao đâu! Có ${boat.quantity} thùng, mỗi thùng ${boat.value}. Bé thử tính lại nhé!`
      );
      if (wrongTriesRef.current >= 2) showHint();
      return;
    }

    const anim = animRef.current;
    anim.phase = "sailing";
    anim.enterProgress = 1;
    anim.boatProgress = 0;
    anim.sailStartTime = performance.now();
    setPhase("sailing");
    setAnswer(String(expected));
    setStatus({
      text: `✓ Chính xác! ${boat.value} × ${boat.quantity} = ${expected}. Thuyền ${boat.id} đang rẽ sóng ra khơi!`,
      type: "ok",
    });
    setGuideMsg(
      `Hoan hô! ${boat.value} × ${boat.quantity} = ${expected}! Thuyền ${boat.id} đang băng qua vịnh biển rộng lớn!`
    );
    sfxSail();
  };

  const handleKeypadPress = (digit?: string, action?: "del" | "clear") => {
    if (phase !== "ready" && phase !== "entering") return;
    sfxTap();
    if (digit !== undefined) {
      setAnswer((prev) => (prev.length < 5 ? prev + digit : prev));
    } else if (action === "del") {
      setAnswer((prev) => prev.slice(0, -1));
    } else if (action === "clear") {
      setAnswer("");
    }
    setInputWrong(false);
    if (status.type === "err") setStatus({ text: "", type: "" });
  };

  const controlsDisabled = phase !== "ready" && phase !== "entering";

  const crateRows = useMemo(() => {
    if (boat.quantity <= 3) {
      return [Array.from({ length: boat.quantity }, (_, i) => i)];
    }
    const bottomCount = boat.quantity === 5 ? 3 : 2;
    const topCount = boat.quantity - bottomCount;
    return [
      Array.from({ length: topCount }, (_, i) => i),
      Array.from({ length: bottomCount }, (_, i) => i + topCount),
    ];
  }, [boat.quantity]);

  return (
    <div className={styles.root}>
      <section
        ref={worldWrapRef}
        onPointerMove={(e) => {
          if (animRef.current.reducedMotion) return;
          const r = e.currentTarget.getBoundingClientRect();
          animRef.current.ptrX = ((e.clientX - r.left) / r.width - 0.5) * 2;
          animRef.current.ptrY = ((e.clientY - r.top) / r.height - 0.5) * 2;
        }}
        onPointerLeave={() => {
          animRef.current.ptrX = 0;
          animRef.current.ptrY = 0;
        }}
        className={`${styles.worldWrap} ${phase === "docked" ? styles.arrived : ""}`}
        aria-label="Khung cảnh vịnh biển 3D chở hàng sang sông"
      >
        <canvas ref={canvasRef} className={styles.skyCanvas} aria-hidden="true" />

        <div className={styles.hudBar}>
          <div className={styles.brandPill}>
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <rect width="40" height="40" rx="13" fill="#c7efd9" />
              <path
                d="M10 26h20l-3-5v-5a7 7 0 0 0-14 0v5z"
                fill="#ffd66d"
                stroke="#244d44"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M17 29q3 5 6 0" fill="#244d44" />
            </svg>
            <span>DingDongKids · Chở hàng sang sông</span>
          </div>

          <div className={styles.hudRight}>
            <nav className={styles.fleetTrack} aria-label={`Tiến trình ${boats.length} con thuyền`}>
              {boats.map((b, i) => {
                const isDone = i < completedCount;
                const isCur = !isDone && i === currentIndex && completedCount < boats.length;
                return (
                  <span
                    key={b.id}
                    className={`${styles.fleetPill} ${
                      isDone
                        ? styles.fleetPillDone
                        : isCur
                          ? styles.fleetPillCurrent
                          : ""
                    }`}
                  >
                    {isDone ? "✓" : b.id}
                  </span>
                );
              })}
            </nav>
            <div className={styles.starBadge} role="status">
              ⭐ {completedCount} / {boats.length}
            </div>
            <button
              type="button"
              className={styles.soundBtn}
              aria-pressed={soundOn}
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                if (next) playTone(520, 0.06, "triangle", 0, 0.06);
              }}
            >
              {soundOn ? "🔊 Âm thanh" : "🔇 Tắt tiếng"}
            </button>
          </div>
        </div>

        <div className={styles.guideDock} aria-live="polite">
          <div className={styles.captain} aria-hidden="true">
            <svg viewBox="0 0 64 64">
              <circle cx="32" cy="36" r="20" fill="#fff7e2" stroke="#224a5e" strokeWidth="3" />
              <path
                d="M14 23h36l-4-10H18z"
                fill="#2b7ab8"
                stroke="#224a5e"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <rect
                x="11"
                y="21"
                width="42"
                height="6"
                rx="3"
                fill="#ffd454"
                stroke="#224a5e"
                strokeWidth="2.5"
              />
              <circle cx="25" cy="35" r="3" fill="#224a5e" />
              <circle cx="39" cy="35" r="3" fill="#224a5e" />
              <path
                d="M26 43q6 6 12 0"
                fill="none"
                stroke="#e46d44"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className={styles.guideText}>
            <div className={styles.guideTitle}>
              <span>Thuyền trưởng Ding</span>
            </div>
            <p className={styles.guideMsg}>{guideMsg}</p>
          </div>
          <button
            type="button"
            className={styles.hintBtn}
            disabled={controlsDisabled}
            onClick={() => {
              sfxTap();
              showHint();
            }}
          >
            💡 Gợi ý
          </button>
        </div>

        <div ref={worldStageRef} className={styles.worldStage}>
          {/* Left Island */}
          <div className={`${styles.island} ${styles.islandLeft}`} aria-hidden="true">
            <span className={styles.islandLabel}>🚩 Bến xuất phát</span>
            <svg viewBox="0 0 200 150">
              <g>
                <rect x="132" y="102" width="10" height="36" rx="3" fill="#7c4b2b" />
                <rect x="168" y="102" width="10" height="36" rx="3" fill="#7c4b2b" />
                <path
                  d="M105 95 L194 95 L186 108 L98 108 Z"
                  fill="#e4b277"
                  stroke="#8f5530"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M98 108 L186 108 L186 115 L98 115 Z"
                  fill="#b47546"
                  stroke="#8f5530"
                  strokeWidth="2"
                />
              </g>
              <ellipse cx="75" cy="126" rx="74" ry="22" fill="#f5de96" stroke="#c9a95c" strokeWidth="2.5" />
              <path
                d="M12 120 Q35 72 82 78 Q126 84 134 120 Z"
                fill="#67c76e"
                stroke="#3c914b"
                strokeWidth="2.5"
              />
              <path d="M24 114 Q50 82 88 86" fill="none" stroke="#9be795" strokeWidth="5" strokeLinecap="round" />
              <rect x="40" y="64" width="10" height="28" rx="3" fill="#8b5134" />
              <circle cx="45" cy="54" r="22" fill="#3da35d" stroke="#287643" strokeWidth="2.5" />
              <circle cx="38" cy="46" r="10" fill="#72d17f" opacity=".8" />
              <rect x="78" y="72" width="8" height="22" rx="3" fill="#8b5134" />
              <circle cx="82" cy="64" r="16" fill="#4cb56c" stroke="#287643" strokeWidth="2.5" />
            </svg>
          </div>

          {/* Right Island */}
          <div className={`${styles.island} ${styles.islandRight}`} aria-hidden="true">
            <span className={styles.islandLabel}>🏠 Bến nhận hàng</span>
            <svg viewBox="0 0 210 160">
              <defs>
                <linearGradient id="ddkBeamGrad" x1="1" y1="0" x2="0" y2="0">
                  <stop offset="0%" stopColor="#fff7a8" stopOpacity=".85" />
                  <stop offset="100%" stopColor="#fff7a8" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon className={styles.lighthouseBeam} points="132,24 12,2 12,56" fill="url(#ddkBeamGrad)" />
              <g>
                <rect x="16" y="108" width="10" height="36" rx="3" fill="#7c4b2b" />
                <rect x="52" y="108" width="10" height="36" rx="3" fill="#7c4b2b" />
                <path
                  d="M6 100 L96 100 L104 113 L14 113 Z"
                  fill="#e4b277"
                  stroke="#8f5530"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 113 L104 113 L104 120 L14 120 Z"
                  fill="#b47546"
                  stroke="#8f5530"
                  strokeWidth="2"
                />
              </g>
              <ellipse cx="132" cy="130" rx="76" ry="22" fill="#f5de96" stroke="#c9a95c" strokeWidth="2.5" />
              <path
                d="M66 124 Q84 78 134 80 Q185 82 198 124 Z"
                fill="#67c76e"
                stroke="#3c914b"
                strokeWidth="2.5"
              />
              <path d="M120 96 L126 36 L142 36 L148 96 Z" fill="#ffffff" stroke="#2c5368" strokeWidth="2.5" />
              <path d="M123 76 L145 76 L146 62 L124 62 Z" fill="#ef6655" />
              <path d="M125 48 L143 48 L142 38 L126 38 Z" fill="#ef6655" />
              <rect x="124" y="20" width="20" height="16" rx="3" fill="#ffe77d" stroke="#2c5368" strokeWidth="2.5" />
              <path
                d="M121 20 L134 8 L147 20 Z"
                fill="#ef6655"
                stroke="#2c5368"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <rect x="74" y="78" width="44" height="34" rx="4" fill="#fff4df" stroke="#8a4c32" strokeWidth="2.5" />
              <path
                d="M69 78 L96 58 L122 78 Z"
                fill="#f0785a"
                stroke="#8a4c32"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <rect x="89" y="92" width="14" height="20" rx="3" fill="#6cc7e4" stroke="#2c5368" strokeWidth="2" />
            </svg>
          </div>

          {/* 3D Hero Boat */}
          <div
            ref={boatElRef}
            className={`${styles.boatAnchor} ${boatWrong ? styles.boatWrong : ""} ${
              phase === "sailing" ? styles.boatSailing : ""
            } ${phase === "docked" ? styles.boatDocked : ""}`}
            aria-label={`Thuyền ${boat.id}`}
          >
            <div className={styles.dockPop} aria-hidden="true">
              ✓ Cập bến rồi!
            </div>
            <div className={styles.boatReflection} aria-hidden="true" />
            <div className={styles.boat3d}>
              <div className={styles.deck}>
                <div className={styles.cabin3d} aria-hidden="true">
                  <div className={styles.funnel} />
                  <div className={styles.cabinRoof} />
                  <div className={styles.porthole} />
                </div>
                <div
                  className={styles.cargoStack}
                  role="group"
                  aria-label={`${boat.quantity} thùng hàng, mỗi thùng ${boat.value}`}
                >
                  {crateRows.map((row, rIdx) => (
                    <div key={rIdx} className={styles.cargoRow}>
                      {row.map((idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleCrateClick(idx)}
                          aria-label={`Thùng ${idx + 1} có ${boat.value}`}
                          className={`${styles.crateBtn} ${
                            countedCrates.includes(idx) ? styles.crateCounted : ""
                          } ${popCrate === idx ? styles.cratePop : ""}`}
                        >
                          <div className={styles.crate3d}>
                            <div className={`${styles.crateFace} ${styles.crateTop}`} />
                            <div className={`${styles.crateFace} ${styles.crateRight}`} />
                            <div className={`${styles.crateFace} ${styles.crateFront}`}>
                              {boat.value}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.hull}>
                <svg viewBox="0 0 260 60" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    d="M5 6 Q130 14 255 6 L232 42 Q226 54 208 55H52 Q33 54 28 42Z"
                    fill={boat.shade}
                    stroke="#204a60"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M5 6 Q130 14 255 6 L241 30 Q130 37 19 30Z"
                    fill={boat.color}
                  />
                  <path
                    d="M22 31 Q130 39 238 31"
                    fill="none"
                    stroke="#ffffffcc"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M4 6 Q130 14 256 6"
                    fill="none"
                    stroke="#fff7dc"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
                <span className={styles.boatFlag}>Thuyền {boat.id}</span>
                <span className={styles.hullEq}>
                  {boat.value} × {boat.quantity} =
                </span>
                <span className={styles.hullAnswer}>{answer || "?"}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.main}>
        <section className={styles.controlDeck} aria-label="Bảng tính cho thuyền">
          <form className={styles.problemBox} onSubmit={handleSubmit} noValidate>
            <div className={styles.eqCard}>
              <span className={styles.eqPill}>{boat.value}</span>
              <span>×</span>
              <span className={styles.eqPill}>{boat.quantity}</span>
              <span>=</span>
              <input
                ref={answerInputRef}
                className={`${styles.answerInput} ${inputWrong ? styles.answerInputWrong : ""}`}
                type="text"
                inputMode="numeric"
                maxLength={5}
                autoComplete="off"
                spellCheck={false}
                disabled={controlsDisabled}
                value={answer}
                onChange={(e) => {
                  const cleaned = e.target.value.replace(/\D/g, "").slice(0, 5);
                  setAnswer(cleaned);
                  setInputWrong(false);
                  if (status.type === "err") setStatus({ text: "", type: "" });
                }}
                aria-label="Nhập kết quả phép tính"
                placeholder="?"
              />
            </div>

            {hintText && <div className={styles.hintStrip}>{hintText}</div>}
            <div
              className={`${styles.statusLine} ${
                status.type === "ok"
                  ? styles.statusOk
                  : status.type === "err"
                    ? styles.statusErr
                    : ""
              }`}
              role="status"
            >
              {status.text}
            </div>
            <button type="submit" className={styles.goBtn} disabled={controlsDisabled}>
              🚢 Cho thuyền chạy!
            </button>
          </form>

          <div className={styles.keypad} aria-label="Bàn phím số nhanh">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
              <button
                key={d}
                type="button"
                className={styles.key}
                disabled={controlsDisabled}
                onClick={() => handleKeypadPress(d)}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              className={`${styles.key} ${styles.keyClr}`}
              disabled={controlsDisabled}
              onClick={() => handleKeypadPress(undefined, "clear")}
            >
              Xóa hết
            </button>
            <button
              type="button"
              className={styles.key}
              disabled={controlsDisabled}
              onClick={() => handleKeypadPress("0")}
            >
              0
            </button>
            <button
              type="button"
              className={`${styles.key} ${styles.keyDel}`}
              disabled={controlsDisabled}
              onClick={() => handleKeypadPress(undefined, "del")}
            >
              ⌫ Xóa
            </button>
          </div>
        </section>
      </div>

      {showVictory && (
        <div className={styles.victoryBackdrop} role="dialog" aria-modal="true" aria-labelledby="river-victory-title">
          <div className={styles.victoryModal}>
            <div aria-hidden="true">
              {Array.from({ length: 28 }, (_, i) => (
                <i
                  key={i}
                  className={styles.confetti}
                  style={
                    {
                      "--x": `${(i * 37) % 98}%`,
                      "--d": `${(i % 7) * 70}ms`,
                      "--c": boats[i % boats.length].color,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
            <svg className={styles.mascot} viewBox="0 0 110 105" aria-hidden="true">
              <ellipse cx="55" cy="94" rx="39" ry="7" fill="#e5d695" />
              <path d="M55 26V12" stroke="#205166" strokeWidth="5" />
              <circle cx="55" cy="9" r="7" fill="#ff9b6c" />
              <rect x="10" y="43" width="90" height="29" rx="12" fill="#469dba" />
              <rect x="18" y="24" width="74" height="65" rx="21" fill="#9be4eb" stroke="#205166" strokeWidth="4" />
              <rect x="27" y="36" width="56" height="35" rx="13" fill="#205166" />
              <circle cx="43" cy="50" r="4" fill="#fff" />
              <circle cx="67" cy="50" r="4" fill="#fff" />
              <path d="M49 58q6 8 12 0" fill="none" stroke="#ffce84" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <h2 id="river-victory-title">Tuyệt vời quá!</h2>
            <p>Bé đã đưa cả {boats.length} con thuyền chở hàng qua vịnh biển an toàn!</p>
            <div className={styles.trophyPill}>
              ⭐ {boats.length} / {boats.length} thuyền đã cập bến
            </div>
            <br />
            <button
              type="button"
              className={styles.againBtn}
              onClick={() => {
                sfxTap();
                resetGame();
              }}
            >
              🔄 Chơi lại
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
