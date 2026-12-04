"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { KeyRound, ShieldCheck, Sparkles, UserPlus } from "lucide-react";
import { StudentHeader } from "@/components/layout/StudentHeader";
import { useVibeTheme } from "@/components/theme/ThemeProvider";

export default function LoginPage() {
  const router = useRouter();
  const { setLevel } = useVibeTheme();
  const [mode, setMode] = useState<"login" | "register">("login");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "register") {
      setMode("register");
    }
  }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [gradeId, setGradeId] = useState(3);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, fullName, gradeId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại.");
        return;
      }

      if (data.user.role === "teacher" || data.user.role === "super_admin") {
        router.push("/admin");
      } else {
        const g = data.user.gradeId || 3;
        const lvl = g <= 5 ? "primary" : "secondary";
        setLevel(lvl);
        if (lvl === "secondary") {
          router.push(`/cap-2?grade=${g}`);
        } else {
          router.push(`/learn?level=${lvl}&grade=${g}`);
        }
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (demoEmail: string, demoPass: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể đăng nhập nhanh.");
        return;
      }
      if (data.user.role === "teacher" || data.user.role === "super_admin") {
        router.push("/admin");
      } else {
        const g = data.user.gradeId || 3;
        const lvl = g <= 5 ? "primary" : "secondary";
        setLevel(lvl);
        if (lvl === "secondary") {
          router.push(`/cap-2?grade=${g}`);
        } else {
          router.push(`/learn?level=${lvl}&grade=${g}`);
        }
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <StudentHeader />
      <main className="flex-1 flex items-center justify-center p-4 py-10">
        <div className="w-full max-w-md ddk-card p-6 sm:p-8 space-y-6">
          <div className="text-center">
            <h1 className="ddk-heading text-2xl font-extrabold">
              {mode === "login" ? "Đăng nhập DingDongKids" : "Đăng ký tài khoản Học sinh"}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Lưu tiến độ học tập, điểm số và sao thưởng của bạn.
            </p>
          </div>

          <div className="flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 py-2 text-xs font-bold rounded-md ${
                mode === "login" ? "bg-white shadow-sm text-slate-900" : "text-slate-600"
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 py-2 text-xs font-bold rounded-md ${
                mode === "register" ? "bg-white shadow-sm text-slate-900" : "text-slate-600"
              }`}
            >
              Đăng ký Học sinh
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={submitAuth} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Minh An"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Khối lớp đang học
                  </label>
                  <select
                    value={gradeId}
                    onChange={(e) => setGradeId(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                      <option key={g} value={g}>
                        Lớp {g} ({g <= 5 ? "Cấp 1" : "Cấp 2"})
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@dingdongkids.vn"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mật khẩu
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="ddk-btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
            >
              {mode === "login" ? (
                <>
                  <KeyRound className="w-4 h-4" />
                  {loading ? "Đang xử lý..." : "Đăng nhập"}
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  {loading ? "Đang tạo..." : "Tạo tài khoản"}
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Đăng nhập nhanh tài khoản mẫu
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => quickLogin("hocsinh1@dingdongkids.vn", "Student@123")}
                className="p-2.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-left text-xs"
              >
                <div className="font-bold text-amber-900">Học sinh Cấp 1</div>
                <div className="text-amber-700">Lớp 3 · Tiểu học</div>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickLogin("hocsinh2@dingdongkids.vn", "Student@123")}
                className="p-2.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-left text-xs"
              >
                <div className="font-bold text-slate-900">Học sinh Cấp 2</div>
                <div className="text-slate-600">Lớp 7 · THCS</div>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickLogin("teacher@dingdongkids.vn", "Teacher@123")}
                className="p-2.5 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 text-left text-xs"
              >
                <div className="font-bold text-sky-900">Giáo viên CMS</div>
                <div className="text-sky-700">Soạn & Xuất bản</div>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickLogin("admin@dingdongkids.vn", "Admin@123")}
                className="p-2.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-left text-xs"
              >
                <div className="font-bold text-emerald-900 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Super Admin
                </div>
                <div className="text-emerald-700">Toàn quyền hệ thống</div>
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-slate-500">
            <Link href="/learn" className="underline">
              Hoặc tiếp tục học thử không cần đăng nhập →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
