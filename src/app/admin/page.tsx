"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  Image as ImageIcon,
  Plus,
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
        return "bg-emerald-100 text-emerald-800";
      case "in_review":
        return "bg-amber-100 text-amber-800";
      case "archived":
        return "bg-slate-200 text-slate-700";
      default:
        return "bg-sky-100 text-sky-800";
    }
  };

  return (
    <AdminShell>
      <div className="space-y-6 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Dashboard Giáo viên & Quản trị
            </h1>
            <p className="text-sm text-slate-600">
              Tổng quan tiến độ biên soạn học liệu GDPT 2018 trên DingDongKids.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/curriculum"
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold hover:bg-slate-50"
            >
              Quản lý Cây chương trình
            </Link>
            <Link
              href="/admin/lessons?new=1&level=primary"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-extrabold"
            >
              <Plus className="w-4 h-4" />
              Thêm nhanh bài Cấp 1
            </Link>
            <Link
              href="/admin/lessons?new=1"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold hover:bg-slate-800"
            >
              <Plus className="w-4 h-4" />
              Soạn bài học mới
            </Link>
          </div>
        </div>

        {!data ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500 text-sm">
            Đang tải số liệu thống kê...
          </div>
        ) : (
          <>
            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Đã xuất bản</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-extrabold mt-2 text-emerald-700">
                  {data.statusCounts.published}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Chờ duyệt</span>
                  <Clock className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-extrabold mt-2 text-amber-700">
                  {data.statusCounts.in_review}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Bản nháp</span>
                  <FileText className="w-4 h-4 text-sky-600" />
                </div>
                <div className="text-2xl font-extrabold mt-2 text-sky-700">
                  {data.statusCounts.draft}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Tổng câu hỏi</span>
                  <BookOpen className="w-4 h-4 text-violet-600" />
                </div>
                <div className="text-2xl font-extrabold mt-2 text-slate-900">
                  {data.totalExercises}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Media Assets</span>
                  <ImageIcon className="w-4 h-4 text-rose-600" />
                </div>
                <div className="text-2xl font-extrabold mt-2 text-slate-900">
                  {data.mediaCount}
                </div>
              </div>
            </div>

            {/* Subject Stats */}
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h2 className="font-bold text-base mb-4">
                Thống kê theo Cấp học & Môn học
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.subjectStats.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-[11px] font-bold uppercase text-slate-400">
                        {sub.educationLevel === "primary"
                          ? "Cấp 1 (Tiểu học)"
                          : "Cấp 2 (THCS)"}
                      </div>
                      <div className="font-bold text-sm text-slate-900">
                        {sub.name}
                      </div>
                    </div>
                    <div className="text-right text-xs">
                      <div className="font-bold text-slate-800">
                        {sub.lessonCount} bài
                      </div>
                      <div className="text-slate-500">
                        {sub.exerciseCount} câu hỏi
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Lessons Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                <h2 className="font-bold text-base">Bài học mới cập nhật</h2>
                <Link
                  href="/admin/lessons"
                  className="text-xs font-bold text-sky-700 hover:underline"
                >
                  Xem tất cả →
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Bài học</th>
                      <th className="px-4 py-3">Khối / Môn</th>
                      <th className="px-4 py-3">Nội dung</th>
                      <th className="px-4 py-3">Trạng thái</th>
                      <th className="px-4 py-3">Người sửa</th>
                      <th className="px-4 py-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recentLessons.map((l) => (
                      <tr key={l.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {l.title}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          Lớp {l.grade} · {l.subjectName}
                          <div className="text-[11px] text-slate-400">
                            {l.textbookShortName}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {l.theoryCount} block · {l.exerciseCount} câu
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${badgeClass(
                              l.status
                            )}`}
                          >
                            {STATUS_LABELS[l.status]}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {l.updatedBy}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/admin/lessons/${l.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-900 hover:text-white text-xs font-bold transition"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Soạn thảo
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
