"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./SupermarketOrderGame.module.css";

export interface SupermarketOrderItem {
  name: string;
  icon: string;
  count: number;
  parcel: string;
  amount: number;
  label: string;
  unit: string;
  answerUnit: string;
  subject: string;
  intro: string;
  question: string;
}

export const DEFAULT_SUPERMARKET_ORDERS: SupermarketOrderItem[] = [
  {
    name: "Nước uống",
    icon: "💧",
    count: 3,
    parcel: "thùng",
    amount: 125,
    label: "chai",
    unit: "chai nước",
    answerUnit: "chai nước",
    subject: "Số chai nước",
    intro: "mỗi thùng chứa 125 chai nước",
    question: "bao nhiêu chai nước",
  },
  {
    name: "Bim bim",
    icon: "🍿",
    count: 4,
    parcel: "thùng",
    amount: 150,
    label: "gói",
    unit: "gói bánh",
    answerUnit: "gói bánh",
    subject: "Số gói bánh",
    intro: "mỗi thùng có 150 gói bánh",
    question: "bao nhiêu gói bánh",
  },
  {
    name: "Nước giặt",
    icon: "🧴",
    count: 7,
    parcel: "can",
    amount: 105,
    label: "ml",
    unit: "ml",
    answerUnit: "ml nước giặt",
    subject: "Lượng nước giặt",
    intro: "mỗi can chứa 105 ml nước giặt",
    question: "bao nhiêu mi-li-lít nước giặt",
  },
];

type Phase =
  | "receive"
  | "loading"
  | "expression"
  | "solution"
  | "delivering"
  | "receipt"
  | "summary";

const PHASE_LABELS: Record<Phase, string> = {
  receive: "Nhận đơn",
  loading: "Xếp hàng",
  expression: "Tìm phép nhân",
  solution: "Hoàn thành bài giải",
  delivering: "Đang giao hàng",
  receipt: "✓ Giao thành công",
  summary: "Hoàn thành",
};

const normalize = (value: string) =>
  value.toLowerCase().trim().replace(/\s+/g, " ");
const compact = (value: string) =>
  normalize(value).replace(/\s/g, "").replace(/[x×*]/g, "×");

