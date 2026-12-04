"use client";

import React, { Suspense, use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  Send,
} from "lucide-react";
import { useCap2 } from "@/components/cap2/Cap2Context";
import { ExerciseInteractive } from "@/components/lesson/ExerciseInteractive";
import {
  DIFFICULTY_LABELS,
  EXAM_TYPE_LABELS,
  type DifficultyLevel,
  type ExamType,
  type GradedQuestionResult,
  type StudentAnswerValue,
  type StudentExerciseDTO,
} from "@/types/curriculum";

interface ExamPayload {
  id: string;
  title: string;
  examType: ExamType;
  grade: number;
  subject: { id: string; code: string; name: string };
  chapterScope: string;
  durationMinutes: number;
  questionCount: number;
  questions: StudentExerciseDTO[];
}

interface ExamSubmitResult {
  score: number;
  scale10Score: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  starsEarned: number;
  byDifficulty: Record<DifficultyLevel, { total: number; correct: number }>;
  results: GradedQuestionResult[];
}

function isQuestionAnswered(val: StudentAnswerValue | undefined): boolean {
  if (!val) return false;
  if ("optionId" in val) return Boolean(val.optionId);
  if ("optionIds" in val) return val.optionIds.length > 0;
  if ("blanks" in val)
    return Object.values(val.blanks).some((s) => s.trim().length > 0);
  if ("matches" in val) return Object.keys(val.matches).length > 0;
  if ("orderedIds" in val) return val.orderedIds.length > 0;
  return false;
}

