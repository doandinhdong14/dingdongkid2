"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BookOpen,
  ChevronDown,
  Clock,
  GraduationCap,
  History,
  Home,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  Star,
  User as UserIcon,
  X,
} from "lucide-react";
import { useCap2 } from "./Cap2Context";
import { useVibeTheme } from "@/components/theme/ThemeProvider";
import { EXAM_TYPE_LABELS, type ExamType } from "@/types/curriculum";

interface NavItem {
  href: string;
  label: string;
  iconOnly?: boolean;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/cap-2", label: "Trang chủ", iconOnly: true },
  { href: "/cap-2/luyen-tap", label: "LUYỆN BÀI TẬP" },
  { href: "/cap-2/ly-thuyet", label: "ÔN LÝ THUYẾT" },
  { href: "/cap-2/de-thi", label: "ĐỀ THI" },
  { href: "/cap-2/thi-dau", label: "THI ĐẤU ★" },
  { href: "/cap-2/gioi-thieu", label: "GIỚI THIỆU" },
  { href: "/cap-2/hoc-phi", label: "HỌC PHÍ" },
  { href: "/cap-2/ma-kich-hoat", label: "MÃ KÍCH HOẠT" },
];

interface HistoryPayload {
  lessonAttempts: {
    id: string;
    lessonId: string;
    title: string;
    grade: number;
    subjectName: string;
    score: number;
    correctCount: number;
    totalQuestions: number;
    completedAt: string;
  }[];
  examAttempts: {
    id: string;
    examId: string;
    title: string;
    examType: ExamType;
    grade: number;
    subjectName: string;
    score: number;
    correctCount: number;
    totalQuestions: number;
    durationSeconds: number;
    completedAt: string;
  }[];
}

