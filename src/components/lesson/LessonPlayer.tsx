"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Gamepad2,
  ListChecks,
  Lock,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import { TheoryBlockView } from "./TheoryBlockView";
import { ExerciseInteractive } from "./ExerciseInteractive";
import { LessonGameArena } from "./LessonGameArena";
import { Cap1AppliedGamesArena } from "@/components/cap1/Cap1AppliedGamesArena";
import {
  LuxuryGamepadIcon,
  LuxuryLightbulbIcon,
} from "@/components/cap1/Cap1Illustrations";
import { playChime } from "@/lib/sound";
import type {
  DifficultyLevel,
  EducationLevel,
  GameConfig,
  GradedQuestionResult,
  StudentAnswerValue,
  StudentExerciseDTO,
  TheoryBlockDTO,
} from "@/types/curriculum";
import { DIFFICULTY_LABELS } from "@/types/curriculum";

export interface LessonPlayerData {
  id: string;
  title: string;
  summary: string;
  educationLevel: EducationLevel;
  grade: number;
  subjectName: string;
  textbookName: string;
  chapterTitle: string;
  gameConfig: GameConfig;
  theoryBlocks: TheoryBlockDTO[];
  exercises: StudentExerciseDTO[];
  gameCompatibleCount: number;
}

interface LessonPlayerProps {
  lesson: LessonPlayerData;
  initialTheoryCompleted?: boolean;
  initialLessonCompleted?: boolean;
  initialStep?: "theory" | "exercises" | "game";
  themeOverride?: EducationLevel;
  previewMode?: boolean;
}

