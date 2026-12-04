"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  BookOpenText,
  Calculator,
  CheckCircle2,
  Gamepad2,
  Languages,
  Sparkles,
} from "lucide-react";
import { useCap1 } from "@/components/cap1/Cap1Context";

interface Cap1SubjectSummary {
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

const GRADE_CARDS = [
  { grade: 1, title: "Lớp 1", subtitle: "Khởi đầu đọc viết & số đếm", emoji: "🐣", color: "from-amber-100 to-orange-50 border-amber-300" },
  { grade: 2, title: "Lớp 2", subtitle: "Cộng trừ có nhớ & câu văn", emoji: "🐥", color: "from-sky-100 to-cyan-50 border-sky-300" },
  { grade: 3, title: "Lớp 3", subtitle: "Bảng nhân chia & từ loại", emoji: "🦊", color: "from-emerald-100 to-lime-50 border-emerald-300" },
  { grade: 4, title: "Lớp 4", subtitle: "Phân số & biện pháp tu từ", emoji: "🐼", color: "from-violet-100 to-fuchsia-50 border-violet-300" },
  { grade: 5, title: "Lớp 5", subtitle: "Số thập phân, tỉ số % & câu ghép", emoji: "🦁", color: "from-rose-100 to-amber-50 border-rose-300" },
];

export default function Cap1HomePage() {
  const { grade } = useCap1();
  const [subjects, setSubjects] = useState<Cap1SubjectSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/cap1/overview?grade=${grade}`)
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
  }, [grade]);

  const subjectIcon = (code: string) => {
    switch (code) {
      case "math":
        return (
          <div className="w-12 h-12 rounded-2xl bg-sky-100 border-2 border-sky-200 text-sky-700 flex items-center justify-center shrink-0">
            <Calculator className="w-6 h-6" />
          </div>
        );
      case "vietnamese":
        return (
          <div className="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
            <BookOpenText className="w-6 h-6" />
          </div>
        );
      default:
        return (
          <div className="w-12 h-12 rounded-2xl bg-violet-100 border-2 border-violet-200 text-violet-700 flex items-center justify-center shrink-0">
            <Languages className="w-6 h-6" />
          </div>
        );
    }
  };

  return (
    <div className="space-y-8 pb-8">
      {/* 1. Hero Banner (3 Pillars: Lý thuyết · Bài tập · Trò chơi) */}
      <section className="bg-gradient-to-br from-[#FFFBEB] via-[#FEF3C7]/70 to-[#E0F2FE]/80 border-b border-amber-200 py-8 md:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center max-w-3xl mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-amber-300 text-amber-900 text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              1 Bộ sách thống nhất Bộ GD&amp;ĐT (GDPT 2018) · Tiểu học Lớp 1–5
            </span>
            <h1 className="ddk-heading text-2xl sm:text-4xl font-extrabold text-slate-900">
              Học vui mỗi ngày:{" "}
              <span className="text-amber-600">Lý thuyết</span> –{" "}
              <span className="text-sky-600">Bài tập</span> –{" "}
              <span className="text-emerald-600">Trò chơi tương tác</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Chọn đúng <strong>Lớp học</strong> hoặc <strong>Môn học</strong> bên dưới để vào không gian học tập riêng biệt nhé!
            </p>
          </div>

          {/* 3 Pillar Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
            <Link
              href={`/cap-1/ly-thuyet?grade=${grade}`}
              className="p-5 rounded-3xl bg-white border-2 border-amber-200 hover:border-amber-400 shadow-xs transition group flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl shrink-0">
                📖
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-extrabold text-amber-900 text-sm uppercase">
                  1. Lý thuyết
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Thẻ bài ngắn gọn · Hình ảnh &amp; Audio đọc mẫu
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-amber-500 group-hover:translate-x-0.5 transition" />
            </Link>

            <Link
              href={`/cap-1/bai-tap?grade=${grade}`}
              className="p-5 rounded-3xl bg-white border-2 border-sky-200 hover:border-sky-400 shadow-xs transition group flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center text-2xl shrink-0">
                ✏️
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-extrabold text-sky-900 text-sm uppercase">
                  2. Bài tập
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  5 dạng tương tác · Chấm &amp; giải thích từng câu
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-sky-500 group-hover:translate-x-0.5 transition" />
            </Link>

            <Link
              href={`/cap-1/tro-choi?grade=${grade}`}
              className="p-5 rounded-3xl bg-white border-2 border-emerald-200 hover:border-emerald-400 shadow-xs transition group flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl shrink-0">
                🎮
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-extrabold text-emerald-900 text-sm uppercase">
                  3. Trò chơi tương tác
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Chú ếch vượt suối · Lật thẻ · Xếp toa tàu
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-500 group-hover:translate-x-0.5 transition" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Grade Tiles (Từng ô từng lớp — bấm vào sang trang riêng của Lớp đó) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="ddk-heading text-xl font-extrabold text-slate-900 uppercase tracking-wide">
              CHỌN LỚP HỌC CỦA BÉ
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Bấm vào ô lớp nào sẽ mở trang riêng chỉ hiển thị bài học của lớp đó.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {GRADE_CARDS.map((item) => {
            const isCurrent = grade === item.grade;
            return (
              <Link
                key={item.grade}
                href={`/cap-1/lop/${item.grade}`}
                className={`group rounded-3xl border-2 bg-gradient-to-br ${item.color} p-5 flex flex-col justify-between gap-3 transition hover:-translate-y-0.5 hover:shadow-md ${
                  isCurrent ? "ring-2 ring-amber-400 ring-offset-2" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{item.emoji}</span>
                  {isCurrent && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold">
                      Đang chọn
                    </span>
                  )}
                </div>
                <div>
                  <div className="ddk-heading text-xl font-extrabold text-slate-900">
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-700 mt-0.5 leading-snug">
                    {item.subtitle}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-800 group-hover:text-amber-950">
                  Vào {item.title}
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Two-Column Section: Từng ô từng môn (70%) + Sidebar (30%) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 70% */}
          <div className="lg:col-span-8 ddk-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-amber-100">
              <div>
                <h2 className="ddk-heading text-lg font-extrabold text-sky-700 uppercase tracking-wide">
                  CHỌN MÔN HỌC · LỚP {grade}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Ấn vào từng môn để mở trang học tập riêng của môn đó.
                </p>
              </div>
              <Link
                href={`/cap-1/lop/${grade}`}
                className="text-xs font-extrabold text-amber-600 hover:underline inline-flex items-center gap-1"
              >
                Xem trang Lớp {grade}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="py-10 text-center text-xs text-slate-500">
                Đang tải danh sách môn học Lớp {grade}...
              </div>
            ) : (
              <div className="divide-y divide-amber-100">
                {subjects.map((sub) => (
                  <div
                    key={sub.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-amber-50/40 transition px-2 -mx-2 rounded-2xl"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      {subjectIcon(sub.code)}
                      <div className="min-w-0">
                        <Link
                          href={`/cap-1/lop/${grade}/${sub.code}`}
                          className="ddk-heading text-lg font-extrabold text-slate-900 hover:text-sky-700 transition"
                        >
                          {sub.name} — Lớp {grade}
                        </Link>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                          {sub.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] font-bold text-slate-500">
                          <span>{sub.chapterCount} chương</span>
                          <span>•</span>
                          <span>{sub.lessonCount} bài học</span>
                          <span>•</span>
                          <span>{sub.theoryCount} thẻ lý thuyết</span>
                          <span>•</span>
                          <span>{sub.gameCount} trò chơi</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/cap-1/lop/${grade}/${sub.code}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-500 text-white text-xs font-extrabold shadow-[0_3px_0_#b45309] transition whitespace-nowrap"
                      >
                        Vào học ({sub.exerciseCount} câu)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right 30% */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="ddk-card overflow-hidden">
              <div className="px-4 py-3 border-b border-amber-100 bg-amber-50/70 text-center">
                <h2 className="text-sm font-extrabold uppercase text-amber-800 tracking-wide">
                  VÌ SAO BÉ THÍCH HỌC TẠI ĐÂY?
                </h2>
              </div>
              <div className="p-4 space-y-3">
                {[
                  {
                    title: "Chuẩn 1 bộ sách Bộ GD&ĐT",
                    desc: "Kiến thức thống nhất theo chương trình GDPT 2018 cho Lớp 1–5.",
                  },
                  {
                    title: "Thẻ Lý thuyết sinh động",
                    desc: "Chia từng bước ngắn kèm hình minh họa và audio đọc mẫu.",
                  },
                  {
                    title: "5 dạng Bài tập phản hồi ngay",
                    desc: "Chấm điểm tức thì, có gợi ý, giải thích và thưởng sao.",
                  },
                  {
                    title: "Trò chơi tương tác vui nhộn",
                    desc: "Chú ếch vượt suối, Lật thẻ ghép đôi, Xếp toa tàu giúp nhớ bài lâu.",
                  },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-extrabold text-slate-900">{item.title}</div>
                      <div className="text-slate-600 mt-0.5">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="ddk-card p-5 space-y-3 bg-gradient-to-br from-emerald-50 to-sky-50 border-emerald-300">
              <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-sm">
                <Gamepad2 className="w-5 h-5" />
                KHU TRÒ CHƠI LỚP {grade}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Luyện phản xạ nhanh qua 3 kiểu mini-game tương tác gắn liền với từng bài học của Lớp {grade}.
              </p>
              <Link
                href={`/cap-1/tro-choi?grade=${grade}`}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold shadow-[0_3px_0_#15803d] transition"
              >
                <BookOpen className="w-4 h-4" />
                Mở Khu Trò chơi Lớp {grade} →
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
