"use client";

import React, { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useCap2 } from "@/components/cap2/Cap2Context";
import {
  LessonPlayer,
  type LessonPlayerData,
} from "@/components/lesson/LessonPlayer";

function Cap2LessonContent({ lessonId }: { lessonId: string }) {
  const searchParams = useSearchParams();
  const { setGrade } = useCap2();
  const tabParam = searchParams.get("tab");
  const initialStep = tabParam === "exercises" ? "exercises" : "theory";

  const [lesson, setLesson] = useState<LessonPlayerData | null>(null);
  const [subjectCode, setSubjectCode] = useState<string>("math");
  const [theoryCompleted, setTheoryCompleted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/lessons/${lessonId}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Không thể tải bài học.");
        if (!active) return;

        const mapped: LessonPlayerData = {
          id: data.lesson.id,
          title: data.lesson.title,
          summary: data.lesson.summary,
          educationLevel: "secondary",
          grade: data.lesson.grade,
          subjectName: data.lesson.subject.name,
          textbookName: data.lesson.textbookSeries.name,
          chapterTitle: data.lesson.chapter.title,
          gameConfig: data.lesson.gameConfig,
          theoryBlocks: data.lesson.theoryBlocks,
          exercises: data.lesson.exercises,
          gameCompatibleCount: data.lesson.gameCompatibleCount,
        };
        setLesson(mapped);
        setSubjectCode(data.lesson.subject.code || "math");
        setTheoryCompleted(Boolean(data.progress?.theoryCompleted));
        if (mapped.grade >= 6 && mapped.grade <= 9) {
          setGrade(mapped.grade);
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
  }, [lessonId, setGrade]);

  const backHref = lesson
    ? initialStep === "exercises"
      ? `/cap-2/luyen-tap?grade=${lesson.grade}&subject=${subjectCode}`
      : `/cap-2/ly-thuyet?grade=${lesson.grade}&subject=${subjectCode}`
    : "/cap-2";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0D9488] hover:text-[#52B800] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          {initialStep === "exercises"
            ? "Quay lại Danh sách Bài tập"
            : "Quay lại Ôn lý thuyết"}
        </Link>
      </div>

      {loading ? (
        <div className="cap2-card p-10 text-center text-xs text-slate-500">
          Đang tải nội dung bài học...
        </div>
      ) : error ? (
        <div className="cap2-card p-8 text-center text-rose-600 font-semibold text-sm">
          {error}
        </div>
      ) : lesson ? (
        <LessonPlayer
          lesson={lesson}
          initialTheoryCompleted={theoryCompleted}
          initialStep={initialStep}
          themeOverride="secondary"
        />
      ) : null}
    </div>
  );
}

export default function Cap2LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = use(params);
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-xs text-slate-500">
          Đang tải bài học...
        </div>
      }
    >
      <Cap2LessonContent lessonId={lessonId} />
    </Suspense>
  );
}
