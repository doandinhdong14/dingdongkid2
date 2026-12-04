"use client";

import React, { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { StudentHeader } from "@/components/layout/StudentHeader";
import { useVibeTheme } from "@/components/theme/ThemeProvider";
import {
  LessonPlayer,
  type LessonPlayerData,
} from "@/components/lesson/LessonPlayer";

function StudentLessonContent({ lessonId }: { lessonId: string }) {
  const searchParams = useSearchParams();
  const stepParam = searchParams.get("step");
  const initialStep =
    stepParam === "theory" || stepParam === "exercises" || stepParam === "game"
      ? stepParam
      : undefined;

  const { setLevel } = useVibeTheme();
  const [lesson, setLesson] = useState<LessonPlayerData | null>(null);
  const [theoryCompleted, setTheoryCompleted] = useState(false);
  const [lessonCompleted, setLessonCompleted] = useState(false);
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
          educationLevel: data.lesson.educationLevel,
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
        setTheoryCompleted(Boolean(data.progress?.theoryCompleted));
        setLessonCompleted(data.progress?.status === "completed");
        setLevel(mapped.educationLevel);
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
  }, [lessonId, setLevel]);

  const backHref = lesson
    ? lesson.educationLevel === "primary"
      ? `/cap-1?grade=${lesson.grade}`
      : `/learn?level=${lesson.educationLevel}&grade=${lesson.grade}`
    : "/cap-1";

  return (
    <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6">
      <div className="mb-4">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại Bản đồ bài học
        </Link>
      </div>

      {loading ? (
        <div className="ddk-card p-10 text-center text-slate-500">
          Đang tải nội dung bài học...
        </div>
      ) : error ? (
        <div className="ddk-card p-8 text-center text-rose-600 font-semibold">
          {error}
        </div>
      ) : lesson ? (
        <LessonPlayer
          lesson={lesson}
          initialTheoryCompleted={theoryCompleted}
          initialLessonCompleted={lessonCompleted}
          initialStep={initialStep}
        />
      ) : null}
    </main>
  );
}

export default function StudentLessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = use(params);

  return (
    <div className="min-h-screen flex flex-col">
      <StudentHeader />
      <Suspense
        fallback={
          <div className="p-10 text-center text-slate-500">
            Đang tải nội dung bài học...
          </div>
        }
      >
        <StudentLessonContent lessonId={lessonId} />
      </Suspense>
    </div>
  );
}
