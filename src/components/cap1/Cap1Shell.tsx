"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  ChevronDown,
  Gamepad2,
  GraduationCap,
  History,
  Home,
  LogOut,
  Menu,
  ShieldCheck,
  Star,
  User as UserIcon,
  X,
} from "lucide-react";
import { useCap1 } from "./Cap1Context";
import { useVibeTheme } from "@/components/theme/ThemeProvider";

interface NavItem {
  href: string;
  label: string;
  iconOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/cap-1", label: "Trang chủ", iconOnly: true },
  { href: "/cap-1/ly-thuyet", label: "LÝ THUYẾT" },
  { href: "/cap-1/bai-tap", label: "BÀI TẬP" },
  { href: "/cap-1/tro-choi", label: "TRÒ CHƠI ★" },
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
}

export function Cap1Shell({ children }: { children: React.ReactNode }) {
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
  } = useCap1();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyData, setHistoryData] = useState<HistoryPayload | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLevel("primary");
  }, [setLevel]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const isNavActive = (href: string) => {
    if (href === "/cap-1") {
      return pathname === "/cap-1" || pathname.startsWith("/cap-1/lop");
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

  const selectGradeAndNavigate = (g: number) => {
    setGrade(g);
    setGradeModalOpen(false);
    router.push(`/cap-1/lop/${g}`);
  };

  const switchToCap2 = () => {
    setGradeModalOpen(false);
    setLevel("secondary");
    router.push("/cap-2");
  };

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .slice(-2)
        .map((w) => w[0]?.toUpperCase())
        .join("")
    : "HS";

  return (
    <div
      data-theme="primary"
      className="min-h-screen flex flex-col bg-[#FFFDF5] text-[#1F2937]"
    >
      {/* 1. Top Promo Bar */}
      <div className="bg-amber-100 border-b border-amber-200 py-1.5 px-4 text-center text-xs sm:text-[13px] text-amber-950 font-semibold">
        <span>Chương trình Tiểu học chuẩn Bộ GD&amp;ĐT (GDPT 2018) · </span>
        <span className="font-extrabold text-sky-700">
          Lý thuyết → Bài tập → Trò chơi tương tác 🐥
        </span>
      </div>

      {/* 2. Brand Header */}
      <header className="bg-white border-b border-amber-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/cap-1" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-white font-extrabold text-lg flex items-center justify-center shadow-[0_3px_0_#d97706]">
              DD
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="ddk-heading font-extrabold text-xl tracking-tight text-slate-900">
                  DingDong<span className="text-amber-500">Kids</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-extrabold">
                  Cấp 1 · Tiểu học
                </span>
              </div>
              <div className="text-[11px] text-slate-500 hidden sm:block">
                Toán · Tiếng Việt · Tiếng Anh (Lớp 1–5)
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href={`/cap-1/lop/${grade}`}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-xs font-extrabold text-sky-800 hover:bg-sky-100 transition"
            >
              <GraduationCap className="w-4 h-4 text-sky-600" />
              Đang học: Lớp {grade}
            </Link>

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="flex items-center gap-2 py-1 px-2.5 rounded-full hover:bg-amber-50 border border-amber-200 transition"
                >
                  <div className="w-8 h-8 rounded-full bg-amber-400 text-white text-xs font-extrabold flex items-center justify-center">
                    {initials}
                  </div>
                  <div className="text-left hidden sm:block">
                    <div className="text-xs font-bold text-slate-800 max-w-[140px] truncate">
                      {user.fullName}
                    </div>
                    <div className="text-[10px] font-extrabold text-amber-600 flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                      {user.stars} sao
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-1.5 w-60 bg-white border border-amber-200 rounded-2xl shadow-lg z-50 py-1.5 text-xs">
                    <div className="px-3.5 py-2 border-b border-amber-100 bg-amber-50/50">
                      <div className="font-bold text-slate-900 truncate">
                        {user.fullName}
                      </div>
                      <div className="text-slate-500 truncate">{user.email}</div>
                    </div>

                    <button
                      type="button"
                      onClick={openHistoryModal}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left hover:bg-amber-50 font-semibold text-slate-700"
                    >
                      <History className="w-4 h-4 text-amber-600" />
                      Lịch sử làm bài
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        setGradeModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left hover:bg-amber-50 font-semibold text-slate-700"
                    >
                      <ArrowLeftRight className="w-4 h-4 text-sky-600" />
                      Đổi lớp (Lớp {grade})
                    </button>

                    {(user.role === "teacher" ||
                      user.role === "super_admin") && (
                      <Link
                        href="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-emerald-50 font-bold text-emerald-700 border-t border-amber-100"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Vào Teacher Admin (/admin)
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left hover:bg-rose-50 font-semibold text-rose-600 border-t border-amber-100"
                    >
                      <LogOut className="w-4 h-4" />
                      Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
                <Link
                  href="/admin"
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-xs"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
                  Teacher CMS
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-amber-400 hover:bg-amber-500 text-white text-xs font-extrabold shadow-xs"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  Đăng nhập
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 3. Main Navbar (Full-width Amber/Orange Cấp 1) */}
      <nav className="bg-amber-500 text-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 h-12">
          <div className="hidden md:flex items-center gap-1.5 h-full">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`h-9 px-4 flex items-center gap-1.5 text-xs font-extrabold tracking-wide rounded-full transition whitespace-nowrap ${
                    active
                      ? "bg-white text-amber-800 shadow-xs"
                      : "text-white hover:bg-amber-600"
                  }`}
                >
                  {item.iconOnly ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Home className="w-4 h-4" />
                      <span>TRANG CHỦ</span>
                    </span>
                  ) : item.href.includes("tro-choi") ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Gamepad2 className="w-4 h-4" />
                      <span>{item.label}</span>
                    </span>
                  ) : (
                    item.label
                  )}
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden inline-flex items-center gap-1.5 text-xs font-extrabold py-1.5 px-2.5 rounded-full bg-amber-600"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            Menu
          </button>

          <button
            type="button"
            onClick={() => setGradeModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-extrabold shadow-xs transition whitespace-nowrap"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            HỌC LỚP KHÁC (LỚP {grade})
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-amber-600 px-4 py-2 space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-xl text-xs font-extrabold ${
                  isNavActive(item.href)
                    ? "bg-white text-amber-800"
                    : "text-white hover:bg-amber-700"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-white border-t border-amber-200 mt-10 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong>DingDongKids Cấp 1</strong> · Chương trình Tiểu học Lớp 1–5 chuẩn Bộ GD&amp;ĐT (GDPT 2018)
          </div>
          <div className="flex items-center gap-4">
            <Link href="/cap-2" className="hover:text-amber-700 font-semibold">
              Chuyển sang Cấp 2 (THCS)
            </Link>
            <Link href="/admin" className="hover:text-amber-700 font-semibold">
              Teacher CMS
            </Link>
          </div>
        </div>
      </footer>

      {/* Grade Switcher Modal */}
      {gradeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-xl border-2 border-amber-200">
            <div className="flex items-center justify-between">
              <h3 className="ddk-heading font-extrabold text-lg text-slate-900">
                Chọn Khối lớp Tiểu học
              </h3>
              <button
                type="button"
                onClick={() => setGradeModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => selectGradeAndNavigate(g)}
                  className={`p-4 rounded-2xl border-2 text-center transition ${
                    grade === g
                      ? "border-amber-500 bg-amber-50 text-amber-900 shadow-sm"
                      : "border-slate-200 hover:border-amber-400"
                  }`}
                >
                  <div className="text-xl font-extrabold">Lớp {g}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Tiểu học
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-amber-100 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">Học sinh lớp 6–9?</span>
              <button
                type="button"
                onClick={switchToCap2}
                className="px-3.5 py-1.5 rounded-full bg-slate-900 text-[#D4F638] text-xs font-extrabold"
              >
                Sang cổng Cấp 2 (THCS) →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl border-2 border-amber-200">
            <div className="p-4 border-b border-amber-100 flex items-center justify-between bg-amber-50/50">
              <h3 className="font-extrabold text-sm text-slate-900">
                Lịch sử làm bài gần đây
              </h3>
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                className="p-1 rounded hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-2.5 text-xs">
              {loadingHistory ? (
                <div className="py-8 text-center text-slate-500">Đang tải...</div>
              ) : !historyData || historyData.lessonAttempts.length === 0 ? (
                <div className="py-8 text-center text-slate-500">
                  Bé chưa có lịch sử làm bài nào. Hãy thử làm bài tập đầu tiên nhé!
                </div>
              ) : (
                historyData.lessonAttempts.map((a) => (
                  <div
                    key={a.id}
                    className="p-3 rounded-xl border border-amber-200 bg-amber-50/30 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{a.title}</div>
                      <div className="text-slate-500 mt-0.5">
                        Lớp {a.grade} · {a.subjectName} · {a.correctCount}/{a.totalQuestions} câu đúng
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">
                      {a.score}đ
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
