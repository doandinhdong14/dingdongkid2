"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  ChevronDown,
  History,
  LogOut,
  ShieldCheck,
  Star,
  User as UserIcon,
  X,
} from "lucide-react";
import { useCap1 } from "./Cap1Context";
import { useVibeTheme } from "@/components/theme/ThemeProvider";
import { GradeIllustration } from "./Cap1Illustrations";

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
      {/* Ultra-Clean Single-Row Header */}
      <header className="bg-white/95 backdrop-blur border-b-2 border-amber-100 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/cap-1" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-white font-extrabold text-lg flex items-center justify-center shadow-[0_3px_0_#d97706] group-hover:scale-105 transition">
              🐥
            </div>
            <div className="flex items-center gap-2">
              <span className="ddk-heading font-extrabold text-xl tracking-tight text-slate-900">
                DingDong<span className="text-amber-500">Kids</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
                Cấp 1
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            {user ? (
              <>
                <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-50 border-2 border-amber-200 text-xs font-extrabold text-amber-700">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                  <span>{user.stars}</span>
                </div>

                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((v) => !v)}
                    className="flex items-center gap-2 py-1 px-2.5 rounded-full hover:bg-amber-50 border-2 border-amber-200 transition"
                  >
                    <div className="w-7 h-7 rounded-full bg-amber-400 text-white text-xs font-extrabold flex items-center justify-center">
                      {initials}
                    </div>
                    <span className="text-xs font-bold text-slate-800 max-w-[110px] truncate hidden sm:inline">
                      {user.fullName}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-1.5 w-56 bg-white border-2 border-amber-200 rounded-2xl shadow-lg z-50 py-1.5 text-xs">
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
                        Lịch sử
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
                          Teacher Admin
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
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-500 text-white text-xs font-extrabold shadow-[0_3px_0_#b45309] active:translate-y-0.5 transition"
              >
                <UserIcon className="w-3.5 h-3.5" />
                Đăng nhập
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">{children}</main>

      {/* Minimal Footer */}
      <footer className="py-4 text-center text-xs text-slate-400">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-center gap-5">
          <Link href="/cap-2" className="hover:text-amber-600 font-semibold transition">
            Cấp 2
          </Link>
          <span>•</span>
          <Link href="/admin" className="hover:text-amber-600 font-semibold transition">
            Teacher CMS
          </Link>
        </div>
      </footer>

      {/* Grade Switcher Modal */}
      {gradeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-xl border-2 border-amber-200">
            <div className="flex items-center justify-between">
              <h3 className="ddk-heading font-extrabold text-xl text-slate-900">
                Chọn Lớp
              </h3>
              <button
                type="button"
                onClick={() => setGradeModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {[1, 2, 3, 4, 5].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => selectGradeAndNavigate(g)}
                  className={`group p-3 rounded-2xl border-2 flex flex-col items-center gap-1 transition ${
                    grade === g
                      ? "border-amber-500 bg-amber-50 text-amber-900 shadow-sm"
                      : "border-slate-200 hover:border-amber-400"
                  }`}
                >
                  <GradeIllustration grade={g} className="w-14 h-14" />
                  <div className="text-sm font-extrabold">Lớp {g}</div>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-amber-100 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">Lớp 6–9?</span>
              <button
                type="button"
                onClick={switchToCap2}
                className="px-3.5 py-1.5 rounded-full bg-slate-900 text-[#D4F638] text-xs font-extrabold"
              >
                Sang Cấp 2 →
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
                Lịch sử làm bài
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
                  Bé chưa làm bài nào!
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
                        Lớp {a.grade} · {a.subjectName} · {a.correctCount}/{a.totalQuestions}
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
