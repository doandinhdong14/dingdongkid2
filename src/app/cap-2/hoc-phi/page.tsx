import React from "react";
import Link from "next/link";
import { Check, Crown } from "lucide-react";

export default function Cap2PricingPage() {
  const plans = [
    {
      name: "Gói Miễn Phí",
      price: "0đ",
      period: "Trải nghiệm cơ bản",
      accent: "border-[#E5E7EB]",
      btnClass: "border border-[#52B800] text-[#52B800] hover:bg-[#E8F5E9]",
      features: [
        "Xem toàn bộ Lý thuyết cơ bản Lớp 6–9",
        "Làm thử bài tập trắc nghiệm mỗi chương",
        "Trải nghiệm đề thi mẫu 15 phút",
      ],
      cta: "Đang sử dụng",
      href: "/cap-2",
    },
    {
      name: "Gói Học Tốt (1 Năm)",
      price: "499.000đ",
      period: "/ năm học",
      accent: "border-2 border-[#E68A00]",
      badge: "PHỔ BIẾN NHẤT",
      btnClass: "bg-[#E68A00] text-white hover:bg-[#D97706]",
      features: [
        "Mở khóa toàn bộ Lý thuyết & Bài tập 3 môn Lớp 6–9",
        "Không giới hạn Đề kiểm tra 15P, 1 tiết, Học kì",
        "Lời giải chi tiết & phân tích điểm yếu theo chuyên đề",
        "Lưu lịch sử tiến độ và chuỗi ngày học tập",
      ],
      cta: "Đăng ký kích hoạt ngay",
      href: "/cap-2/ma-kich-hoat",
    },
    {
      name: "Gói Toàn Diện (THCS)",
      price: "899.000đ",
      period: "/ 2 năm học",
      accent: "border border-[#0D9488]",
      btnClass: "bg-[#52B800] text-white hover:bg-[#469E00]",
      features: [
        "Bao gồm toàn bộ quyền lợi Gói Học Tốt",
        "Ưu tiên tham gia Đấu trường Thi đấu Phase 2",
        "Truy cập sớm các môn Khoa học tự nhiên & Lịch sử - Địa lý",
      ],
      cta: "Nhập mã kích hoạt",
      href: "/cap-2/ma-kich-hoat",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-extrabold text-[#0D9488] uppercase">
          HỌC PHÍ & GÓI TÀI KHOẢN DINGDONGKIDS CẤP 2
        </h1>
        <p className="text-sm text-slate-600">
          Nâng cấp tài khoản để mở khóa kho bài tập và bộ đề thi chuyên sâu Lớp 6–9.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`cap2-card p-6 flex flex-col justify-between ${p.accent}`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-extrabold text-base text-slate-900">
                  {p.name}
                </h2>
                {p.badge && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-[#FFF7ED] text-[#E68A00] text-[10px] font-extrabold">
                    <Crown className="w-3 h-3" />
                    {p.badge}
                  </span>
                )}
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                {p.price}{" "}
                <span className="text-xs font-medium text-slate-500">
                  {p.period}
                </span>
              </div>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-700">
                {p.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#52B800] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={p.href}
              className={`mt-6 w-full py-2.5 rounded-[4px] text-center text-xs font-extrabold transition block ${p.btnClass}`}
            >
              {p.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
