"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, HelpCircle, Layers, Trophy } from "lucide-react";
import { useCap2 } from "@/components/cap2/Cap2Context";
import { SubjectSubNav } from "@/components/cap2/SubjectSubNav";
import { StatusDocIcon } from "@/components/cap2/StatusDocIcon";

interface CurriculumChapter {
  id: string;
  title: string;
  description: string;
  textbookCode: string;
  textbookShortName: string;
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
  vietnamese: "MÔN NGỮ VĂN",
  english: "MÔN TIẾNG ANH",
};

function PracticeListContent() {
  const searchParams = useSearchParams();
  const { grade, setGrade } = useCap2();

  const paramGrade = Number(searchParams.get("grade") || 0);
  const paramSubject = searchParams.get("subject");

  const [subject, setSubject] = useState<string>(paramSubject || "math");
  const [selectedChapterId, setSelectedChapterId] = useState<string>("all");
  const [chapters, setChapters] = useState<CurriculumChapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (paramGrade >= 6 && paramGrade <= 9) setGrade(paramGrade);
  }, [paramGrade, setGrade]);

  useEffect(() => {
    if (paramSubject) setSubject(paramSubject);
  }, [paramSubject]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedChapterId("all");
    fetch(
      `/api/curriculum?level=secondary&grade=${grade}&subject=${subject}&book=all`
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
  }, [grade, subject]);

  const visibleChapters =
    selectedChapterId === "all"
      ? chapters
      : chapters.filter((c) => c.id === selectedChapterId);

  const subjectLabel = SUBJECT_UPPER_MAP[subject] || "MÔN TOÁN";

  return (
    <div>
      <SubjectSubNav activeSubject={subject} onSelect={setSubject} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <h1 className="text-lg sm:text-xl font-extrabold uppercase text-[#0D9488] tracking-wide">
          LUYỆN BÀI TẬP {subjectLabel} - LỚP {grade}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 75% Main List */}
          <div className="lg:col-span-9 space-y-5">
            {loading ? (
              <div className="cap2-card p-10 text-center text-xs text-slate-500">
                Đang tải danh sách bài tập...
              </div>
            ) : visibleChapters.length === 0 ? (
              <div className="cap2-card p-10 text-center space-y-2">
                <Layers className="w-8 h-8 text-slate-300 mx-auto" />
                <div className="text-sm font-bold text-slate-700">
                  Chưa có bài tập cho môn học này
                </div>
                <p className="text-xs text-slate-500">
                  Giáo viên có thể thêm bài học mới trong Teacher Admin (/admin).
                </p>
              </div>
            ) : (
              visibleChapters.map((ch) => (
                <div key={ch.id} className="cap2-card overflow-hidden">
                  <div className="px-5 py-3.5 bg-white border-b border-[#E5E7EB] text-center">
                    <h2 className="text-sm font-extrabold uppercase text-[#E68A00] tracking-wider">
                      {ch.title}
                    </h2>
                  </div>

                  {ch.lessons.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      Chương này chưa có bài tập xuất bản.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E5E7EB]">
                      {ch.lessons.map((lesson) => {
                        const completed = lesson.progress.status === "completed";
                        return (
                          <div
                            key={lesson.id}
                            className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                          >
                            <div className="flex items-start gap-3.5 min-w-0">
                              <StatusDocIcon completed={completed} />
                              <div className="min-w-0">
                                <Link
                                  href={`/cap-2/hoc/${lesson.id}?tab=exercises`}
                                  className="text-sm sm:text-[15px] font-bold text-slate-900 hover:text-[#0D9488] transition block"
                                >
                                  {lesson.title}
                                </Link>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-slate-500">
                                  <span className="inline-flex items-center gap-1">
                                    <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                                    {lesson.exerciseCount} câu
                                  </span>
                                  <span className="text-slate-300">|</span>
                                  <span>{ch.textbookShortName}</span>
                                  <span className="text-slate-300">|</span>
                                  <span>{ch.title}</span>
                                  {completed && (
                                    <>
                                      <span className="text-slate-300">|</span>
                                      <span className="inline-flex items-center gap-1 font-bold text-[#52B800]">
                                        <Trophy className="w-3.5 h-3.5" />
                                        Điểm cao nhất: {lesson.progress.bestScore}/100
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {completed ? (
                                <>
                                  <Link
                                    href={`/cap-2/hoc/${lesson.id}?tab=exercises`}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] border border-[#52B800] text-[#52B800] hover:bg-[#52B800] hover:text-white text-xs font-bold transition whitespace-nowrap"
                                  >
                                    <ArrowRight className="w-3.5 h-3.5" />
                                    Làm lại bài tập
                                  </Link>
                                  <Link
                                    href={`/cap-2/hoc/${lesson.id}?tab=theory`}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] border border-slate-300 text-slate-600 hover:bg-slate-100 text-xs font-bold transition whitespace-nowrap"
                                  >
                                    <ArrowRight className="w-3.5 h-3.5" />
                                    Ôn lý thuyết
                                  </Link>
                                </>
                              ) : (
                                <Link
                                  href={`/cap-2/hoc/${lesson.id}?tab=exercises`}
                                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[4px] border border-[#52B800] text-[#52B800] hover:bg-[#52B800] hover:text-white text-xs font-bold transition whitespace-nowrap"
                                >
                                  <ArrowRight className="w-3.5 h-3.5" />
                                  Luyện tập
                                </Link>
                              )}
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

          {/* Right 25% Sidebar: LỰA CHỌN (Bộ sách & Chương) */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="cap2-card overflow-hidden">
              <div className="px-4 py-3.5 border-b border-[#E5E7EB] text-center">
                <h2 className="text-sm font-extrabold uppercase text-slate-800 tracking-wider">
                  LỰA CHỌN
                </h2>
              </div>

              <div className="p-3 space-y-4">
                <div className="px-3 py-2 rounded-[4px] bg-[#E8F5E9] text-[#2E7D32] text-xs font-bold text-center">
                  Chuẩn Bộ GD&amp;ĐT (GDPT 2018)
                </div>

                <div className="pt-2 border-t border-[#E5E7EB]">
                  <div className="text-[11px] font-extrabold uppercase text-[#E68A00] px-1 mb-2">
                    Danh sách Chương
                  </div>
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setSelectedChapterId("all")}
                      className={`w-full text-left px-3 py-2 rounded-[4px] text-xs font-semibold transition ${
                        selectedChapterId === "all"
                          ? "bg-[#FFF7ED] text-[#E68A00] font-bold"
                          : "hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      Tất cả chương ({chapters.length})
                    </button>
                    {chapters.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedChapterId(c.id)}
                        className={`w-full text-left px-3 py-2 rounded-[4px] text-xs font-semibold transition ${
                          selectedChapterId === c.id
                            ? "bg-[#FFF7ED] text-[#E68A00] font-bold"
                            : "hover:bg-slate-50 text-slate-700"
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

export default function Cap2PracticePage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-xs text-slate-500">
          Đang tải Luyện bài tập...
        </div>
      }
    >
      <PracticeListContent />
    </Suspense>
  );
}
