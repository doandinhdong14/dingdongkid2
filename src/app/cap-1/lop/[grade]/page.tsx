"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookOpenText,
  Calculator,
  CheckCircle2,
  Gamepad2,
  Languages,
} from "lucide-react";
import { useCap1 } from "@/components/cap1/Cap1Context";

interface GradeSubjectSummary {
  id: string;
  code: string;
  name: string;
  description: string;
  chapterCount: number;
  lessonCount: number;
  theoryCount: number;
  exerciseCount: number;
  gameCount: number;
}

export default function Cap1GradePage({
  params,
}: {
  params: Promise<{ grade: string }>;
}) {
  const { grade: rawGrade } = use(params);
  const parsed = Number(rawGrade);
  const activeGrade = parsed >= 1 && parsed <= 5 ? parsed : 3;

  const { setGrade } = useCap1();
  const [subjects, setSubjects] = useState<GradeSubjectSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setGrade(activeGrade);
  }, [activeGrade, setGrade]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/cap1/overview?grade=${activeGrade}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setSubjects(d.subjects || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeGrade]);

  const cardTheme = (code: string) => {
    if (code === "math") {
      return {
        border: "border-sky-300 hover:border-sky-500",
        bg: "from-sky-50 to-white",
        iconBg: "bg-sky-500 text-white",
        btn: "bg-sky-500 hover:bg-sky-600 shadow-[0_3px_0_#0369a1]",
        Icon: Calculator,
      };
    }
    if (code === "vietnamese") {
      return {
        border: "border-amber-300 hover:border-amber-500",
        bg: "from-amber-50 to-white",
        iconBg: "bg-amber-400 text-white",
        btn: "bg-amber-400 hover:bg-amber-500 shadow-[0_3px_0_#b45309]",
        Icon: BookOpenText,
      };
    }
    return {
      border: "border-violet-300 hover:border-violet-500",
      bg: "from-violet-50 to-white",
      iconBg: "bg-violet-500 text-white",
      btn: "bg-violet-500 hover:bg-violet-600 shadow-[0_3px_0_#5b21b6]",
      Icon: Languages,
    };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/cap-1"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-amber-700 hover:text-amber-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại Trang chủ Cấp 1
        </Link>
        <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
          Chuẩn 1 bộ sách Bộ GD&amp;ĐT (GDPT 2018)
        </span>
      </div>

      {/* Grade Banner */}
      <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-white to-sky-50 p-6 sm:p-7">
        <h1 className="ddk-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
          CHƯƠNG TRÌNH HỌC TẬP · LỚP {activeGrade}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Chọn một môn học bên dưới để xem toàn bộ bài giảng Lý thuyết, Bài tập và Trò chơi tương tác của riêng{" "}
          <strong>Lớp {activeGrade}</strong>.
        </p>
      </div>

      {/* 3 Subject Tiles for THIS Grade Only */}
      {loading ? (
        <div className="ddk-card p-10 text-center text-sm text-slate-500">
          Đang tải các môn học Lớp {activeGrade}...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {subjects.map((sub) => {
            const theme = cardTheme(sub.code);
            const Icon = theme.Icon;
            return (
              <div
                key={sub.id}
                className={`rounded-3xl border-2 ${theme.border} bg-gradient-to-br ${theme.bg} p-6 flex flex-col justify-between gap-5 shadow-xs transition`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-12 h-12 rounded-2xl ${theme.iconBg} flex items-center justify-center shadow-xs`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-extrabold text-slate-700">
                      Lớp {activeGrade}
                    </span>
                  </div>

                  <div>
                    <h2 className="ddk-heading text-2xl font-extrabold text-slate-900">
                      {sub.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                      {sub.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                    <div className="p-2 rounded-xl bg-white border border-slate-200">
                      <div className="text-sm font-extrabold text-amber-700">
                        {sub.theoryCount}
                      </div>
                      <div className="text-[11px] font-bold text-slate-500">
                        Lý thuyết
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-slate-200">
                      <div className="text-sm font-extrabold text-sky-700">
                        {sub.exerciseCount}
                      </div>
                      <div className="text-[11px] font-bold text-slate-500">
                        Bài tập
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-slate-200">
                      <div className="text-sm font-extrabold text-emerald-700">
                        {sub.gameCount}
                      </div>
                      <div className="text-[11px] font-bold text-slate-500">
                        Trò chơi
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/cap-1/lop/${activeGrade}/${sub.code}`}
                  className={`w-full py-3 px-4 rounded-full text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition ${theme.btn}`}
                >
                  Vào môn {sub.name} Lớp {activeGrade}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Action Strips for Grade */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <Link
          href={`/cap-1/ly-thuyet?grade=${activeGrade}`}
          className="ddk-card p-4 flex items-center justify-between hover:border-amber-400 transition"
        >
          <span className="inline-flex items-center gap-2 text-sm font-extrabold text-amber-900">
            <BookOpen className="w-5 h-5 text-amber-600" />
            Ôn Lý thuyết Lớp {activeGrade}
          </span>
          <ArrowRight className="w-4 h-4 text-amber-600" />
        </Link>
        <Link
          href={`/cap-1/bai-tap?grade=${activeGrade}`}
          className="ddk-card p-4 flex items-center justify-between hover:border-sky-400 transition"
        >
          <span className="inline-flex items-center gap-2 text-sm font-extrabold text-sky-900">
            <CheckCircle2 className="w-5 h-5 text-sky-600" />
            Luyện Bài tập Lớp {activeGrade}
          </span>
          <ArrowRight className="w-4 h-4 text-sky-600" />
        </Link>
        <Link
          href={`/cap-1/tro-choi?grade=${activeGrade}`}
          className="ddk-card p-4 flex items-center justify-between hover:border-emerald-400 transition"
        >
          <span className="inline-flex items-center gap-2 text-sm font-extrabold text-emerald-900">
            <Gamepad2 className="w-5 h-5 text-emerald-600" />
            Khu Trò chơi Lớp {activeGrade}
          </span>
          <ArrowRight className="w-4 h-4 text-emerald-600" />
        </Link>
      </div>
    </div>
  );
}
