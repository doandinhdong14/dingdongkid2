"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, Edit3, Plus, Search, Trash2, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  EXAM_STATUS_LABELS,
  EXAM_TYPE_DEFAULT_DURATION,
  EXAM_TYPE_LABELS,
  type ExamStatus,
  type ExamType,
} from "@/types/curriculum";

interface ExamRow {
  id: string;
  title: string;
  grade: number;
  examType: ExamType;
  chapterScope: string;
  durationMinutes: number;
  status: ExamStatus;
  subjectCode: string;
  subjectName: string;
  questionCount: number;
  attemptsCount: number;
  createdByName: string;
}

export default function AdminExamsPage() {
  const router = useRouter();
  const [exams, setExams] = useState<ExamRow[]>([]);
  const [gradeFilter, setGradeFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Create Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [grade, setGrade] = useState(7);
  const [subjectCode, setSubjectCode] = useState("math");
  const [examType, setExamType] = useState<ExamType>("45p");
  const [chapterScope, setChapterScope] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [creating, setCreating] = useState(false);

  const loadExams = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (gradeFilter !== "all") params.set("grade", gradeFilter);
      if (subjectFilter !== "all") params.set("subject", subjectFilter);
      if (typeFilter !== "all") params.set("type", typeFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (query.trim()) params.set("q", query.trim());

      const res = await fetch(`/api/admin/exams?${params.toString()}`);
      const data = await res.json();
      setExams(data.exams || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExams();
  }, [gradeFilter, subjectFilter, typeFilter, statusFilter]);

  const handleTypeChange = (nextType: ExamType) => {
    setExamType(nextType);
    setDurationMinutes(EXAM_TYPE_DEFAULT_DURATION[nextType]);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/admin/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          grade,
          subjectCode,
          examType,
          chapterScope,
          durationMinutes,
          status: "draft",
        }),
      });
      const data = await res.json();
      if (res.ok && data.exam) {
        router.push(`/admin/exams/${data.exam.id}`);
      } else {
        alert(data.error || "Không thể tạo đề thi.");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa đề thi này vĩnh viễn?")) return;
    const res = await fetch(`/api/admin/exams/${id}`, { method: "DELETE" });
    if (res.ok) loadExams();
  };

  return (
    <AdminShell>
      <div className="space-y-6 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Quản lý Đề thi Cấp 2 (Lớp 6–9)
            </h1>
            <p className="text-sm text-slate-600">
              Tạo đề kiểm tra 15 phút, 1 tiết, Học kì, chọn câu hỏi từ ngân hàng hoặc import Excel/CSV và xuất bản lên /cap-2/de-thi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" />
            Tạo đề thi mới
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadExams()}
              placeholder="Tìm theo tên đề thi..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
          >
            <option value="all">Tất cả Lớp (6–9)</option>
            {[6, 7, 8, 9].map((g) => (
              <option key={g} value={g}>
                Lớp {g}
              </option>
            ))}
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
          >
            <option value="all">Tất cả Môn</option>
            <option value="math">Toán</option>
            <option value="vietnamese">Ngữ văn</option>
            <option value="english">Tiếng Anh</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
          >
            <option value="all">Tất cả Loại đề</option>
            <option value="15p">Kiểm tra 15 phút</option>
            <option value="45p">Kiểm tra 1 tiết</option>
            <option value="semester">Kiểm tra học kì</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
          >
            <option value="all">Tất cả Trạng thái</option>
            <option value="draft">Bản nháp</option>
            <option value="published">Đã xuất bản</option>
            <option value="archived">Lưu trữ</option>
          </select>

          <button
            type="button"
            onClick={loadExams}
            className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold"
          >
            Lọc
          </button>
        </div>

        {/* Exams Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-slate-500 text-sm">
              Đang tải danh sách đề thi...
            </div>
          ) : exams.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">
              Chưa có đề thi nào khớp bộ lọc.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Đề thi</th>
                    <th className="px-4 py-3">Lớp / Môn</th>
                    <th className="px-4 py-3">Loại & Thời gian</th>
                    <th className="px-4 py-3">Số câu</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {exams.map((ex) => (
                    <tr key={ex.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{ex.title}</div>
                        {ex.chapterScope && (
                          <div className="text-xs text-slate-500">
                            Phạm vi: {ex.chapterScope}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        Lớp {ex.grade} · {ex.subjectName}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <div className="font-semibold">
                          {EXAM_TYPE_LABELS[ex.examType] || ex.examType}
                        </div>
                        <div className="text-slate-400 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {ex.durationMinutes} phút
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-slate-700">
                        {ex.questionCount} câu
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            ex.status === "published"
                              ? "bg-emerald-100 text-emerald-800"
                              : ex.status === "archived"
                                ? "bg-slate-200 text-slate-700"
                                : "bg-sky-100 text-sky-800"
                          }`}
                        >
                          {EXAM_STATUS_LABELS[ex.status] || ex.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <Link
                          href={`/admin/exams/${ex.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Soạn đề
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(ex.id)}
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 align-middle"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Create Exam Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Tạo đề thi mới (Cấp 2)</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Khối lớp
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {[6, 7, 8, 9].map((g) => (
                    <option key={g} value={g}>
                      Lớp {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Môn học
                </label>
                <select
                  value={subjectCode}
                  onChange={(e) => setSubjectCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="math">Toán</option>
                  <option value="vietnamese">Ngữ văn</option>
                  <option value="english">Tiếng Anh</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Loại đề kiểm tra
                </label>
                <select
                  value={examType}
                  onChange={(e) => handleTypeChange(e.target.value as ExamType)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="15p">Kiểm tra 15 phút</option>
                  <option value="45p">Kiểm tra 1 tiết (45P)</option>
                  <option value="semester">Kiểm tra học kì</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Thời gian làm bài (phút)
                </label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Tiêu đề đề thi
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Đề kiểm tra 1 tiết học kì 1 - Chương 1, 2 - Đề số 1"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Phạm vi kiến thức / Chương
              </label>
              <input
                type="text"
                value={chapterScope}
                onChange={(e) => setChapterScope(e.target.value)}
                placeholder="VD: Chương I: Số hữu tỉ & Chương II"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-5 py-2 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold"
              >
                {creating ? "Đang tạo..." : "Tạo & Soạn câu hỏi"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
