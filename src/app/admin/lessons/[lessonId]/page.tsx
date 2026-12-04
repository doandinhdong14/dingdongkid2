"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Eye,
  Gamepad2,
  History,
  Info,
  ListChecks,
  Save,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { TheoryBuilderTab } from "@/components/admin/TheoryBuilderTab";
import { ExerciseBuilderTab } from "@/components/admin/ExerciseBuilderTab";
import {
  LessonPlayer,
  type LessonPlayerData,
} from "@/components/lesson/LessonPlayer";
import {
  GAME_TEMPLATE_LABELS,
  STATUS_LABELS,
  type AdminExerciseDTO,
  type EducationLevel,
  type GameConfig,
  type GameTemplate,
  type LessonStatus,
  type TheoryBlockDTO,
} from "@/types/curriculum";
import { toStudentExerciseDTO } from "@/lib/grading";

interface LessonDetailState {
  id: string;
  chapterId: string;
  title: string;
  slug: string;
  summary: string;
  status: LessonStatus;
  educationLevel: EducationLevel;
  grade: number;
  subjectName: string;
  textbookName: string;
  gameConfig: GameConfig;
  theoryBlocks: TheoryBlockDTO[];
  exercises: AdminExerciseDTO[];
  revisions: {
    id: string;
    action: string;
    note: string;
    editorName: string;
    createdAt: string;
  }[];
}

