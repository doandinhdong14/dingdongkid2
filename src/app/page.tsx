"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Gamepad2,
  Layers,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { StudentHeader } from "@/components/layout/StudentHeader";
import { useVibeTheme } from "@/components/theme/ThemeProvider";
import type { EducationLevel } from "@/types/curriculum";

export default function HomePage() {
  const router = useRouter();
  const { setLevel } = useVibeTheme();

  const chooseLevel = (lvl: EducationLevel, defaultGrade: number) => {
    setLevel(lvl);
    if (lvl === "secondary") {
      router.push(`/cap-2?grade=${defaultGrade}`);
    } else {
      router.push(`/cap-1?grade=${defaultGrade}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <StudentHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 md:py-14">
        {/* Hero */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-extrabold mb-4">
            <Sparkles className="w-4 h-4" />
            Bám sát chương trình GDPT 2018 · Toán · Tiếng Việt / Ngữ văn · Tiếng Anh
          </div>
          <h1 className="ddk-heading text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
            Chọn cấp học để bắt đầu hành trình cùng{" "}
            <span className="text-amber-500">DingDongKids</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600">
            Cùng một lõi học liệu chuẩn mực, giao diện và trải nghiệm tự động biến đổi theo đúng tâm lý lứa tuổi Tiểu học (Lớp 1–5) và THCS (Lớp 6–9).
          </p>
        </div>

        {/* Dual-Vibe Mode Switcher Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          {/* Cấp 1 Card */}
          <div className="rounded-[24px] border-2 border-amber-300 bg-gradient-to-br from-[#FFFDF5] via-[#FEF9E7] to-[#E0F2FE]/60 p-7 shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="px-3.5 py-1 rounded-full bg-amber-400 text-white text-xs font-extrabold">
                  VIBE CẤP 1 · TIỂU HỌC
                </span>
                <span className="text-3xl">🐥</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-amber-950 mb-2">
                Lớp 1 – Lớp 5
              </h2>
              <p className="text-slate-700 text-sm sm:text-base mb-5">
                Tông màu tươi sáng, chữ to dễ đọc, chia từng thẻ bài ngắn cùng Mascot hướng dẫn, có audio đọc mẫu và thưởng sao sau mỗi câu đúng!
              </p>
              <ul className="space-y-2 text-sm text-slate-700 mb-6">
                <li className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  Môn học: <strong>Toán, Tiếng Việt, Tiếng Anh</strong>
                </li>
                <li className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  Chấm điểm & phản hồi ngay từng câu hỏi
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => chooseLevel("primary", 3)}
              className="w-full py-3.5 px-6 rounded-full bg-amber-400 hover:bg-amber-500 text-white font-extrabold text-base shadow-[0_4px_0_#b45309] active:translate-y-0.5 transition inline-flex items-center justify-center gap-2"
            >
              Vào học Cấp 1 (Tiểu học)
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {/* Cấp 2 Card */}
          <div className="rounded-xl border border-slate-300 bg-white p-7 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-md bg-slate-900 text-[#D4F638] text-xs font-bold tracking-wide">
                  VIBE CẤP 2 · THCS
                </span>
                <Zap className="w-7 h-7 text-slate-900 fill-[#D4F638]" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
                Lớp 6 – Lớp 9
              </h2>
              <p className="text-slate-600 text-sm sm:text-base mb-5">
                Giao diện hiện đại đồng bộ DingDongTech, hiển thị công thức Toán KaTeX sắc nét, mục lục chuyển nhanh, chế độ Thi thử & phân tích độ khó.
              </p>
              <ul className="space-y-2 text-sm text-slate-700 mb-6">
                <li className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-lime-600" />
                  Môn học: <strong>Toán, Ngữ văn, Tiếng Anh</strong>
                </li>
                <li className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-lime-600" />
                  Phân tầng Nhận biết · Thông hiểu · Vận dụng
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => chooseLevel("secondary", 7)}
              className="w-full py-3.5 px-6 rounded-lg bg-slate-900 hover:bg-slate-800 text-[#D4F638] font-bold text-base transition inline-flex items-center justify-center gap-2"
            >
              Vào học Cấp 2 (THCS)
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4 Core Principles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <div className="ddk-card p-5">
            <BookOpen className="w-6 h-6 text-sky-600 mb-2" />
            <h3 className="font-bold text-sm mb-1">Khuôn chuẩn 3 chặng</h3>
            <p className="text-xs text-slate-600">
              Học Lý thuyết xong mới mở khóa Bài tập và Thử thách trò chơi.
            </p>
          </div>
          <div className="ddk-card p-5">
            <Layers className="w-6 h-6 text-amber-600 mb-2" />
            <h3 className="font-bold text-sm mb-1">1 Bộ sách chuẩn Bộ GD&amp;ĐT</h3>
            <p className="text-xs text-slate-600">
              Chương trình GDPT 2018 thống nhất cho toàn bộ học sinh Lớp 1–9.
            </p>
          </div>
          <div className="ddk-card p-5">
            <ShieldCheck className="w-6 h-6 text-emerald-600 mb-2" />
            <h3 className="font-bold text-sm mb-1">Teacher Admin CMS</h3>
            <p className="text-xs text-slate-600">
              Giáo viên soạn thảo Tiptap + LaTeX, import Excel & xem trước 2 giao diện.
            </p>
          </div>
          <div className="ddk-card p-5">
            <Gamepad2 className="w-6 h-6 text-violet-600 mb-2" />
            <h3 className="font-bold text-sm mb-1">Sẵn sàng Game hóa</h3>
            <p className="text-xs text-slate-600">
              Ngân hàng câu hỏi chuẩn JSON Schema đọc trực tiếp cho Mini-game Phase 2.
            </p>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900 underline underline-offset-4"
          >
            Bạn là Giáo viên / Quản trị viên? Truy cập Teacher Admin CMS →
          </Link>
        </div>
      </main>
    </div>
  );
}
