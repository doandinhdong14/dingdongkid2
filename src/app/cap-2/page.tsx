"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpenText,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Languages,
  Sparkles,
} from "lucide-react";
import { useCap2 } from "@/components/cap2/Cap2Context";

interface OverviewSubject {
  id: string;
  code: string;
  name: string;
  description: string;
  chapterCount: number;
  lessonCount: number;
  totalExercises: number;
  totalTheoryBlocks: number;
  examCount: number;
  featuredChapters: {
    id: string;
    title: string;
    textbookShortName: string;
    bookCode: string;
    lessonCount: number;
    exerciseCount: number;
  }[];
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describePieSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return [
    `M ${cx} ${cy}`,
    `L ${start.x.toFixed(2)} ${start.y.toFixed(2)}`,
    `A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

export default function Cap2HomePage() {
  const { grade } = useCap2();
  const [subjects, setSubjects] = useState<OverviewSubject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/cap2/overview?grade=${grade}`)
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
          <div className="w-12 h-12 rounded-[5px] bg-blue-50 border border-blue-200 text-[#2563EB] flex items-center justify-center shrink-0">
            <Calculator className="w-6 h-6" />
          </div>
        );
      case "vietnamese":
        return (
          <div className="w-12 h-12 rounded-[5px] bg-amber-50 border border-amber-200 text-[#D97706] flex items-center justify-center shrink-0">
            <BookOpenText className="w-6 h-6" />
          </div>
        );
      default:
        return (
          <div className="w-12 h-12 rounded-[5px] bg-indigo-50 border border-indigo-200 text-[#1E40AF] flex items-center justify-center shrink-0">
            <Languages className="w-6 h-6" />
          </div>
        );
    }
  };

  // Pie Chart Geometry (30% Green, 30% Teal, 40% Orange)
  const cx = 140;
  const cy = 140;
  const r = 88;
  const sliceTheory = describePieSlice(cx, cy, r, 162, 270); // 108° = 30%
  const sliceExercise = describePieSlice(cx, cy, r, 270, 378); // 108° = 30%
  const sliceEvaluate = describePieSlice(cx, cy, r, 18, 162); // 144° = 40%

  return (
    <div>
      {/* 1. Hero Banner (Grid background + 30/30/40 Pie Chart + Dashed Callouts) */}
      <section className="cap2-hero-grid border-b border-[#E5E7EB] py-8 md:py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#52B800]" />
              Lộ trình học tập chuẩn GDPT 2018 · Dành cho Học sinh Lớp {grade}
            </span>
            <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Phương pháp học chủ động{" "}
              <span className="text-[#52B800]">Lý thuyết</span> –{" "}
              <span className="text-[#0D9488]">Bài tập</span> –{" "}
              <span className="text-[#E68A00]">Đánh giá</span>
            </h1>
          </div>

          {/* Desktop / Tablet Diagram with SVG Connectors */}
          <div className="hidden md:grid grid-cols-12 items-center gap-4 relative max-w-5xl mx-auto">
            {/* Left Blocks: LÝ THUYẾT (top-left) & ĐÁNH GIÁ (bottom-left) */}
            <div className="col-span-4 space-y-6">
              <Link
                href={`/cap-2/ly-thuyet?grade=${grade}`}
                className="block p-4 bg-white border border-[#E5E7EB] hover:border-[#52B800] rounded-[5px] shadow-xs transition group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-extrabold uppercase text-[#52B800] tracking-wide">
                    LÝ THUYẾT (30%)
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#52B800] opacity-0 group-hover:opacity-100 transition" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Cô đọng · Dễ hiểu, dễ nhớ · Tổng hợp PP giải nhanh
                </p>
              </Link>

              <Link
                href={`/cap-2/de-thi?grade=${grade}`}
                className="block p-4 bg-white border border-[#E5E7EB] hover:border-[#E68A00] rounded-[5px] shadow-xs transition group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-extrabold uppercase text-[#E68A00] tracking-wide">
                    ĐÁNH GIÁ (40%)
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#E68A00] opacity-0 group-hover:opacity-100 transition" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Phân tích kết quả · Đề xuất giải pháp
                </p>
              </Link>
            </div>

            {/* Center Pie Chart + Dashed Outer Ring + Dashed Connector Arms */}
            <div className="col-span-4 flex items-center justify-center relative">
              <svg
                viewBox="0 0 280 280"
                className="w-64 h-64 overflow-visible select-none"
                role="img"
                aria-label="Biểu đồ tỉ lệ Lý thuyết 30%, Bài tập 30%, Đánh giá 40%"
              >
                {/* Dashed outer ring */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={104}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="1.75"
                  strokeDasharray="6 5"
                />

                {/* Connector lines */}
                <line
                  x1="56"
                  y1="78"
                  x2="-12"
                  y2="78"
                  stroke="#52B800"
                  strokeWidth="1.75"
                  strokeDasharray="5 4"
                />
                <circle cx="-12" cy="78" r="3.5" fill="#52B800" />

                <polyline
                  points="96,232 45,232 -12,210"
                  fill="none"
                  stroke="#E68A00"
                  strokeWidth="1.75"
                  strokeDasharray="5 4"
                />
                <circle cx="-12" cy="210" r="3.5" fill="#E68A00" />

                <line
                  x1="226"
                  y1="100"
                  x2="292"
                  y2="132"
                  stroke="#0D9488"
                  strokeWidth="1.75"
                  strokeDasharray="5 4"
                />
                <circle cx="292" cy="132" r="3.5" fill="#0D9488" />

                {/* 30% Green Slice (Lý thuyết) */}
                <path
                  d={sliceTheory}
                  fill="#52B800"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                />
                {/* 30% Teal Slice (Bài tập) */}
                <path
                  d={sliceExercise}
                  fill="#0D9488"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                />
                {/* 40% Orange Slice (Đánh giá) */}
                <path
                  d={sliceEvaluate}
                  fill="#E68A00"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                />

                {/* Percentage Labels */}
                <text
                  x="96"
                  y="102"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontWeight="800"
                  fontSize="15"
                >
                  30%
                </text>
                <text
                  x="184"
                  y="112"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontWeight="800"
                  fontSize="15"
                >
                  30%
                </text>
                <text
                  x="140"
                  y="196"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontWeight="800"
                  fontSize="16"
                >
                  40%
                </text>
              </svg>
            </div>

            {/* Right Block: BÀI TẬP */}
            <div className="col-span-4">
              <Link
                href={`/cap-2/luyen-tap?grade=${grade}`}
                className="block p-4 bg-white border border-[#E5E7EB] hover:border-[#0D9488] rounded-[5px] shadow-xs transition group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-extrabold uppercase text-[#0D9488] tracking-wide">
                    BÀI TẬP (30%)
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#0D9488] opacity-0 group-hover:opacity-100 transition" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Phong phú · Có lời giải chi tiết · Phương pháp giải nhanh
                </p>
              </Link>
            </div>
          </div>

          {/* Mobile Stacked Hero */}
          <div className="md:hidden space-y-4">
            <div className="flex justify-center">
              <svg viewBox="0 0 280 280" className="w-48 h-48">
                <circle
                  cx={cx}
                  cy={cy}
                  r={100}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                  strokeDasharray="6 5"
                />
                <path d={sliceTheory} fill="#52B800" stroke="#FFF" strokeWidth="3" />
                <path d={sliceExercise} fill="#0D9488" stroke="#FFF" strokeWidth="3" />
                <path d={sliceEvaluate} fill="#E68A00" stroke="#FFF" strokeWidth="3" />
                <text x="96" y="102" textAnchor="middle" fill="#FFF" fontWeight="800" fontSize="14">30%</text>
                <text x="184" y="112" textAnchor="middle" fill="#FFF" fontWeight="800" fontSize="14">30%</text>
                <text x="140" y="196" textAnchor="middle" fill="#FFF" fontWeight="800" fontSize="15">40%</text>
              </svg>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              <Link href={`/cap-2/ly-thuyet?grade=${grade}`} className="p-3 bg-white border border-[#E5E7EB] rounded-[5px]">
                <div className="text-xs font-extrabold text-[#52B800]">LÝ THUYẾT (30%)</div>
                <div className="text-xs text-slate-600">Cô đọng · Dễ hiểu, dễ nhớ · Tổng hợp PP giải nhanh</div>
              </Link>
              <Link href={`/cap-2/luyen-tap?grade=${grade}`} className="p-3 bg-white border border-[#E5E7EB] rounded-[5px]">
                <div className="text-xs font-extrabold text-[#0D9488]">BÀI TẬP (30%)</div>
                <div className="text-xs text-slate-600">Phong phú · Có lời giải chi tiết · Phương pháp giải nhanh</div>
              </Link>
              <Link href={`/cap-2/de-thi?grade=${grade}`} className="p-3 bg-white border border-[#E5E7EB] rounded-[5px]">
                <div className="text-xs font-extrabold text-[#E68A00]">ĐÁNH GIÁ (40%)</div>
                <div className="text-xs text-slate-600">Phân tích kết quả · Đề xuất giải pháp</div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Two-Column Content Block (70% Left / 30% Right) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (~70%: 8/12) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="cap2-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5E7EB]">
                <div>
                  <h2 className="text-lg font-extrabold text-[#0D9488] uppercase tracking-wide">
                    LUYỆN BÀI TẬP TRẮC NGHIỆM · LỚP {grade}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Lựa chọn môn và chuyên đề mà em muốn Luyện tập!
                  </p>
                </div>
                <Link
                  href={`/cap-2/luyen-tap?grade=${grade}`}
                  className="text-xs font-bold text-[#52B800] hover:underline inline-flex items-center gap-1"
                >
                  Xem tất cả chuyên đề
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {loading ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  Đang tải danh sách môn học Lớp {grade}...
                </div>
              ) : (
                <div className="divide-y divide-[#E5E7EB]">
                  {subjects.map((sub) => (
                    <div
                      key={sub.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition px-2 -mx-2 rounded-[4px]"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        {subjectIcon(sub.code)}
                        <div className="min-w-0">
                          <Link
                            href={`/cap-2/luyen-tap?grade=${grade}&subject=${sub.code}`}
                            className="text-base font-extrabold text-[#0D9488] hover:text-[#52B800] transition"
                          >
                            {sub.name} — Lớp {grade}
                          </Link>
                          <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                            {sub.description ||
                              `Hệ thống bài tập bám sát chương trình ${sub.name} Lớp ${grade} GDPT 2018.`}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] font-semibold text-slate-500">
                            <span>{sub.chapterCount} chương</span>
                            <span>•</span>
                            <span>{sub.lessonCount} bài học</span>
                            <span>•</span>
                            <span>{sub.examCount} đề thi</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 sm:pl-2">
                        <Link
                          href={`/cap-2/luyen-tap?grade=${grade}&subject=${sub.code}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#E68A00] hover:bg-[#D97706] text-white text-xs font-extrabold tracking-wide shadow-xs transition whitespace-nowrap"
                        >
                          {sub.totalExercises} BÀI TẬP
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Featured Chapters Quick Jump */}
            {!loading && subjects.some((s) => s.featuredChapters.length > 0) && (
              <div className="cap2-card p-5 sm:p-6">
                <div className="pb-3 mb-4 border-b border-[#E5E7EB] flex items-center justify-between">
                  <h3 className="text-sm font-extrabold uppercase text-[#E68A00] tracking-wide">
                    CHUYÊN ĐỀ NỔI BẬT LỚP {grade}
                  </h3>
                  <Link
                    href={`/cap-2/ly-thuyet?grade=${grade}`}
                    className="text-xs font-bold text-[#0D9488] hover:underline"
                  >
                    Ôn lý thuyết →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {subjects.flatMap((sub) =>
                    sub.featuredChapters.slice(0, 2).map((ch) => (
                      <Link
                        key={ch.id}
                        href={`/cap-2/luyen-tap?grade=${grade}&subject=${sub.code}`}
                        className="p-3.5 border border-[#E5E7EB] hover:border-[#52B800] rounded-[5px] bg-white transition flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-[#0D9488] uppercase">
                            {sub.name} · {ch.textbookShortName}
                          </div>
                          <div className="text-xs font-bold text-slate-900 truncate mt-0.5">
                            {ch.title}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {ch.lessonCount} bài · {ch.exerciseCount} câu hỏi
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-[4px] bg-[#E8F5E9] text-[#2E7D32] text-[11px] font-bold shrink-0">
                          Luyện →
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column (~30%: 4/12) */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="cap2-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB] bg-slate-50/80 text-center">
                <h2 className="text-sm font-extrabold uppercase text-[#E68A00] tracking-wide">
                  VÌ SAO NÊN HỌC TRÊN DINGDONGKIDS?
                </h2>
              </div>
              <div className="p-4 space-y-3">
                {[
                  {
                    title: "Bám sát chương trình GDPT 2018",
                    desc: "Sử dụng thống nhất 1 bộ sách chuẩn của Bộ GD&ĐT cho Lớp 6–9.",
                  },
                  {
                    title: "Lý thuyết cô đọng theo khuôn chuẩn",
                    desc: "Mục tiêu, Kiến thức trọng tâm, Công thức KaTeX sắc nét và Ví dụ mẫu.",
                  },
                  {
                    title: "5 dạng bài tập tương tác thông minh",
                    desc: "Trắc nghiệm, nhiều lựa chọn, điền khuyết, ghép cặp, sắp xếp tự chấm điểm.",
                  },
                  {
                    title: "Kho đề kiểm tra 15P, 1 tiết, Học kì",
                    desc: "Đồng hồ đếm ngược, bảng điều hướng câu hỏi và lời giải chi tiết từng câu.",
                  },
                  {
                    title: "Phân tích năng lực theo độ khó",
                    desc: "Thống kê tỷ lệ đúng theo Nhận biết – Thông hiểu – Vận dụng.",
                  },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-[#52B800] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">
                        {item.title}
                      </div>
                      <div className="text-slate-600 mt-0.5 leading-relaxed">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Exam Promo Card */}
            <div className="cap2-card p-4 space-y-3 border-l-4 border-l-[#0D9488]">
              <div className="flex items-center gap-2 text-[#0D9488] font-extrabold text-sm">
                <ClipboardCheck className="w-5 h-5" />
                KIỂM TRA & ĐỀ THI LỚP {grade}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Luyện tập bộ đề 15 phút, 1 tiết và Học kì cho môn Toán, Ngữ văn, Tiếng Anh với đồng hồ bấm giờ chuẩn thi thật.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/cap-2/de-thi?grade=${grade}&type=15p`}
                  className="px-2.5 py-1 rounded-[4px] border border-[#E5E7EB] hover:border-[#52B800] text-xs font-bold text-slate-700"
                >
                  Đề 15 phút
                </Link>
                <Link
                  href={`/cap-2/de-thi?grade=${grade}&type=45p`}
                  className="px-2.5 py-1 rounded-[4px] border border-[#E5E7EB] hover:border-[#52B800] text-xs font-bold text-slate-700"
                >
                  Đề 1 tiết
                </Link>
                <Link
                  href={`/cap-2/de-thi?grade=${grade}&type=semester`}
                  className="px-2.5 py-1 rounded-[4px] border border-[#E5E7EB] hover:border-[#52B800] text-xs font-bold text-slate-700"
                >
                  Đề Học kì
                </Link>
              </div>
              <Link
                href={`/cap-2/de-thi?grade=${grade}`}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-[4px] bg-[#52B800] hover:bg-[#469E00] text-white text-xs font-extrabold transition"
              >
                <FileCheck2 className="w-4 h-4" />
                Vào phòng thi ngay →
              </Link>
            </div>

            <div className="cap2-card p-4 flex items-center gap-3 bg-[#FFFBEB] border-[#FDE68A]">
              <Award className="w-8 h-8 text-[#E68A00] shrink-0" />
              <div className="text-xs">
                <div className="font-extrabold text-slate-900">
                  Sắp ra mắt: Đấu trường Thi đấu ★
                </div>
                <div className="text-slate-600 mt-0.5">
                  Thách đấu bạn bè theo tuần và leo bảng xếp hạng Lớp {grade}.
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
