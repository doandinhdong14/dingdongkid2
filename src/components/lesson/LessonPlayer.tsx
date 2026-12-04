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
      <div className="ddk-card p-5 md:p-6 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span
              className={`px-3 py-1 ${
                isPrimary
                  ? "rounded-full bg-amber-100 text-amber-800"
                  : "rounded bg-slate-100 text-slate-800"
              }`}
            >
              Lớp {lesson.grade} · {lesson.subjectName}
            </span>
            <span
              className={`px-3 py-1 ${
                isPrimary
                  ? "rounded-full bg-sky-100 text-sky-800"
                  : "rounded bg-lime-100 text-slate-900"
              }`}
            >
              {lesson.textbookName}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>{lesson.chapterTitle}</span>
          </div>
        </div>

        <h1
          className={`ddk-heading font-extrabold ${
            isPrimary ? "text-2xl md:text-3xl text-amber-950" : "text-2xl text-slate-900"
          }`}
        >
          {lesson.title}
        </h1>
        {lesson.summary && (
          <p className="mt-1.5 text-sm text-slate-600">{lesson.summary}</p>
        )}

        {/* 3-Step Navigation Bar (Lý thuyết -> Bài tập -> Trò chơi) */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setStep("theory")}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold border transition ${
              isPrimary ? "rounded-full" : "rounded-lg"
            } ${
              step === "theory"
                ? isPrimary
                  ? "bg-amber-400 text-white border-amber-500 shadow-sm"
                  : "bg-slate-900 text-[#D4F638] border-slate-900"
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
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold border transition ${
              isPrimary ? "rounded-full" : "rounded-lg"
            } ${
              step === "exercises"
                ? isPrimary
                  ? "bg-sky-500 text-white border-sky-600 shadow-sm"
                  : "bg-slate-900 text-[#D4F638] border-slate-900"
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
                className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold border transition ${
                  isPrimary ? "rounded-full" : "rounded-lg"
                } ${
                  step === "game"
                    ? isPrimary
                      ? "bg-emerald-500 text-white border-emerald-600 shadow-sm"
                      : "bg-slate-900 text-[#D4F638] border-slate-900"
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
            /* CẤP 1: Single Card Flow + Mascot */
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3 bg-amber-50 border-2 border-amber-200 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-amber-400 text-white flex items-center justify-center text-2xl shadow-sm">
                    🐥
                  </div>
                  <div>
                    <div className="font-extrabold text-amber-900 text-sm">
                      DingDong Mascot đồng hành
                    </div>
                    <div className="text-xs text-amber-800">
                      Thẻ {currentTheoryIdx + 1} / {lesson.theoryBlocks.length} — Đọc kỹ từng thẻ để mở khóa Bài tập nhé!
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {lesson.theoryBlocks.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setCurrentTheoryIdx(idx)}
                      className={`h-3 rounded-full transition-all ${
                        idx === currentTheoryIdx
                          ? "w-8 bg-amber-500"
                          : idx < currentTheoryIdx
                            ? "w-3 bg-emerald-400"
                            : "w-3 bg-amber-200"
                      }`}
                    />
                  ))}
                </div>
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
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border-2 border-amber-300 bg-white font-bold text-slate-700 disabled:opacity-40"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Thẻ trước
                </button>

                {currentTheoryIdx < lesson.theoryBlocks.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentTheoryIdx((i) => i + 1)}
                    className="ddk-btn-primary inline-flex items-center gap-2 px-7 py-3 text-base"
                  >
                    Tiếp theo
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleCompleteTheory}
                    className="ddk-btn-primary inline-flex items-center gap-2 px-7 py-3 text-base bg-emerald-500 hover:bg-emerald-600"
                  >
                    <Sparkles className="w-5 h-5" />
                    Bắt đầu làm bài tập!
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
          STEP 2: EXERCISES
          ========================================================= */}
      {step === "exercises" && (
        <div className="space-y-6">
          {lesson.exercises.length === 0 ? (
            <div className="ddk-card p-8 text-center text-slate-600">
              Bài học này chưa có câu hỏi bài tập.
            </div>
          ) : isPrimary ? (
            /* CẤP 1: 1 question per screen + Instant Feedback */
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 bg-sky-50 border-2 border-sky-200 rounded-2xl p-4">
                <div className="font-bold text-sky-900 text-sm">
                  Câu hỏi {currentExerciseIdx + 1} / {lesson.exercises.length}
                </div>
                <div className="flex items-center gap-1.5">
                  {lesson.exercises.map((ex, i) => {
                    const checked = checkedMap[ex.id];
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => setCurrentExerciseIdx(i)}
                        className={`w-8 h-8 rounded-full text-xs font-extrabold border-2 transition ${
                          i === currentExerciseIdx
                            ? "bg-sky-500 text-white border-sky-600 scale-110"
                            : checked?.isCorrect
                              ? "bg-emerald-500 text-white border-emerald-600"
                              : checked && !checked.isCorrect
                                ? "bg-rose-400 text-white border-rose-500"
                                : "bg-white text-slate-600 border-sky-200"
                        }`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {(() => {
                const ex = lesson.exercises[currentExerciseIdx];
                const graded = checkedMap[ex.id];
                return (
                  <>
                    <ExerciseInteractive
                      exercise={ex}
                      index={currentExerciseIdx}
                      level="primary"
                      value={answers[ex.id]}
                      onChange={(val) =>
                        setAnswers((prev) => ({ ...prev, [ex.id]: val }))
                      }
                      gradedResult={graded}
                      disabled={Boolean(finalReport)}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={currentExerciseIdx === 0}
                        onClick={() =>
                          setCurrentExerciseIdx((i) => Math.max(0, i - 1))
                        }
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full border-2 border-amber-300 bg-white font-bold text-slate-700 disabled:opacity-40"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Câu trước
                      </button>

                      <div className="flex items-center gap-3">
                        {!graded && (
                          <button
                            type="button"
                            onClick={() => handleCheckSingle(ex.id)}
                            className="px-6 py-3 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-bold shadow-[0_4px_0_#0369a1]"
                          >
                            Kiểm tra đáp án
                          </button>
                        )}

                        {currentExerciseIdx < lesson.exercises.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => setCurrentExerciseIdx((i) => i + 1)}
                            className="ddk-btn-primary inline-flex items-center gap-2 px-6 py-3"
                          >
                            Câu tiếp theo
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={handleSubmitAll}
                            className="ddk-btn-primary inline-flex items-center gap-2 px-7 py-3 bg-emerald-500"
                          >
                            <Trophy className="w-5 h-5" />
                            {submitting ? "Đang chấm..." : "Nộp bài & Nhận sao!"}
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                );
              })()}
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
                  className="ddk-btn-primary px-6 py-3 inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600"
                >
                  <Gamepad2 className="w-5 h-5" />
                  Chơi Trò chơi tương tác ngay!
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
                  className="px-5 py-3 rounded-lg border border-slate-300 bg-white font-semibold text-sm hover:bg-slate-50"
                >
                  Làm lại bài tập
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          STEP 3: INTERACTIVE MINI-GAME ARENA
          ========================================================= */}
      {step === "game" && (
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