function ExamRunnerContent({ examId }: { examId: string }) {
  const searchParams = useSearchParams();
  const isPreview = searchParams.get("preview") === "1";
  const { setGrade } = useCap2();

  const [exam, setExam] = useState<ExamPayload | null>(null);
  const [similarExams, setSimilarExams] = useState<
    { id: string; title: string; examType: ExamType }[]
  >([]);
  const [answers, setAnswers] = useState<Record<string, StudentAnswerValue>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [report, setReport] = useState<ExamSubmitResult | null>(null);
  const [gradedMap, setGradedMap] = useState<
    Record<string, GradedQuestionResult>
  >({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const autoSubmittedRef = useRef(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/exams/${examId}${isPreview ? "?preview=1" : ""}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Không thể tải đề thi.");
        if (!active) return;

        setExam(data.exam);
        setSimilarExams(data.similarExams || []);
        setRemainingSeconds((data.exam.durationMinutes || 45) * 60);
        if (data.exam.grade >= 6 && data.exam.grade <= 9) {
          setGrade(data.exam.grade);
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
  }, [examId, isPreview, setGrade]);

  const handleSubmit = useCallback(async () => {
    if (!exam || report || submitting) return;
    setSubmitting(true);
    try {
      const totalSec = exam.durationMinutes * 60;
      const spent = Math.max(1, totalSec - remainingSeconds);
      const res = await fetch(`/api/exams/${exam.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          durationSeconds: spent,
        }),
      });
      const data: ExamSubmitResult = await res.json();
      setReport(data);

      const map: Record<string, GradedQuestionResult> = {};
      for (const r of data.results || []) {
        map[r.exerciseId] = r;
      }
      setGradedMap(map);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  }, [exam, report, submitting, remainingSeconds, answers]);

  // Countdown Timer
  useEffect(() => {
    if (!exam || report) return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            void handleSubmit();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [exam, report, handleSubmit]);

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const resetExam = () => {
    if (!exam) return;
    autoSubmittedRef.current = false;
    setReport(null);
    setGradedMap({});
    setAnswers({});
    setFlagged({});
    setRemainingSeconds(exam.durationMinutes * 60);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleFlag = (qId: string) => {
    setFlagged((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const scrollToQuestion = (idx: number) => {
    const el = document.getElementById(`exam-q-${idx}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const answeredCount = exam
    ? exam.questions.filter((q) => isQuestionAnswered(answers[q.id])).length
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={
            exam
              ? `/cap-2/de-thi?grade=${exam.grade}&subject=${exam.subject.code}&type=${exam.examType}`
              : "/cap-2/de-thi"
          }
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0D9488] hover:text-[#52B800] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại Danh sách Đề thi
        </Link>

        {isPreview && (
          <span className="px-3 py-1 rounded-[4px] bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold">
            Chế độ Xem trước Giáo viên
          </span>
        )}
      </div>

      {loading ? (
        <div className="cap2-card p-10 text-center text-xs text-slate-500">
          Đang tải đề thi...
        </div>
      ) : error ? (
        <div className="cap2-card p-8 text-center text-rose-600 font-semibold text-sm">
          {error}
        </div>
      ) : exam ? (
        <>
          {/* Exam Header Card */}
          <div className="cap2-card p-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold mb-2">
              <span className="px-2.5 py-0.5 rounded-[4px] bg-[#E8F5E9] text-[#2E7D32]">
                Lớp {exam.grade} · {exam.subject.name}
              </span>
              <span className="px-2.5 py-0.5 rounded-[4px] bg-[#FFF7ED] text-[#E68A00]">
                {EXAM_TYPE_LABELS[exam.examType] || exam.examType}
              </span>
              {exam.chapterScope && (
                <span className="text-slate-500 font-medium">
                  Phạm vi: {exam.chapterScope}
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900">
              {exam.title}
            </h1>
          </div>

          {/* Score & Analytics Result Card (After Submit) */}
          {report && (
            <div className="cap2-card p-6 border-2 border-[#52B800] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#52B800]">
                    KẾT QUẢ BÀI THI
                  </div>
                  <div className="flex flex-wrap items-baseline gap-3 mt-1">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {report.scale10Score} / 10 điểm
                    </span>
                    <span className="text-sm font-bold text-[#0D9488]">
                      ({report.score}/100 · Đúng {report.correctCount}/
                      {report.totalQuestions} câu)
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Thời gian làm bài:{" "}
                    {Math.floor(report.durationSeconds / 60)} phút{" "}
                    {report.durationSeconds % 60} giây · Cộng +
                    {report.starsEarned} điểm thưởng
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-[5px] bg-[#E8F5E9] text-[#2E7D32] font-extrabold text-sm">
                  <Award className="w-5 h-5 text-[#52B800]" />
                  {report.score >= 80
                    ? "Xuất sắc!"
                    : report.score >= 50
                      ? "Đạt yêu cầu!"
                      : "Cần ôn tập thêm!"}
                </div>
              </div>

              {/* Difficulty Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(["easy", "medium", "hard"] as DifficultyLevel[]).map((d) => {
                  const stat = report.byDifficulty[d];
                  const pct =
                    stat && stat.total > 0
                      ? Math.round((stat.correct / stat.total) * 100)
                      : null;
                  return (
                    <div
                      key={d}
                      className="p-3 rounded-[5px] bg-[#F4F6F8] border border-[#E5E7EB]"
                    >
                      <div className="text-xs font-bold text-slate-500">
                        Mức độ {DIFFICULTY_LABELS[d]}
                      </div>
                      <div className="text-base font-extrabold text-slate-900 mt-0.5">
                        {stat.correct}/{stat.total} đúng{" "}
                        {pct !== null ? `(${pct}%)` : ""}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={resetExam}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#52B800] hover:bg-[#469E00] text-white text-xs font-extrabold transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  Làm lại đề này
                </button>
                {similarExams[0] && (
                  <Link
                    href={`/cap-2/de-thi/${similarExams[0].id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] border border-[#52B800] text-[#52B800] hover:bg-[#52B800] hover:text-white text-xs font-extrabold transition"
                  >
                    Làm đề tương tự
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                <Link
                  href={`/cap-2/de-thi?grade=${exam.grade}&subject=${exam.subject.code}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] border border-[#E5E7EB] bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
                >
                  Về danh sách đề thi
                </Link>
              </div>
            </div>
          )}

          {/* Main 2-Column Exam Workspace (Questions Left + Navigator/Timer Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Questions List (8/12) */}
            <div className="lg:col-span-8 space-y-5">
              {exam.questions.length === 0 ? (
                <div className="cap2-card p-8 text-center text-sm text-slate-500">
                  Đề thi này chưa có câu hỏi nào.
                </div>
              ) : (
                exam.questions.map((q, idx) => (
                  <div
                    key={q.id}
                    id={`exam-q-${idx}`}
                    className="scroll-mt-20 relative"
                  >
                    {!report && (
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`mb-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] border text-[11px] font-bold transition ${
                          flagged[q.id]
                            ? "bg-[#FFF7ED] border-[#E68A00] text-[#E68A00]"
                            : "bg-white border-[#E5E7EB] text-slate-500 hover:text-[#E68A00]"
                        }`}
                      >
                        <Flag className="w-3 h-3" />
                        {flagged[q.id] ? "Đã đánh dấu xem lại" : "Đánh dấu câu này"}
                      </button>
                    )}

                    <ExerciseInteractive
                      exercise={q}
                      index={idx}
                      level="secondary"
                      value={answers[q.id]}
                      onChange={(val) =>
                        setAnswers((prev) => ({ ...prev, [q.id]: val }))
                      }
                      gradedResult={gradedMap[q.id]}
                      disabled={Boolean(report)}
                    />
                  </div>
                ))
              )}

              {!report && exam.questions.length > 0 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-[4px] bg-[#52B800] hover:bg-[#469E00] text-white text-sm font-extrabold shadow-xs transition"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? "Đang chấm bài..." : "Nộp bài"}
                  </button>
                </div>
              )}
            </div>

            {/* Right Sticky Navigator & Countdown Clock (4/12) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-4">
              {/* Countdown Box */}
              <div className="cap2-card p-4 text-center">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                  {report ? "TRẠNG THÁI BÀI THI" : "THỜI GIAN CÒN LẠI"}
                </div>
                {report ? (
                  <div className="inline-flex items-center gap-1.5 text-lg font-extrabold text-[#52B800]">
                    <CheckCircle2 className="w-5 h-5" />
                    Đã nộp bài
                  </div>
                ) : (
                  <div
                    className={`inline-flex items-center gap-2 text-3xl font-extrabold font-mono ${
                      remainingSeconds <= 120
                        ? "text-rose-600 animate-pulse"
                        : remainingSeconds <= 300
                          ? "text-[#E68A00]"
                          : "text-[#0D9488]"
                    }`}
                  >
                    <Clock className="w-6 h-6" />
                    {formatCountdown(remainingSeconds)}
                  </div>
                )}
              </div>

              {/* Question Number Navigator */}
              <div className="cap2-card overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-slate-800">
                    Bảng câu hỏi
                  </span>
                  <span className="text-xs font-bold text-[#0D9488]">
                    {answeredCount}/{exam.questions.length} đã làm
                  </span>
                </div>

                <div className="p-4 space-y-4">
                  <div className="grid grid-cols-5 gap-2">
                    {exam.questions.map((q, idx) => {
                      const graded = gradedMap[q.id];
                      const answered = isQuestionAnswered(answers[q.id]);
                      const isFlagged = Boolean(flagged[q.id]);

                      let cls =
                        "bg-white border-[#E5E7EB] text-slate-700 hover:border-[#0D9488]";
                      if (graded) {
                        cls = graded.isCorrect
                          ? "bg-[#52B800] border-[#52B800] text-white"
                          : "bg-rose-500 border-rose-500 text-white";
                      } else if (isFlagged) {
                        cls = "bg-[#E68A00] border-[#E68A00] text-white";
                      } else if (answered) {
                        cls = "bg-[#52B800] border-[#52B800] text-white";
                      }

                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => scrollToQuestion(idx)}
                          className={`h-9 rounded-[4px] border text-xs font-extrabold transition ${cls}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  {/* Legend */}
                  <div className="pt-3 border-t border-[#E5E7EB] flex flex-wrap gap-3 text-[11px] text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-[2px] bg-[#52B800]" />
                      {report ? "Đúng" : "Đã làm"}
                    </span>
                    {!report ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-[2px] bg-[#E68A00]" />
                        Đánh dấu
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-[2px] bg-rose-500" />
                        Sai
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-[2px] border border-slate-300 bg-white" />
                      Chưa làm
                    </span>
                  </div>

                  {!report && exam.questions.length > 0 && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSubmit}
                      className="w-full py-2.5 rounded-[4px] bg-[#52B800] hover:bg-[#469E00] text-white text-xs font-extrabold uppercase tracking-wide transition flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      {submitting ? "Đang nộp..." : "Nộp bài thi"}
                    </button>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default function Cap2ExamTakePage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = use(params);
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-xs text-slate-500">
          Đang tải đề thi...
        </div>
      }
    >
      <ExamRunnerContent examId={examId} />
    </Suspense>
  );
}
