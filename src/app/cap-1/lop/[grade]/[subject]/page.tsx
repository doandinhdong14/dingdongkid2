"use client";

import React, { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ChevronRight, Star } from "lucide-react";
import { useCap1 } from "@/components/cap1/Cap1Context";
import {
  GradeIllustration,
  LessonIllustration,
  SubjectIllustration,
  TopicIllustration,
} from "@/components/cap1/Cap1Illustrations";
import { playChime } from "@/lib/sound";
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

const SUBJECT_META: Record<
  string,
  { name: string; border: string; bg: string; pill: string; shadow: string }
> = {
  math: {
    name: "Toán",
    border: "border-sky-300 hover:border-sky-500",
    bg: "from-sky-50 to-white",
    pill: "bg-sky-500 text-white",
    shadow: "shadow-[0_5px_0_#0284c7]",
  },
  vietnamese: {
    name: "Tiếng Việt",
    border: "border-amber-300 hover:border-amber-500",
    bg: "from-amber-50 to-white",
    pill: "bg-amber-500 text-white",
    shadow: "shadow-[0_5px_0_#d97706]",
  },
  english: {
    name: "Tiếng Anh",
    border: "border-violet-300 hover:border-violet-500",
    bg: "from-violet-50 to-white",
    pill: "bg-violet-500 text-white",
    shadow: "shadow-[0_5px_0_#7c3aed]",
  },
};

