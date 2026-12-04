"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Flame,
  GraduationCap,
  LogIn,
  LogOut,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { useVibeTheme } from "@/components/theme/ThemeProvider";

interface CurrentUserInfo {
  id: string;
  email: string;
  fullName: string;
  role: string;
  gradeId: number | null;
  stars: number;
  streakDays: number;
}

export function StudentHeader() {
  const router = useRouter();
  const { level, setLevel } = useVibeTheme();
  const [user, setUser] = useState<CurrentUserInfo | null>(null);
  const isPrimary = level === "primary";

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.refresh();
  };

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
        isPrimary
          ? "bg-white/90 border-amber-200"
          : "bg-white/95 border-slate-200"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div
            className={`w-10 h-10 flex items-center justify-center font-extrabold text-lg ${
              isPrimary
                ? "rounded-2xl bg-amber-400 text-white shadow-[0_3px_0_#d97706]"
                : "rounded-lg bg-slate-900 text-[#D4F638]"
            }`}
          >
            DD
          </div>
          <div>
            <div className="ddk-heading font-extrabold text-lg leading-tight">
              DingDong<span className={isPrimary ? "text-amber-500" : "text-sky-600"}>Kids</span>
            </div>
            <div className="text-[11px] font-semibold text-slate-500 hidden sm:block">
              GDPT 2018 · {isPrimary ? "Tiểu học (1–5)" : "THCS (6–9)"}
            </div>
          </div>
        </Link>

        {/* Vibe Switcher */}
        <div
          className={`flex items-center p-1 border ${
            isPrimary
              ? "rounded-full bg-amber-50 border-amber-200"
              : "rounded-lg bg-slate-100 border-slate-200"
          }`}
        >
          <button
            type="button"
            onClick={() => setLevel("primary")}
            className={`px-3 py-1.5 text-xs font-bold transition ${
              isPrimary
                ? "rounded-full bg-amber-400 text-white shadow-sm"
                : "rounded-md text-slate-600 hover:text-slate-900"
            }`}
          >
            Cấp 1 (1–5)
          </button>
          <button
            type="button"
            onClick={() => setLevel("secondary")}
            className={`px-3 py-1.5 text-xs font-bold transition ${
              !isPrimary
                ? "rounded-md bg-slate-900 text-[#D4F638] shadow-sm"
                : "rounded-full text-slate-600 hover:text-slate-900"
            }`}
          >
            Cấp 2 (6–9)
          </button>
        </div>

        {/* Nav & User */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href={level === "secondary" ? "/cap-2" : "/cap-1"}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold text-slate-700 hover:text-slate-950"
          >
            <GraduationCap className="w-4 h-4" />
            Vào học
          </Link>
          {isPrimary && (
            <Link
              href="/cap-1?tab=games"
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Trò chơi
            </Link>
          )}

          <Link
            href="/admin"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border transition ${
              isPrimary ? "rounded-full" : "rounded-lg"
            } border-slate-300 bg-white text-slate-700 hover:bg-slate-50`}
          >
            <ShieldCheck className="w-4 h-4 text-sky-600" />
            <span className="hidden sm:inline">Teacher CMS</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              {isPrimary ? (
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  {user.stars}
                </span>
              ) : (
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-lime-100 text-slate-900 text-xs font-bold">
                  <Flame className="w-3.5 h-3.5 text-orange-500" />
                  {user.streakDays} ngày
                </span>
              )}
              <span className="text-xs font-bold text-slate-700 hidden lg:inline max-w-[140px] truncate">
                {user.fullName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                title="Đăng xuất"
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold ${
                isPrimary
                  ? "rounded-full bg-sky-500 text-white"
                  : "rounded-lg bg-slate-900 text-[#D4F638]"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