export function Cap2Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { setLevel } = useVibeTheme();
  const {
    grade,
    setGrade,
    user,
    refreshUser,
    gradeModalOpen,
    setGradeModalOpen,
  } = useCap2();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyData, setHistoryData] = useState<HistoryPayload | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const isNavActive = (href: string) => {
    if (href === "/cap-2") {
      return pathname === "/cap-2";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setDropdownOpen(false);
    refreshUser();
    router.refresh();
  };

  const openHistoryModal = async () => {
    setDropdownOpen(false);
    setHistoryModalOpen(true);
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/student/history");
      if (res.ok) {
        setHistoryData(await res.json());
      }
    } finally {
      setLoadingHistory(false);
    }
  };

  const switchToCap1 = () => {
    setGradeModalOpen(false);
    setLevel("primary");
    router.push("/cap-1");
  };

  const selectGrade = (g: number) => {
    setGrade(g);
    setGradeModalOpen(false);
    // Sync URL query param if present or refresh view smoothly
    const url = new URL(window.location.href);
    if (url.searchParams.has("grade")) {
      url.searchParams.set("grade", String(g));
      router.replace(`${url.pathname}?${url.searchParams.toString()}`);
    }
  };

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .slice(-2)
        .map((w) => w[0]?.toUpperCase())
        .join("")
    : "HS";

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F8] text-[#1E293B] font-sans">
      {/* 1. Top Promo Bar */}
      <div className="bg-[#E8F5E9] border-b border-[#C8E6C9] py-1.5 px-4 text-center text-xs sm:text-[13px] text-[#2E7D32]">
        <span>Học hiệu quả cao bằng cách nâng cấp tài khoản DingDongKids </span>
        <Link
          href="/cap-2/hoc-phi"
          className="font-bold text-[#E68A00] hover:text-[#B45309] underline underline-offset-2 ml-1"
        >
          Nâng cấp ngay →
        </Link>
      </div>

      {/* 2. Brand Header */}
      <header className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/cap-2" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-[5px] bg-[#52B800] text-white font-extrabold text-lg flex items-center justify-center shadow-xs">
                DD
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-xl tracking-tight text-slate-900">
                    DingDong<span className="text-[#52B800]">Kids</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-[4px] bg-[#E8F5E9] border border-[#A5D6A7] text-[#2E7D32] text-[11px] font-bold">
                    Cấp 2 · THCS
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 hidden sm:block">
                  Chương trình GDPT 2018 · Toán · Ngữ văn · Tiếng Anh (Lớp 6–9)
                </div>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-slate-100 border border-[#E5E7EB] text-xs font-bold text-slate-700">
              <GraduationCap className="w-3.5 h-3.5 text-[#0D9488]" />
              Đang học: Lớp {grade}
            </span>

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="flex items-center gap-2 py-1 px-2 rounded-[5px] hover:bg-slate-50 border border-transparent hover:border-[#E5E7EB] transition"
                >
                  <div className="w-8 h-8 rounded-full bg-[#52B800] text-white text-xs font-extrabold flex items-center justify-center overflow-hidden">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </div>
                  <div className="text-left hidden sm:block">
                    <div className="text-xs font-bold text-slate-800 max-w-[150px] truncate">
                      {user.fullName}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {user.role === "teacher" || user.role === "super_admin"
                        ? "Giáo viên / Admin"
                        : `Học sinh · ${user.stars} ★`}
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-1.5 w-60 bg-white border border-[#E5E7EB] rounded-[6px] shadow-lg z-50 py-1.5 text-xs">
                    <div className="px-3.5 py-2 border-b border-[#E5E7EB] bg-slate-50">
                      <div className="font-bold text-slate-900 truncate">
                        {user.fullName}
                      </div>
                      <div className="text-slate-500 truncate">{user.email}</div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        setProfileModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left hover:bg-slate-50 font-semibold text-slate-700"
                    >
                      <UserIcon className="w-4 h-4 text-[#0D9488]" />
                      Hồ sơ học tập
                    </button>

                    <button
                      type="button"
                      onClick={openHistoryModal}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left hover:bg-slate-50 font-semibold text-slate-700"
                    >
                      <History className="w-4 h-4 text-[#E68A00]" />
                      Lịch sử làm bài
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        setGradeModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left hover:bg-slate-50 font-semibold text-slate-700"
                    >
                      <ArrowLeftRight className="w-4 h-4 text-[#52B800]" />
                      Đổi lớp (Lớp {grade})
                    </button>

                    {(user.role === "teacher" ||
                      user.role === "super_admin") && (
                      <Link
                        href="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-emerald-50 font-bold text-[#0D9488] border-t border-[#E5E7EB]"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Vào Teacher Admin (/admin)
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left hover:bg-rose-50 font-semibold text-rose-600 border-t border-[#E5E7EB]"
                    >
                      <LogOut className="w-4 h-4" />
                      Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
                <Link
                  href="/login"
                  className="text-slate-700 hover:text-[#52B800] transition px-2 py-1"
                >
                  Đăng nhập
                </Link>
                <span className="text-slate-300">|</span>
                <Link
                  href="/login?mode=register"
                  className="text-[#E68A00] hover:text-[#B45309] font-bold transition px-2 py-1"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-[4px] border border-[#E5E7EB] text-slate-700 hover:bg-slate-50"
              aria-label="Mở menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 3. Main Navbar (Full-width #52B800 + Active Trapezoid #E68A00) */}
      <nav className="bg-[#52B800] text-white shadow-xs relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between min-h-[46px]">
          {/* Desktop Menu */}
          <div className="hidden lg:flex items-end h-[46px]">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={
                    active
                      ? "cap2-trapezoid relative z-10 -mt-1.5 h-[52px] px-5 bg-[#E68A00] text-white font-extrabold text-[13px] tracking-wide flex items-center justify-center transition-colors shadow-sm"
                      : "h-[46px] px-3.5 text-white/95 hover:bg-[#469E00] font-bold text-[13px] tracking-wide flex items-center justify-center transition-colors whitespace-nowrap"
                  }
                >
                  {item.iconOnly ? (
                    <Home className="w-[18px] h-[18px]" />
                  ) : (
                    <span>{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Mobile current route label */}
          <div className="lg:hidden flex items-center gap-2 py-2.5 text-xs font-extrabold tracking-wide">
            <Home className="w-4 h-4" />
            <span>
              {NAV_ITEMS.find((i) => isNavActive(i.href))?.label || "CẤP 2"}
            </span>
          </div>

          {/* Right Pill Button: ⇄ HỌC LỚP KHÁC */}
          <button
            type="button"
            onClick={() => setGradeModalOpen(true)}
            className="my-1.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E68A00] hover:bg-[#D97706] text-white text-xs font-extrabold tracking-wide shadow-xs transition whitespace-nowrap"
          >
            <span>⇄ HỌC LỚP KHÁC</span>
            <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-[10px]">
              Lớp {grade}
            </span>
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#469E00] border-t border-white/15 px-4 py-2 space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-[4px] text-xs font-bold tracking-wide ${
                    active
                      ? "bg-[#E68A00] text-white"
                      : "text-white hover:bg-white/10"
                  }`}
                >
                  {item.iconOnly ? "TRANG CHỦ (/cap-2)" : item.label}
                </Link>
              );
            })}
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E5E7EB] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <strong className="text-slate-800">DingDongKids Cấp 2 (THCS)</strong>{" "}
            — Hệ sinh thái học tập GDPT 2018 (Lớp 6–9).
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/cap-2/ly-thuyet" className="hover:text-[#52B800]">
              Ôn lý thuyết
            </Link>
            <Link href="/cap-2/luyen-tap" className="hover:text-[#52B800]">
              Luyện bài tập
            </Link>
            <Link href="/cap-2/de-thi" className="hover:text-[#52B800]">
              Đề thi
            </Link>
            <Link href="/cap-1" className="hover:text-[#E68A00] font-semibold">
              Chuyển sang Cấp 1 (Lớp 1–5)
            </Link>
            <Link href="/admin" className="hover:text-[#0D9488] font-semibold">
              Teacher Admin
            </Link>
          </div>
        </div>
      </footer>

      {/* Grade Switcher Modal (⇄ HỌC LỚP KHÁC) */}
      {gradeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-[6px] max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Chọn Khối lớp học
                </h2>
                <p className="text-xs text-slate-500">
                  Nội dung Lý thuyết, Bài tập và Đề thi sẽ cập nhật theo lớp bạn chọn.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGradeModalOpen(false)}
                className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0D9488] mb-2">
                Cấp 2 · Trung học cơ sở
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[6, 7, 8, 9].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => selectGrade(g)}
                    className={`py-3 px-4 rounded-[5px] border text-sm font-bold transition flex items-center justify-between ${
                      grade === g
                        ? "bg-[#52B800] border-[#52B800] text-white"
                        : "bg-white border-[#E5E7EB] text-slate-700 hover:border-[#52B800] hover:text-[#52B800]"
                    }`}
                  >
                    <span>Lớp {g}</span>
                    {grade === g && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/20">
                        Đang học
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                Em đang tìm chương trình Tiểu học?
              </div>
              <button
                type="button"
                onClick={switchToCap1}
                className="px-3.5 py-2 rounded-[5px] bg-amber-50 border border-amber-300 text-amber-800 text-xs font-bold hover:bg-amber-100 transition"
              >
                Chuyển sang Cấp 1 (Lớp 1–5) →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Modal */}
      {profileModalOpen && user && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-[6px] max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <h2 className="text-base font-extrabold text-slate-900">
                Hồ sơ tài khoản
              </h2>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="p-1.5 rounded hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-[#52B800] text-white font-extrabold flex items-center justify-center text-base">
                {initials}
              </div>
              <div>
                <div className="font-bold text-slate-900">{user.fullName}</div>
                <div className="text-xs text-slate-500">{user.email}</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-[5px] bg-[#F4F6F8] border border-[#E5E7EB]">
                <div className="text-[11px] text-slate-500 font-semibold">
                  Khối lớp
                </div>
                <div className="text-base font-extrabold text-[#0D9488]">
                  Lớp {grade}
                </div>
              </div>
              <div className="p-3 rounded-[5px] bg-[#F4F6F8] border border-[#E5E7EB]">
                <div className="text-[11px] text-slate-500 font-semibold">
                  Điểm thưởng
                </div>
                <div className="text-base font-extrabold text-[#E68A00] inline-flex items-center gap-1">
                  <Star className="w-4 h-4 fill-[#E68A00]" />
                  {user.stars}
                </div>
              </div>
              <div className="p-3 rounded-[5px] bg-[#F4F6F8] border border-[#E5E7EB]">
                <div className="text-[11px] text-slate-500 font-semibold">
                  Chuỗi học
                </div>
                <div className="text-base font-extrabold text-[#52B800]">
                  {user.streakDays} ngày
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-[6px] max-w-2xl w-full p-5 shadow-xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <History className="w-4 h-4 text-[#E68A00]" />
                Lịch sử làm bài & Đề thi
              </h2>
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                className="p-1.5 rounded hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 pr-1">
              {loadingHistory ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  Đang tải lịch sử...
                </div>
              ) : !historyData ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  Không có dữ liệu lịch sử.
                </div>
              ) : (
                <>
                  <div>
                    <div className="text-xs font-extrabold uppercase text-[#0D9488] mb-2">
                      Bài thi đã nộp ({historyData.examAttempts.length})
                    </div>
                    {historyData.examAttempts.length === 0 ? (
                      <div className="text-xs text-slate-500 py-2">
                        Chưa có lần làm đề thi nào.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-[5px]">
                        {historyData.examAttempts.map((a) => (
                          <div
                            key={a.id}
                            className="p-3 flex items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="font-bold text-slate-900">
                                {a.title}
                              </div>
                              <div className="text-slate-500 flex items-center gap-2 mt-0.5">
                                <span>
                                  Lớp {a.grade} · {a.subjectName}
                                </span>
                                <span>•</span>
                                <span>
                                  {EXAM_TYPE_LABELS[a.examType] || a.examType}
                                </span>
                                <span>•</span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {Math.round(a.durationSeconds / 60)}p
                                </span>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-extrabold text-[#52B800] text-sm">
                                {a.score}/100
                              </div>
                              <Link
                                href={`/cap-2/de-thi/${a.examId}`}
                                onClick={() => setHistoryModalOpen(false)}
                                className="text-[11px] font-bold text-[#0D9488] hover:underline"
                              >
                                Xem lại →
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="text-xs font-extrabold uppercase text-[#E68A00] mb-2">
                      Bài luyện tập đã làm ({historyData.lessonAttempts.length})
                    </div>
                    {historyData.lessonAttempts.length === 0 ? (
                      <div className="text-xs text-slate-500 py-2">
                        Chưa có bài luyện tập nào.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-[5px]">
                        {historyData.lessonAttempts.map((a) => (
                          <div
                            key={a.id}
                            className="p-3 flex items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                <BookOpen className="w-3.5 h-3.5 text-[#52B800]" />
                                {a.title}
                              </div>
                              <div className="text-slate-500 mt-0.5">
                                Lớp {a.grade} · {a.subjectName} ·{" "}
                                {a.correctCount}/{a.totalQuestions} câu đúng
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-extrabold text-[#52B800] text-sm">
                                {a.score}/100
                              </div>
                              <Link
                                href={`/cap-2/hoc/${a.lessonId}`}
                                onClick={() => setHistoryModalOpen(false)}
                                className="text-[11px] font-bold text-[#0D9488] hover:underline"
                              >
                                Mở bài →
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
