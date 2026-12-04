import React from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, ClipboardCheck, Layers } from "lucide-react";

export default function Cap2AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="cap2-card p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-extrabold text-[#0D9488] uppercase">
          GIỚI THIỆU HỆ THỐNG DINGDONGKIDS CẤP 2 (THCS)
        </h1>
        <p className="text-sm text-slate-700 leading-relaxed">
          <strong>DingDongKids Cấp 2</strong> là phân hệ học tập trực tuyến dành cho học sinh Trung học cơ sở (Lớp 6 – Lớp 9), bám sát chương trình Giáo dục Phổ thông 2018 với 3 bộ sách giáo khoa phổ biến: <em>Kết nối tri thức với cuộc sống</em>, <em>Chân trời sáng tạo</em> và <em>Cánh diều</em>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-[5px] border border-[#E5E7EB] bg-[#F4F6F8]">
            <BookOpen className="w-6 h-6 text-[#52B800] mb-2" />
            <h2 className="font-bold text-sm text-slate-900 mb-1">
              Lý thuyết theo khuôn chuẩn
            </h2>
            <p className="text-xs text-slate-600">
              5 khối rõ ràng: Mục tiêu, Kiến thức trọng tâm, Quy tắc/Công thức KaTeX, Ví dụ mẫu và Tóm tắt nhanh.
            </p>
          </div>
          <div className="p-4 rounded-[5px] border border-[#E5E7EB] bg-[#F4F6F8]">
            <Layers className="w-6 h-6 text-[#0D9488] mb-2" />
            <h2 className="font-bold text-sm text-slate-900 mb-1">
              5 dạng bài tập thông minh
            </h2>
            <p className="text-xs text-slate-600">
              Trắc nghiệm 1 đáp án, nhiều đáp án, điền chỗ trống, ghép cặp và sắp xếp thứ tự chấm điểm tự động.
            </p>
          </div>
          <div className="p-4 rounded-[5px] border border-[#E5E7EB] bg-[#F4F6F8]">
            <ClipboardCheck className="w-6 h-6 text-[#E68A00] mb-2" />
            <h2 className="font-bold text-sm text-slate-900 mb-1">
              Kho Đề thi chuẩn cấu trúc
            </h2>
            <p className="text-xs text-slate-600">
              Đề kiểm tra 15 phút, 1 tiết và Học kì có đồng hồ đếm ngược, bảng điều hướng câu hỏi và lời giải chi tiết.
            </p>
          </div>
        </div>

        <div className="pt-2 space-y-2 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#52B800]" />
            <span>Đồng bộ 100% học liệu từ Teacher Admin CMS (/admin).</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#52B800]" />
            <span>Phân tích kết quả theo 3 mức độ: Nhận biết, Thông hiểu, Vận dụng.</span>
          </div>
        </div>

        <div className="pt-2">
          <Link
            href="/cap-2"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[4px] bg-[#52B800] text-white text-xs font-extrabold hover:bg-[#469E00]"
          >
            Khám phá ngay Trang chủ Cấp 2 →
          </Link>
        </div>
      </div>
    </div>
  );
}