export default function GuidedLessonBuilderPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = use(params);
  const [lesson, setLesson] = useState<LessonDetailState | null>(null);
  const [chapters, setChapters] = useState<
    { id: string; title: string; grade: number; subject: { name: string } }[]
  >([]);
  const [activeTab, setActiveTab] = useState<"general" | "theory" | "exercises">(
    "general"
  );
  const [savingMeta, setSavingMeta] = useState(false);
  const [metaNotice, setMetaNotice] = useState("");
  const [error, setError] = useState("");

  // Dual-Vibe Live Preview Modal
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<EducationLevel>("primary");

  useEffect(() => {
    Promise.all([
      fetch(`/api/admin/lessons/${lessonId}`).then((r) => r.json()),
      fetch("/api/admin/curriculum").then((r) => r.json()),
    ]).then(([lessonRes, currRes]) => {
      if (lessonRes.error) {
        setError(lessonRes.error);
        return;
      }
      setLesson(lessonRes.lesson);
      setPreviewTheme(lessonRes.lesson.educationLevel || "primary");
      setChapters(currRes.chapters || []);
    });
  }, [lessonId]);

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson) return;
    setSavingMeta(true);
    setMetaNotice("");
    try {
      const res = await fetch(`/api/admin/lessons/${lesson.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId: lesson.chapterId,
          title: lesson.title,
          summary: lesson.summary,
          status: lesson.status,
          gameConfig: lesson.gameConfig,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Không thể lưu thông tin bài học.");
        return;
      }
      setMetaNotice("Đã lưu thông tin bài học & trạng thái xuất bản!");
      setTimeout(() => setMetaNotice(""), 3000);
    } finally {
      setSavingMeta(false);
    }
  };

  const handleQuickPublish = async () => {
    if (!lesson) return;
    setSavingMeta(true);
    try {
      const res = await fetch(`/api/admin/lessons/${lesson.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId: lesson.chapterId,
          title: lesson.title,
          summary: lesson.summary,
          status: "published",
          gameConfig: lesson.gameConfig,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setLesson({ ...lesson, status: "published" });
        setMetaNotice("Bài học đã được xuất bản lên cổng Học sinh!");
        setTimeout(() => setMetaNotice(""), 3000);
      } else {
        alert(data.error || "Không thể xuất bản.");
      }
    } finally {
      setSavingMeta(false);
    }
  };

  const buildPreviewData = (): LessonPlayerData | null => {
    if (!lesson) return null;
    const studentExercises = lesson.exercises.map((ex) =>
      toStudentExerciseDTO({
        id: ex.id,
        questionType: ex.questionType,
        difficulty: ex.difficulty,
        prompt: JSON.stringify(ex.prompt),
        payload: JSON.stringify(ex.payload),
        hint: ex.hint,
        audioUrl: ex.audioUrl ?? null,
        imageUrl: ex.imageUrl ?? null,
        gameCompatible: ex.gameCompatible,
        orderIndex: ex.orderIndex,
      })
    );
    return {
      id: lesson.id,
      title: lesson.title,
      summary: lesson.summary,
      educationLevel: lesson.educationLevel,
      grade: lesson.grade,
      subjectName: lesson.subjectName,
      textbookName: lesson.textbookName,
      chapterTitle:
        chapters.find((c) => c.id === lesson.chapterId)?.title || "",
      gameConfig: lesson.gameConfig,
      theoryBlocks: lesson.theoryBlocks,
      exercises: studentExercises,
      gameCompatibleCount: lesson.exercises.filter((e) => e.gameCompatible)
        .length,
    };
  };

  return (
    <AdminShell>
      <div className="space-y-5 max-w-6xl">
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/lessons"
              className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="text-xs font-bold text-slate-500">
                Guided Lesson Builder · {lesson?.subjectName} Lớp {lesson?.grade}
              </div>
              <h1 className="text-xl font-extrabold text-slate-900">
                {lesson?.title || "Đang tải..."}
              </h1>
            </div>
          </div>

          {lesson && (
            <div className="flex flex-wrap items-center gap-2">
              {lesson.status !== "published" ? (
                <button
                  type="button"
                  disabled={savingMeta}
                  onClick={handleQuickPublish}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Xuất bản ngay
                </button>
              ) : (
                <Link
                  href={
                    lesson.educationLevel === "primary"
                      ? `/cap-1/hoc/${lesson.id}`
                      : `/cap-2/hoc/${lesson.id}`
                  }
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Xem trên trang Học sinh
                </Link>
              )}
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-extrabold shadow-xs"
              >
                <Eye className="w-4 h-4" />
                Xem trước 2 giao diện (Dual-Vibe)
              </button>
            </div>
          )}
        </div>

        {error ? (
          <div className="bg-white border border-rose-200 rounded-xl p-8 text-center text-rose-600 font-semibold">
            {error}
          </div>
        ) : !lesson ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
            Đang tải dữ liệu bài học...
          </div>
        ) : (
          <>
            {/* 3 Tabs Navigation */}
            <div className="bg-white border border-slate-200 rounded-xl p-1.5 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("general")}
                className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold transition ${
                  activeTab === "general"
                    ? "bg-slate-900 text-[#D4F638]"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Info className="w-4 h-4" />
                Tab 1 · Thông tin chung & Xuất bản
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("theory")}
                className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold transition ${
                  activeTab === "theory"
                    ? "bg-slate-900 text-[#D4F638]"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Tab 2 · Soạn Lý thuyết ({lesson.theoryBlocks.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("exercises")}
                className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold transition ${
                  activeTab === "exercises"
                    ? "bg-slate-900 text-[#D4F638]"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <ListChecks className="w-4 h-4" />
                Tab 3 · Soạn Bài tập ({lesson.exercises.length})
              </button>
            </div>

            {/* TAB 1: GENERAL INFO + WORKFLOW + GAME CONFIG + REVISIONS */}
            {activeTab === "general" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleSaveGeneral}
                  className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Thuộc Chương / Chủ đề
                      </label>
                      <select
                        value={lesson.chapterId}
                        onChange={(e) =>
                          setLesson({ ...lesson, chapterId: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        {chapters.map((c) => (
                          <option key={c.id} value={c.id}>
                            Lớp {c.grade} · {c.subject.name} — {c.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Trạng thái xuất bản (Workflow)
                      </label>
                      <select
                        value={lesson.status}
                        onChange={(e) =>
                          setLesson({
                            ...lesson,
                            status: e.target.value as LessonStatus,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold bg-white"
                      >
                        {(Object.keys(STATUS_LABELS) as LessonStatus[]).map(
                          (st) => (
                            <option key={st} value={st}>
                              {STATUS_LABELS[st]} ({st})
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Tên bài học
                    </label>
                    <input
                      type="text"
                      required
                      value={lesson.title}
                      onChange={(e) =>
                        setLesson({ ...lesson, title: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Mô tả ngắn
                    </label>
                    <textarea
                      rows={3}
                      value={lesson.summary}
                      onChange={(e) =>
                        setLesson({ ...lesson, summary: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  {/* Phase 2 Game Config */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
                        <Gamepad2 className="w-4 h-4 text-emerald-600" />
                        Cấu hình Trò chơi tương tác (Phase 2 Hook)
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold">
                        <input
                          type="checkbox"
                          checked={lesson.gameConfig.enabled}
                          onChange={(e) =>
                            setLesson({
                              ...lesson,
                              gameConfig: {
                                ...lesson.gameConfig,
                                enabled: e.target.checked,
                              },
                            })
                          }
                        />
                        Bật cổng game
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Mẫu Mini-Game
                        </label>
                        <select
                          value={lesson.gameConfig.template}
                          onChange={(e) =>
                            setLesson({
                              ...lesson,
                              gameConfig: {
                                ...lesson.gameConfig,
                                template: e.target.value as GameTemplate,
                              },
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                        >
                          {(
                            Object.keys(GAME_TEMPLATE_LABELS) as GameTemplate[]
                          ).map((tpl) => (
                            <option key={tpl} value={tpl}>
                              {GAME_TEMPLATE_LABELS[tpl]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Tên trò chơi hiển thị
                        </label>
                        <input
                          type="text"
                          value={lesson.gameConfig.title}
                          onChange={(e) =>
                            setLesson({
                              ...lesson,
                              gameConfig: {
                                ...lesson.gameConfig,
                                title: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-bold text-emerald-600">
                      {metaNotice}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="submit"
                        disabled={savingMeta}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold hover:bg-slate-800"
                      >
                        <Save className="w-4 h-4" />
                        {savingMeta ? "Đang lưu..." : "Lưu Thông tin chung"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("theory")}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
                      >
                        Sang Soạn Lý thuyết
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </form>

                {/* Revision History Log */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-fit">
                  <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                    <History className="w-4 h-4 text-sky-600" />
                    Lịch sử chỉnh sửa
                  </div>
                  {lesson.revisions.length === 0 ? (
                    <p className="text-xs text-slate-500">Chưa có ghi nhận.</p>
                  ) : (
                    <ul className="space-y-2.5 max-h-96 overflow-y-auto">
                      {lesson.revisions.map((rev) => (
                        <li
                          key={rev.id}
                          className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                        >
                          <div className="font-bold text-slate-800">
                            {rev.note}
                          </div>
                          <div className="text-slate-500 mt-0.5">
                            {rev.editorName} ·{" "}
                            {new Date(rev.createdAt).toLocaleString("vi-VN")}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: THEORY BLOCK EDITOR */}
            {activeTab === "theory" && (
              <div className="space-y-4">
                <TheoryBuilderTab
                  lessonId={lesson.id}
                  blocks={lesson.theoryBlocks}
                  onChange={(theoryBlocks) =>
                    setLesson({ ...lesson, theoryBlocks })
                  }
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveTab("exercises")}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
                  >
                    Tiếp theo: Soạn Bài tập ({lesson.exercises.length})
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: EXERCISE BUILDER */}
            {activeTab === "exercises" && (
              <ExerciseBuilderTab
                lessonId={lesson.id}
                exercises={lesson.exercises}
                onChange={(exercises) => setLesson({ ...lesson, exercises })}
              />
            )}
          </>
        )}
      </div>

      {/* Dual-Vibe Live Preview Modal */}
      {previewOpen && lesson && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-[#D4F638]" />
                <span className="font-extrabold text-sm">
                  Dual-Vibe Live Preview — Kiểm tra hiển thị trước khi xuất bản
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex rounded-lg bg-slate-800 p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewTheme("primary")}
                    className={`px-3 py-1 rounded text-xs font-bold ${
                      previewTheme === "primary"
                        ? "bg-amber-400 text-slate-950"
                        : "text-slate-300"
                    }`}
                  >
                    Giao diện Cấp 1 (Tiểu học)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTheme("secondary")}
                    className={`px-3 py-1 rounded text-xs font-bold ${
                      previewTheme === "secondary"
                        ? "bg-[#D4F638] text-slate-950"
                        : "text-slate-300"
                    }`}
                  >
                    Giao diện Cấp 2 (THCS)
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-100 p-4">
              {(() => {
                const previewData = buildPreviewData();
                return previewData ? (
                  <LessonPlayer
                    lesson={previewData}
                    themeOverride={previewTheme}
                    previewMode
                  />
                ) : null;
              })()}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
