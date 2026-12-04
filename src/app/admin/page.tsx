"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Edit3,
  FileText,
  Gamepad2,
  Image as ImageIcon,
  Layers,
  Plus,
  Sparkles,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { STATUS_LABELS, type LessonStatus } from "@/types/curriculum";

interface DashboardData {
  statusCounts: {
    draft: number;
    in_review: number;
    published: number;
    archived: number;
    total: number;
  };
  totalExercises: number;
  mediaCount: number;
  usersCount: number;
  subjectStats: {
    id: string;
    code: string;
    name: string;
    educationLevel: string;
    lessonCount: number;
    exerciseCount: number;
  }[];
  recentLessons: {
    id: string;
    title: string;
    status: LessonStatus;
    grade: number;
    subjectName: string;
    educationLevel: string;
    textbookShortName: string;
    updatedAt: string;
    updatedBy: string;
    theoryCount: number;
    exerciseCount: number;
  }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then((d) => setData(d));
  }, []);

  const badgeClass = (status: LessonStatus) => {
    switch (status) {
      case "published":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "in_review":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "archived":
        return "bg-slate-200 text-slate-700 border-slate-300";
      default:
        return "bg-sky-100 text-sky-800 border-sky-200";
    }
  };

  const primarySubjects = (data?.subjectStats || []).filter(
    (s) => s.educationLevel === "primary"
  );
  const secondarySubjects = (data?.subjectStats || []).filter(
    (s) => s.educationLevel === "secondary"
  );

  return (
    <AdminShell>
      <div className="space-y-6 max-w-6xl">
        {/* Welcome Hero Banner */}
        <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-amber-50 p-6 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200 text-emerald-800 text-xs font-extrabold">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                Không gian Soạn bài cho Giáo viên · Chuẩn 1 Bộ sách Bộ GD&amp;ĐT
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Chào Thầy / Cô! Hôm nay mình soạn bài nào ạ?
              </h1>
              <p className="text-sm text-slate-600 max-w-2xl">
                Chỉ cần 3 bước đơn giản để có một bài học hoàn chỉnh gồm{" "}
                <strong>Lý thuyết</strong>, <strong>Bài tập tự chấm</strong> và{" "}
                <strong>Trò chơi tương tác</strong> cho học sinh.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/admin/lessons?new=1&level=primary"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-sm font-extrabold shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                Thêm bài Cấp 1 (Lớp 1–5)
              </Link>
              <Link
                href="/admin/lessons?new=1&level=secondary"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                Thêm bài Cấp 2 (Lớp 6–9)
              </Link>
            </div>
          </div>

          {/* 3-Step Visual Guide */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-5">
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 font-extrabold text-xs flex items-center justify-center shrink-0">
                1
              </span>
              <div className="text-xs">
                <div className="font-extrabold text-slate-900">
                  Chọn Lớp, Môn &amp; Tên bài
                </div>
                <p className="text-slate-500 mt-0.5">
                  Hệ thống tự tạo sẵn khung 5 phần Lý thuyết chuẩn để Thầy/Cô điền nhanh.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-sky-100 text-sky-800 font-extrabold text-xs flex items-center justify-center shrink-0">
                2
              </span>
              <div className="text-xs">
                <div className="font-extrabold text-slate-900">
                  Nhập Lý thuyết &amp; Bài tập
                </div>
                <p className="text-slate-500 mt-0.5">
                  Hỗ trợ gõ công thức Toán, chèn ảnh, ghi âm hoặc dán nhanh nhiều câu hỏi.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs flex items-center justify-center shrink-0">
                3
              </span>
              <div className="text-xs">
                <div className="font-extrabold text-slate-900">
                  Bấm Xuất bản là Học sinh thấy ngay
                </div>
                <p className="text-slate-500 mt-0.5">
                  Có thể bấm &ldquo;Xem thử như Học sinh&rdquo; để kiểm tra trước khi đăng.
                </p>
              </div>
            </div>
          </div>
        </section>

        {!data ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500 text-sm">
            Đang tải số liệu bài học...
          </div>
        ) : (
          <>
            {/* Top 4 Easy-to-Read KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-emerald-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Bài đang hiển thị</span>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-3xl font-extrabold mt-2 text-emerald-700">
                  {data.statusCounts.published}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Học sinh đang xem và học được
                </div>
              </div>

              <div className="bg-white border border-amber-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Bản nháp &amp; Chờ duyệt</span>
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
                <div className="text-3xl font-extrabold mt-2 text-amber-700">
                  {data.statusCounts.draft + data.statusCounts.in_review}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {data.statusCounts.draft} nháp · {data.statusCounts.in_review} chờ duyệt
                </div>
              </div>

              <div className="bg-white border border-sky-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Tổng câu hỏi Bài tập</span>
                  <FileText className="w-5 h-5 text-sky-600" />
                </div>
                <div className="text-3xl font-extrabold mt-2 text-sky-700">
                  {data.totalExercises}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Tự động chấm &amp; dùng cho Trò chơi
                </div>
              </div>

              <div className="bg-white border border-violet-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Kho Ảnh &amp; Âm thanh</span>
                  <ImageIcon className="w-5 h-5 text-violet-600" />
                </div>
                <div className="text-3xl font-extrabold mt-2 text-violet-700">
                  {data.mediaCount}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  <Link href="/admin/media" className="text-violet-700 font-bold hover:underline">
                    Mở kho tư liệu →
                  </Link>
                </div>
              </div>
            </div>

            {/* Cấp 1 vs Cấp 2 Subject Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Cấp 1 Card */}
              <div className="bg-white border border-amber-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-amber-100">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                      CẤP 1 · TIỂU HỌC (LỚP 1–5)
                    </span>
                    <h2 className="font-extrabold text-base text-slate-900 mt-1">
                      Học liệu Cấp 1 (Lý thuyết · Bài tập · Trò chơi)
                    </h2>
                  </div>
                  <Link
                    href="/admin/lessons?level=primary"
                    className="text-xs font-extrabold text-amber-700 hover:underline inline-flex items-center gap-1"
                  >
                    Xem bài Cấp 1 <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {primarySubjects.map((sub) => (
                    <Link
                      key={sub.id}
                      href="/admin/lessons"
                      className="p-3 rounded-xl border border-amber-200 bg-amber-50/40 hover:bg-amber-50 transition"
                    >
                      <div className="font-extrabold text-sm text-slate-900">
                        {sub.name}
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        <strong>{sub.lessonCount}</strong> bài ·{" "}
                        <strong>{sub.exerciseCount}</strong> câu
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href="/admin/lessons?new=1&level=primary"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-extrabold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Soạn bài Cấp 1 mới
                  </Link>
                  <Link
                    href="/cap-1"
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-amber-900 text-xs font-bold"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    Xem trang Cấp 1
                  </Link>
                </div>
              </div>

              {/* Cấp 2 Card */}
              <div className="bg-white border border-emerald-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-emerald-100">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">
                      CẤP 2 · THCS (LỚP 6–9)
                    </span>
                    <h2 className="font-extrabold text-base text-slate-900 mt-1">
                      Học liệu &amp; Đề kiểm tra Cấp 2
                    </h2>
                  </div>
                  <Link
                    href="/admin/exams"
                    className="text-xs font-extrabold text-emerald-700 hover:underline inline-flex items-center gap-1"
                  >
                    Quản lý Đề thi <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {secondarySubjects.map((sub) => (
                    <Link
                      key={sub.id}
                      href="/admin/lessons"
                      className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50 transition"
                    >
                      <div className="font-extrabold text-sm text-slate-900">
                        {sub.name}
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        <strong>{sub.lessonCount}</strong> bài ·{" "}
                        <strong>{sub.exerciseCount}</strong> câu
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href="/admin/lessons?new=1&level=secondary"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Soạn bài Cấp 2 mới
                  </Link>
                  <Link
                    href="/admin/exams"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-900 text-xs font-bold"
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    Tạo Đề thi mới
                  </Link>
                </div>
              </div>
            </div>

            {/* Recent Lessons Table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-emerald-600" />
                  <h2 className="font-extrabold text-base text-slate-900">
                    Các bài học mới cập nhật gần đây
                  </h2>
                </div>
                <Link
                  href="/admin/lessons"
                  className="text-xs font-extrabold text-sky-700 hover:underline inline-flex items-center gap-1"
                >
                  Xem tất cả bài học <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Tên bài học</th>
                      <th className="px-4 py-3">Cấp / Lớp / Môn</th>
                      <th className="px-4 py-3">Nội dung đã có</th>
                      <th className="px-4 py-3">Trạng thái</th>
                      <th className="px-4 py-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recentLessons.map((l) => (
                      <tr key={l.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-bold text-slate-900">
                          {l.title}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <span className="font-semibold text-slate-800">
                            {l.educationLevel === "primary" ? "Cấp 1" : "Cấp 2"} · Lớp{" "}
                            {l.grade} · {l.subjectName}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1 mr-2">
                            <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                            {l.theoryCount} lý thuyết
                          </span>
                          <span>· {l.exerciseCount} câu bài tập</span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2.5 py-1 rounded-full border text-xs font-bold ${badgeClass(
                              l.status
                            )}`}
                          >
                            {STATUS_LABELS[l.status]}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/admin/lessons/${l.id}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-600 hover:text-white text-xs font-extrabold transition"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Mở soạn bài
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminShell>
  );
}
