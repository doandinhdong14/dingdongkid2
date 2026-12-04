"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpenCheck,
  ClipboardList,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Users,
} from "lucide-react";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: "teacher" | "super_admin";
  allowedSubjects: string[];
  allowedGrades: number[];
  canPublishDirectly: boolean;
}

export function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (
          !d.user ||
          (d.user.role !== "teacher" && d.user.role !== "super_admin")
        ) {
          router.replace("/admin/login");
          return;
        }
        setUser(d.user);
      })
      .finally(() => setChecking(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 text-sm font-semibold">
        Đang kiểm tra phiên đăng nhập Teacher Admin...
      </div>
    );
  }

  if (!user) return null;

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/curriculum", label: "Cây chương trình", icon: FolderTree },
    { href: "/admin/lessons", label: "Bài học", icon: BookOpenCheck },
    { href: "/admin/exams", label: "Quản lý Đề thi", icon: ClipboardList },
    { href: "/admin/media", label: "Thư viện Media", icon: ImageIcon },
    ...(user.role === "super_admin"
      ? [{ href: "/admin/users", label: "Phân quyền & Tài khoản", icon: Users }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#D4F638] text-slate-900 font-extrabold flex items-center justify-center">
            CMS
          </div>
          <div>
            <div className="font-extrabold text-sm">DingDongKids Admin</div>
            <div className="text-[11px] text-slate-400">Teacher Content Studio</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition ${
                  active
                    ? "bg-[#D4F638] text-slate-900"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            href="/cap-1"
            className="flex items-center justify-between px-3 py-2 rounded-lg bg-amber-400/20 border border-amber-400/40 text-xs font-semibold text-amber-200 hover:bg-amber-400/30"
          >
            <span>Xem Cổng Cấp 1 (/cap-1)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/cap-2"
            className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#52B800]/20 border border-[#52B800]/40 text-xs font-semibold text-lime-200 hover:bg-[#52B800]/30"
          >
            <span>Xem Cổng Cấp 2 (/cap-2)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/learn"
            className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <span>Xem trang Học sinh</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">{user.fullName}</div>
              <div className="text-[11px] text-[#D4F638] flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                {user.role === "super_admin" ? "Super Admin" : "Giáo viên"}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Đăng xuất"
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
