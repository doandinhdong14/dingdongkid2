"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Gamepad2, Play } from "lucide-react";
import { useCap1 } from "@/components/cap1/Cap1Context";
import type { GameConfig, GameTemplate } from "@/types/curriculum";
import { GAME_TEMPLATE_LABELS } from "@/types/curriculum";

interface OverviewLesson {
  id: string;
  title: string;
  exerciseCount: number;
  gameCompatibleCount: number;
  gameConfig: GameConfig;
}

interface OverviewChapter {
  id: string;
  title: string;
  grade: number;
  subjectCode: string;
  subjectName: string;
  lessons: OverviewLesson[];
}

const GAME_EMOJI: Record<GameTemplate, string> = {
  obstacle_run: "🐸",
  flip_match: "🃏",
  train_sort: "🚂",
};

function Cap1GamesContent() {
  const searchParams = useSearchParams();
  const { grade, setGrade } = useCap1();
  const paramGrade = Number(searchParams.get("grade") || 0);

  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [templateFilter, setTemplateFilter] = useState<string>("all");
  const [chapters, setChapters] = useState<OverviewChapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (paramGrade >= 1 && paramGrade <= 5) setGrade(paramGrade);
  }, [paramGrade, setGrade]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/cap1/overview?grade=${grade}`)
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
  }, [grade]);

  const games = useMemo(() => {
    const list: {
      lesson: OverviewLesson;
      chapterTitle: string;
      subjectCode: string;
      subjectName: string;
    }[] = [];
    for (const ch of chapters) {
      if (subjectFilter !== "all" && ch.subjectCode !== subjectFilter) continue;
      for (const l of ch.lessons) {
        if (!l.gameConfig?.enabled || l.exerciseCount === 0) continue;
        if (templateFilter !== "all" && l.gameConfig.template !== templateFilter) {
          continue;
        }
        list.push({
          lesson: l,
          chapterTitle: ch.title,
          subjectCode: ch.subjectCode,
          subjectName: ch.subjectName,
        });
      }
    }
    return list;
  }, [chapters, subjectFilter, templateFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="rounded-3xl border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 via-white to-amber-50 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-extrabold uppercase text-emerald-700">
            Vừa học vừa chơi · Nhận sao thưởng
          </div>
          <h1 className="ddk-heading text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
            KHU TRÒ CHƠI TƯƠNG TÁC · LỚP {grade}
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[1, 2, 3, 4, 5].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGrade(g)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border-2 transition ${
                grade === g
                  ? "bg-emerald-500 text-white border-emerald-600"
                  : "bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50"
              }`}
            >
              Lớp {g}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="ddk-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-slate-500">Môn học:</span>
          {[
            { id: "all", label: "Tất cả môn" },
            { id: "math", label: "Toán" },
            { id: "vietnamese", label: "Tiếng Việt" },
            { id: "english", label: "Tiếng Anh" },
          ].map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSubjectFilter(sub.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
                subjectFilter === sub.id
                  ? "bg-amber-400 text-white border-amber-500"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-amber-50"
              }`}
            >
              {sub.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-slate-500">Kiểu game:</span>
          {[
            { id: "all", label: "🎯 Tất cả" },
            { id: "obstacle_run", label: "🐸 Chú ếch vượt suối" },
            { id: "flip_match", label: "🃏 Lật thẻ ghép đôi" },
            { id: "train_sort", label: "🚂 Xếp toa tàu" },
          ].map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setTemplateFilter(tpl.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
                templateFilter === tpl.id
                  ? "bg-emerald-500 text-white border-emerald-600"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-emerald-50"
              }`}
            >
              {tpl.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="ddk-card p-10 text-center text-sm text-slate-500">
          Đang tải danh sách trò chơi Lớp {grade}...
        </div>
      ) : games.length === 0 ? (
        <div className="ddk-card p-10 text-center space-y-2">
          <Gamepad2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <div className="text-base font-extrabold text-slate-800">
            Chưa có trò chơi nào khớp bộ lọc
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {games.map(({ lesson, chapterTitle, subjectName }) => (
            <div
              key={lesson.id}
              className="rounded-3xl border-2 border-emerald-300 bg-gradient-to-br from-white via-emerald-50/40 to-amber-50/40 p-5 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
                    {subjectName} · Lớp {grade}
                  </span>
                  <span className="text-3xl">
                    {GAME_EMOJI[lesson.gameConfig.template] || "🎮"}
                  </span>
                </div>

                <div className="text-[11px] font-extrabold text-emerald-700 uppercase tracking-wider">
                  {GAME_TEMPLATE_LABELS[lesson.gameConfig.template]}
                </div>
                <h2 className="ddk-heading text-lg font-extrabold text-slate-900 mt-0.5">
                  {lesson.gameConfig.title || lesson.title}
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Bài học: <strong>{lesson.title}</strong>
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                  {chapterTitle}
                </p>
              </div>

              <div className="pt-3 border-t border-emerald-100 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-600">
                  {Math.max(lesson.gameCompatibleCount, lesson.exerciseCount)} thử thách
                </span>
                <Link
                  href={`/cap-1/hoc/${lesson.id}?step=game`}
                  className="px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold shadow-[0_3px_0_#15803d] inline-flex items-center gap-1.5 transition"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  Chơi ngay!
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Cap1GamesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-xs text-slate-500">
          Đang tải...
        </div>
      }
    >
      <Cap1GamesContent />
    </Suspense>
  );
}
