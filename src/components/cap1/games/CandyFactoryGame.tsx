"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./CandyFactoryGame.module.css";

export type CandyOrderPair = [number, number]; // [3-digit number, 1-digit multiplier]

export const DEFAULT_CANDY_ORDERS: CandyOrderPair[] = [
  [203, 4],
  [312, 3],
  [427, 2],
  [131, 5],
  [246, 4],
];

const FLAVORS = [
  { icon: "🍓", name: "Kẹo dâu tây" },
  { icon: "🍋", name: "Kẹo chanh vàng" },
  { icon: "🍇", name: "Kẹo nho tím" },
  { icon: "🍏", name: "Kẹo táo xanh" },
  { icon: "🍊", name: "Kẹo cam mật" },
];

const TILE_COLORS: [string, string][] = [
  ["#ffc0d7", "#e284ae"],
  ["#bce8ff", "#81b8e0"],
  ["#ffe39f", "#e5b76a"],
  ["#c9baff", "#9e88de"],
  ["#baf0d6", "#78c7a6"],
];

const PLACE_NAMES = ["đơn vị", "chục", "trăm"];
const ASSEMBLY_NAMES = [
  "hàng trăm của thừa số thứ nhất",
  "hàng chục của thừa số thứ nhất",
  "hàng đơn vị của thừa số thứ nhất",
  "dấu nhân",
  "thừa số thứ hai",
];

type CandyStage = "assemble" | "calculate" | "packing" | "complete" | "finished";

function buildShuffledTiles(a: number, b: number) {
  const vals = [...String(a), "×", String(b)];
  for (let i = vals.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [vals[i], vals[j]] = [vals[j], vals[i]];
  }
  if (vals.join("") === `${a}×${b}`) {
    const first = vals.shift();
    if (first) vals.push(first);
  }
  return vals.map((val, idx) => ({
    id: `tile-${idx}-${val}`,
    value: val,
    colors: TILE_COLORS[idx % TILE_COLORS.length],
  }));
}

function generateRandomOrders(): CandyOrderPair[] {
  const generated: CandyOrderPair[] = [];
  const used = new Set<string>();
  while (generated.length < 5) {
    const b = 2 + Math.floor(Math.random() * 7);
    const maxA = Math.min(499, Math.floor(999 / b));
    if (maxA < 102) continue;
    const a = 102 + Math.floor(Math.random() * (maxA - 101));
    const key = `${a}x${b}`;
    if (used.has(key)) continue;
    used.add(key);
    generated.push([a, b]);
  }
  return generated;
}