export function SupermarketOrderGame({
  orders = DEFAULT_SUPERMARKET_ORDERS,
  onComplete,
}: {
  orders?: SupermarketOrderItem[];
  onComplete?: (score: number) => void;
}) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("receive");
  const [loadedItems, setLoadedItems] = useState<(number | null)[]>(() =>
    Array(orders[0]?.count ?? 3).fill(null)
  );
  const [selected, setSelected] = useState<number | null>(null);
  const [completedOrders, setCompletedOrders] = useState<SupermarketOrderItem[]>([]);
  const [hintText, setHintText] = useState("");
  const [speechText, setSpeechText] = useState("");
  const [expressionInput, setExpressionInput] = useState("");
  const [sentenceInput, setSentenceInput] = useState("");
  const [equationInput, setEquationInput] = useState("");
  const [answerInput, setAnswerInput] = useState("");
  const [feedback, setFeedback] = useState("");
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);
  const [driveOffset, setDriveOffset] = useState({ x: 100, y: 0 });
  const [canSpeak, setCanSpeak] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const truckRef = useRef<HTMLDivElement | null>(null);
  const marketRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    id: number;
    x: number;
    y: number;
    item: number;
    button: HTMLButtonElement;
    ghost: HTMLElement | null;
  } | null>(null);
  const completedNotifiedRef = useRef(false);

  const order = orders[roundIndex] ?? orders[0];
  const totalValue = order.amount * order.count;
  const expectedExpr = `${order.amount}×${order.count}`;
  const expectedSentence = `${order.subject} trên xe có tất cả là:`;

  const problemText = useMemo(
    () =>
      `Trên xe có ${order.count} ${order.parcel} ${order.name.toLowerCase()}, ${order.intro}. Hỏi trên xe có tất cả ${order.question}?`,
    [order]
  );

  const solutionOptions = useMemo(() => {
    const opts = [
      expectedSentence,
      `Số ${order.parcel} trên xe có tất cả là:`,
      `Số ${order.parcel} còn lại trong kho là:`,
    ];
    if (roundIndex % 2 === 0) {
      const first = opts.shift();
      if (first) opts.push(first);
    }
    return opts;
  }, [expectedSentence, order.parcel, roundIndex]);

  useEffect(() => {
    setCanSpeak(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Reset round state whenever roundIndex changes or orders reset
  const initRound = (idx: number) => {
    const o = orders[idx];
    setRoundIndex(idx);
    setPhase("receive");
    setSelected(null);
    setLoadedItems(Array(o.count).fill(null));
    setSpeechText(
      `Đơn ${idx + 1} · ${o.name}. Có ${o.count} ${o.parcel}, ${o.intro}. Con giúp Ding xếp hàng nhé!`
    );
    setHintText("");
    setExpressionInput("");
    setSentenceInput("");
    setEquationInput("");
    setAnswerInput("");
    setFeedback("");
    setHoverSlot(null);
  };

  useEffect(() => {
    initRound(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  const loadIntoSlot = (item: number, slotIdx: number) => {
    setLoadedItems((prev) => {
      if (prev.includes(item) || prev[slotIdx] !== null) return prev;
      const next = [...prev];
      next[slotIdx] = item;
      const allFull = next.every((v) => v !== null);
      if (allFull) {
        setPhase("expression");
        setHintText("");
        setFeedback("");
        setSpeechText(
          "Đã xếp đủ hàng! Con dùng phép nhân nào để tính tổng?"
        );
      } else {
        setHintText("Đã xếp kiện hàng lên xe!");
      }
      return next;
    });
    setSelected(null);
  };

  // Drag-and-drop pointer listeners
  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) >= 7) {
        try {
          drag.button.setPointerCapture(event.pointerId);
        } catch {
          // ignore
        }
        const ghost = drag.button.cloneNode(true) as HTMLElement;
        ghost.classList.add(styles.ghost);
        ghost.tabIndex = -1;
        ghost.setAttribute("aria-hidden", "true");
        document.body.append(ghost);
        drag.ghost = ghost;
      }
      if (!drag.ghost) return;
      drag.ghost.style.left = `${event.clientX}px`;
      drag.ghost.style.top = `${event.clientY}px`;
      const el = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest("[data-slot]") as HTMLElement | null;
      setHoverSlot(el ? Number(el.dataset.slot) : null);
    };

    const finishDrag = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || drag.id !== event.pointerId) return;
      const { ghost, item } = drag;
      dragRef.current = null;
      setHoverSlot(null);
      if (!ghost) return;
      ghost.remove();
      if (event.type === "pointercancel") return;
      const target = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest("[data-slot]") as HTMLElement | null;
      if (target && phase === "loading") {
        loadIntoSlot(item, Number(target.dataset.slot));
      } else {
        setSelected(null);
        setHintText("Kiện đã về kho. Con thử thả vào một ô trống nhé.");
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);
      if (dragRef.current?.ghost) {
        dragRef.current.ghost.remove();
      }
    };
  }, [phase]);

  const handleExpressionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (compact(expressionInput) === expectedExpr) {
      setPhase("solution");
      setFeedback("");
      setSpeechText(
        "Đúng rồi! Xe đã sáng đèn. Hoàn thành bài giải để xe khởi hành nhé."
      );
    } else {
      setFeedback(
        `Thử lại nhé! Viết số lượng trong mỗi ${order.parcel} trước, rồi nhân với số ${order.parcel}.`
      );
    }
  };

  const handleSolutionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const equation = compact(equationInput);
    const answer = normalize(answerInput)
      .replace(/^đáp số\s*:\s*/, "")
      .replace(/[.!]+$/, "");
    const validUnits =
      order.unit !== order.answerUnit
        ? [order.unit, order.answerUnit]
        : [order.answerUnit];

    const checks: [boolean, string][] = [
      [
        sentenceInput !== expectedSentence,
        "Con hãy chọn câu lời giải cho đại lượng đề hỏi.",
      ],
      [
        !equation.startsWith(`${expectedExpr}=${totalValue}(`),
        "Con thử kiểm tra lại phép nhân và kết quả nhé.",
      ],
      [
        equation !== compact(`${expectedExpr}=${totalValue}(${order.unit})`),
        "Con viết đúng đơn vị trong ngoặc nhé.",
      ],
      [
        !validUnits.some((unit) => answer === `${totalValue} ${unit}`),
        "Đáp số cần có cả kết quả đúng và đơn vị.",
      ],
    ];

    const foundErr = checks.find(([invalid]) => invalid);
    if (foundErr) {
      setFeedback(foundErr[1]);
      return;
    }

    setFeedback("");
    if (marketRef.current && truckRef.current) {
      const dest = marketRef.current.getBoundingClientRect();
      const veh = truckRef.current.getBoundingClientRect();
      setDriveOffset({
        x: dest.left + dest.width / 2 - veh.left - veh.width / 2,
        y: Math.min(0, dest.bottom - veh.bottom),
      });
    }
    setPhase("delivering");
    setSpeechText("Bài giải chính xác! Xe đang giao hàng đến siêu thị.");
  };

  const handleTruckAnimationEnd = (e: React.AnimationEvent<HTMLDivElement>) => {
    if (e.target !== truckRef.current) return;
    if (phase !== "delivering") return;
    setPhase("receipt");
    setCompletedOrders((prev) => [...prev, order]);
    setSpeechText("Giao hàng thành công! Ding gửi con phiếu giao hàng.");
  };

  const handleNextOrder = () => {
    if (roundIndex >= orders.length - 1) {
      setPhase("summary");
      setSpeechText(`Xuất sắc! Con đã giúp Ding giao đủ ${orders.length} đơn hàng!`);
      if (!completedNotifiedRef.current) {
        completedNotifiedRef.current = true;
        onComplete?.(100);
      }
    } else {
      initRound(roundIndex + 1);
    }
  };

  const handleRestart = () => {
    completedNotifiedRef.current = false;
    setCompletedOrders([]);
    initRound(0);
  };

  const handleSpeak = () => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      phase === "solution" ? problemText : speechText
    );
    utterance.lang = "vi-VN";
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  };

  const loadedCount = loadedItems.filter((x) => x !== null).length;
  const isTruckLit = phase === "solution" || phase === "delivering";

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.header}>
        <span className={styles.brand}>
          <i aria-hidden="true">✦</i> DingDongKids · Game 1
        </span>
        <div
          className={styles.progress}
          aria-label={
            phase === "summary"
              ? `Đã hoàn thành ${orders.length} đơn hàng`
              : `Đơn hàng ${roundIndex + 1} trên ${orders.length}`
          }
        >
          {orders.map((_, i) => {
            const done = i < completedOrders.length;
            const cur = !done && i === roundIndex;
            return (
              <span
                key={i}
                className={`${styles.dot} ${done ? styles.dotDone : cur ? styles.dotCurrent : ""}`}
              >
                {done ? "✓" : i + 1}
              </span>
            );
          })}
        </div>
      </div>

      <div className={styles.main}>
        <h2 className={styles.title}>Đơn hàng của siêu thị</h2>

        <div className={styles.robotCard}>
          <div className={styles.robot} aria-hidden="true">
            <i className={styles.robotHead} />
          </div>
          <div>
            <strong>Robot Ding</strong>
            <p aria-live="polite">{speechText}</p>
          </div>
          {canSpeak && (
            <button
              type="button"
              className={styles.speak}
              onClick={handleSpeak}
              aria-label="Đọc lời Robot"
            >
              🔊
            </button>
          )}
        </div>

        {phase !== "summary" && (
          <div ref={sceneRef} className={styles.scene}>
            <span className={styles.sceneStatus}>{PHASE_LABELS[phase]}</span>
            <div className={styles.landscape} aria-hidden="true" />

            <div className={styles.warehouse}>
              <h2>📦 Kho hàng</h2>
              <div className={styles.items}>
                {Array.from({ length: order.count }, (_, i) =>
                  loadedItems.includes(i) ? (
                    <div key={i} />
                  ) : (
                    <button
                      key={i}
                      type="button"
                      disabled={phase === "receive"}
                      aria-label={`${order.parcel} ${i + 1}, ${order.amount} ${order.label}`}
                      aria-pressed={selected === i}
                      onClick={() => {
                        if (phase !== "loading") return;
                        const nextSel = selected === i ? null : i;
                        setSelected(nextSel);
                        setHintText(
                          nextSel === null
                            ? "Kéo kiện lên xe hoặc chạm kiện rồi chạm ô trống."
                            : `Đã chọn kiện ${nextSel + 1}. Chạm vào ô trống trên xe.`
                        );
                      }}
                      onPointerDown={(e) => {
                        if (
                          phase !== "loading" ||
                          !e.isPrimary ||
                          e.button !== 0
                        )
                          return;
                        dragRef.current = {
                          id: e.pointerId,
                          x: e.clientX,
                          y: e.clientY,
                          item: i,
                          button: e.currentTarget,
                          ghost: null,
                        };
                      }}
                      className={`${styles.crate} ${selected === i ? styles.crateSelected : ""}`}
                    >
                      <span aria-hidden="true">{order.icon}</span>
                      {order.amount} {order.label}
                    </button>
                  )
                )}
              </div>
            </div>

            <div
              ref={truckRef}
              onAnimationEnd={handleTruckAnimationEnd}
              style={
                {
                  "--drive-x": `${driveOffset.x}px`,
                  "--drive-y": `${driveOffset.y}px`,
                } as React.CSSProperties
              }
              className={`${styles.truck} ${isTruckLit ? styles.lit : ""} ${
                phase === "delivering" ? styles.depart : ""
              } ${phase === "receipt" ? styles.arrived : ""}`}
            >
              <div className={styles.cargo}>
                <h2>
                  Xe tải{" "}
                  <span>
                    {loadedCount}/{order.count} {order.parcel}
                  </span>
                </h2>
                <div className={styles.slots}>
                  {loadedItems.map((item, i) =>
                    item === null ? (
                      <button
                        key={i}
                        type="button"
                        data-slot={i}
                        disabled={phase === "receive"}
                        aria-label={`Ô trống ${i + 1}`}
                        onClick={() => {
                          if (selected !== null && phase === "loading") {
                            loadIntoSlot(selected, i);
                          }
                        }}
                        className={`${styles.slot} ${
                          hoverSlot === i ? styles.slotTarget : ""
                        }`}
                      >
                        ＋
                      </button>
                    ) : (
                      <div
                        key={i}
                        className={`${styles.slot} ${styles.slotFull}`}
                        aria-label={`Ô ${i + 1} đã có hàng`}
                      >
                        <span aria-hidden="true">{order.icon}</span>
                        {order.amount} {order.label}
                      </div>
                    )
                  )}
                </div>
                <div className={styles.door} aria-hidden="true">
                  🔒
                </div>
              </div>
              <div className={styles.cab}>
                <div className={styles.light} />
              </div>
              <div className={styles.wheel} />
              <div className={`${styles.wheel} ${styles.wheelFront}`} />
            </div>

            <div
              ref={marketRef}
              className={`${styles.market} ${
                phase === "receipt" ? styles.marketSuccess : ""
              }`}
            >
              <span aria-hidden="true" />
              Siêu thị
            </div>
            <div className={styles.road} />
          </div>
        )}

        <p className={styles.hint}>{hintText}</p>

        {phase === "receive" && (
          <section className={styles.panel}>
            <button
              type="button"
              className={styles.primary}
              onClick={() => {
                setPhase("loading");
                setHintText("Kéo kiện lên xe hoặc chạm kiện rồi chạm ô trống.");
              }}
            >
              Nhận đơn hàng
            </button>
          </section>
        )}

        {phase === "expression" && (
          <section className={styles.panel}>
            <form className={styles.form} onSubmit={handleExpressionSubmit}>
              <label className={styles.label}>
                Nhập phép nhân
                <input
                  className={styles.input}
                  value={expressionInput}
                  onChange={(e) => setExpressionInput(e.target.value)}
                  placeholder="Số lượng mỗi kiện × số kiện"
                  autoComplete="off"
                  required
                />
              </label>
              <button type="submit" className={styles.primary}>
                Kiểm tra
              </button>
            </form>
            {feedback && (
              <p className={styles.feedback} role="status">
                {feedback}
              </p>
            )}
          </section>
        )}

        {phase === "solution" && (
          <section className={styles.panel}>
            <h2>Bài giải</h2>
            <p className="mb-3">{problemText}</p>
            <form className={styles.form} onSubmit={handleSolutionSubmit}>
              <label className={styles.label}>
                Câu lời giải
                <select
                  className={styles.select}
                  value={sentenceInput}
                  onChange={(e) => setSentenceInput(e.target.value)}
                  required
                >
                  <option value="">Chọn câu lời giải</option>
                  {solutionOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.label}>
                Phép tính
                <input
                  className={styles.input}
                  value={equationInput}
                  onChange={(e) => setEquationInput(e.target.value)}
                  placeholder="Phép nhân = kết quả (đơn vị)"
                  autoComplete="off"
                  required
                />
              </label>
              <label className={styles.label}>
                Đáp số
                <input
                  className={styles.input}
                  value={answerInput}
                  onChange={(e) => setAnswerInput(e.target.value)}
                  placeholder="Kết quả và đơn vị"
                  autoComplete="off"
                  required
                />
              </label>
              <button type="submit" className={styles.primary}>
                Giao hàng 🚚
              </button>
            </form>
            {feedback && (
              <p className={styles.feedback} role="status">
                {feedback}
              </p>
            )}
          </section>
        )}

        {phase === "receipt" && (
          <section className={styles.panel}>
            <article className={styles.receipt}>
              <h3>✓ Đã giao · {order.name}</h3>
              <div>{expectedSentence}</div>
              <div>
                {order.amount} × {order.count} = {totalValue} ({order.unit})
              </div>
              <strong>
                Đáp số: {totalValue} {order.answerUnit}.
              </strong>
            </article>
            <button
              type="button"
              className={styles.primary}
              onClick={handleNextOrder}
            >
              {roundIndex < orders.length - 1
                ? "Đơn hàng tiếp theo →"
                : "Tổng kết →"}
            </button>
          </section>
        )}

        {phase === "summary" && (
          <section className={styles.panel}>
            <h2>🏆 Hoàn thành {orders.length} đơn hàng!</h2>
            {completedOrders.map((o, idx) => (
              <article key={idx} className={styles.receipt}>
                <h3>✓ Đã giao · {o.name}</h3>
                <div>{o.subject} trên xe có tất cả là:</div>
                <div>
                  {o.amount} × {o.count} = {o.amount * o.count} ({o.unit})
                </div>
                <strong>
                  Đáp số: {o.amount * o.count} {o.answerUnit}.
                </strong>
              </article>
            ))}
            <button
              type="button"
              className={styles.primary}
              onClick={handleRestart}
            >
              Chơi lại ↻
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
