"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { KeyRound, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("teacher@dingdongkids.vn");
  const [password, setPassword] = useState("Teacher@123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loginWith = async (em: string, pw: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: em, password: pw }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại.");
        return;
      }
      if (data.user.role !== "teacher" && data.user.role !== "super_admin") {
        setError("Tài khoản này không có quyền truy cập Teacher Admin CMS.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-7 shadow-2xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-slate-900 text-[#D4F638] font-extrabold flex items-center justify-center">
            CMS
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Teacher Admin CMS
            </h1>
            <p className="text-xs text-slate-500">
              Hệ thống biên tập học liệu DingDongKids
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loginWith(email, password);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email giáo viên / quản trị
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-slate-900 text-[#D4F638] font-bold text-sm hover:bg-slate-800 inline-flex items-center justify-center gap-2"
          >
            <KeyRound className="w-4 h-4" />
            {loading ? "Đang đăng nhập..." : "Đăng nhập vào CMS"}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-200 space-y-2">
          <div className="text-xs font-bold text-slate-500">
            Truy cập nhanh tài khoản Demo:
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => loginWith("teacher@dingdongkids.vn", "Teacher@123")}
              className="p-2.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-left text-xs"
            >
              <div className="font-bold text-sky-900">Giáo viên</div>
              <div className="text-sky-700 truncate">teacher@dingdongkids.vn</div>
            </button>
            <button
              type="button"
              onClick={() => loginWith("admin@dingdongkids.vn", "Admin@123")}
              className="p-2.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-left text-xs"
            >
              <div className="font-bold text-emerald-900 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Super Admin
              </div>
              <div className="text-emerald-700 truncate">admin@dingdongkids.vn</div>
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-slate-500">
          <Link href="/" className="underline">
            ← Quay lại trang Học sinh
          </Link>
        </div>
      </div>
    </div>
  );
}
