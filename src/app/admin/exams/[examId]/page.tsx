"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  DIFFICULTY_LABELS,
  EXAM_STATUS_LABELS,
  EXAM_TYPE_DEFAULT_DURATION,
  EXAM_TYPE_LABELS,
  EXERCISE_TYPE_LABELS,
  type AdminExerciseDTO,
  type DifficultyLevel,
  type ExamStatus,
  type ExamType,
  type ExercisePayload,
  type ExerciseType,
  type FillInBlankPayload,
  type MatchingPayload,
  type MultipleChoicePayload,
  type OrderingPayload,
  type SingleChoicePayload,
} from "@/types/curriculum";

interface BankExerciseItem extends AdminExerciseDTO {
  lessonTitle: string;
  chapterTitle: string;
  grade: number;
  subjectCode: string;
  subjectName: string;
}

interface ExamDetailState {
  id: string;
  title: string;
  grade: number;
  examType: ExamType;
  chapterScope: string;
  durationMinutes: number;
  status: ExamStatus;
  subjectCode: string;
  subjectName: string;
  questionIds: string[];
  bankExercises: (AdminExerciseDTO & { lessonTitle: string })[];
  exercises: AdminExerciseDTO[];
}

function createDefaultExamPayload(type: ExerciseType): ExercisePayload {
  switch (type) {
    case "single_choice":
      return {
        options: [
          { id: "a", text: "Đáp án A" },
          { id: "b", text: "Đáp án B" },
          { id: "c", text: "Đáp án C" },
          { id: "d", text: "Đáp án D" },
        ],
        correct_option_id: "a",
      };
    case "multiple_choice":
      return {
        options: [
          { id: "a", text: "Phương án A" },
          { id: "b", text: "Phương án B" },
          { id: "c", text: "Phương án C" },
          { id: "d", text: "Phương án D" },
        ],
        correct_option_ids: ["a"],
      };
    case "fill_in_blank":
      return {
        template_text: "Kết quả là {{blank_1}}.",
        answers: [{ blank_id: "blank_1", accepted_values: ["0"] }],
      };
    case "matching":
      return {
        pairs: [
          { id: "p1", left_item: "Mục A", right_item: "Đáp án 1" },
          { id: "p2", left_item: "Mục B", right_item: "Đáp án 2" },
        ],
      };
    case "ordering":
      return {
        items: [
          { id: "o1", text: "Bước 1" },
          { id: "o2", text: "Bước 2" },
          { id: "o3", text: "Bước 3" },
        ],
      };
  }
}