function Cap1SubjectTopicsContent({
  rawGrade,
  rawSubject,
}: {
  rawGrade: string;
  rawSubject: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setGrade } = useCap1();

  const parsedGrade = Number(rawGrade);
  const activeGrade = parsedGrade >= 1 && parsedGrade <= 5 ? parsedGrade : 3;
  const activeSubject = ["math", "vietnamese", "english"].includes(rawSubject)
    ? rawSubject
    : "math";

  const topicFromUrl = searchParams.get("topic");
  const [chapters, setChapters] = useState<SubjectChapterItem[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(
    topicFromUrl
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setGrade(activeGrade);
  }, [activeGrade, setGrade]);

  useEffect(() => {
    setSelectedTopicId(topicFromUrl);
  }, [topicFromUrl]);

  useEffect(() => {
    let active = true;
    setLoading(true);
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

  const meta = SUBJECT_META[activeSubject] || SUBJECT_META.math;
  const activeChapter = selectedTopicId
    ? chapters.find((c) => c.id === selectedTopicId) || null
    : null;

  const openTopic = (chapterId: string) => {
    playChime("success");
    setSelectedTopicId(chapterId);
    router.replace(`/cap-1/lop/${activeGrade}/${activeSubject}?topic=${chapterId}`, {
      scroll: false,
    });
  };

  const backToTopics = () => {
    setSelectedTopicId(null);
    router.replace(`/cap-1/lop/${activeGrade}/${activeSubject}`, {
      scroll: false,
    });
  };

  return (
    <div className="flex-1 flex flex-col max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Minimal Top Bar */}
      <div className="flex items-center justify-between gap-3 mb-6">
        {activeChapter ? (
          <button
            type="button"
            onClick={backToTopics}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-amber-200 hover:border-amber-400 text-sm font-extrabold text-slate-700 shadow-xs transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-amber-600" />
            Chủ đề khác
          </button>
        ) : (
          <Link
            href={`/cap-1/lop/${activeGrade}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-amber-200 hover:border-amber-400 text-sm font-extrabold text-slate-700 shadow-xs transition"
          >
            <ArrowLeft className="w-4 h-4 text-amber-600" />
            Môn khác
          </Link>
        )}

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-2 border-amber-200 shadow-xs">
          <GradeIllustration grade={activeGrade} className="w-7 h-7" />
          <span className="ddk-heading text-sm sm:text-base font-extrabold text-slate-900">
            Lớp {activeGrade} · {meta.name}
          </span>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 my-auto">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-52 rounded-[28px] bg-amber-50/70 border-2 border-amber-100 animate-pulse"
            />
          ))}
        </div>
      ) : chapters.length === 0 ? (
        /* Empty State */
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-10">
          <SubjectIllustration code={activeSubject} className="w-32 h-32" />
          <div className="ddk-heading text-xl font-extrabold text-slate-700">
            Chưa có chủ đề
          </div>
          <Link
            href={`/cap-1/lop/${activeGrade}`}
            className="px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-500 text-white text-sm font-extrabold shadow-[0_3px_0_#b45309]"
          >
            Chọn môn khác
          </Link>
        </div>
      ) : !activeChapter ? (
        /* STEP 3: ONLY TOPICS (CHỦ ĐỀ) */
        <div className="flex-1 flex flex-col items-center justify-center">
          <h1 className="ddk-heading text-2xl sm:text-4xl font-extrabold text-slate-900 mb-7 text-center">
            Chọn Chủ đề
          </h1>

          <div
            className={`grid gap-5 w-full ${
              chapters.length === 1
                ? "grid-cols-1 max-w-sm"
                : chapters.length === 2
                  ? "grid-cols-1 sm:grid-cols-2 max-w-3xl"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {chapters.map((ch, idx) => {
              const completedCount = ch.lessons.filter(
                (l) => l.progress.status === "completed"
              ).length;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => openTopic(ch.id)}
                  className={`group rounded-[28px] border-2 bg-gradient-to-b ${meta.bg} ${meta.border} ${meta.shadow} p-6 flex flex-col items-center text-center gap-3.5 transition-all duration-200 hover:-translate-y-1.5 active:translate-y-1 cursor-pointer`}
                >
                  <div className="ddk-float">
                    <TopicIllustration
                      subjectCode={activeSubject}
                      title={ch.title}
                      index={idx}
                      className="w-24 h-24 sm:w-28 sm:h-28"
                    />
                  </div>

                  <div className="ddk-heading text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                    {ch.title}
                  </div>

                  {/* Visual Lesson Stars (No text clutter) */}
                  <div className="flex items-center justify-center gap-1.5 pt-1">
                    {ch.lessons.length > 0 ? (
                      ch.lessons.map((l) => {
                        const done = l.progress.status === "completed";
                        return (
                          <Star
                            key={l.id}
                            className={`w-5 h-5 transition ${
                              done
                                ? "fill-amber-400 text-amber-500 scale-110"
                                : "fill-slate-100 text-slate-300"
                            }`}
                          />
                        );
                      })
                    ) : (
                      <span className="text-xs font-bold text-slate-400">
                        0 bài
                      </span>
                    )}
                  </div>

                  {completedCount > 0 && completedCount === ch.lessons.length && (
                    <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-extrabold">
                      ★ Xong hết!
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* STEP 4: LESSONS INSIDE SELECTED TOPIC */
        <div className="flex-1 flex flex-col items-center">
          <div className="flex flex-col items-center text-center gap-2 mb-7">
            <TopicIllustration
              subjectCode={activeSubject}
              title={activeChapter.title}
              index={chapters.findIndex((c) => c.id === activeChapter.id)}
              className="w-20 h-20"
            />
            <h1 className="ddk-heading text-xl sm:text-3xl font-extrabold text-slate-900">
              {activeChapter.title}
            </h1>
          </div>

          {activeChapter.lessons.length === 0 ? (
            <div className="ddk-card p-8 text-center text-sm font-bold text-slate-500">
              Chủ đề này chưa có bài học.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-4xl">
              {activeChapter.lessons.map((lesson) => {
                const completed = lesson.progress.status === "completed";
                const topicParam = `topic=${activeChapter.id}`;

                return (
                  <Link
                    key={lesson.id}
                    href={`/cap-1/hoc/${lesson.id}?${topicParam}`}
                    onClick={() => playChime("success")}
                    className={`group rounded-[26px] border-2 bg-white p-5 flex items-center gap-4 transition-all hover:-translate-y-1 shadow-sm ${
                      completed
                        ? "border-emerald-300 bg-emerald-50/20"
                        : "border-amber-200 hover:border-amber-400"
                    }`}
                  >
                    <div className="shrink-0 ddk-hover-pop transition-transform">
                      <LessonIllustration
                        template={lesson.gameConfig?.template}
                        completed={completed}
                        className="w-16 h-16"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="ddk-heading text-lg font-extrabold text-slate-900 group-hover:text-sky-700 transition leading-snug">
                        {lesson.title}
                      </div>

                      {completed && (
                        <div className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-extrabold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                          {lesson.progress.bestScore}đ
                        </div>
                      )}
                    </div>

                    <ChevronRight className="w-5 h-5 text-amber-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition shrink-0" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Cap1GradeSubjectPage({
  params,
}: {
  params: Promise<{ grade: string; subject: string }>;
}) {
  const { grade, subject } = use(params);
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-10 text-sm text-slate-400">
          Đang tải...
        </div>
      }
    >
      <Cap1SubjectTopicsContent rawGrade={grade} rawSubject={subject} />
    </Suspense>
  );
}
