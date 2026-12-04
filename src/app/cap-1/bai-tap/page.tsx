"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Gamepad2, Layers, Trophy } from "lucide-react";
import { useCap1 } from "@/components/cap1/Cap1Context";
import { SubjectSubNavCap1 } from "@/components/cap1/SubjectSubNavCap1";
import { StatusDocIcon } from "@/components/cap2/StatusDocIcon";

interface CurriculumChapter {
  id: string;
  title: string;
  description: string;
  lessons: {
    id: string;
    title: string;
    summary: string;
    theoryCount: number;
    exerciseCount: number;
    progress: {
      theoryCompleted: boolean;
      bestScore: number;
      status: string;
    };
  }[];
}

const SUBJECT_UPPER_MAP: Record<string, string> = {
  math: "MÔN TOÁN",
  vietnamese: "MÔN TIẾNG VIỆT",
  english: "MÔN TIẾNG ANH",
};

function Cap1ExercisesContent() {
  const searchParams = useSearchParams();
  const { grade, setGrade } = useCap1();

  const paramGrade = Number(searchParams.get("grade") || 0);
  const paramSubject = searchParams.get("subject");

  const [subject, setSubject] = useState<string>(paramSubject || "math");
  const [selectedChapterId, setSelectedChapterId] = useState<string>("all");
  const [chapters, setChapters] = useState<CurriculumChapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (paramGrade >= 1 && paramGrade <= 5) setGrade(paramGrade);
  }, [paramGrade, setGrade]);

  useEffect(() => {
    if (paramSubject) setSubject(paramSubject);
  }, [paramSubject]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedChapterId("all");
    fetch(`/api/curriculum?level=primary&grade=${grade}&subject=${subject}&book=all`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setChapters(d.chapters || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [grade, subject]);

  const visibleChapters =
    selectedChapterId === "all"
      ? chapters
      : chapters.filter((c) => c.id === selectedChapterId);

  const subjectLabel = SUBJECT_UPPER_MAP[subject] || "MÔN TOÁN";

  return (
    <div>
      <SubjectSubNavCap1 activeSubject={subject} onSelect={setSubject} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="ddk-heading text-xl sm:text-2xl font-extrabold uppercase text-sky-700 tracking-wide">
            LUYỆN BÀI TẬP {subjectLabel} - LỚP {grade}
          </h1>
          <Link
            href={`/cap-1/lop/${grade}/${subject}`}
            className="text-xs font-extrabold text-amber-700 hover:underline"
          >
            Xem trọn bộ {subjectLabel} Lớp {grade} →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-9 space-y-5">
            {loading ? (
              <div className="ddk-card p-10 text-center text-xs text-slate-500">
                Đang tải danh sách bài tập...
              </div>
            ) : visibleChapters.length === 0 ? (
              <div className="ddk-card p-10 text-center space-y-2">
                <Layers className="w-8 h-8 text-sky-400 mx-auto" />
                <div className="text-sm font-bold text-slate-700">
                  Chưa có bài tập nào cho {subjectLabel} Lớp {grade}
                </div>
              </div>
            ) : (
              visibleChapters.map((ch) => (
                <div key={ch.id} className="ddk-card overflow-hidden">
                  <div className="px-5 py-3.5 bg-sky-50/70 border-b border-sky-200 text-center">
                    <h2 className="text-sm font-extrabold uppercase text-sky-800 tracking-wider">
                      {ch.title}
                    </h2>
                  </div>
                  <div className="divide-y divide-amber-100">
                    {ch.lessons.map((lesson) => {
                      const completed = lesson.progress.status === "completed";
                      return (
                        <div
                          key={lesson.id}
                          className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-sky-50/30 transition"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <StatusDocIcon completed={completed} />
                            <div className="min-w-0">
                              <Link
                                href={`/cap-1/hoc/${lesson.id}?step=exercises`}
                                className="text-sm sm:text-base font-extrabold text-slate-900 hover:text-sky-700 transition block"
                              >
                                {lesson.title}
                              </Link>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-slate-500 font-semibold">
                                <span className="inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-500" />
                                  {lesson.exerciseCount} câu bài tập
                                </span>
                                {completed && (
                                  <>
                                    <span className="text-slate-300">|</span>
                                    <span className="inline-flex items-center gap-1 font-extrabold text-emerald-600">
                                      <Trophy className="w-3.5 h-3.5" />
                                      Điểm cao nhất: {lesson.progress.bestScore}/100
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <Link
                              href={`/cap-1/hoc/${lesson.id}?step=game`}
                              className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-extrabold transition"
                            >
                              <Gamepad2 className="w-3.5 h-3.5" />
                              Chơi Game
                            </Link>
                            <Link
                              href={`/cap-1/hoc/${lesson.id}?step=exercises`}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-extrabold shadow-[0_3px_0_#0369a1] transition whitespace-nowrap"
                            >
                              {completed ? "Làm lại" : "Làm bài tập"}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          <aside className="lg:col-span-3 space-y-4">
            <div className="ddk-card overflow-hidden">
              <div className="px-4 py-3.5 border-b border-amber-100 bg-amber-50/50 text-center">
                <h2 className="text-sm font-extrabold uppercase text-slate-800 tracking-wider">
                  LỰA CHỌN
                </h2>
              </div>
              <div className="p-3 space-y-4">
                <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold text-center">
                  Chuẩn Bộ GD&amp;ĐT (GDPT 2018)
                </div>
                <div className="pt-2 border-t border-amber-100">
                  <div className="text-[11px] font-extrabold uppercase text-sky-700 px-1 mb-2">
                    Danh sách Chương
                  </div>
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setSelectedChapterId("all")}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition ${
                        selectedChapterId === "all"
                          ? "bg-sky-100 text-sky-900 font-extrabold"
                          : "hover:bg-sky-50 text-slate-700"
                      }`}
                    >
                      Tất cả chương ({chapters.length})
                    </button>
                    {chapters.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedChapterId(c.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${
                          selectedChapterId === c.id
                            ? "bg-sky-100 text-sky-900 font-extrabold"
                            : "hover:bg-sky-50 text-slate-700"
                        }`}
                      >
                        {c.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function Cap1ExercisesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-xs text-slate-500">
          Đang tải...
        </div>
      }
    >
      <Cap1ExercisesContent />
    </Suspense>
  );
}