export function CandyFactoryGame({
  initialOrders = DEFAULT_CANDY_ORDERS,
  onComplete,
}: {
  initialOrders?: CandyOrderPair[];
  onComplete?: (score: number) => void;
}) {
  const [orders, setOrders] = useState<CandyOrderPair[]>(() =>
    initialOrders.map((p) => [...p] as CandyOrderPair)
  );
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<CandyStage>("assemble");
  const [placed, setPlaced] = useState<(string | null)[]>([null, null, null, null, null]);
  const [usedTileIds, setUsedTileIds] = useState<string[]>([]);
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [tiles, setTiles] = useState(() =>
    buildShuffledTiles(initialOrders[0][0], initialOrders[0][1])
  );
  const [assemblyPos, setAssemblyPos] = useState(0);
  const [calcPos, setCalcPos] = useState(0);
  const [carry, setCarry] = useState(0);
  const [stepBusy, setStepBusy] = useState(false);
  const [answerDigits, setAnswerDigits] = useState<string[]>(["", "", ""]);
  const [wrongSlotIdx, setWrongSlotIdx] = useState<number | null>(null);
  const [overSlotIdx, setOverSlotIdx] = useState<number | null>(null);
  const [wrongAnsIdx, setWrongAnsIdx] = useState<number | null>(null);
  const [carryNote, setCarryNote] = useState("");
  const [feedback, setFeedback] = useState<{ text: string; type: "" | "good" | "bad" }>({
    text: "Kéo thả hoặc chạm kẹo rồi chạm ô có mũi tên.",
    type: "",
  });
  const [speechText, setSpeechText] = useState(
    "Chào thợ kẹo nhí! Giúp Bông lắp ráp phép tính nhé!"
  );
  const [stock, setStock] = useState<{ text: string; flavor: { icon: string; name: string } }[]>(
    []
  );
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);
  const [packetVisible, setPacketVisible] = useState(false);

  const audioRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<number[]>([]);
  const ansRefs = useRef<(HTMLInputElement | null)[]>([null, null, null]);
  const dragRef = useRef<{
    tileId: string;
    value: string;
    id: number;
    x: number;
    y: number;
    moved: boolean;
    ghost: HTMLElement | null;
    button: HTMLButtonElement;
  } | null>(null);
  const completedNotifiedRef = useRef(false);

  const [a, b] = orders[index] ?? orders[0];
  const expectedAssembly = useMemo(() => [...String(a), "×", String(b)], [a, b]);
  const flavor = FLAVORS[index % FLAVORS.length];

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const addTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const playNotes = useCallback(
    (freqs: number[], duration = 0.12, gap = 0.08, volume = 0.11) => {
      if (!soundOn) return;
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        if (!audioRef.current) audioRef.current = new Ctx();
        if (audioRef.current.state === "suspended") {
          void audioRef.current.resume().catch(() => {});
        }
        freqs.forEach((hz, i) => {
          const ctx = audioRef.current!;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = ctx.currentTime + i * gap;
          osc.type = "sine";
          osc.frequency.value = hz;
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + duration + 0.01);
        });
      } catch {
        // ignore audio errors
      }
    },
    [soundOn]
  );

  const audioNote = useCallback(
    (ok = true) => {
      if (ok) playNotes([523, 659, 784], 0.13, 0.075, 0.1);
      else playNotes([270, 210], 0.13, 0.08, 0.09);
    },
    [playNotes]
  );

  const setupRound = useCallback(
    (orderIdx: number, orderList: CandyOrderPair[]) => {
      clearTimers();
      const [numA, numB] = orderList[orderIdx];
      const nextFlavor = FLAVORS[orderIdx % FLAVORS.length];
      setIndex(orderIdx);
      setStage("assemble");
      setPlaced([null, null, null, null, null]);
      setUsedTileIds([]);
      setSelectedTileId(null);
      setTiles(buildShuffledTiles(numA, numB));
      setAssemblyPos(0);
      setCalcPos(0);
      setCarry(0);
      setStepBusy(false);
      setAnswerDigits(["", "", ""]);
      setWrongSlotIdx(null);
      setOverSlotIdx(null);
      setWrongAnsIdx(null);
      setCarryNote("");
      setPacketVisible(false);
      setFeedback({ text: "Kéo thả hoặc chạm kẹo rồi chạm ô có mũi tên.", type: "" });
      setSpeechText(
        orderIdx === 0
          ? "Chào thợ kẹo nhí! Giúp Bông lắp ráp phép tính nhé!"
          : `Đơn ${nextFlavor.name.toLowerCase()} mới đến rồi! Cùng làm kẹo nào!`
      );
    },
    [clearTimers]
  );

  const restart = useCallback(
    (custom?: CandyOrderPair[]) => {
      const nextOrders = custom ?? initialOrders.map((p) => [...p] as CandyOrderPair);
      completedNotifiedRef.current = false;
      setOrders(nextOrders);
      setStock([]);
      setMistakes(0);
      setHintsUsed(0);
      setupRound(0, nextOrders);
    },
    [initialOrders, setupRound]
  );

  useEffect(() => {
    setupRound(0, orders);
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDropTile = useCallback(
    (tileId: string, tileVal: string, pos: number) => {
      if (stage !== "assemble" || stepBusy || usedTileIds.includes(tileId)) return;
      if (placed[pos] !== null) {
        setFeedback({ text: "Ô này đã có kẹo rồi!", type: "" });
        return;
      }
      if (pos !== assemblyPos) {
        setMistakes((m) => m + 1);
        setWrongSlotIdx(pos);
        addTimer(() => setWrongSlotIdx(null), 380);
        audioNote(false);
        setFeedback({
          text: "Chưa đến lượt ô này! Con hãy đặt vào ô có mũi tên ⬇.",
          type: "bad",
        });
        return;
      }
      if (tileVal !== expectedAssembly[pos]) {
        setMistakes((m) => m + 1);
        setWrongSlotIdx(pos);
        addTimer(() => setWrongSlotIdx(null), 380);
        audioNote(false);
        setFeedback({
          text: "Chưa đúng viên kẹo rồi. Con nhìn chữ số đang sáng ở trên nhé!",
          type: "bad",
        });
        return;
      }

      const nextPlaced = [...placed];
      nextPlaced[pos] = tileVal;
      setPlaced(nextPlaced);
      setUsedTileIds((prev) => [...prev, tileId]);
      setSelectedTileId(null);
      audioNote(true);

      const nextPos = assemblyPos + 1;
      setAssemblyPos(nextPos);
      setFeedback({ text: `✓ Chính xác! Đã lắp ${nextPos} / 5 viên kẹo.`, type: "good" });

      if (nextPos === 5) {
        setStepBusy(true);
        setSpeechText("Tuyệt vời! Phép tính đã được đặt thẳng hàng rồi!");
        addTimer(() => {
          setStepBusy(false);
          setStage("calculate");
          const firstDigit = Number(String(a)[2]);
          setCarryNote(`${b} × ${firstDigit} = ?`);
          setFeedback({ text: "Bắt đầu tính từ hàng đơn vị nhé!", type: "good" });
          setSpeechText(
            `Nhân ${b} với ${firstDigit}. Chọn chữ số hàng đơn vị bên dưới nhé!`
          );
        }, 620);
      } else {
        const nextExpected = expectedAssembly[nextPos];
        const label = nextExpected === "×" ? "dấu nhân" : `số ${nextExpected}`;
        setSpeechText(`Đưa viên kẹo ${label} vào ô có mũi tên ⬇ nhé!`);
      }
    },
    [
      a,
      addTimer,
      assemblyPos,
      audioNote,
      b,
      expectedAssembly,
      placed,
      stage,
      stepBusy,
      usedTileIds,
    ]
  );

  // Drag listeners for candy tiles
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || d.id !== e.pointerId) return;
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) {
        d.moved = true;
        setSelectedTileId(d.tileId);
        d.button.classList.add(styles.tileDragging);
        const g = d.button.cloneNode(true) as HTMLElement;
        g.className = `${styles.tile} ${styles.ghost}`;
        g.removeAttribute("aria-label");
        g.setAttribute("aria-hidden", "true");
        g.tabIndex = -1;
        document.body.append(g);
        d.ghost = g;
      }
      if (d.moved && d.ghost) {
        e.preventDefault();
        d.ghost.style.left = `${e.clientX}px`;
        d.ghost.style.top = `${e.clientY}px`;
        const target = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest("[data-candy-slot]") as HTMLElement | null;
        setOverSlotIdx(target ? Number(target.dataset.candySlot) : null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || d.id !== e.pointerId) return;
      dragRef.current = null;
      d.button.classList.remove(styles.tileDragging);
      d.ghost?.remove();
      setOverSlotIdx(null);

      if (d.moved) {
        const target = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest("[data-candy-slot]") as HTMLElement | null;
        if (target) {
          handleDropTile(d.tileId, d.value, Number(target.dataset.candySlot));
        } else {
          setFeedback({ text: "Đưa viên kẹo vào ô có mũi tên nhé!", type: "" });
        }
      } else {
        playNotes([620], 0.05, 0, 0.05);
        setSelectedTileId((prev) => (prev === d.tileId ? null : d.tileId));
      }
    };

    document.addEventListener("pointermove", onPointerMove, { passive: false });
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerUp);
      if (dragRef.current?.ghost) dragRef.current.ghost.remove();
    };
  }, [handleDropTile, playNotes]);

  const submitDigit = useCallback(
    (digitChar: string) => {
      if (stage !== "calculate" || stepBusy) return;
      const digit = Number(String(a)[2 - calcPos]);
      const total = b * digit + carry;
      const expected = total % 10;

      if (Number(digitChar) !== expected) {
        setMistakes((m) => m + 1);
        audioNote(false);
        setWrongAnsIdx(calcPos);
        addTimer(() => setWrongAnsIdx(null), 360);
        setFeedback({
          text: `Chưa đúng hàng ${PLACE_NAMES[calcPos]}. Con tính lại ${b} × ${digit}${
            carry ? ` + ${carry}` : ""
          } nhé!`,
          type: "bad",
        });
        setSpeechText("Không sao! Con nhẩm lại hai số đang sáng vàng rồi chọn lại nhé.");
        return;
      }

      setStepBusy(true);
      setAnswerDigits((prev) => {
        const next = [...prev];
        next[calcPos] = digitChar;
        return next;
      });
      const nextCarry = Math.floor(total / 10);
      const explanation = `${b} × ${digit}${carry ? ` + ${carry}` : ""} = ${total}. Viết ${expected}${
        nextCarry ? `, nhớ ${nextCarry}` : ""
      }.`;
      setCarryNote(explanation);
      setFeedback({ text: `✓ Đúng hàng ${PLACE_NAMES[calcPos]}! ${explanation}`, type: "good" });
      setSpeechText(explanation);
      audioNote(true);

      addTimer(() => {
        const nextCalc = calcPos + 1;
        setCarry(nextCarry);
        setStepBusy(false);
        if (nextCalc === 3) {
          setStage("packing");
          setCarryNote("");
          setFeedback({ text: "Chính xác! Kẹo đang ra lò…", type: "good" });
          setSpeechText("Hoan hô! Bông đang đóng gói kẹo ngọt cho con!");
          playNotes([523, 659, 784, 1046], 0.16, 0.08, 0.11);

          addTimer(() => {
            setStage("complete");
            const text = `${a} × ${b} = ${a * b}`;
            setStock((prev) => [...prev, { text, flavor }]);
            setPacketVisible(true);
            setFeedback({
              text: "Tuyệt vời! Con đã làm xong một gói kẹo siêu ngon!",
              type: "good",
            });
            setSpeechText(`${flavor.name} ra lò rồi! Con giỏi quá đi!`);
          }, 620);
        } else {
          setCalcPos(nextCalc);
          const nextDigit = Number(String(a)[2 - nextCalc]);
          setCarryNote(
            nextCarry ? `${b} × ${nextDigit} + ${nextCarry} (nhớ) = ?` : `${b} × ${nextDigit} = ?`
          );
          setFeedback({
            text: `✓ Xong hàng ${PLACE_NAMES[nextCalc - 1]}. Tiếp theo: hàng ${PLACE_NAMES[nextCalc]}!`,
            type: "good",
          });
          setSpeechText(
            `Nhân ${b} với ${nextDigit}${
              nextCarry ? ` rồi cộng ${nextCarry} đã nhớ` : ""
            }. Chọn chữ số hàng ${PLACE_NAMES[nextCalc]} bên dưới nhé!`
          );
        }
      }, 1050);
    },
    [a, addTimer, audioNote, b, calcPos, carry, flavor, playNotes, stage, stepBusy]
  );

  // Physical keyboard support during calculation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (helpOpen) return;
      if (stage === "calculate" && !stepBusy && /^[0-9]$/.test(e.key)) {
        e.preventDefault();
        submitDigit(e.key);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [helpOpen, stage, stepBusy, submitDigit]);

  const handleHint = () => {
    if (stage === "packing" || stage === "complete" || stage === "finished") return;
    setHintsUsed((h) => h + 1);
    playNotes([680, 820], 0.09, 0.06, 0.08);
    if (stage === "assemble") {
      const need = expectedAssembly[assemblyPos];
      const label = need === "×" ? "dấu nhân (×)" : `số ${need}`;
      setOverSlotIdx(assemblyPos);
      addTimer(() => setOverSlotIdx(null), 500);
      setFeedback({
        text: `💡 Gợi ý: Chạm viên kẹo ${label} rồi chạm vào ô đang phát sáng có mũi tên ⬇.`,
        type: "good",
      });
      setSpeechText(`Mình cần đặt ${label} vào ${ASSEMBLY_NAMES[assemblyPos]} nha!`);
      return;
    }

    if (stage === "calculate") {
      const digit = Number(String(a)[2 - calcPos]);
      const prod = b * digit;
      const total = prod + carry;
      const sumHelp =
        digit <= 5 && digit > 1
          ? `${Array(digit).fill(b).join(" + ")} = ${prod}`
          : `${b} × ${digit} = ${prod}`;
      setFeedback({
        text: carry
          ? `💡 Gợi ý: ${sumHelp}, cộng thêm ${carry} (nhớ) được ${total}. Viết chữ số hàng đơn vị là ${total % 10}!`
          : `💡 Gợi ý: ${sumHelp}. Con viết chữ số tận cùng vào ô đang sáng nhé!`,
        type: "good",
      });
      setSpeechText(
        `Con nhẩm: ${b} × ${digit} = ${prod}${carry ? `, cộng ${carry} thành ${total}` : ""}!`
      );
    }
  };

  const handleNext = () => {
    if (stage !== "complete") return;
    if (index < orders.length - 1) {
      setupRound(index + 1, orders);
    } else {
      setStage("finished");
      setPacketVisible(false);
      setSpeechText("Cảm ơn thợ kẹo nhí! Hẹn gặp lại ở xưởng kẹo ngọt!");
      playNotes([523, 659, 784, 1046, 1318], 0.18, 0.09, 0.11);
      if (!completedNotifiedRef.current) {
        completedNotifiedRef.current = true;
        const score = mistakes <= 1 ? 100 : mistakes <= 4 ? 90 : 80;
        onComplete?.(score);
      }
    }
  };

  const highlightIndices = useMemo(() => {
    if (stage === "assemble") return [assemblyPos];
    if (stage === "calculate") return [2 - calcPos, 3, 4];
    return [];
  }, [assemblyPos, calcPos, stage]);

  const instructionText =
    stage === "assemble"
      ? assemblyPos === 5
        ? "Lắp ráp thành công!"
        : `${assemblyPos + 1}. Đặt ${ASSEMBLY_NAMES[assemblyPos]}`
      : stage === "calculate"
        ? `Tính hàng ${PLACE_NAMES[calcPos]}`
        : stage === "packing" || stage === "complete"
          ? "Tính đúng cả 3 chữ số rồi!"
          : "";

  const starsLabel = mistakes <= 1 ? "⭐⭐⭐" : mistakes <= 4 ? "⭐⭐" : "⭐";

  return (
    <div className={styles.root}>
      <div className={styles.shell}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <div className={styles.brandIcon} aria-hidden="true">
              🍬
            </div>
            <div className={styles.brandText}>
              DingDong<span>Kids</span> · Game 3
            </div>
          </div>
          <div className={styles.topRight}>
            <div className={styles.counter} aria-live="polite">
              🍬 {stock.length} / {orders.length}
            </div>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="Hướng dẫn cách chơi"
              title="Hướng dẫn"
              onClick={() => setHelpOpen(true)}
            >
              ❓
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label={soundOn ? "Tắt âm thanh" : "Bật âm thanh"}
              aria-pressed={soundOn}
              title="Âm thanh"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                if (next) playNotes([523, 659, 784], 0.13, 0.075, 0.1);
              }}
            >
              {soundOn ? "🔊" : "🔇"}
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="Chơi lại từ đầu"
              title="Chơi lại"
              onClick={() => restart()}
            >
              ↻
            </button>
          </div>
        </div>

        <section className={styles.hero}>
          <div>
            <div className={styles.eyebrow}>Toán lớp 3 · Xưởng nhỏ niềm vui lớn</div>
            <h2>
              Xưởng kẹo <span>phép tính</span>
            </h2>
          </div>
          <div className={styles.progress} aria-label="Tiến độ các đơn hàng">
            {orders.map((_, i) => {
              const done = i < stock.length;
              const cur = !done && i === index;
              return (
                <div
                  key={i}
                  className={`${styles.dot} ${done ? styles.dotDone : cur ? styles.dotCurrent : ""}`}
                >
                  {done ? "✓" : i + 1}
                </div>
              );
            })}
          </div>
        </section>

        <div className={styles.game}>
          {/* Left Panel: Robot Bông & Factory */}
          <section
            className={`${styles.factory} ${styles.panel} ${
              stage === "calculate" ? styles.working : ""
            } ${stage === "packing" || stage === "complete" ? styles.success : ""}`}
            aria-label="Xưởng kẹo của robot Bông"
          >
            <div className={styles.bubble}>
              <div className={styles.robotBadge} aria-hidden="true">
                🤖
              </div>
              <div className={styles.bubbleBody}>
                <strong>Robot Bông</strong>
                <p aria-live="polite">{speechText}</p>
              </div>
            </div>

            <div className={styles.factoryStage}>
              <svg
                className={styles.factoryArt}
                viewBox="0 0 450 345"
                role="img"
                aria-label="Robot Bông màu hồng và máy sản xuất kẹo màu xanh bạc hà"
              >
                <defs>
                  <linearGradient id="ddkMint" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#b7f1dc" />
                    <stop offset="1" stopColor="#65c7b2" />
                  </linearGradient>
                  <linearGradient id="ddkRose" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#ffd9e8" />
                    <stop offset="1" stopColor="#ef9dbd" />
                  </linearGradient>
                  <linearGradient id="ddkYellow" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#ffe8a8" />
                    <stop offset="1" stopColor="#ffc76f" />
                  </linearGradient>
                </defs>
                <ellipse cx="228" cy="313" rx="205" ry="19" fill="#8dcabf" opacity=".35" />
                <g stroke="#8ccfc1" strokeWidth="4" fill="none" strokeLinecap="round">
                  <path d="M59 83v-17M51 74h16M393 45v-18M384 36h18M422 139v-14M415 132h14" />
                  <path d="M22 173l5 8 8-5-5-8zM358 13l5 8 8-5-5-8z" />
                </g>
                <g stroke="#518f86" strokeWidth="4" strokeLinejoin="round">
                  <path d="M319 100V66q0-20 20-20h31v-17h-37q-34 0-34 35v36" fill="#9cd9cd" />
                  <rect x="361" y="22" width="20" height="31" rx="5" fill="#ffd887" />
                  <path d="M184 110V78h-12l-12-36h76l-12 36h-12v32" fill="url(#ddkYellow)" />
                  <path d="M160 42q38 10 76 0" fill="none" />
                  <rect x="166" y="99" width="202" height="180" rx="30" fill="url(#ddkMint)" />
                  <rect x="183" y="111" width="169" height="49" rx="16" fill="#fff8df" />
                  <text
                    x="268"
                    y="140"
                    fill="#528e81"
                    stroke="none"
                    textAnchor="middle"
                    fontWeight="900"
                    fontSize="20"
                    fontFamily="Arial"
                  >
                    KẸO NGỌT
                  </text>
                  <rect x="192" y="174" width="113" height="81" rx="15" fill="#5a9f9c" />
                  <rect x="200" y="182" width="97" height="63" rx="10" fill="#d9f9f1" />
                  <rect x="314" y="176" width="37" height="77" rx="11" fill="#fdf7de" />
                  <circle className={styles.lamp} cx="332" cy="194" r="7" fill="#f4bc72" stroke="none" />
                  <circle className={styles.lamp} cx="332" cy="216" r="7" fill="#54cda4" stroke="none" />
                  <path d="M323 236h18" strokeWidth="3" />
                  <path d="M182 276h25v16h-25zM327 276h25v16h-25z" fill="#7cb9ab" />
                  <g className={styles.gear} fill="#f8c979" stroke="#c89658" strokeWidth="2.4">
                    <path d="M228 189l5 5 7-1 2 7 6 3-2 7 3 6-6 5-1 7-8 1-5 5-6-4-7 1-3-7-6-3 2-7-3-6 6-5 1-7 8-1z" />
                    <circle cx="228" cy="212" r="9" fill="#fff5d6" />
                  </g>
                  <g
                    className={`${styles.gear} ${styles.gearReverse}`}
                    fill="#eaa0bf"
                    stroke="#bd7597"
                    strokeWidth="2.4"
                  >
                    <path d="M267 204l5 4 6-1 2 6 5 3-2 6 2 6-5 3-2 6-6-1-5 4-5-4-6 1-2-6-5-3 2-6-2-6 5-3 2-6 6 1z" />
                    <circle cx="267" cy="222" r="7" fill="#fff1f6" />
                  </g>
                  <rect x="268" y="257" width="135" height="42" rx="17" fill="#6aa99e" />
                  <rect x="276" y="264" width="119" height="25" rx="11" fill="#d8efe8" stroke="none" />
                  <path
                    className={styles.beltLine}
                    d="M283 276h105"
                    stroke="#7cbaae"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="283" cy="277" r="5" fill="#fff" stroke="none" />
                  <circle cx="388" cy="277" r="5" fill="#fff" stroke="none" />
                  <path d="M286 300v12m103-12v12" strokeLinecap="round" />
                </g>
                <g
                  className={styles.mascot}
                  stroke="#b76d94"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M96 149V129" fill="none" />
                  <circle cx="96" cy="121" r="8" fill="#ffd681" />
                  <path d="M59 223q-20 0-24 20m98-17q20 3 23-15" fill="none" strokeWidth="11" />
                  <circle cx="35" cy="246" r="10" fill="#ffd8e7" />
                  <circle cx="156" cy="209" r="10" fill="#ffd8e7" />
                  <path d="M76 281v14m41-14v14" strokeWidth="12" />
                  <rect x="58" y="290" width="31" height="16" rx="8" fill="#f4b2ce" />
                  <rect x="103" y="290" width="31" height="16" rx="8" fill="#f4b2ce" />
                  <rect x="59" y="210" width="76" height="78" rx="25" fill="url(#ddkRose)" />
                  <rect x="72" y="226" width="49" height="39" rx="12" fill="#fff4df" stroke="#e7a7be" />
                  <path d="M96 253c-25-15-7-23 0-13 7-10 25-2 0 13z" fill="#ed83ae" stroke="none" />
                  <rect x="31" y="149" width="131" height="76" rx="31" fill="url(#ddkRose)" />
                  <rect
                    x="43"
                    y="160"
                    width="106"
                    height="50"
                    rx="22"
                    fill="#fff9f5"
                    stroke="#d998b4"
                    strokeWidth="3"
                  />
                  <ellipse cx="73" cy="181" rx="6" ry="9" fill="#59465e" stroke="none" />
                  <ellipse cx="119" cy="181" rx="6" ry="9" fill="#59465e" stroke="none" />
                  <circle cx="58" cy="195" r="7" fill="#f5b2c8" stroke="none" />
                  <circle cx="134" cy="195" r="7" fill="#f5b2c8" stroke="none" />
                  <path d="M89 192q7 9 14 0" fill="none" stroke="#77536d" strokeWidth="3" />
                  <path
                    d="M41 155l-12-8-5 14 12 7m113-13 12-8 5 14-12 7"
                    fill="#ffc977"
                    stroke="#dc9d66"
                    strokeWidth="3"
                  />
                </g>
                <g transform="translate(344 88) rotate(16)">
                  <path d="M-11 0l-11-8v16zM11 0l11-8v16z" fill="#e99fbd" stroke="#c67d9a" strokeWidth="2" />
                  <rect x="-13" y="-10" width="26" height="20" rx="9" fill="#ffd688" stroke="#d9ac61" strokeWidth="2" />
                  <path d="M-3-7l6 14" stroke="#fff1c7" strokeWidth="4" />
                </g>
              </svg>

              <div className={styles.machineLabel}>
                {stage === "assemble"
                  ? "Đang chờ nguyên liệu"
                  : stage === "calculate"
                    ? "Máy đang hoạt động"
                    : stage === "packing"
                      ? "Đang đóng gói kẹo…"
                      : stage === "complete"
                        ? "Đơn hàng hoàn thành!"
                        : "Xưởng đã hoàn thành"}
              </div>
            </div>

            <div className={styles.shelf} aria-label="Kệ kẹo đã hoàn thành">
              {stock.length === 0 ? (
                <span className={styles.shelfEmpty}>🧺 Kệ kẹo đang trống</span>
              ) : (
                stock.map((item, i) => (
                  <div key={i} className={styles.mini} title={item.text}>
                    {item.flavor.icon} {item.text}
                  </div>
                ))
              )}
            </div>

            {packetVisible && (
              <div className={styles.packet} role="status">
                <small>{flavor.name.toUpperCase()}</small>
                <div className={styles.packetCandy}>
                  {flavor.icon} ✨ {flavor.icon}
                </div>
                <b>
                  {a} × {b} = {a * b}
                </b>
                <small>MADE BY THỢ KẸO NHÍ</small>
              </div>
            )}
          </section>

          {/* Right Panel: Math Workbench */}
          <section className={`${styles.station} ${styles.panel}`} aria-label="Bàn làm kẹo phép tính">
            <div className={styles.stationHead}>
              <span className={styles.step}>
                {stage === "assemble"
                  ? "BƯỚC 1 / 2 · LẮP RÁP"
                  : stage === "finished"
                    ? "HOÀN THÀNH"
                    : "BƯỚC 2 / 2 · TÍNH TOÁN"}
              </span>
              <div className={styles.orderMeta}>
                <span className={styles.order}>
                  {stage === "finished"
                    ? `${orders.length} / ${orders.length} đơn`
                    : `Đơn ${String(index + 1).padStart(2, "0")} · ${flavor.icon}`}
                </span>
                <button
                  type="button"
                  className={styles.hintBtn}
                  disabled={stage === "packing" || stage === "complete" || stage === "finished"}
                  onClick={handleHint}
                >
                  💡 Gợi ý
                </button>
              </div>
            </div>

            {stage !== "finished" ? (
              <div className={styles.playArea}>
                <div className={styles.question}>
                  <small>
                    ĐƠN HÀNG CỦA BÔNG · {flavor.icon} {flavor.name.toUpperCase()}
                  </small>
                  <strong>
                    {expectedAssembly.map((val, idx) => (
                      <React.Fragment key={idx}>
                        <span
                          className={`${styles.qChar} ${
                            highlightIndices.includes(idx) ? styles.qActive : ""
                          }`}
                        >
                          {val}
                        </span>
                        {(idx === 2 || idx === 3) && " "}
                      </React.Fragment>
                    ))}
                    {" = ?"}
                  </strong>
                </div>

                <div className={styles.instruction}>{instructionText}</div>
                <div className={styles.guideStep}>
                  <span>
                    {stage === "assemble"
                      ? `Thao tác ${Math.min(5, assemblyPos + 1)} / 5`
                      : stage === "calculate"
                        ? `Chữ số ${calcPos + 1} / 3 · Hàng ${PLACE_NAMES[calcPos]}`
                        : "✓ Hoàn thành 3 / 3 chữ số"}
                  </span>
                </div>

                <div className={styles.mathboard}>
                  <div className={styles.columns} aria-hidden="true">
                    <span />
                    <span>Trăm</span>
                    <span>Chục</span>
                    <span>Đơn vị</span>
                  </div>

                  <div className={styles.carryRow} aria-hidden="true">
                    <span />
                    {stage === "calculate" && calcPos === 2 && carry > 0 ? (
                      <span className={styles.carryChip}>+{carry} nhớ</span>
                    ) : (
                      <span />
                    )}
                    {stage === "calculate" && calcPos === 1 && carry > 0 ? (
                      <span className={styles.carryChip}>+{carry} nhớ</span>
                    ) : (
                      <span />
                    )}
                    <span />
                  </div>

                  <div className={styles.mathRow}>
                    <span className={styles.blank} />
                    {[0, 1, 2].map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        data-candy-slot={pos}
                        disabled={placed[pos] !== null}
                        onClick={() => {
                          if (stage !== "assemble") return;
                          if (selectedTileId) {
                            const t = tiles.find((x) => x.id === selectedTileId);
                            if (t) handleDropTile(t.id, t.value, pos);
                          } else if (placed[pos] === null) {
                            setFeedback({
                              text: "Chạm một viên kẹo ở dưới trước nhé!",
                              type: "",
                            });
                          }
                        }}
                        className={`${styles.slot} ${
                          placed[pos] !== null ? styles.slotFilled : ""
                        } ${
                          stage === "assemble" && assemblyPos === pos
                            ? styles.slotActiveTarget
                            : ""
                        } ${overSlotIdx === pos ? styles.slotOver : ""} ${
                          wrongSlotIdx === pos ? styles.slotWrong : ""
                        } ${
                          stage === "calculate" && pos === 2 - calcPos
                            ? styles.slotActiveDigit
                            : ""
                        }`}
                      >
                        {placed[pos] ?? ""}
                      </button>
                    ))}
                  </div>

                  <div className={styles.mathRow}>
                    <button
                      type="button"
                      data-candy-slot={3}
                      disabled={placed[3] !== null}
                      onClick={() => {
                        if (stage !== "assemble") return;
                        if (selectedTileId) {
                          const t = tiles.find((x) => x.id === selectedTileId);
                          if (t) handleDropTile(t.id, t.value, 3);
                        } else if (placed[3] === null) {
                          setFeedback({
                            text: "Chạm một viên kẹo ở dưới trước nhé!",
                            type: "",
                          });
                        }
                      }}
                      className={`${styles.slot} ${
                        placed[3] !== null ? styles.slotFilled : ""
                      } ${
                        stage === "assemble" && assemblyPos === 3
                          ? styles.slotActiveTarget
                          : ""
                      } ${overSlotIdx === 3 ? styles.slotOver : ""} ${
                        wrongSlotIdx === 3 ? styles.slotWrong : ""
                      } ${stage === "calculate" ? styles.slotActiveDigit : ""}`}
                    >
                      {placed[3] ?? ""}
                    </button>
                    <span className={styles.blank} />
                    <span className={styles.blank} />
                    <button
                      type="button"
                      data-candy-slot={4}
                      disabled={placed[4] !== null}
                      onClick={() => {
                        if (stage !== "assemble") return;
                        if (selectedTileId) {
                          const t = tiles.find((x) => x.id === selectedTileId);
                          if (t) handleDropTile(t.id, t.value, 4);
                        } else if (placed[4] === null) {
                          setFeedback({
                            text: "Chạm một viên kẹo ở dưới trước nhé!",
                            type: "",
                          });
                        }
                      }}
                      className={`${styles.slot} ${
                        placed[4] !== null ? styles.slotFilled : ""
                      } ${
                        stage === "assemble" && assemblyPos === 4
                          ? styles.slotActiveTarget
                          : ""
                      } ${overSlotIdx === 4 ? styles.slotOver : ""} ${
                        wrongSlotIdx === 4 ? styles.slotWrong : ""
                      } ${stage === "calculate" ? styles.slotActiveDigit : ""}`}
                    >
                      {placed[4] ?? ""}
                    </button>
                  </div>

                  <div className={styles.line} />

                  <div className={styles.answerRow} aria-label="Kết quả phép nhân">
                    <span />
                    {[2, 1, 0].map((cellIdx) => {
                      const isCur = stage === "calculate" && calcPos === cellIdx;
                      const isAnswered = answerDigits[cellIdx] !== "";
                      return (
                        <div
                          key={cellIdx}
                          className={`${styles.answerWrap} ${
                            isCur ? styles.answerWrapCurrent : ""
                          }`}
                        >
                          <input
                            ref={(el) => {
                              ansRefs.current[cellIdx] = el;
                            }}
                            className={`${styles.answerCell} ${
                              isCur ? styles.answerActive : ""
                            } ${isAnswered ? styles.answerAnswered : ""} ${
                              wrongAnsIdx === cellIdx ? styles.answerWrong : ""
                            }`}
                            type="text"
                            inputMode="none"
                            maxLength={1}
                            readOnly
                            disabled={!isCur}
                            value={answerDigits[cellIdx]}
                            aria-label={`Kết quả hàng ${PLACE_NAMES[cellIdx]}`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {carryNote && (
                    <div className={styles.carryNote} aria-live="polite">
                      {carryNote}
                    </div>
                  )}
                </div>

                <div className={styles.trayTitle}>
                  {stage === "assemble"
                    ? "🍭 CHỌN KẸO CHỮ SỐ"
                    : stage === "calculate"
                      ? "🔢 CHỌN CHỮ SỐ KẾT QUẢ (PHẢI → TRÁI)"
                      : stage === "packing"
                        ? "🎁 ĐANG ĐÓNG GÓI KẸO..."
                        : "🎉 XONG ĐƠN HÀNG NÀY RỒI"}
                </div>

                {stage === "assemble" && (
                  <div className={styles.tray} aria-label="Các viên kẹo chữ số">
                    {tiles.map((t) => {
                      const used = usedTileIds.includes(t.id);
                      const isGuide =
                        !used && t.value === expectedAssembly[assemblyPos];
                      const isSelected = selectedTileId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          disabled={used}
                          aria-label={
                            t.value === "×" ? "Kẹo dấu nhân" : `Kẹo số ${t.value}`
                          }
                          style={
                            {
                              "--c": t.colors[0],
                              "--d": t.colors[1],
                            } as React.CSSProperties
                          }
                          onPointerDown={(e) => {
                            if (
                              stage !== "assemble" ||
                              stepBusy ||
                              e.button !== 0 ||
                              used
                            )
                              return;
                            e.preventDefault();
                            dragRef.current = {
                              tileId: t.id,
                              value: t.value,
                              id: e.pointerId,
                              x: e.clientX,
                              y: e.clientY,
                              moved: false,
                              ghost: null,
                              button: e.currentTarget,
                            };
                            try {
                              e.currentTarget.setPointerCapture(e.pointerId);
                            } catch {
                              // ignore
                            }
                          }}
                          className={`${styles.tile} ${isGuide ? styles.tileGuide : styles.tileDim} ${
                            isSelected ? styles.tileSelected : ""
                          } ${used ? styles.tileUsed : ""}`}
                        >
                          {t.value}
                        </button>
                      );
                    })}
                  </div>
                )}

                {stage === "calculate" && (
                  <div className={styles.keypad} aria-label="Bàn phím số kẹo từ 0 đến 9">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((d) => (
                      <button
                        key={d}
                        type="button"
                        className={styles.key}
                        disabled={stepBusy}
                        onClick={() => submitDigit(d)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                )}

                <div
                  className={`${styles.feedback} ${
                    feedback.type === "good"
                      ? styles.feedbackGood
                      : feedback.type === "bad"
                        ? styles.feedbackBad
                        : ""
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  {feedback.text}
                </div>

                {stage === "complete" && (
                  <button
                    type="button"
                    className={styles.nextBtn}
                    onClick={handleNext}
                  >
                    {index === orders.length - 1
                      ? "Nhận huy hiệu thợ kẹo 🏆"
                      : "Đơn hàng tiếp theo →"}
                  </button>
                )}
              </div>
            ) : (
              <div className={styles.finalScreen}>
                <div className={styles.medal}>🏆</div>
                <h2>Thợ kẹo siêu giỏi!</h2>
                <p>
                  {mistakes === 0
                    ? "Không sai một bước nào luôn! Đỉnh quá thợ kẹo ơi!"
                    : `Con đã hoàn thành cả ${orders.length} đơn hàng kẹo ngọt rồi!`}
                </p>
                <div className={styles.statsRow}>
                  <span className={styles.statPill}>
                    Đơn hàng: {orders.length}/{orders.length}
                  </span>
                  <span className={styles.statPill}>Đánh giá: {starsLabel}</span>
                  <span className={styles.statPill}>Gợi ý: {hintsUsed} lần</span>
                </div>
                <div className={styles.finishedList}>
                  {stock.map((item, i) => (
                    <div key={i}>
                      <span>
                        {item.flavor.icon} {item.flavor.name}
                      </span>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
                <div className={styles.finalActions}>
                  <button
                    type="button"
                    className={styles.nextBtn}
                    onClick={() => restart()}
                  >
                    Chơi lại vòng này ↻
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => restart(generateRandomOrders())}
                  >
                    ✨ Thử 5 đơn hàng mới
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        <footer className={styles.footer}>
          DingDongKids · Mỗi phép tính là một viên kẹo ngọt 💗
        </footer>
      </div>

      {helpOpen && (
        <div
          className={styles.helpBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="candy-help-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setHelpOpen(false);
          }}
        >
          <div className={styles.helpDialog}>
            <div className={styles.helpHead}>
              <h2 id="candy-help-title">🍬 Cách làm kẹo phép tính</h2>
              <button
                type="button"
                className={styles.iconBtn}
                aria-label="Đóng hướng dẫn"
                onClick={() => setHelpOpen(false)}
              >
                ✕
              </button>
            </div>
            <div className={styles.helpSteps}>
              <div className={styles.helpItem}>
                <strong>Bước 1 · Lắp ráp phép tính</strong>
                Kéo viên kẹo chữ số (hoặc chạm vào viên kẹo rồi chạm vào ô có mũi tên ⬇) để đặt tính thẳng cột Trăm – Chục – Đơn vị.
              </div>
              <div className={styles.helpItem}>
                <strong>Bước 2 · Tính từ phải sang trái</strong>
                Nhân lần lượt từ hàng <b>Đơn vị → Chục → Trăm</b>. Chạm các nút số 0–9 (hoặc gõ bàn phím) để điền từng chữ số. Nếu có phần <b>nhớ</b>, Bông sẽ nhắc giúp con!
              </div>
              <div className={styles.helpItem}>
                <strong>💡 Cần giúp đỡ?</strong>
                Bấm nút <b>Gợi ý</b> bất cứ lúc nào để Robot Bông hướng dẫn thêm nhé!
              </div>
            </div>
            <button
              type="button"
              className={styles.nextBtn}
              style={{ maxWidth: "100%" }}
              onClick={() => setHelpOpen(false)}
            >
              Đã hiểu, bắt đầu thôi! →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
