"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gamepad2,
  Heart,
  RotateCcw,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { MathRichText } from "./MathRichText";
import { playChime } from "@/lib/sound";
import type { EducationLevel, GameConfig, GameTemplate } from "@/types/curriculum";
import { GAME_TEMPLATE_LABELS } from "@/types/curriculum";
import type {
  GameFlipPair,
  GameObstacleRound,
  GameTrainRound,
} from "@/app/api/lessons/[lessonId]/game/route";

interface LessonGameArenaProps {
  lessonId: string;
  level: EducationLevel;
  gameConfig: GameConfig;
  previewMode?: boolean;
  onBackToExercises?: () => void;
}

interface GameDataResponse {
  lessonId: string;
  lessonTitle: string;
  gameConfig: GameConfig;
  obstacleRounds: GameObstacleRound[];
  flipPairs: GameFlipPair[];
  trainRounds: GameTrainRound[];
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function LessonGameArena({
  lessonId,
  level,
  gameConfig,
  previewMode = false,
  onBackToExercises,
}: LessonGameArenaProps) {
  const isPrimary = level === "primary";
  const [data, setData] = useState<GameDataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeMode, setActiveMode] = useState<GameTemplate>(
    gameConfig.template || "obstacle_run"
  );
  const [rewardResult, setRewardResult] = useState<{
    score: number;
    starsEarned: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/lessons/${lessonId}/game${previewMode ? "?preview=1" : ""}`)
      .then(async (r) => {
        const res = await r.json();
        if (!r.ok) throw new Error(res.error || "Không tải được dữ liệu game.");
        return res as GameDataResponse;
      })
      .then((res) => {
        if (!active) return;
        setData(res);
        // Pick preferred mode if available, otherwise fall back to one that has rounds
        const pref = res.gameConfig?.template || "obstacle_run";
        const hasMode = (m: GameTemplate) =>
          (m === "obstacle_run" && res.obstacleRounds.length > 0) ||
          (m === "flip_match" && res.flipPairs.length >= 2) ||
          (m === "train_sort" && res.trainRounds.length > 0);
        if (hasMode(pref)) {
          setActiveMode(pref);
        } else if (res.obstacleRounds.length > 0) {
          setActiveMode("obstacle_run");
        } else if (res.flipPairs.length >= 2) {
          setActiveMode("flip_match");
        } else if (res.trainRounds.length > 0) {
          setActiveMode("train_sort");
        }
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [lessonId, previewMode]);

  const handleFinishGame = useCallback(
    async (score: number) => {
      playChime("complete");
      if (previewMode) {
        setRewardResult({ score, starsEarned: 3 });
        return;
      }
      try {
        const res = await fetch(`/api/lessons/${lessonId}/game`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ template: activeMode, score }),
        });
        const d = await res.json();
        setRewardResult({
          score,
          starsEarned: d.starsEarned ?? 2,
        });
      } catch {
        setRewardResult({ score, starsEarned: 2 });
      }
    },
    [activeMode, lessonId, previewMode]
  );

  if (loading) {
    return (
      <div className="ddk-card p-10 text-center text-slate-500">
        Đang chuẩn bị sân chơi tương tác...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="ddk-card p-8 text-center space-y-3">
        <p className="text-rose-600 font-semibold">
          {error || "Không có dữ liệu trò chơi."}
        </p>
        {onBackToExercises && (
          <button
            type="button"
            onClick={onBackToExercises}
            className="ddk-btn-primary px-5 py-2.5 text-sm"
          >
            Quay lại Bài tập
          </button>
        )}
      </div>
    );
  }

  const noGamesAvailable =
    data.obstacleRounds.length === 0 &&
    data.flipPairs.length < 2 &&
    data.trainRounds.length === 0;

  if (noGamesAvailable) {
    return (
      <div className="ddk-card p-8 text-center max-w-xl mx-auto space-y-4">
        <Gamepad2 className="w-12 h-12 text-amber-500 mx-auto" />
        <h3 className="ddk-heading text-xl font-extrabold">
          Bài học này chưa có câu hỏi phù hợp để tạo mini-game
        </h3>
        <p className="text-sm text-slate-600">
          Giáo viên có thể thêm câu hỏi Trắc nghiệm, Ghép cặp hoặc Sắp xếp và bật
          tùy chọn <strong>Game-Ready</strong> trong Teacher CMS.
        </p>
        {onBackToExercises && (
          <button
            type="button"
            onClick={onBackToExercises}
            className="ddk-btn-primary px-6 py-2.5 text-sm"
          >
            Quay lại Bài tập
          </button>
        )}
      </div>
    );
  }

  const availableModes: { id: GameTemplate; label: string; emoji: string; count: number }[] = [
    {
      id: "obstacle_run",
      label: "Chú ếch vượt suối",
      emoji: "🐸",
      count: data.obstacleRounds.length,
    },
    {
      id: "flip_match",
      label: "Lật thẻ ghép đôi",
      emoji: "🃏",
      count: data.flipPairs.length >= 2 ? data.flipPairs.length : 0,
    },
    {
      id: "train_sort",
      label: "Xếp toa tàu",
      emoji: "🚂",
      count: data.trainRounds.length,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Arena Header + Mode Switcher */}
      <div
        className={`ddk-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 ${
          isPrimary
            ? "bg-gradient-to-r from-emerald-50 via-amber-50 to-sky-50 border-emerald-300"
            : "bg-white"
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 flex items-center justify-center text-2xl shrink-0 ${
              isPrimary
                ? "rounded-2xl bg-emerald-500 text-white shadow-[0_3px_0_#15803d]"
                : "rounded-lg bg-slate-900 text-[#D4F638]"
            }`}
          >
            🎮
          </div>
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              Trò chơi tương tác · {GAME_TEMPLATE_LABELS[activeMode]}
            </div>
            <h2 className="ddk-heading text-lg sm:text-xl font-extrabold text-slate-900">
              {gameConfig.title || data.lessonTitle}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {availableModes
            .filter((m) => m.count > 0)
            .map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setActiveMode(m.id);
                  setRewardResult(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold border transition ${
                  isPrimary ? "rounded-full" : "rounded-lg"
                } ${
                  activeMode === m.id
                    ? isPrimary
                      ? "bg-emerald-500 text-white border-emerald-600 shadow-sm"
                      : "bg-slate-900 text-[#D4F638] border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span>{m.emoji}</span>
                <span>{m.label}</span>
                {m.id === gameConfig.template && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 text-[10px]">
                    Chính
                  </span>
                )}
              </button>
            ))}
        </div>
      </div>

      {/* Victory Banner or Active Game */}
      {rewardResult ? (
        <div
          className={`ddk-card p-8 text-center max-w-2xl mx-auto border-2 ${
            isPrimary
              ? "border-amber-400 bg-gradient-to-br from-amber-50 via-white to-emerald-50"
              : "border-slate-900 bg-white"
          }`}
        >
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 border-4 border-amber-300 flex items-center justify-center text-4xl animate-bounce">
            🏆
          </div>
          <h3 className="ddk-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
            Xuất sắc! Hoàn thành thử thách!
          </h3>
          <p className="text-slate-600 text-sm sm:text-base mt-2">
            Điểm trò chơi: <strong className="text-emerald-700">{rewardResult.score}/100</strong> ·
            Thưởng thêm <strong className="text-amber-600">+{rewardResult.starsEarned} sao</strong>
          </p>

          <div className="flex items-center justify-center gap-1.5 my-5">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Star
                key={idx}
                className={`w-9 h-9 ${
                  idx < rewardResult.starsEarned
                    ? "text-amber-400 fill-amber-400"
                    : "text-slate-200"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setRewardResult(null)}
              className="ddk-btn-primary px-6 py-3 inline-flex items-center gap-2 text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              Chơi lại trò chơi
            </button>
            {onBackToExercises && (
              <button
                type="button"
                onClick={onBackToExercises}
                className={`px-5 py-3 border border-slate-300 bg-white font-bold text-sm hover:bg-slate-50 ${
                  isPrimary ? "rounded-full" : "rounded-lg"
                }`}
              >
                Xem lại Bài tập
              </button>
            )}
          </div>
        </div>
      ) : activeMode === "obstacle_run" ? (
        <ObstacleRunGame
          rounds={data.obstacleRounds}
          isPrimary={isPrimary}
          onComplete={handleFinishGame}
        />
      ) : activeMode === "flip_match" ? (
        <FlipMatchGame
          pairs={data.flipPairs}
          isPrimary={isPrimary}
          onComplete={handleFinishGame}
        />
      ) : (
        <TrainSortGame
          rounds={data.trainRounds}
          isPrimary={isPrimary}
          onComplete={handleFinishGame}
        />
      )}
    </div>
  );
}

