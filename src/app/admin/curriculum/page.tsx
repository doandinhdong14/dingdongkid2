"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  GripVertical,
  Plus,
  Trash2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { STATUS_LABELS, type LessonStatus } from "@/types/curriculum";

interface SubjectRow {
  id: string;
  code: string;
  name: string;
  educationLevel: string;
}

interface TextbookRow {
  id: string;
  code: string;
  name: string;
  shortName: string;
}

interface ChapterRow {
  id: string;
  title: string;
  description: string;
  grade: number;
  subjectId: string;
  subject: SubjectRow;
  textbookSeriesId: string;
  textbookSeries: TextbookRow;
  lessons: {
    id: string;
    title: string;
    status: LessonStatus;
    theoryCount: number;
    exerciseCount: number;
  }[];
}

export default function AdminCurriculumPage() {
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [books, setBooks] = useState<TextbookRow[]>([]);
  const [chapters, setChapters] = useState<ChapterRow[]>([]);
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [filterGrade, setFilterGrade] = useState<string>("all");

  // New chapter form
  const [newTitle, setNewTitle] = useState("");
  const [newSubjectId, setNewSubjectId] = useState("");
  const [newBookId, setNewBookId] = useState("");
  const [newGrade, setNewGrade] = useState(3);
  const [addingChapter, setAddingChapter] = useState(false);

  // Quick new lesson per chapter
  const [newLessonTitle, setNewLessonTitle] = useState<Record<string, string>>({});

  const loadCurriculum = async () => {
    const params = new URLSearchParams();
    if (filterLevel !== "all") params.set("level", filterLevel);
    if (filterGrade !== "all") params.set("grade", filterGrade);

    const res = await fetch(`/api/admin/curriculum?${params.toString()}`);
    const data = await res.json();
    setSubjects(data.subjects || []);
    setBooks(data.textbookSeries || []);
    setChapters(data.chapters || []);

    if (!newSubjectId && data.subjects?.[0]) {
      setNewSubjectId(data.subjects[0].id);
    }
    if (!newBookId && data.textbookSeries?.[0]) {
      setNewBookId(data.textbookSeries[0].id);
    }
  };

  useEffect(() => {
    loadCurriculum();
  }, [filterLevel, filterGrade]);

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAddingChapter(true);
    try {
      const res = await fetch("/api/admin/chapters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId: newSubjectId,
          textbookSeriesId: newBookId,
          grade: newGrade,
          title: newTitle,
        }),
      });
      if (res.ok) {
        setNewTitle("");
        await loadCurriculum();
      } else {
        const d = await res.json();
        alert(d.error || "Không thể tạo chương.");
      }
    } finally {
      setAddingChapter(false);
    }
  };

  const handleCreateLessonInChapter = async (chapterId: string) => {
    const title = (newLessonTitle[chapterId] || "").trim();
    if (!title) return;
    const res = await fetch("/api/admin/lessons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chapterId, title, status: "draft" }),
    });
    if (res.ok) {
      setNewLessonTitle((prev) => ({ ...prev, [chapterId]: "" }));
      await loadCurriculum();
    } else {
      const d = await res.json();
      alert(d.error || "Không thể tạo bài học.");
    }
  };

  const moveLesson = async (
    chapterIdx: number,
    from: number,
    to: number
  ) => {
    const ch = chapters[chapterIdx];
    if (to < 0 || to >= ch.lessons.length) return;
    const nextLessons = [...ch.lessons];
    const [moved] = nextLessons.splice(from, 1);
    nextLessons.splice(to, 0, moved);

    const nextChapters = [...chapters];
    nextChapters[chapterIdx] = { ...ch, lessons: nextLessons };
    setChapters(nextChapters);

    await fetch("/api/admin/lessons/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: nextLessons.map((l) => l.id) }),
    });
  };

  const moveChapter = async (from: number, to: number) => {
    if (to < 0 || to >= chapters.length) return;
    const next = [...chapters];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setChapters(next);

    await fetch("/api/admin/chapters/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((c) => c.id) }),
    });
  };

  const deleteChapter = async (id: string) => {
    if (!confirm("Xóa chương này và toàn bộ bài học bên trong?")) return;
    await fetch(`/api/admin/chapters/${id}`, { method: "DELETE" });
    await loadCurriculum();
  };

  return (
    <AdminShell>
      <div className="space-y-6 max-w-6xl">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Quản lý Chương &amp; Thứ tự Bài học
          </h1>
          <p className="text-sm text-slate-600">
            Tạo Chương mới, sắp xếp thứ tự bài học theo Lớp và Môn học (1 Bộ sách chuẩn Bộ GD&amp;ĐT).
          </p>
        </div>

        {/* Create New Chapter Form */}
        <form
          onSubmit={handleCreateChapter}
          className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Môn học (Cấp)
            </label>
            <select
              value={newSubjectId}
              onChange={(e) => {
                const sid = e.target.value;
                setNewSubjectId(sid);
                const sub = subjects.find((s) => s.id === sid);
                if (sub?.educationLevel === "primary" && newGrade > 5) setNewGrade(3);
                if (sub?.educationLevel === "secondary" && newGrade < 6) setNewGrade(7);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.educationLevel === "primary" ? "Cấp 1" : "Cấp 2"})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Khối lớp
            </label>
            <select
              value={newGrade}
              onChange={(e) => setNewGrade(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                <option key={g} value={g}>
                  Lớp {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Tên Chương mới
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="VD: Chương 3: Phân số"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={addingChapter}
            className="px-4 py-2 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold hover:bg-slate-800 inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Thêm Chương
          </button>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 bg-white border border-slate-200 rounded-xl p-3">
          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
          >
            <option value="all">Tất cả Cấp học</option>
            <option value="primary">Cấp 1 (Tiểu học)</option>
            <option value="secondary">Cấp 2 (THCS)</option>
          </select>

          <select
            value={filterGrade}
            onChange={(e) => setFilterGrade(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
          >
            <option value="all">Tất cả Khối lớp</option>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
              <option key={g} value={String(g)}>
                Lớp {g}
              </option>
            ))}
          </select>
        </div>

        {/* Chapters Tree */}
        <div className="space-y-4">
          {chapters.map((ch, chIdx) => (
            <div
              key={ch.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      Lớp {ch.grade} · {ch.subject.name}
                    </span>
                  </div>
                  <h2 className="font-extrabold text-base text-slate-900">
                    {ch.title}
                  </h2>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={chIdx === 0}
                    onClick={() => moveChapter(chIdx, chIdx - 1)}
                    className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={chIdx === chapters.length - 1}
                    onClick={() => moveChapter(chIdx, chIdx + 1)}
                    className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteChapter(ch.id)}
                    className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 ml-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Lessons inside chapter */}
              <div className="space-y-2">
                {ch.lessons.map((l, lIdx) => (
                  <div
                    key={l.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50"
                  >
                    <div className="flex items-center gap-2.5">
                      <GripVertical className="w-4 h-4 text-slate-400" />
                      <span className="text-xs font-bold text-slate-400">
                        #{lIdx + 1}
                      </span>
                      <span className="font-bold text-sm text-slate-900">
                        {l.title}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-white border border-slate-200">
                        {STATUS_LABELS[l.status]}
                      </span>
                      <span className="text-xs text-slate-500">
                        ({l.theoryCount} block · {l.exerciseCount} câu)
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={lIdx === 0}
                        onClick={() => moveLesson(chIdx, lIdx, lIdx - 1)}
                        className="p-1 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={lIdx === ch.lessons.length - 1}
                        onClick={() => moveLesson(chIdx, lIdx, lIdx + 1)}
                        className="p-1 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        href={`/admin/lessons/${l.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Soạn nội dung
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Add Lesson */}
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newLessonTitle[ch.id] || ""}
                  onChange={(e) =>
                    setNewLessonTitle((prev) => ({
                      ...prev,
                      [ch.id]: e.target.value,
                    }))
                  }
                  placeholder="Nhập tên bài học mới trong chương này..."
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleCreateLessonInChapter(ch.id)}
                  className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Thêm bài học
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