export function LessonPlayer({
  lesson,
  initialTheoryCompleted = false,
  initialLessonCompleted = false,
  initialStep,
  themeOverride,
  previewMode = false,
}: LessonPlayerProps) {
  const activeLevel: EducationLevel = themeOverride || lesson.educationLevel;
  const isPrimary = activeLevel === "primary";

  const [step, setStep] = useState<"theory" | "exercises" | "game">(
    initialStep || (lesson.theoryBlocks.length === 0 ? "exercises" : "theory")
  );
  const [theoryCompleted, setTheoryCompleted] = useState<boolean>(
    initialTheoryCompleted ||
      initialLessonCompleted ||
      initialStep === "exercises" ||
      initialStep === "game" ||
      lesson.theoryBlocks.length <= 1
  );
  const [currentTheoryIdx, setCurrentTheoryIdx] = useState(0);

  // Exercises state
  const [answers, setAnswers] = useState<Record<string, StudentAnswerValue>>({});
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);
  const [secondaryMode, setSecondaryMode] = useState<"exam" | "practice">("exam");
  const [checkedMap, setCheckedMap] = useState<Record<string, GradedQuestionResult>>({});
  const [submitting, setSubmitting] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finalReport, setFinalReport] = useState<{
    score: number;
    correctCount: number;
    totalQuestions: number;
    durationSeconds: number;
    starsEarned: number;
    byDifficulty: Record<DifficultyLevel, { total: number; correct: number }>;
    results: GradedQuestionResult[];
  } | null>(null);

  // Timer when in exercises step before final submit
  useEffect(() => {
    if (step !== "exercises" || finalReport) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [step, finalReport]);

  // Unlock theory when reaching last block in Primary mode
  useEffect(() => {
    if (
      step === "theory" &&
      lesson.theoryBlocks.length > 0 &&
      currentTheoryIdx >= lesson.theoryBlocks.length - 1
    ) {
      setTheoryCompleted(true);
    }
  }, [step, currentTheoryIdx, lesson.theoryBlocks.length]);

  const handleCompleteTheory = async () => {
    setTheoryCompleted(true);
    if (!previewMode) {
      await fetch(`/api/lessons/${lesson.id}/theory-complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lastBlock: lesson.theoryBlocks.length }),
      }).catch(() => {});
    }
    setStep("exercises");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCheckSingle = async (exerciseId: string) => {
    if (previewMode) {
      setCheckedMap((prev) => ({
        ...prev,
        [exerciseId]: {
          exerciseId,
          isCorrect: true,
          difficulty: "easy",
          questionType: "single_choice",
          studentAnswer: answers[exerciseId] ?? null,
          correctAnswer: null,
          explanation: "Chế độ Xem trước Admin: đáp án được mô phỏng đúng.",
        },
      }));
      return;
    }

    const res = await fetch(`/api/lessons/${lesson.id}/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseId,
        answer: answers[exerciseId] ?? null,
      }),
    });
    const data = await res.json();
    if (data.result) {
      setCheckedMap((prev) => ({ ...prev, [exerciseId]: data.result }));
      if (isPrimary) {
        playChime(data.result.isCorrect ? "success" : "wrong");
      }
    }
  };

  const handleSubmitAll = async () => {
    if (previewMode) {
      const total = lesson.exercises.length;
      setFinalReport({
        score: 100,
        correctCount: total,
        totalQuestions: total,
        durationSeconds: elapsedSeconds,
        starsEarned: 5,
        byDifficulty: {
          easy: { total: 1, correct: 1 },
          medium: { total: 1, correct: 1 },
          hard: { total: 1, correct: 1 },
        },
        results: [],
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          durationSeconds: elapsedSeconds,
        }),
      });
      const data = await res.json();
      setFinalReport(data);

      const map: Record<string, GradedQuestionResult> = {};
      for (const r of data.results || []) {
        map[r.exerciseId] = r;
      }
      setCheckedMap(map);

      if (isPrimary) {
        playChime("complete");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div data-theme={activeLevel} className="ddk-theme-root rounded-2xl p-3 md:p-6">
      {/* Lesson Top Banner */}
      {isPrimary ? (
        <div className="ddk-card p-4 sm:p-5 mb-5 flex flex-wrap items-center justify-between gap-4">
          <h1 className="ddk-heading font-extrabold text-xl sm:text-2xl text-amber-950">
            {lesson.title}
          </h1>

          {/* Cấp 1: ONLY 2 Modes — Khám phá (Lightbulb) & Vận dụng (Game Console) */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playChime("success");
                setStep("theory");
              }}
              title="Khám phá"
              aria-label="Khám phá"
              className={`h-14 px-4 rounded-2xl border-2 flex items-center gap-2 transition cursor-pointer ${
                step === "theory"
                  ? "bg-amber-100 border-amber-400 shadow-[0_4px_0_#f59e0b] scale-105 text-amber-950"
                  : "bg-white border-amber-200 hover:border-amber-400 opacity-85 hover:opacity-100 text-slate-700"
              }`}
            >
              <LuxuryLightbulbIcon
                className="w-9 h-9"
                active={step === "theory"}
              />
              <span className="ddk-heading text-sm sm:text-base font-extrabold">
                Khám phá
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playChime("success");
                setStep("exercises");
              }}
              title="Vận dụng"
              aria-label="Vận dụng"
              className={`h-14 px-4 rounded-2xl border-2 flex items-center gap-2 transition cursor-pointer ${
                step === "exercises" || step === "game"
                  ? "bg-emerald-100 border-emerald-400 shadow-[0_4px_0_#10b981] scale-105 text-emerald-950"
                  : "bg-white border-emerald-200 hover:border-emerald-400 opacity-85 hover:opacity-100 text-slate-700"
              }`}
            >
              <LuxuryGamepadIcon
                className="w-10 h-10"
                active={step === "exercises" || step === "game"}
              />
              <span className="ddk-heading text-sm sm:text-base font-extrabold">
                Vận dụng
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="ddk-card p-5 md:p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded bg-slate-100 text-slate-800">
                Lớp {lesson.grade} · {lesson.subjectName}
              </span>
              <span className="px-3 py-1 rounded bg-lime-100 text-slate-900">
                {lesson.textbookName}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span>{lesson.chapterTitle}</span>
            </div>
          </div>

          <h1 className="ddk-heading font-extrabold text-2xl text-slate-900">
            {lesson.title}
          </h1>
          {lesson.summary && (
            <p className="mt-1.5 text-sm text-slate-600">{lesson.summary}</p>
          )}

          {/* 3-Step Navigation Bar for Cấp 2 */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setStep("theory")}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold border transition rounded-lg ${
                step === "theory"
                  ? "bg-slate-900 text-[#D4F638] border-slate-900"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              1. Lý thuyết ({lesson.theoryBlocks.length})
            </button>

            <button
              type="button"
              disabled={!theoryCompleted && !previewMode}
              onClick={() => setStep("exercises")}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold border transition rounded-lg ${
                step === "exercises"
                  ? "bg-slate-900 text-[#D4F638] border-slate-900"
                  : !theoryCompleted && !previewMode
                    ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {!theoryCompleted && !previewMode ? (
                <Lock className="w-4 h-4" />
              ) : (
                <ListChecks className="w-4 h-4" />
              )}
              2. Bài tập ({lesson.exercises.length})
            </button>

            {(() => {
              const gameUnlocked = Boolean(
                finalReport ||
                  initialLessonCompleted ||
                  initialStep === "game" ||
                  previewMode
              );
              return (
                <button
                  type="button"
                  disabled={!gameUnlocked}
                  onClick={() => setStep("game")}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold border transition rounded-lg ${
                    step === "game"
                      ? "bg-slate-900 text-[#D4F638] border-slate-900"
                      : !gameUnlocked
                        ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {!gameUnlocked ? (
                    <Lock className="w-4 h-4" />
                  ) : (
                    <Gamepad2 className="w-4 h-4" />
                  )}
                  3. Trò chơi tương tác
                </button>
              );
            })()}
          </div>
        </div>
      )}

      {/* =========================================================
          STEP 1: THEORY
          ========================================================= */}
      {step === "theory" && (
        <div>
          {lesson.theoryBlocks.length === 0 ? (
            <div className="ddk-card p-8 text-center">
              <p className="text-slate-600 mb-4">
                Bài học này chưa có khối lý thuyết. Chuyển thẳng sang phần Bài tập!
              </p>
              <button
                type="button"
                onClick={handleCompleteTheory}
                className="ddk-btn-primary px-6 py-3"
              >
                Bắt đầu làm bài tập
              </button>
            </div>
          ) : isPrimary ? (
            /* CẤP 1: Visual Single Card Flow (Minimal Text) */
            <div className="space-y-5">
              <div className="flex items-center justify-center gap-2">
                {lesson.theoryBlocks.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`Thẻ ${idx + 1}`}
                    onClick={() => setCurrentTheoryIdx(idx)}
                    className={`h-3.5 rounded-full transition-all cursor-pointer ${
                      idx === currentTheoryIdx
                        ? "w-10 bg-amber-500"
                        : idx < currentTheoryIdx
                          ? "w-3.5 bg-emerald-400"
                          : "w-3.5 bg-amber-200"
                    }`}
                  />
                ))}
              </div>

              <TheoryBlockView
                block={lesson.theoryBlocks[currentTheoryIdx]}
                level="primary"
                index={currentTheoryIdx}
              />

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={currentTheoryIdx === 0}
                  onClick={() => setCurrentTheoryIdx((i) => Math.max(0, i - 1))}
                  aria-label="Trước"
                  className="w-14 h-12 rounded-full border-2 border-amber-300 bg-white flex items-center justify-center text-slate-700 disabled:opacity-35 shadow-xs transition cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                {currentTheoryIdx < lesson.theoryBlocks.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      playChime("success");
                      setCurrentTheoryIdx((i) => i + 1);
                    }}
                    aria-label="Tiếp theo"
                    className="h-12 px-8 rounded-full bg-amber-400 hover:bg-amber-500 text-white shadow-[0_4px_0_#b45309] active:translate-y-0.5 flex items-center justify-center transition cursor-pointer"
                  >
                    <ArrowRight className="w-6 h-6" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      playChime("success");
                      handleCompleteTheory();
                    }}
                    title="Vận dụng"
                    aria-label="Vận dụng"
                    className="h-14 px-7 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 border-2 border-emerald-600 shadow-[0_4px_0_#047857] active:translate-y-0.5 inline-flex items-center gap-2 transition cursor-pointer"
                  >
                    <LuxuryGamepadIcon className="w-10 h-10" />
                    <ArrowRight className="w-5 h-5 text-white" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* CẤP 2: Structured List + Sticky TOC Sidebar + Progress */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <aside className="lg:col-span-4 lg:sticky lg:top-20 ddk-card p-4 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-1.5">
                    <span>MỤC LỤC LÝ THUYẾT</span>
                    <span>{lesson.theoryBlocks.length} phần</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-900 transition-all"
                      style={{ width: theoryCompleted ? "100%" : "65%" }}
                    />
                  </div>
                </div>

                <nav className="space-y-1">
                  {lesson.theoryBlocks.map((b, idx) => (
                    <a
                      key={b.id}
                      href={`#theory-block-${b.id || idx}`}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
                    >
                      <span className="w-5 h-5 rounded bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="truncate">{b.title}</span>
                    </a>
                  ))}
                </nav>

                <button
                  type="button"
                  onClick={handleCompleteTheory}
                  className="ddk-btn-primary w-full py-2.5 px-4 flex items-center justify-center gap-2 text-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Bắt đầu làm bài tập
                </button>
              </aside>

              <div className="lg:col-span-8 space-y-5">
                {lesson.theoryBlocks.map((block, idx) => (
                  <TheoryBlockView
                    key={block.id || idx}
                    block={block}
                    level="secondary"
                    index={idx}
                  />
                ))}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCompleteTheory}
                    className="ddk-btn-primary px-6 py-3 inline-flex items-center gap-2"
                  >
                    Hoàn thành Lý thuyết & Làm bài tập
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          STEP 2 & 3: VẬN DỤNG (Cấp 1 = ONLY 3 integrated games)
          ========================================================= */}
      {(step === "exercises" || step === "game") && isPrimary && (
        <Cap1AppliedGamesArena lessonId={lesson.id} previewMode={previewMode} />
      )}

      {/* =========================================================
          STEP 2: EXERCISES (Cấp 2)
          ========================================================= */}
      {step === "exercises" && !isPrimary && (
        <div className="space-y-6">
          {lesson.exercises.length === 0 ? (
            <div className="ddk-card p-8 text-center text-slate-600">
              Bài học này chưa có câu hỏi bài tập.
            </div>
          ) : (
            /* CẤP 2: Exam Mode / Practice Mode + Timer + Full Submit */
            <div className="space-y-5">
              <div className="ddk-card p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSecondaryMode("exam")}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-bold border ${
                      secondaryMode === "exam"
                        ? "bg-slate-900 text-[#D4F638] border-slate-900"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    Chế độ Kiểm tra (Nộp cả bài)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSecondaryMode("practice")}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-bold border ${
                      secondaryMode === "practice"
                        ? "bg-slate-900 text-[#D4F638] border-slate-900"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    Chế độ Luyện tập (Kiểm tra từng câu)
                  </button>
                </div>

                <div className="flex items-center gap-4 text-sm font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-slate-500" />
                    {formatDuration(elapsedSeconds)}
                  </span>
                  <span>
                    Đã làm: {Object.keys(answers).length}/{lesson.exercises.length}
                  </span>
                </div>
              </div>

              {lesson.exercises.map((ex, idx) => (
                <div key={ex.id} className="space-y-2">
                  <ExerciseInteractive
                    exercise={ex}
                    index={idx}
                    level="secondary"
                    value={answers[ex.id]}
                    onChange={(val) =>
                      setAnswers((prev) => ({ ...prev, [ex.id]: val }))
                    }
                    gradedResult={checkedMap[ex.id]}
                    disabled={Boolean(finalReport)}
                  />
                  {secondaryMode === "practice" && !finalReport && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleCheckSingle(ex.id)}
                        className="px-4 py-1.5 rounded-md text-xs font-bold bg-slate-800 text-white hover:bg-slate-900"
                      >
                        Kiểm tra câu {idx + 1}
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {!finalReport && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitAll}
                    className="ddk-btn-primary px-8 py-3 inline-flex items-center gap-2 text-base"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    {submitting ? "Đang chấm bài..." : "Nộp bài"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Final Score Summary Report */}
          {finalReport && (
            <div
              className={`ddk-card p-6 md:p-8 border-2 ${
                isPrimary
                  ? "border-amber-400 bg-gradient-to-br from-amber-50 to-emerald-50"
                  : "border-slate-900 bg-white"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-1">
                    Kết quả hoàn thành bài tập
                  </div>
                  <h2 className="ddk-heading text-3xl font-extrabold text-slate-900">
                    Điểm số: {finalReport.score}/100 ({finalReport.correctCount}/
                    {finalReport.totalQuestions} câu đúng)
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Thời gian làm bài: {formatDuration(finalReport.durationSeconds)} ·
                    Nhận được +{finalReport.starsEarned} sao thưởng
                  </p>
                </div>

                {isPrimary ? (
                  <div className="flex items-center gap-1 bg-white px-4 py-2 rounded-full border-2 border-amber-300">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-7 h-7 ${
                          i < finalReport.starsEarned
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-[#D4F638] font-bold">
                    <Award className="w-5 h-5" />
                    +{finalReport.starsEarned} điểm thưởng
                  </div>
                )}
              </div>

              {/* Difficulty Breakdown for Cấp 2 */}
              {!isPrimary && (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(["easy", "medium", "hard"] as DifficultyLevel[]).map((diff) => {
                    const stat = finalReport.byDifficulty[diff];
                    const pct =
                      stat && stat.total > 0
                        ? Math.round((stat.correct / stat.total) * 100)
                        : null;
                    return (
                      <div
                        key={diff}
                        className="p-3 rounded-lg border border-slate-200 bg-slate-50"
                      >
                        <div className="text-xs font-bold text-slate-500">
                          {DIFFICULTY_LABELS[diff]}
                        </div>
                        <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                          {stat.correct}/{stat.total} đúng{" "}
                          {pct !== null ? `(${pct}%)` : ""}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep("game");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  aria-label="Chơi game"
                  className={
                    isPrimary
                      ? "h-14 px-8 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 border-2 border-emerald-600 shadow-[0_4px_0_#047857] inline-flex items-center justify-center cursor-pointer"
                      : "ddk-btn-primary px-6 py-3 inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600"
                  }
                >
                  {isPrimary ? (
                    <LuxuryGamepadIcon className="w-10 h-10" />
                  ) : (
                    <>
                      <Gamepad2 className="w-5 h-5" />
                      Chơi Trò chơi tương tác ngay!
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFinalReport(null);
                    setCheckedMap({});
                    setAnswers({});
                    setCurrentExerciseIdx(0);
                    setElapsedSeconds(0);
                  }}
                  className={`px-5 py-3 border border-slate-300 bg-white font-semibold text-sm hover:bg-slate-50 ${
                    isPrimary ? "rounded-2xl" : "rounded-lg"
                  }`}
                >
                  {isPrimary ? "Làm lại" : "Làm lại bài tập"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          STEP 3: INTERACTIVE MINI-GAME ARENA (Cấp 2)
          ========================================================= */}
      {step === "game" && !isPrimary && (
        <LessonGameArena
          lessonId={lesson.id}
          level={activeLevel}
          gameConfig={lesson.gameConfig}
          previewMode={previewMode}
          onBackToExercises={() => setStep("exercises")}
        />
      )}
    </div>
  );
}
