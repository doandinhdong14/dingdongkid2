"use client";

import React from "react";
import Link from "next/link";
import { Award, Flame, Sparkles, Swords, Trophy } from "lucide-react";
import { useCap2 } from "@/components/cap2/Cap2Context";

export default function Cap2ArenaPage() {
  const { grade } = useCap2();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="cap2-card p-8 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#FFF7ED] border border-[#FDE68A] text-[#E68A00] flex items-center justify-center">
          <Swords className="w-8 h-8" />
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32] text-xs font-extrabold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[#52B800]" />
          Phase 1 · Sắp ra mắt
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Đấu trường Thi đấu Kiến thức Lớp {grade} ★
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto">
          Tính năng Thi đấu trực tuyến theo tuần (Toán, Ngữ văn, Tiếng Anh) đang được hoàn thiện cho Phase 2. Trong lúc chờ đợi, em có thể ôn luyện trước với kho Bài tập trắc nghiệm và Đề thi chuẩn thời gian thật!
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
          <div className="p-4 rounded-[5px] bg-[#F4F6F8] border border-[#E5E7EB]">
            <Trophy className="w-5 h-5 text-[#E68A00] mb-2" />
            <div className="text-xs font-extrabold text-slate-900">
              Bảng xếp hạng theo tuần
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Đua top điểm số cùng bạn bè cùng khối Lớp {grade} trên toàn quốc.
            </p>
          </div>
          <div className="p-4 rounded-[5px] bg-[#F4F6F8] border border-[#E5E7EB]">
            <Flame className="w-5 h-5 text-[#52B800] mb-2" />
            <div className="text-xs font-extrabold text-slate-900">
              Mini-game tương tác
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Kết nối trực tiếp từ ngân hàng câu hỏi Game-Ready của DingDongKids.
            </p>
          </div>
          <div className="p-4 rounded-[5px] bg-[#F4F6F8] border border-[#E5E7EB]">
            <Award className="w-5 h-5 text-[#0D9488] mb-2" />
            <div className="text-xs font-extrabold text-slate-900">
              Huy hiệu & Sao thưởng
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Tích lũy điểm thưởng từ các vòng đấu để mở khóa danh hiệu học tập.
            </p>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap justify-center gap-3">
          <Link
            href={`/cap-2/luyen-tap?grade=${grade}`}
            className="px-5 py-2.5 rounded-[4px] bg-[#52B800] hover:bg-[#469E00] text-white text-xs font-extrabold"
          >
            Luyện bài tập ngay →
          </Link>
          <Link
            href={`/cap-2/de-thi?grade=${grade}`}
            className="px-5 py-2.5 rounded-[4px] border border-[#E68A00] text-[#E68A00] hover:bg-[#FFF7ED] text-xs font-extrabold"
          >
            Thử sức với Đề thi →
          </Link>
        </div>
      </div>
    </div>
  );
}
