"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Gamepad2,
  Layers,
  Trophy,
} from "lucide-react";
import { useCap1 } from "@/components/cap1/Cap1Context";
import { SubjectSubNavCap1 } from "@/components/cap1/SubjectSubNavCap1";
import { StatusDocIcon } from "@/components/cap2/StatusDocIcon";
import type { GameConfig } from "@/types/curriculum";

interface SubjectChapterItem {
  id: string;
  title: string;
  description: string;
  lessons: {
    id: string;
    title: string;
    summary: string;
    theoryCount: number;
    exerciseCount: number;
    gameConfig?: GameConfig;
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

export default function Cap1GradeSubjectPage({
  params,
}: {
  params: Promise<{ grade: string; subject: string }>;
}) {
  const { grade: rawGrade, subject: rawSubject } = use(params);
  const router = useRouter();
  const { setGrade } = useCap1();

  const parsedGrade = Number(rawGrade);
  const activeGrade = parsedGrade >= 1 && parsedGrade <= 5 ? parsedGrade : 3;
  const activeSubject = ["math", "vietnamese", "english"].includes(rawSubject)
    ? rawSubject
    : "math";

  const [chapters, setChapters] = useState<SubjectChapterItem[]>([]);
  const [selectedChapterId, setSelectedChapterId] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setGrade(activeGrade);
  }, [activeGrade, setGrade]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedChapterId("all");
    fetch(
      `/api/curriculum?level=primary&grade=${activeGrade}&subject=${activeSubject}&book=all`
    )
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
  }, [activeGrade, activeSubject]);

  const visibleChapters =
    selectedChapterId === "all"
      ? chapters
      : chapters.filter((c) => c.id === selectedChapterId);

  const subjectLabel = SUBJECT_UPPER_MAP[activeSubject] || "MÔN TOÁN";

  return (
    <div>
      {/* Subject Sub-Nav: clicking another subject opens THAT subject's own page */}
      <SubjectSubNavCap1
        activeSubject={activeSubject}
        onSelect={(code) => router.push(`/cap-1/lop/${activeGrade}/${code}`)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <Link
              href={`/cap-1/lop/${activeGrade}`}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700 hover:text-amber-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Quay lại chọn môn Lớp {activeGrade}
            </Link>
            <h1 className="ddk-heading text-xl sm:text-2xl font-extrabold uppercase text-sky-700 tracking-wide">
              {subjectLabel} - LỚP {activeGrade}
            </h1>
          </div>
        </div>

        {/* 2-Column Structure (75% Main List / 25% LỰA CHỌN Sidebar — giống Cấp 2) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 75% */}
          <div className="lg:col-span-9 space-y-5">
            {loading ? (
              <div className="ddk-card p-10 text-center text-xs text-slate-500">
                Đang tải danh sách bài học...
              </div>
            ) : visibleChapters.length === 0 ? (
              <div className="ddk-card p-10 text-center space-y-3">
                <Layers className="w-9 h-9 text-amber-400 mx-auto" />
                <div className="text-sm font-extrabold text-slate-800">
                  Chưa có bài học xuất bản cho {subjectLabel} Lớp {activeGrade}
                </div>
                <p className="text-xs text-slate-500">
                  Giáo viên có thể thêm bài học mới ngay trong{" "}
                  <Link href="/admin/lessons?new=1&level=primary" className="text-sky-600 font-bold underline">
                    Teacher Admin CMS
                  </Link>
                  .
                </p>
              </div>
            ) : (
              visibleChapters.map((ch) => (
                <div key={ch.id} className="ddk-card overflow-hidden">
                  <div className="px-5 py-3.5 bg-amber-50/70 border-b border-amber-200 text-center">
                    <h2 className="text-sm font-extrabold uppercase text-amber-800 tracking-wider">
                      {ch.title}
                    </h2>
                  </div>

                  {ch.lessons.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      Chương này chưa có bài học xuất bản.
                    </div>
                  ) : (
                    <div className="divide-y divide-amber-100">
                      {ch.lessons.map((lesson) => {
                        const completed = lesson.progress.status === "completed";
                        return (
                          <div
                            key={lesson.id}
                            className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-amber-50/30 transition"
                          >
                            <div className="flex items-start gap-3.5 min-w-0">
                              <StatusDocIcon completed={completed} />
                              <div className="min-w-0">
                                <Link
                                  href={`/cap-1/hoc/${lesson.id}`}
                                  className="text-sm sm:text-base font-extrabold text-slate-900 hover:text-sky-700 transition block"
                                >
                                  {lesson.title}
                                </Link>
                                {lesson.summary && (
                                  <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">
                                    {lesson.summary}
                                  </p>
                                )}
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-slate-500 font-semibold">
                                  <span className="inline-flex items-center gap-1">
                                    <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                                    {lesson.theoryCount} lý thuyết
                                  </span>
                                  <span className="text-slate-300">|</span>
                                  <span className="inline-flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-500" />
                                    {lesson.exerciseCount} bài tập
                                  </span>
                                  {lesson.gameConfig?.enabled && lesson.exerciseCount > 0 && (
                                    <>
                                      <span className="text-slate-300">|</span>
                                      <span className="inline-flex items-center gap-1 text-emerald-700">
                                        <Gamepad2 className="w-3.5 h-3.5" />
                                        Trò chơi tương tác
                                      </span>
                                    </>
                                  )}
                                  {completed && (
                                    <>
                                      <span className="text-slate-300">|</span>
                                      <span className="inline-flex items-center gap-1 font-extrabold text-emerald-600">
                                        <Trophy className="w-3.5 h-3.5" />
                                        {lesson.progress.bestScore}/100đ
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <Link
                                href={`/cap-1/hoc/${lesson.id}?step=theory`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-extrabold transition"
                              >
                                Lý thuyết
                              </Link>
                              <Link
                                href={`/cap-1/hoc/${lesson.id}?step=exercises`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-extrabold transition"
                              >
                                Bài tập
                              </Link>
                              {lesson.gameConfig?.enabled && lesson.exerciseCount > 0 && (
                                <Link
                                  href={`/cap-1/hoc/${lesson.id}?step=game`}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold transition"
                                >
                                  <Gamepad2 className="w-3.5 h-3.5" />
                                  Chơi Game
                                </Link>
                              )}
                              <Link
                                href={`/cap-1/hoc/${lesson.id}`}
                                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-amber-400 hover:bg-amber-500 text-white text-xs font-extrabold transition"
                              >
                                Vào học
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Right 25% Sidebar: LỰA CHỌN */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="ddk-card overflow-hidden">
              <div className="px-4 py-3.5 border-b border-amber-100 bg-amber-50/50 text-center">
                <h2 className="text-sm font-extrabold uppercase text-slate-800 tracking-wider">
                  LỰA CHỌN
                </h2>
              </div>

              <div className="p-3 space-y-4">
                <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold text-center">
                  1 Bộ sách Bộ GD&amp;ĐT (GDPT 2018)
                </div>

                {/* Danh sách Chương */}
                <div className="pt-2 border-t border-amber-100">
                  <div className="text-[11px] font-extrabold uppercase text-amber-700 px-1 mb-2">
                    Danh sách Chương
                  </div>
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setSelectedChapterId("all")}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition ${
                        selectedChapterId === "all"
                          ? "bg-amber-100 text-amber-900 font-extrabold"
                          : "hover:bg-amber-50 text-slate-700"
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
                            ? "bg-amber-100 text-amber-900 font-extrabold"
                            : "hover:bg-amber-50 text-slate-700"
                        }`}
                      >
                        {c.title}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Grade Switch */}
                <div className="pt-2 border-t border-amber-100">
                  <div className="text-[11px] font-extrabold uppercase text-sky-700 px-1 mb-2">
                    Đổi nhanh Lớp khác
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {[1, 2, 3, 4, 5].map((g) => (
                      <Link
                        key={g}
                        href={`/cap-1/lop/${g}/${activeSubject}`}
                        className={`py-1.5 rounded-lg text-center text-xs font-extrabold border transition ${
                          g === activeGrade
                            ? "bg-sky-500 text-white border-sky-600"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-sky-50"
                        }`}
                      >
                        L{g}
                      </Link>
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
