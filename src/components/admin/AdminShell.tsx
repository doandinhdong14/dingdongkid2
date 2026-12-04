"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenCheck,
  ClipboardList,
  ExternalLink,
  FolderTree,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  Sparkles,
  Users,
  X,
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

const DEFAULT_STUDIO_USER: AdminUser = {
  id: "open-studio",
  email: "teacher@dingdongkids.vn",
  fullName: "Giáo viên DingDongKids",
  role: "super_admin",
  allowedSubjects: ["math", "vietnamese", "english"],
  allowedGrades: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  canPublishDirectly: true,
};

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser>(DEFAULT_STUDIO_USER);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (
          d?.user &&
          (d.user.role === "teacher" || d.user.role === "super_admin")
        ) {
          setUser(d.user);
        }
      })
      .catch(() => {});
  }, []);

  const navItems = [
    {
      href: "/admin",
      label: "Bảng điều khiển",
      sub: "Tổng quan & tạo bài nhanh",
      icon: LayoutDashboard,
    },
    {
      href: "/admin/lessons",
      label: "Soạn Bài học",
      sub: "Lý thuyết, Bài tập & Game",
      icon: BookOpenCheck,
    },
    {
      href: "/admin/curriculum",
      label: "Chương & Chủ đề",
      sub: "Sắp xếp bài theo Lớp – Môn",
      icon: FolderTree,
    },
    {
      href: "/admin/exams",
      label: "Đề kiểm tra (Cấp 2)",
      sub: "Đề 15P, 1 tiết, Học kì",
      icon: ClipboardList,
    },
    {
      href: "/admin/media",
      label: "Ảnh & Âm thanh",
      sub: "Tải ảnh & ghi âm đọc mẫu",
      icon: ImageIcon,
    },
    {
      href: "/admin/users",
      label: "Tài khoản & Học sinh",
      sub: "Danh sách lớp & giáo viên",
      icon: Users,
    },
  ];

  const renderNav = (onNavigate?: () => void) => (
    <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto">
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
            onClick={onNavigate}
            className={`flex items-start gap-3 px-3.5 py-2.5 rounded-xl border transition ${
              active
                ? "bg-emerald-50 border-emerald-300 text-emerald-950 shadow-xs"
                : "border-transparent text-slate-700 hover:bg-slate-50 hover:text-slate-950"
            }`}
          >
            <div
              className={`p-1.5 rounded-lg mt-0.5 shrink-0 ${
                active
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold leading-tight">
                {item.label}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                {item.sub}
              </div>
            </div>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center">
            GV
          </div>
          <div>
            <div className="font-extrabold text-sm text-slate-900">
              Góc Giáo viên
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold">
              Mở tự do · Không cần đăng nhập
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="p-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700"
          aria-label="Mở menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 shadow-md z-30">
          {renderNav(() => setMobileOpen(false))}
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 bg-white border-r border-slate-200 flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center shadow-xs">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-base text-slate-900 truncate">
              Góc Giáo viên
            </div>
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
              <Sparkles className="w-3 h-3" />
              Truy cập trực tiếp · Không cần đăng nhập
            </div>
          </div>
        </div>

        {renderNav()}

        <div className="p-4 border-t border-slate-100 space-y-2 bg-slate-50/70">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
            Xem trang Học sinh
          </div>
          <Link
            href="/cap-1"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-extrabold text-amber-900 hover:bg-amber-100 transition"
          >
            <span>Cổng Cấp 1 (Tiểu học 1–5)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/cap-2"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100 transition"
          >
            <span>Cổng Cấp 2 (THCS 6–9)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <div className="pt-2 px-1 flex items-center justify-between text-xs text-slate-500">
            <span className="truncate font-semibold">{user.fullName}</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
              Sẵn sàng
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
