"use client";

import React, { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useCap1 } from "@/components/cap1/Cap1Context";
import {
  LessonPlayer,
  type LessonPlayerData,
} from "@/components/lesson/LessonPlayer";

function Cap1LessonContent({ lessonId }: { lessonId: string }) {
  const searchParams = useSearchParams();
  const { setGrade } = useCap1();
  const stepParam = searchParams.get("step");
  const initialStep =
    stepParam === "theory" || stepParam === "exercises" || stepParam === "game"
      ? stepParam
      : undefined;

  const [lesson, setLesson] = useState<LessonPlayerData | null>(null);
  const [subjectCode, setSubjectCode] = useState<string>("math");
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
          educationLevel: "primary",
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
        setLessonCompleted(data.progress?.status === "completed");
        if (mapped.grade >= 1 && mapped.grade <= 5) {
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
    ? `/cap-1/lop/${lesson.grade}/${subjectCode}`
    : "/cap-1";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-amber-700 hover:text-amber-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại {lesson ? `${lesson.subjectName} Lớp ${lesson.grade}` : "Cấp 1"}
        </Link>
      </div>

      {loading ? (
        <div className="ddk-card p-10 text-center text-sm text-slate-500">
          Đang tải nội dung bài học...
        </div>
      ) : error ? (
        <div className="ddk-card p-8 text-center text-rose-600 font-semibold text-sm">
          {error}
        </div>
      ) : lesson ? (
        <LessonPlayer
          lesson={lesson}
          initialTheoryCompleted={theoryCompleted}
          initialLessonCompleted={lessonCompleted}
          initialStep={initialStep}
          themeOverride="primary"
        />
      ) : null}
    </div>
  );
}

export default function Cap1LessonPage({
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
      <Cap1LessonContent lessonId={lessonId} />
    </Suspense>
  );
}