export default function AdminExamDetailPage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = use(params);
  const [exam, setExam] = useState<ExamDetailState | null>(null);
  const [bank, setBank] = useState<BankExerciseItem[]>([]);
  const [bankQuery, setBankQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"settings" | "bank" | "inline">(
    "settings"
  );
  const [newType, setNewType] = useState<ExerciseType>("single_choice");
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/admin/exams/${examId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) {
          setError(d.error);
          return;
        }
        setExam(d.exam);
      });
  }, [examId]);

  useEffect(() => {
    if (!exam) return;
    const paramsObj = new URLSearchParams();
    paramsObj.set("grade", String(exam.grade));
    paramsObj.set("subject", exam.subjectCode);
    if (bankQuery.trim()) paramsObj.set("q", bankQuery.trim());

    fetch(`/api/admin/exercises/bank?${paramsObj.toString()}`)
      .then((r) => r.json())
      .then((d) => setBank(d.exercises || []));
  }, [exam?.grade, exam?.subjectCode, bankQuery]);

  const saveExam = async (overrideStatus?: ExamStatus) => {
    if (!exam) return;
    setSaving(true);
    setNotice("");
    try {
      const nextStatus = overrideStatus || exam.status;
      const res = await fetch(`/api/admin/exams/${exam.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: exam.title,
          grade: exam.grade,
          subjectCode: exam.subjectCode,
          examType: exam.examType,
          chapterScope: exam.chapterScope,
          durationMinutes: exam.durationMinutes,
          status: nextStatus,
          questionIds: exam.questionIds,
          exercises: exam.exercises,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Không thể lưu đề thi.");
        return;
      }
      setExam({ ...exam, status: data.exam.status });
      setNotice(
        nextStatus === "published"
          ? "Đã xuất bản đề thi lên cổng /cap-2/de-thi!"
          : "Đã lưu thay đổi đề thi!"
      );
      setTimeout(() => setNotice(""), 3500);
    } finally {
      setSaving(false);
    }
  };

  const toggleBankQuestion = (item: BankExerciseItem) => {
    if (!exam) return;
    const exists = exam.questionIds.includes(item.id);
    if (exists) {
      setExam({
        ...exam,
        questionIds: exam.questionIds.filter((id) => id !== item.id),
        bankExercises: exam.bankExercises.filter((b) => b.id !== item.id),
      });
    } else {
      setExam({
        ...exam,
        questionIds: [...exam.questionIds, item.id],
        bankExercises: [...exam.bankExercises, item],
      });
    }
  };

  const addInlineQuestion = () => {
    if (!exam) return;
    const nextItem: AdminExerciseDTO = {
      id: `exam-q-${Date.now().toString(36)}`,
      questionType: newType,
      difficulty: "medium",
      prompt: { text: "Nhập nội dung câu hỏi (hỗ trợ LaTeX $...$)" },
      payload: createDefaultExamPayload(newType),
      hint: "",
      explanation: "",
      gameCompatible: true,
      orderIndex: exam.exercises.length + 1,
    };
    setExam({
      ...exam,
      exercises: [...exam.exercises, nextItem],
    });
  };

  const updateInline = (idx: number, patch: Partial<AdminExerciseDTO>) => {
    if (!exam) return;
    const next = [...exam.exercises];
    next[idx] = { ...next[idx], ...patch };
    setExam({ ...exam, exercises: next });
  };

  const removeInline = (id: string) => {
    if (!exam) return;
    setExam({
      ...exam,
      exercises: exam.exercises.filter((e) => e.id !== id),
    });
  };

  const handleImportFile = async (file: File) => {
    if (!exam) return;
    setImporting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/admin/exams/${exam.id}/import`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.exercises) {
        setExam({ ...exam, exercises: data.exercises });
        alert(`Đã import thành công ${data.addedCount} câu hỏi vào đề thi!`);
      } else {
        alert(data.error || "Import thất bại.");
      }
    } finally {
      setImporting(false);
    }
  };

  const totalQuestions = exam
    ? exam.questionIds.length + exam.exercises.length
    : 0;

  return (
    <AdminShell>
      <div className="space-y-5 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/exams"
              className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                {exam ? exam.title : "Đang tải đề thi..."}
              </h1>
              {exam && (
                <p className="text-xs text-slate-500">
                  Lớp {exam.grade} · {exam.subjectName} ·{" "}
                  {EXAM_TYPE_LABELS[exam.examType]} · Tổng {totalQuestions} câu hỏi
                </p>
              )}
            </div>
          </div>

          {exam && (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/cap-2/de-thi/${exam.id}?preview=1`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold hover:bg-slate-50"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Xem trước (/cap-2)
              </Link>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveExam()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-900 bg-white text-slate-900 text-xs font-bold hover:bg-slate-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveExam("published")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#52B800] text-white text-xs font-bold hover:bg-[#469E00]"
              >
                <Check className="w-3.5 h-3.5" />
                Xuất bản ngay
              </button>
            </div>
          )}
        </div>

        {notice && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            {notice}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
            {error}
          </div>
        )}

        {exam && (
          <>
            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                  activeTab === "settings"
                    ? "bg-slate-900 text-[#D4F638]"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                1. Thông tin Đề thi
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("bank")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                  activeTab === "bank"
                    ? "bg-slate-900 text-[#D4F638]"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                2. Chọn từ Ngân hàng ({exam.questionIds.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("inline")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                  activeTab === "inline"
                    ? "bg-slate-900 text-[#D4F638]"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                3. Câu hỏi riêng & Import Excel ({exam.exercises.length})
              </button>
            </div>

            {/* Tab 1: Settings */}
            {activeTab === "settings" && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Khối lớp (6–9)
                    </label>
                    <select
                      value={exam.grade}
                      onChange={(e) =>
                        setExam({ ...exam, grade: Number(e.target.value) })
                      }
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
                      value={exam.subjectCode}
                      onChange={(e) =>
                        setExam({ ...exam, subjectCode: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="math">Toán</option>
                      <option value="vietnamese">Ngữ văn</option>
                      <option value="english">Tiếng Anh</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Trạng thái
                    </label>
                    <select
                      value={exam.status}
                      onChange={(e) =>
                        setExam({ ...exam, status: e.target.value as ExamStatus })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {(Object.keys(EXAM_STATUS_LABELS) as ExamStatus[]).map(
                        (s) => (
                          <option key={s} value={s}>
                            {EXAM_STATUS_LABELS[s]}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Loại đề thi
                    </label>
                    <select
                      value={exam.examType}
                      onChange={(e) => {
                        const nextType = e.target.value as ExamType;
                        setExam({
                          ...exam,
                          examType: nextType,
                          durationMinutes: EXAM_TYPE_DEFAULT_DURATION[nextType],
                        });
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="15p">Kiểm tra 15 phút</option>
                      <option value="45p">Kiểm tra 1 tiết</option>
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
                      value={exam.durationMinutes}
                      onChange={(e) =>
                        setExam({
                          ...exam,
                          durationMinutes: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Phạm vi chương / chủ đề
                    </label>
                    <input
                      type="text"
                      value={exam.chapterScope}
                      onChange={(e) =>
                        setExam({ ...exam, chapterScope: e.target.value })
                      }
                      placeholder="VD: Chương 1, 2"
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
                    value={exam.title}
                    onChange={(e) => setExam({ ...exam, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold"
                  />
                </div>
              </div>
            )}

            {/* Tab 2: Question Bank Picker */}
            {activeTab === "bank" && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-sm text-slate-900">
                      Ngân hàng câu hỏi Lớp {exam.grade} · {exam.subjectName}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Tick chọn các câu hỏi có sẵn từ bài học để đưa vào đề thi, sau đó bấm Lưu thay đổi.
                    </p>
                  </div>
                  <div className="relative w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={bankQuery}
                      onChange={(e) => setBankQuery(e.target.value)}
                      placeholder="Tìm câu hỏi hoặc bài học..."
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                {bank.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-sm border border-dashed border-slate-200 rounded-lg">
                    Chưa có câu hỏi ngân hàng nào cho Lớp {exam.grade} · {exam.subjectName}.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-[520px] overflow-y-auto">
                    {bank.map((item) => {
                      const checked = exam.questionIds.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className={`flex items-start gap-3 p-3.5 cursor-pointer transition ${
                            checked ? "bg-lime-50/70" : "hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleBankQuestion(item)}
                            className="mt-1"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-bold">
                                {EXERCISE_TYPE_LABELS[item.questionType]}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-[11px] font-bold">
                                {DIFFICULTY_LABELS[item.difficulty]}
                              </span>
                              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                                <BookOpen className="w-3 h-3" />
                                {item.lessonTitle}
                              </span>
                            </div>
                            <div className="text-sm font-medium text-slate-900">
                              {item.prompt.text}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Inline Questions & Bulk Import */}
            {activeTab === "inline" && (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as ExerciseType)}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                    >
                      {(Object.keys(EXERCISE_TYPE_LABELS) as ExerciseType[]).map(
                        (t) => (
                          <option key={t} value={t}>
                            {EXERCISE_TYPE_LABELS[t]}
                          </option>
                        )
                      )}
                    </select>
                    <button
                      type="button"
                      onClick={addInlineQuestion}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold"
                    >
                      <Plus className="w-4 h-4" />
                      Thêm câu hỏi mới
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href="/api/admin/exercises/template"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Tải file mẫu Excel
                    </a>
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-bold cursor-pointer hover:bg-emerald-100">
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <Upload className="w-3.5 h-3.5" />
                      {importing ? "Đang import..." : "Import Excel / CSV"}
                      <input
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleImportFile(f);
                        }}
                      />
                    </label>
                  </div>
                </div>

                {exam.exercises.length === 0 ? (
                  <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
                    Chưa có câu hỏi riêng nào. Bấm <strong>+ Thêm câu hỏi mới</strong> hoặc <strong>Import Excel / CSV</strong>.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {exam.exercises.map((ex, idx) => (
                      <div
                        key={ex.id}
                        className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded bg-slate-900 text-[#D4F638] text-xs font-bold">
                              Câu riêng #{idx + 1}
                            </span>
                            <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-bold">
                              {EXERCISE_TYPE_LABELS[ex.questionType]}
                            </span>
                            <select
                              value={ex.difficulty}
                              onChange={(e) =>
                                updateInline(idx, {
                                  difficulty: e.target.value as DifficultyLevel,
                                })
                              }
                              className="px-2 py-1 rounded border border-slate-300 text-xs font-bold bg-white"
                            >
                              {(
                                Object.keys(DIFFICULTY_LABELS) as DifficultyLevel[]
                              ).map((d) => (
                                <option key={d} value={d}>
                                  {DIFFICULTY_LABELS[d]}
                                </option>
                              ))}
                            </select>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeInline(ex.id)}
                            className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">
                            Đề bài (hỗ trợ LaTeX $...$)
                          </label>
                          <textarea
                            rows={2}
                            value={ex.prompt.text}
                            onChange={(e) =>
                              updateInline(idx, {
                                prompt: { ...ex.prompt, text: e.target.value },
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </div>

                        {(ex.questionType === "single_choice" ||
                          ex.questionType === "multiple_choice") && (() => {
                          const payload = ex.payload as
                            | SingleChoicePayload
                            | MultipleChoicePayload;
                          const isSingle = ex.questionType === "single_choice";
                          return (
                            <div className="space-y-2">
                              <div className="text-xs font-bold text-slate-600">
                                Phương án (chọn đáp án đúng):
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {payload.options.map((opt, optIdx) => {
                                  const checked = isSingle
                                    ? (payload as SingleChoicePayload)
                                        .correct_option_id === opt.id
                                    : (
                                        payload as MultipleChoicePayload
                                      ).correct_option_ids.includes(opt.id);
                                  return (
                                    <div
                                      key={opt.id}
                                      className="flex items-center gap-2"
                                    >
                                      <input
                                        type={isSingle ? "radio" : "checkbox"}
                                        name={`exam-correct-${ex.id}`}
                                        checked={checked}
                                        onChange={() => {
                                          if (isSingle) {
                                            updateInline(idx, {
                                              payload: {
                                                ...payload,
                                                correct_option_id: opt.id,
                                              },
                                            });
                                          } else {
                                            const prev = (
                                              payload as MultipleChoicePayload
                                            ).correct_option_ids;
                                            const next = prev.includes(opt.id)
                                              ? prev.filter((x) => x !== opt.id)
                                              : [...prev, opt.id];
                                            updateInline(idx, {
                                              payload: {
                                                ...payload,
                                                correct_option_ids: next,
                                              },
                                            });
                                          }
                                        }}
                                      />
                                      <input
                                        type="text"
                                        value={opt.text}
                                        onChange={(e) => {
                                          const nextOpts = [...payload.options];
                                          nextOpts[optIdx] = {
                                            ...opt,
                                            text: e.target.value,
                                          };
                                          updateInline(idx, {
                                            payload: {
                                              ...payload,
                                              options: nextOpts,
                                            } as ExercisePayload,
                                          });
                                        }}
                                        className="flex-1 px-2.5 py-1.5 rounded border border-slate-300 text-xs"
                                      />
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}

                        {ex.questionType === "fill_in_blank" && (() => {
                          const p = ex.payload as FillInBlankPayload;
                          return (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-bold text-slate-600 mb-1">
                                  Mẫu câu chứa {"{{blank_1}}"}
                                </label>
                                <input
                                  type="text"
                                  value={p.template_text}
                                  onChange={(e) =>
                                    updateInline(idx, {
                                      payload: {
                                        ...p,
                                        template_text: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-full px-3 py-1.5 rounded border border-slate-300 text-xs"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-slate-600 mb-1">
                                  Đáp án đúng (cách nhau dấu | nếu nhiều)
                                </label>
                                <input
                                  type="text"
                                  value={(
                                    p.answers?.[0]?.accepted_values || []
                                  ).join(" | ")}
                                  onChange={(e) =>
                                    updateInline(idx, {
                                      payload: {
                                        ...p,
                                        answers: [
                                          {
                                            blank_id: "blank_1",
                                            accepted_values: e.target.value
                                              .split("|")
                                              .map((s) => s.trim())
                                              .filter(Boolean),
                                          },
                                        ],
                                      },
                                    })
                                  }
                                  className="w-full px-3 py-1.5 rounded border border-slate-300 text-xs"
                                />
                              </div>
                            </div>
                          );
                        })()}

                        {ex.questionType === "matching" && (() => {
                          const p = ex.payload as MatchingPayload;
                          return (
                            <div className="space-y-2">
                              <div className="text-xs font-bold text-slate-600">
                                Các cặp ghép (Vế trái — Vế phải):
                              </div>
                              {p.pairs.map((pair, pIdx) => (
                                <div key={pair.id} className="grid grid-cols-2 gap-2">
                                  <input
                                    type="text"
                                    value={pair.left_item}
                                    onChange={(e) => {
                                      const next = [...p.pairs];
                                      next[pIdx] = { ...pair, left_item: e.target.value };
                                      updateInline(idx, { payload: { pairs: next } });
                                    }}
                                    className="px-2.5 py-1.5 rounded border border-slate-300 text-xs"
                                  />
                                  <input
                                    type="text"
                                    value={pair.right_item}
                                    onChange={(e) => {
                                      const next = [...p.pairs];
                                      next[pIdx] = { ...pair, right_item: e.target.value };
                                      updateInline(idx, { payload: { pairs: next } });
                                    }}
                                    className="px-2.5 py-1.5 rounded border border-slate-300 text-xs"
                                  />
                                </div>
                              ))}
                            </div>
                          );
                        })()}

                        {ex.questionType === "ordering" && (() => {
                          const p = ex.payload as OrderingPayload;
                          return (
                            <div className="space-y-2">
                              <div className="text-xs font-bold text-slate-600">
                                Thứ tự đúng từ trên xuống dưới:
                              </div>
                              {p.items.map((item, iIdx) => (
                                <input
                                  key={item.id}
                                  type="text"
                                  value={item.text}
                                  onChange={(e) => {
                                    const next = [...p.items];
                                    next[iIdx] = { ...item, text: e.target.value };
                                    updateInline(idx, { payload: { items: next } });
                                  }}
                                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs"
                                />
                              ))}
                            </div>
                          );
                        })()}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={ex.hint}
                            onChange={(e) =>
                              updateInline(idx, { hint: e.target.value })
                            }
                            placeholder="Gợi ý (tùy chọn)"
                            className="px-3 py-1.5 rounded border border-slate-300 text-xs"
                          />
                          <input
                            type="text"
                            value={ex.explanation}
                            onChange={(e) =>
                              updateInline(idx, { explanation: e.target.value })
                            }
                            placeholder="Lời giải chi tiết"
                            className="px-3 py-1.5 rounded border border-slate-300 text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </AdminShell>
  );
}