/* ============================================================================
   GAME 1: CHÚ ẾCH VƯỢT SUỐI (Obstacle Run)
   ============================================================================ */
function ObstacleRunGame({
  rounds,
  isPrimary,
  onComplete,
}: {
  rounds: GameObstacleRound[];
  isPrimary: boolean;
  onComplete: (score: number) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [frogStep, setFrogStep] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);

  const current = rounds[idx];
  const shuffledOptions = useMemo(
    () => (current ? shuffleArray(current.options) : []),
    [current]
  );

  const handlePick = (optId: string) => {
    if (pickedOptionId || !current) return;
    setPickedOptionId(optId);
    const isCorrect = optId === current.correctOptionId;

    if (isCorrect) {
      playChime("success");
      setCorrectCount((c) => c + 1);
      setCombo((cb) => cb + 1);
      setFrogStep((s) => s + 1);
    } else {
      playChime("wrong");
      setCombo(0);
      setLives((lv) => Math.max(0, lv - 1));
    }
  };

  const handleNext = () => {
    if (lives <= 0 || idx >= rounds.length - 1) {
      const score = Math.round((correctCount / Math.max(1, rounds.length)) * 100);
      onComplete(score);
      return;
    }
    setPickedOptionId(null);
    setIdx((i) => i + 1);
  };

  if (!current) return null;

  const isCorrectPick = pickedOptionId === current.correctOptionId;

  return (
    <div className="ddk-card p-5 sm:p-6 space-y-5">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Heart
              key={i}
              className={`w-6 h-6 transition ${
                i < lives
                  ? "text-rose-500 fill-rose-500"
                  : "text-slate-200 fill-slate-200"
              }`}
            />
          ))}
          {combo >= 2 && (
            <span className="ml-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
              <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
              Combo x{combo}
            </span>
          )}
        </div>

        <div className="text-xs font-extrabold text-slate-600">
          Chặng {idx + 1} / {rounds.length} · Đúng {correctCount} câu
        </div>
      </div>

      {/* River & Lily Pads Track */}
      <div className="rounded-2xl bg-gradient-to-r from-sky-100 via-cyan-100 to-emerald-100 border-2 border-sky-200 p-4 overflow-x-auto">
        <div className="flex items-center justify-between gap-2 min-w-[360px]">
          <div className="flex flex-col items-center shrink-0">
            <span className="text-2xl">{frogStep === 0 ? "🐸" : "🌿"}</span>
            <span className="text-[10px] font-bold text-sky-900">Bờ xuất phát</span>
          </div>
          {rounds.map((r, rIdx) => {
            const passed = rIdx < frogStep;
            const currentPad = rIdx + 1 === frogStep;
            return (
              <div key={r.id} className="flex-1 flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-lg font-extrabold transition-all ${
                    currentPad
                      ? "bg-emerald-500 border-emerald-700 text-white scale-110 shadow-md"
                      : passed
                        ? "bg-emerald-300 border-emerald-500 text-emerald-950"
                        : rIdx === idx
                          ? "bg-amber-100 border-amber-400 text-amber-900 animate-pulse"
                          : "bg-white/80 border-sky-300 text-slate-500"
                  }`}
                >
                  {currentPad ? "🐸" : rIdx + 1}
                </div>
              </div>
            );
          })}
          <div className="flex flex-col items-center shrink-0">
            <span className="text-2xl">🏁</span>
            <span className="text-[10px] font-bold text-emerald-900">Về đích</span>
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-200 space-y-4">
        <MathRichText
          content={current.prompt}
          className={`font-extrabold text-slate-900 ${
            isPrimary ? "text-xl sm:text-2xl" : "text-lg"
          }`}
        />
        {current.imageUrl && (
          <img
            src={current.imageUrl}
            alt="Minh họa"
            className="max-h-44 object-contain rounded-xl bg-white p-2 border border-slate-200"
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {shuffledOptions.map((opt, oIdx) => {
            const picked = pickedOptionId === opt.id;
            const isAnswer = opt.id === current.correctOptionId;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(pickedOptionId)}
                onClick={() => handlePick(opt.id)}
                className={`p-4 text-left border-2 transition flex items-center gap-3 font-bold ${
                  isPrimary ? "rounded-2xl" : "rounded-xl"
                } ${
                  pickedOptionId
                    ? isAnswer
                      ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                      : picked
                        ? "border-rose-500 bg-rose-100 text-rose-950"
                        : "border-slate-200 bg-white/70 text-slate-400"
                    : "border-amber-200 bg-white hover:border-amber-500 hover:bg-amber-50 shadow-xs"
                }`}
              >
                <span className="w-8 h-8 rounded-full bg-amber-400 text-white flex items-center justify-center text-sm font-extrabold shrink-0">
                  {String.fromCharCode(65 + oIdx)}
                </span>
                <MathRichText content={opt.text} className="flex-1" />
              </button>
            );
          })}
        </div>

        {pickedOptionId && (
          <div
            className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
              isCorrectPick
                ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                : "bg-rose-50 border-rose-300 text-rose-950"
            }`}
          >
            <div className="text-sm space-y-1 flex-1">
              <div className="font-extrabold">
                {isCorrectPick
                  ? "🎉 Tuyệt vời! Chú ếch đã nhảy qua lá sen!"
                  : "💡 Chú ếch trượt chân rồi! Xem giải thích nhé:"}
              </div>
              {current.explanation && (
                <MathRichText content={current.explanation} className="text-xs sm:text-sm" />
              )}
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="ddk-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-1.5"
            >
              {lives <= 0 || idx >= rounds.length - 1 ? "Xem kết quả" : "Nhảy tiếp"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   GAME 2: LẬT THẺ GHÉP ĐÔI (Flip & Match)
   ============================================================================ */
interface FlipCard {
  uid: string;
  pairId: string;
  side: "left" | "right";
  label: string;
  imageUrl?: string;
}

function FlipMatchGame({
  pairs,
  isPrimary,
  onComplete,
}: {
  pairs: GameFlipPair[];
  isPrimary: boolean;
  onComplete: (score: number) => void;
}) {
  const cards = useMemo<FlipCard[]>(() => {
    const raw: FlipCard[] = [];
    pairs.forEach((p) => {
      raw.push({
        uid: `${p.id}-L`,
        pairId: p.id,
        side: "left",
        label: p.left,
        imageUrl: p.leftImageUrl,
      });
      raw.push({
        uid: `${p.id}-R`,
        pairId: p.id,
        side: "right",
        label: p.right,
        imageUrl: p.rightImageUrl,
      });
    });
    return shuffleArray(raw);
  }, [pairs]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (matchedPairIds.length >= pairs.length) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [matchedPairIds.length, pairs.length]);

  const handleFlip = (card: FlipCard) => {
    if (locked) return;
    if (flipped.includes(card.uid) || matchedPairIds.includes(card.pairId)) return;

    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = cards.find((c) => c.uid === nextFlipped[0]);
      const second = card;
      if (first && first.pairId === second.pairId) {
        playChime("success");
        const nextMatched = [...matchedPairIds, first.pairId];
        setMatchedPairIds(nextMatched);
        setFlipped([]);
        if (nextMatched.length === pairs.length) {
          const efficiency = Math.max(
            60,
            Math.min(100, Math.round((pairs.length / Math.max(pairs.length, moves + 1)) * 115))
          );
          setTimeout(() => onComplete(efficiency), 450);
        }
      } else {
        playChime("wrong");
        setLocked(true);
        setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  return (
    <div className="ddk-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-extrabold text-slate-700">
          Lật 2 thẻ có nội dung ghép đôi đúng với nhau!
        </div>
        <div className="flex items-center gap-4 text-xs font-extrabold text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Đã ghép: {matchedPairIds.length}/{pairs.length}
          </span>
          <span>Lượt lật: {moves}</span>
          <span className="inline-flex items-center gap-1">
            <Timer className="w-4 h-4 text-sky-600" />
            {seconds}s
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {cards.map((card) => {
          const isMatched = matchedPairIds.includes(card.pairId);
          const isOpen = isMatched || flipped.includes(card.uid);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(card)}
              className={`min-h-[108px] p-3 border-2 transition-all flex flex-col items-center justify-center text-center ${
                isPrimary ? "rounded-2xl" : "rounded-xl"
              } ${
                isMatched
                  ? "border-emerald-400 bg-emerald-50 text-emerald-950 scale-[0.98]"
                  : isOpen
                    ? card.side === "left"
                      ? "border-amber-400 bg-amber-50 text-slate-900 shadow-sm"
                      : "border-sky-400 bg-sky-50 text-slate-900 shadow-sm"
                    : "border-amber-200 bg-gradient-to-br from-amber-400 to-orange-400 text-white hover:scale-[1.02] shadow-[0_4px_0_#b45309]"
              }`}
            >
              {isOpen ? (
                <div className="space-y-1.5 w-full">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isMatched
                        ? "bg-emerald-200 text-emerald-900"
                        : card.side === "left"
                          ? "bg-amber-200 text-amber-900"
                          : "bg-sky-200 text-sky-900"
                    }`}
                  >
                    {card.side === "left" ? "Vế A" : "Vế B"}
                  </span>
                  {card.imageUrl && (
                    <img
                      src={card.imageUrl}
                      alt={card.label}
                      className="max-h-14 mx-auto object-contain"
                    />
                  )}
                  <div className="text-sm font-extrabold break-words">
                    <MathRichText content={card.label} />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1">
                  <span className="text-2xl">🌟</span>
                  <span className="text-xs font-extrabold opacity-90">Lật thẻ</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   GAME 3: XẾP TOA TÀU (Train Sort / Ordering)
   ============================================================================ */
function TrainSortGame({
  rounds,
  isPrimary,
  onComplete,
}: {
  rounds: GameTrainRound[];
  isPrimary: boolean;
  onComplete: (score: number) => void;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [correctRounds, setCorrectRounds] = useState(0);
  const [checked, setChecked] = useState<"correct" | "wrong" | null>(null);

  const current = rounds[roundIdx];
  const [orderIds, setOrderIds] = useState<string[]>([]);

  useEffect(() => {
    if (!current) return;
    let shuffled = shuffleArray(current.items.map((it) => it.id));
    if (
      shuffled.length >= 2 &&
      shuffled.every((id, i) => id === current.items[i].id)
    ) {
      shuffled = [...shuffled.slice(1), shuffled[0]];
    }
    setOrderIds(shuffled);
    setChecked(null);
  }, [current]);

  if (!current) return null;

  const itemMap = new Map(current.items.map((it) => [it.id, it]));

  const swapCarriage = (from: number, to: number) => {
    if (checked === "correct" || to < 0 || to >= orderIds.length) return;
    const next = [...orderIds];
    [next[from], next[to]] = [next[to], next[from]];
    setOrderIds(next);
    setChecked(null);
  };

  const handleCheck = () => {
    const isCorrect = orderIds.every((id, i) => id === current.items[i].id);
    if (isCorrect) {
      playChime("success");
      setChecked("correct");
      setCorrectRounds((c) => c + 1);
    } else {
      playChime("wrong");
      setChecked("wrong");
    }
  };

  const handleNext = () => {
    if (roundIdx >= rounds.length - 1) {
      const score = Math.round((correctRounds / Math.max(1, rounds.length)) * 100);
      onComplete(score);
      return;
    }
    setRoundIdx((i) => i + 1);
  };

  const carriageColors = [
    "bg-amber-100 border-amber-400 text-amber-950",
    "bg-sky-100 border-sky-400 text-sky-950",
    "bg-emerald-100 border-emerald-400 text-emerald-950",
    "bg-violet-100 border-violet-400 text-violet-950",
    "bg-rose-100 border-rose-400 text-rose-950",
  ];

  return (
    <div className="ddk-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
          Chuyến tàu {roundIdx + 1} / {rounds.length}
        </div>
        <div className="text-xs font-bold text-slate-500">
          Bấm mũi tên để đổi vị trí các toa tàu cho đúng thứ tự!
        </div>
      </div>

      <MathRichText
        content={current.prompt}
        className={`font-extrabold text-slate-900 ${
          isPrimary ? "text-xl" : "text-lg"
        }`}
      />

      {/* Train Track */}
      <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 overflow-x-auto">
        <div className="flex items-stretch gap-3 min-w-[420px]">
          <div className="w-20 shrink-0 rounded-2xl bg-slate-900 text-[#D4F638] flex flex-col items-center justify-center p-2">
            <span className="text-3xl">🚂</span>
            <span className="text-[10px] font-extrabold mt-1">Đầu tàu</span>
          </div>

          {orderIds.map((id, idx) => {
            const item = itemMap.get(id);
            if (!item) return null;
            return (
              <div
                key={id}
                className={`flex-1 min-w-[110px] rounded-2xl border-2 p-3 flex flex-col justify-between gap-2 ${
                  carriageColors[idx % carriageColors.length]
                }`}
              >
                <div className="text-[11px] font-extrabold opacity-70">
                  Toa {idx + 1}
                </div>
                <div className="font-extrabold text-sm text-center py-1">
                  <MathRichText content={item.text} />
                </div>
                <div className="flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0 || checked === "correct"}
                    onClick={() => swapCarriage(idx, idx - 1)}
                    className="p-1.5 rounded-full bg-white/80 hover:bg-white border border-slate-300 disabled:opacity-30"
                    title="Đổi sang trái"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === orderIds.length - 1 || checked === "correct"}
                    onClick={() => swapCarriage(idx, idx + 1)}
                    className="p-1.5 rounded-full bg-white/80 hover:bg-white border border-slate-300 disabled:opacity-30"
                    title="Đổi sang phải"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {checked && (
        <div
          className={`p-4 rounded-xl border text-sm ${
            checked === "correct"
              ? "bg-emerald-50 border-emerald-300 text-emerald-950"
              : "bg-rose-50 border-rose-300 text-rose-950"
          }`}
        >
          <div className="font-extrabold mb-1">
            {checked === "correct"
              ? "🎉 Đoàn tàu sẵn sàng khởi hành! Chính xác rồi!"
              : "💡 Thứ tự các toa chưa khớp, em thử sắp xếp lại nhé!"}
          </div>
          {checked === "correct" && current.explanation && (
            <MathRichText content={current.explanation} className="text-xs sm:text-sm" />
          )}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        {checked !== "correct" ? (
          <button
            type="button"
            onClick={handleCheck}
            className="ddk-btn-primary px-6 py-3 inline-flex items-center gap-2 text-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            Kiểm tra & Cho tàu chạy!
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="ddk-btn-primary px-6 py-3 inline-flex items-center gap-2 text-sm bg-emerald-500"
          >
            <Trophy className="w-4 h-4" />
            {roundIdx >= rounds.length - 1 ? "Hoàn thành trò chơi" : "Chuyến tàu tiếp theo"}
          </button>
        )}
      </div>
    </div>
  );
}
