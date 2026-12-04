"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  PlayCircle,
  Trophy,
} from "lucide-react";
import { StudentHeader } from "@/components/layout/StudentHeader";
import { useVibeTheme } from "@/components/theme/ThemeProvider";
import type { EducationLevel } from "@/types/curriculum";

interface CurriculumResponse {
  level: EducationLevel;
  grade: number;
  activeSubject?: { id: string; code: string; name: string; description: string };
  activeBook?: { id: string; code: string; name: string; shortName: string };
  subjects: { id: string; code: string; name: string; description: string }[];
  textbookSeries: { id: string; code: string; name: string; shortName: string }[];
  chapters: {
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
  }[];
}

function LearnExplorerContent() {
  const searchParams = useSearchParams();
  const { level, setLevel } = useVibeTheme();

  const paramLevel = searchParams.get("level") as EducationLevel | null;
  const paramGrade = Number(searchParams.get("grade") || 0);

  const effectiveLevel: EducationLevel =
    paramLevel === "primary" || paramLevel === "secondary" ? paramLevel : level;

  const [grade, setGrade] = useState<number>(
    paramGrade || (effectiveLevel === "primary" ? 3 : 7)
  );
  const [subjectCode, setSubjectCode] = useState<string>("math");
  const [data, setData] = useState<CurriculumResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (paramLevel === "primary" || paramLevel === "secondary") {
      setLevel(paramLevel);
    }
  }, [paramLevel, setLevel]);

  // Keep grade aligned with selected level
  useEffect(() => {
    if (level === "primary" && grade > 5) setGrade(3);
    if (level === "secondary" && grade < 6) setGrade(7);
  }, [level, grade]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const g =
      level === "primary" ? Math.min(5, Math.max(1, grade)) : Math.max(6, Math.min(9, grade));
    fetch(
      `/api/curriculum?level=${level}&grade=${g}&subject=${subjectCode}&book=all`
    )
      .then((r) => r.json())
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [level, grade, subjectCode]);

  const isPrimary = level === "primary";
  const grades = isPrimary ? [1, 2, 3, 4, 5] : [6, 7, 8, 9];

  const renderStatusBadge = (status: string, bestScore: number) => {
    switch (status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
            <Trophy className="w-3.5 h-3.5" />
            Hoàn thành ({bestScore}đ)
          </span>
        );
      case "practicing":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-bold">
            <Clock className="w-3.5 h-3.5" />
            Đang làm bài tập
          </span>
        );
      case "learning_theory":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            Đang học lý thuyết
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
            Chưa học
          </span>
        );
    }
  };

  return (
    <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
      {/* Step 1: Select Grade, Subject & Textbook Series */}
      <div className="ddk-card p-5 md:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="ddk-heading text-2xl font-extrabold">
              {isPrimary
                ? "Bản đồ học tập Tiểu học (Cấp 1)"
                : "Chương trình học THCS (Cấp 2)"}
            </h1>
            <p className="text-sm text-slate-600">
              Chọn Khối lớp → Môn học để xem chương trình chuẩn Bộ GD&amp;ĐT (GDPT 2018).
            </p>
          </div>
        </div>

        {/* Grade Pills */}
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            1. Chọn Khối lớp
          </div>
          <div className="flex flex-wrap gap-2">
            {grades.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrade(g)}
                className={`px-4 py-2 text-sm font-bold border transition ${
                  isPrimary ? "rounded-full" : "rounded-lg"
                } ${
                  grade === g
                    ? isPrimary
                      ? "bg-amber-400 text-white border-amber-500 shadow-sm"
                      : "bg-slate-900 text-[#D4F638] border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                Lớp {g}
              </button>
            ))}
          </div>
        </div>

        {/* Subjects */}
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            2. Chọn Môn học
          </div>
          <div className="flex flex-wrap gap-2">
            {(data?.subjects ?? [
              { code: "math", name: "Toán" },
              { code: "vietnamese", name: isPrimary ? "Tiếng Việt" : "Ngữ văn" },
              { code: "english", name: "Tiếng Anh" },
            ]).map((sub) => (
              <button
                key={sub.code}
                type="button"
                onClick={() => setSubjectCode(sub.code)}
                className={`px-4 py-2 text-sm font-bold border transition ${
                  isPrimary ? "rounded-full" : "rounded-lg"
                } ${
                  subjectCode === sub.code
                    ? isPrimary
                      ? "bg-sky-500 text-white border-sky-600"
                      : "bg-slate-900 text-[#D4F638] border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chapter & Lesson Map */}
      {loading ? (
        <div className="ddk-card p-10 text-center text-slate-500">
          Đang tải bản đồ chương & bài học...
        </div>
      ) : !data || data.chapters.length === 0 ? (
        <div className="ddk-card p-10 text-center space-y-3">
          <Layers className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="ddk-heading text-lg font-bold">
            Chưa có bài học xuất bản cho lựa chọn này
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Chưa có bài học nào được xuất bản cho lựa chọn này. Bạn có thể tự thêm bài mới trong{" "}
            <Link href="/admin" className="text-sky-600 font-bold underline">
              Teacher Admin CMS
            </Link>
            !
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {data.chapters.map((chapter, cIdx) => (
            <section key={chapter.id} className="ddk-card p-5 md:p-6">
              <div className="mb-4 pb-3 border-b border-slate-100">
                <div className="text-xs font-extrabold uppercase tracking-wider text-sky-600">
                  Phần {cIdx + 1}
                </div>
                <h2 className="ddk-heading text-xl font-extrabold mt-0.5">
                  {chapter.title}
                </h2>
                {chapter.description && (
                  <p className="text-sm text-slate-600 mt-1">
                    {chapter.description}
                  </p>
                )}
              </div>

              {chapter.lessons.length === 0 ? (
                <p className="text-sm text-slate-500 italic">
                  Chương này chưa có bài học nào được xuất bản.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {chapter.lessons.map((lesson, lIdx) => (
                    <Link
                      key={lesson.id}
                      href={`/learn/lesson/${lesson.id}`}
                      className={`group p-4 border-2 transition flex flex-col justify-between gap-4 bg-white ${
                        isPrimary
                          ? "rounded-2xl border-amber-200 hover:border-amber-400 hover:bg-amber-50/40"
                          : "rounded-lg border-slate-200 hover:border-slate-900"
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-extrabold text-slate-400">
                            BÀI {lIdx + 1}
                          </span>
                          {renderStatusBadge(
                            lesson.progress.status,
                            lesson.progress.bestScore
                          )}
                        </div>
                        <h3 className="ddk-heading font-bold text-lg group-hover:text-sky-700 transition">
                          {lesson.title}
                        </h3>
                        {lesson.summary && (
                          <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2">
                            {lesson.summary}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-semibold text-slate-500">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5" />
                            {lesson.theoryCount} thẻ lý thuyết
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {lesson.exerciseCount} bài tập
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${
                            isPrimary ? "text-amber-600" : "text-slate-900"
                          }`}
                        >
                          <PlayCircle className="w-4 h-4" />
                          Học ngay
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </main>
  );
}

export default function LearnPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <StudentHeader />
      <Suspense
        fallback={
          <div className="p-10 text-center text-slate-500">Đang tải...</div>
        }
      >
        <LearnExplorerContent />
      </Suspense>
    </div>
  );
}
