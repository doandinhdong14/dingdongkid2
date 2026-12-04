"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Edit3, FolderPlus, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  GAME_TEMPLATE_LABELS,
  STATUS_LABELS,
  type EducationLevel,
  type GameTemplate,
  type LessonStatus,
} from "@/types/curriculum";

interface LessonRow {
  id: string;
  title: string;
  status: LessonStatus;
  grade: number;
  educationLevel: string;
  subjectName: string;
  textbookShortName: string;
  chapterTitle: string;
  theoryCount: number;
  exerciseCount: number;
  updatedBy: string;
}

interface SubjectOption {
  id: string;
  code: string;
  name: string;
  educationLevel: EducationLevel;
}

interface BookOption {
  id: string;
  code: string;
  shortName: string;
}

interface ChapterOption {
  id: string;
  title: string;
  grade: number;
  subject: { id: string; code: string; name: string; educationLevel: EducationLevel };
  textbookSeries: { id: string; code: string; shortName: string };
}

function AdminLessonsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [chapters, setChapters] = useState<ChapterOption[]>([]);
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [books, setBooks] = useState<BookOption[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Smart Create Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalLevel, setModalLevel] = useState<EducationLevel>("primary");
  const [modalGrade, setModalGrade] = useState<number>(3);
  const [modalSubjectCode, setModalSubjectCode] = useState<string>("math");
  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newChapterId, setNewChapterId] = useState("");
  const [withDefaultTheory, setWithDefaultTheory] = useState(true);
  const [gameTemplate, setGameTemplate] = useState<GameTemplate>("obstacle_run");
  const [publishNow, setPublishNow] = useState(true);
  const [creating, setCreating] = useState(false);

  // Inline Quick Chapter Form inside Modal
  const [showNewChapter, setShowNewChapter] = useState(false);
  const [quickChapterTitle, setQuickChapterTitle] = useState("");
  const [quickBookId, setQuickBookId] = useState("");
  const [creatingChapter, setCreatingChapter] = useState(false);

  const loadLessons = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (levelFilter !== "all") params.set("level", levelFilter);
      if (query.trim()) params.set("q", query.trim());

      const res = await fetch(`/api/admin/lessons?${params.toString()}`);
      const data = await res.json();
      setLessons(data.lessons || []);
    } finally {
      setLoading(false);
    }
  };

  const loadCurriculumOptions = async () => {
    const res = await fetch("/api/admin/curriculum");
    const d = await res.json();
    setChapters(d.chapters || []);
    setSubjects(d.subjects || []);
    setBooks(d.textbookSeries || []);
    if (d.textbookSeries?.[0] && !quickBookId) {
      setQuickBookId(d.textbookSeries[0].id);
    }
  };

  useEffect(() => {
    loadLessons();
  }, [statusFilter, levelFilter]);

  useEffect(() => {
    loadCurriculumOptions();
  }, []);

  useEffect(() => {
    const paramLvl = searchParams.get("level");
    if (paramLvl === "primary" || paramLvl === "secondary") {
      setLevelFilter(paramLvl);
    }
    if (searchParams.get("new") === "1") {
      const lvl = paramLvl === "secondary" ? "secondary" : "primary";
      setModalLevel(lvl);
      setModalGrade(lvl === "primary" ? 3 : 7);
      setModalOpen(true);
    }
  }, [searchParams]);

  const filteredModalChapters = useMemo(() => {
    return chapters.filter(
      (c) =>
        c.subject.educationLevel === modalLevel &&
        c.grade === modalGrade &&
        c.subject.code === modalSubjectCode
    );
  }, [chapters, modalLevel, modalGrade, modalSubjectCode]);

  useEffect(() => {
    if (filteredModalChapters.length > 0) {
      if (!filteredModalChapters.some((c) => c.id === newChapterId)) {
        setNewChapterId(filteredModalChapters[0].id);
      }
      setShowNewChapter(false);
    } else {
      setNewChapterId("");
    }
  }, [filteredModalChapters, newChapterId]);

  const handleQuickCreateChapter = async () => {
    const title = quickChapterTitle.trim();
    if (!title) return;
    const sub = subjects.find(
      (s) => s.educationLevel === modalLevel && s.code === modalSubjectCode
    );
    if (!sub || !quickBookId) return;

    setCreatingChapter(true);
    try {
      const res = await fetch("/api/admin/chapters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId: sub.id,
          textbookSeriesId: quickBookId,
          grade: modalGrade,
          title,
        }),
      });
      const data = await res.json();
      if (res.ok && data.chapter) {
        await loadCurriculumOptions();
        setNewChapterId(data.chapter.id);
        setQuickChapterTitle("");
        setShowNewChapter(false);
      } else {
        alert(data.error || "Không thể tạo chương mới.");
      }
    } finally {
      setCreatingChapter(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newChapterId) {
      alert("Vui lòng chọn hoặc tạo Chương trước khi lưu bài học.");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/admin/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId: newChapterId,
          title: newTitle,
          summary: newSummary,
          status: publishNow ? "published" : "draft",
          withDefaultTheory,
          gameTemplate,
        }),
      });
      const data = await res.json();
      if (res.ok && data.lesson) {
        router.push(`/admin/lessons/${data.lesson.id}`);
      } else {
        alert(data.error || "Không thể tạo bài học.");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa bài học này vĩnh viễn?")) return;
    const res = await fetch(`/api/admin/lessons/${id}`, { method: "DELETE" });
    if (res.ok) loadLessons();
  };

  const gradeOptions = modalLevel === "primary" ? [1, 2, 3, 4, 5] : [6, 7, 8, 9];

  return (
    <AdminShell>
      <div className="space-y-6 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Quản lý Bài học
            </h1>
            <p className="text-sm text-slate-600">
              Tìm kiếm, lọc theo trạng thái và mở Trình soạn thảo Bài học theo khuôn.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setModalLevel("primary");
                setModalGrade(3);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-extrabold"
            >
              <Sparkles className="w-4 h-4" />
              Thêm nhanh bài Cấp 1
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold hover:bg-slate-800"
            >
              <Plus className="w-4 h-4" />
              Tạo bài học mới
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadLessons()}
              placeholder="Tìm theo tên bài học..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
          >
            <option value="all">Tất cả Cấp học</option>
            <option value="primary">Cấp 1 (Tiểu học)</option>
            <option value="secondary">Cấp 2 (THCS)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
          >
            <option value="all">Tất cả Trạng thái</option>
            <option value="draft">Bản nháp (Draft)</option>
            <option value="in_review">Chờ duyệt (In Review)</option>
            <option value="published">Đã xuất bản (Published)</option>
            <option value="archived">Lưu trữ (Archived)</option>
          </select>

          <button
            type="button"
            onClick={loadLessons}
            className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold"
          >
            Lọc
          </button>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-slate-500 text-sm">
              Đang tải danh sách bài học...
            </div>
          ) : lessons.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">
              Không có bài học nào khớp bộ lọc.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Bài học</th>
                    <th className="px-4 py-3">Chương trình</th>
                    <th className="px-4 py-3">Cấu trúc</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lessons.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{l.title}</div>
                        <div className="text-xs text-slate-500">
                          {l.chapterTitle}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <div>
                          Lớp {l.grade} · {l.subjectName}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Bộ GD&amp;ĐT (GDPT 2018)
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {l.theoryCount} Lý thuyết · {l.exerciseCount} Bài tập
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            l.status === "published"
                              ? "bg-emerald-100 text-emerald-800"
                              : l.status === "in_review"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-sky-100 text-sky-800"
                          }`}
                        >
                          {STATUS_LABELS[l.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <Link
                          href={`/admin/lessons/${l.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Soạn bài
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(l.id)}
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

      {/* Smart New Lesson Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Tạo bài học mới theo khuôn chuẩn
                </h2>
                <p className="text-xs text-slate-500">
                  Chọn Lớp & Môn → Tạo sẵn Lý thuyết → Cấu hình Game trong 1 bước.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Cascading Filters: Cấp / Lớp / Môn */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  1. Cấp học
                </label>
                <select
                  value={modalLevel}
                  onChange={(e) => {
                    const lvl = e.target.value as EducationLevel;
                    setModalLevel(lvl);
                    setModalGrade(lvl === "primary" ? 3 : 7);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                >
                  <option value="primary">Cấp 1 (Tiểu học 1–5)</option>
                  <option value="secondary">Cấp 2 (THCS 6–9)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  2. Khối lớp
                </label>
                <select
                  value={modalGrade}
                  onChange={(e) => setModalGrade(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                >
                  {gradeOptions.map((g) => (
                    <option key={g} value={g}>
                      Lớp {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  3. Môn học
                </label>
                <select
                  value={modalSubjectCode}
                  onChange={(e) => setModalSubjectCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                >
                  <option value="math">Toán</option>
                  <option value="vietnamese">
                    {modalLevel === "primary" ? "Tiếng Việt" : "Ngữ văn"}
                  </option>
                  <option value="english">Tiếng Anh</option>
                </select>
              </div>
            </div>

            {/* Chapter Selection + Inline Create Chapter */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  4. Thuộc Chương / Chủ đề (Lớp {modalGrade})
                </label>
                <button
                  type="button"
                  onClick={() => setShowNewChapter((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  {showNewChapter ? "Đóng form tạo chương" : "+ Tạo nhanh Chương mới"}
                </button>
              </div>

              {filteredModalChapters.length > 0 ? (
                <select
                  value={newChapterId}
                  onChange={(e) => setNewChapterId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {filteredModalChapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                  Chưa có Chương nào cho Lớp {modalGrade} môn này. Tạo nhanh ngay bên dưới:
                </div>
              )}

              {(showNewChapter || filteredModalChapters.length === 0) && (
                <div className="p-3 rounded-lg bg-white border border-sky-200 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={quickChapterTitle}
                      onChange={(e) => setQuickChapterTitle(e.target.value)}
                      placeholder="Nhập tên Chương mới (VD: Chương 1: Phép cộng...)"
                      className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded border border-slate-300 text-xs"
                    />
                    <button
                      type="button"
                      disabled={creatingChapter || !quickChapterTitle.trim()}
                      onClick={handleQuickCreateChapter}
                      className="px-3 py-1.5 rounded bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 disabled:opacity-50"
                    >
                      {creatingChapter ? "Đang tạo..." : "Lưu Chương mới"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                5. Tên bài học
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="VD: Bài 2: Bảng nhân 4"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Mô tả ngắn (học sinh nhìn thấy trên thẻ bài)
              </label>
              <textarea
                rows={2}
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="VD: Học thuộc bảng nhân 4 và luyện tính nhẩm nhanh."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            {/* Game & Starter Template Options */}
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mẫu Trò chơi tương tác
                  </label>
                  <select
                    value={gameTemplate}
                    onChange={(e) => setGameTemplate(e.target.value as GameTemplate)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                  >
                    {(Object.keys(GAME_TEMPLATE_LABELS) as GameTemplate[]).map((tpl) => (
                      <option key={tpl} value={tpl}>
                        {GAME_TEMPLATE_LABELS[tpl]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 pt-3 sm:pt-4">
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={withDefaultTheory}
                      onChange={(e) => setWithDefaultTheory(e.target.checked)}
                    />
                    Tạo sẵn khung 5 phần Lý thuyết chuẩn
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-emerald-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={publishNow}
                      onChange={(e) => setPublishNow(e.target.checked)}
                    />
                    Xuất bản ngay (hiển thị cho học sinh)
                  </label>
                </div>
              </div>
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
                disabled={creating || !newChapterId}
                className="px-5 py-2.5 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold disabled:opacity-50"
              >
                {creating ? "Đang tạo..." : "Tạo & Mở Trình soạn thảo →"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}

export default function AdminLessonsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Đang tải quản lý bài học...
        </div>
      }
    >
      <AdminLessonsContent />
    </Suspense>
  );
}
