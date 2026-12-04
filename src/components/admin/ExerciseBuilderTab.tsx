"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  FileSpreadsheet,
  Gamepad2,
  Image as ImageIcon,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { MediaPickerModal } from "./MediaPickerModal";
import type {
  AdminExerciseDTO,
  DifficultyLevel,
  ExercisePayload,
  ExerciseType,
  FillInBlankPayload,
  MatchingPayload,
  MultipleChoicePayload,
  OrderingPayload,
  SingleChoicePayload,
} from "@/types/curriculum";
import { DIFFICULTY_LABELS, EXERCISE_TYPE_LABELS } from "@/types/curriculum";

interface ExerciseBuilderTabProps {
  lessonId: string;
  exercises: AdminExerciseDTO[];
  onChange: (exercises: AdminExerciseDTO[]) => void;
}

function createDefaultPayload(type: ExerciseType): ExercisePayload {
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
        answers: [{ blank_id: "blank_1", accepted_values: ["10"] }],
      };
    case "matching":
      return {
        pairs: [
          { id: "p1", left_item: "Vế trái 1", right_item: "Vế phải 1" },
          { id: "p2", left_item: "Vế trái 2", right_item: "Vế phải 2" },
        ],
      };
    case "ordering":
      return {
        items: [
          { id: "o1", text: "Bước / Từ 1" },
          { id: "o2", text: "Bước / Từ 2" },
          { id: "o3", text: "Bước / Từ 3" },
        ],
      };
  }
}

export function ExerciseBuilderTab({
  lessonId,
  exercises,
  onChange,
}: ExerciseBuilderTabProps) {
  const [newType, setNewType] = useState<ExerciseType>("single_choice");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savingAll, setSavingAll] = useState(false);
  const [dirtyIds, setDirtyIds] = useState<Record<string, boolean>>({});
  const [saveAllNotice, setSaveAllNotice] = useState("");
  const [importing, setImporting] = useState(false);

  // Media picker for exercises
  const [mediaPicker, setMediaPicker] = useState<{
    exIdx: number;
    field: "imageUrl" | "audioUrl";
  } | null>(null);

  // Quick Paste Modal
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickMode, setQuickMode] = useState<"single_choice" | "matching" | "fill_in_blank">(
    "single_choice"
  );
  const [quickText, setQuickText] = useState(
    "2 + 3 = ? | 4 | *5 | 6 | 7\n10 - 4 = ? | *6 | 5 | 7 | 8"
  );
  const [quickAdding, setQuickAdding] = useState(false);

  const handleAddExercise = async (
    type: ExerciseType = newType,
    template?: Partial<AdminExerciseDTO>
  ) => {
    const body = {
      questionType: type,
      difficulty: template?.difficulty || "easy",
      prompt: template?.prompt || { text: "Câu hỏi mới..." },
      payload: template?.payload || createDefaultPayload(type),
      hint: template?.hint || "",
      explanation: template?.explanation || "",
      audioUrl: template?.audioUrl || null,
      imageUrl: template?.imageUrl || null,
    };

    const res = await fetch(`/api/admin/lessons/${lessonId}/exercises`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (res.ok && data.exercises) {
      onChange([...exercises, ...data.exercises]);
    } else {
      alert(data.error || "Không thể thêm câu hỏi.");
    }
  };

  const handleDuplicate = async (ex: AdminExerciseDTO) => {
    await handleAddExercise(ex.questionType, {
      difficulty: ex.difficulty,
      prompt: { ...ex.prompt, text: `${ex.prompt.text} (Bản sao)` },
      payload: JSON.parse(JSON.stringify(ex.payload)),
      hint: ex.hint,
      explanation: ex.explanation,
      audioUrl: ex.audioUrl,
      imageUrl: ex.imageUrl,
    });
  };

  const updateLocal = (idx: number, patch: Partial<AdminExerciseDTO>) => {
    const next = [...exercises];
    const target = next[idx];
    next[idx] = { ...target, ...patch };
    setDirtyIds((prev) => ({ ...prev, [target.id]: true }));
    onChange(next);
  };

  const handleSaveOne = async (ex: AdminExerciseDTO, idx: number) => {
    setSavingId(ex.id);
    try {
      const res = await fetch(`/api/admin/exercises/${ex.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ex),
      });
      const data = await res.json();
      if (res.ok && data.exercise) {
        const next = [...exercises];
        next[idx] = data.exercise;
        onChange(next);
        setDirtyIds((prev) => {
          const copy = { ...prev };
          delete copy[ex.id];
          return copy;
        });
      } else {
        alert(data.error || "Lỗi lưu câu hỏi.");
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveAllDirty = async () => {
    const dirtyEntries = exercises
      .map((ex, idx) => ({ ex, idx }))
      .filter(({ ex }) => dirtyIds[ex.id]);
    const targets =
      dirtyEntries.length > 0
        ? dirtyEntries
        : exercises.map((ex, idx) => ({ ex, idx }));
    if (targets.length === 0) return;

    setSavingAll(true);
    setSaveAllNotice("");
    try {
      const updatedList = [...exercises];
      for (const { ex, idx } of targets) {
        const res = await fetch(`/api/admin/exercises/${ex.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ex),
        });
        const data = await res.json();
        if (res.ok && data.exercise) {
          updatedList[idx] = data.exercise;
        }
      }
      onChange(updatedList);
      setDirtyIds({});
      setSaveAllNotice(`Đã lưu ${targets.length} câu hỏi!`);
      setTimeout(() => setSaveAllNotice(""), 3000);
    } finally {
      setSavingAll(false);
    }
  };

  const handleDeleteOne = async (id: string) => {
    if (!confirm("Xóa câu hỏi này?")) return;
    const res = await fetch(`/api/admin/exercises/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onChange(exercises.filter((e) => e.id !== id));
      setDirtyIds((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }
  };

  const handleMove = async (from: number, to: number) => {
    if (to < 0 || to >= exercises.length) return;
    const next = [...exercises];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);

    await fetch(`/api/admin/lessons/${lessonId}/exercises/reorder`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((e) => e.id) }),
    });
  };

  const handleBulkImport = async (file: File) => {
    setImporting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/admin/lessons/${lessonId}/exercises`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.exercises) {
        onChange([...exercises, ...data.exercises]);
        alert(`Đã import thành công ${data.exercises.length} câu hỏi!`);
      } else {
        alert(data.error || "Import thất bại.");
      }
    } finally {
      setImporting(false);
    }
  };

  const handleQuickAddSubmit = async () => {
    const lines = quickText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed: Record<string, unknown>[] = [];

    if (quickMode === "single_choice") {
      for (const line of lines) {
        const parts = line.split("|").map((p) => p.trim()).filter(Boolean);
        if (parts.length < 3) continue;
        const promptText = parts[0];
        const rawOpts = parts.slice(1, 5);
        let correctId = "a";
        const options = rawOpts.map((raw, i) => {
          const id = String.fromCharCode(97 + i);
          if (raw.startsWith("*")) {
            correctId = id;
            return { id, text: raw.slice(1).trim() };
          }
          return { id, text: raw };
        });
        const explanation = parts[5] || "";
        parsed.push({
          questionType: "single_choice",
          difficulty: "easy",
          prompt: { text: promptText },
          payload: { options, correct_option_id: correctId },
          hint: "",
          explanation,
        });
      }
    } else if (quickMode === "matching") {
      const pairs = lines
        .map((line, i) => {
          const [left, right] = line.split("|").map((s) => s.trim());
          if (!left || !right) return null;
          return { id: `p-${Date.now()}-${i}`, left_item: left, right_item: right };
        })
        .filter(Boolean);
      if (pairs.length >= 2) {
        parsed.push({
          questionType: "matching",
          difficulty: "easy",
          prompt: { text: "Ghép các cặp tương ứng ở cột trái và cột phải:" },
          payload: { pairs },
          hint: "",
          explanation: "",
        });
      }
    } else if (quickMode === "fill_in_blank") {
      for (const line of lines) {
        let blankIndex = 1;
        const answers: { blank_id: string; accepted_values: string[] }[] = [];
        const template = line.replace(/\[([^\]]+)\]/g, (_, inner) => {
          const blankId = `blank_${blankIndex++}`;
          const accepted = String(inner)
            .split("/")
            .map((v) => v.trim())
            .filter(Boolean);
          answers.push({ blank_id: blankId, accepted_values: accepted });
          return `{{${blankId}}}`;
        });
        if (answers.length > 0) {
          parsed.push({
            questionType: "fill_in_blank",
            difficulty: "easy",
            prompt: { text: "Điền từ / số thích hợp vào chỗ trống:" },
            payload: { template_text: template, answers },
            hint: "",
            explanation: "",
          });
        }
      }
    }

    if (parsed.length === 0) {
      alert("Chưa nhận diện được câu hỏi hợp lệ. Kiểm tra lại cú pháp mẫu nhé!");
      return;
    }

    setQuickAdding(true);
    try {
      const res = await fetch(`/api/admin/lessons/${lessonId}/exercises`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exercises: parsed }),
      });
      const data = await res.json();
      if (res.ok && data.exercises) {
        onChange([...exercises, ...data.exercises]);
        setQuickOpen(false);
      } else {
        alert(data.error || "Không thể thêm nhanh câu hỏi.");
      }
    } finally {
      setQuickAdding(false);
    }
  };

  const dirtyCount = Object.keys(dirtyIds).length;

  return (
    <div className="space-y-5">
      {/* Action Bar: Add + Quick Add + Bulk Import + Save All */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as ExerciseType)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
          >
            {(Object.keys(EXERCISE_TYPE_LABELS) as ExerciseType[]).map((t) => (
              <option key={t} value={t}>
                {EXERCISE_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => handleAddExercise(newType)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" />
            Thêm câu hỏi
          </button>
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-extrabold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Nhập nhanh nhiều câu
          </button>
        </div>

        {/* Bulk Import CSV/Excel + Save All */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/admin/exercises/template"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            File mẫu Excel
          </a>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-bold cursor-pointer hover:bg-emerald-100">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <Upload className="w-3.5 h-3.5" />
            {importing ? "Đang import..." : "Import Excel"}
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleBulkImport(f);
              }}
            />
          </label>

          {exercises.length > 0 && (
            <button
              type="button"
              disabled={savingAll}
              onClick={handleSaveAllDirty}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                dirtyCount > 0
                  ? "bg-sky-600 hover:bg-sky-700 text-white"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-800"
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              {savingAll
                ? "Đang lưu..."
                : dirtyCount > 0
                  ? `Lưu tất cả (${dirtyCount} câu sửa)`
                  : "Lưu tất cả"}
            </button>
          )}
        </div>
      </div>

      {saveAllNotice && (
        <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
          {saveAllNotice}
        </div>
      )}

      {/* Exercise Cards */}
      {exercises.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-slate-500 text-sm">
          Chưa có câu hỏi nào. Bấm <strong>+ Thêm câu hỏi</strong>,{" "}
          <strong>Nhập nhanh nhiều câu</strong> hoặc <strong>Import Excel</strong>.
        </div>
      ) : (
        <div className="space-y-4">
          {exercises.map((ex, idx) => (
            <div
              key={ex.id}
              className={`bg-white border rounded-xl p-5 shadow-xs space-y-4 ${
                dirtyIds[ex.id] ? "border-amber-400" : "border-slate-200"
              }`}
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-slate-900 text-[#D4F638] text-xs font-bold">
                    Câu {idx + 1}
                  </span>
                  <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-bold">
                    {EXERCISE_TYPE_LABELS[ex.questionType]}
                  </span>
                  {dirtyIds[ex.id] && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                      Chưa lưu
                    </span>
                  )}
                  <select
                    value={ex.difficulty}
                    onChange={(e) =>
                      updateLocal(idx, {
                        difficulty: e.target.value as DifficultyLevel,
                      })
                    }
                    className="px-2.5 py-1 rounded border border-slate-300 text-xs font-bold bg-white"
                  >
                    {(Object.keys(DIFFICULTY_LABELS) as DifficultyLevel[]).map(
                      (d) => (
                        <option key={d} value={d}>
                          {DIFFICULTY_LABELS[d]}
                        </option>
                      )
                    )}
                  </select>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 ml-2">
                    <input
                      type="checkbox"
                      checked={ex.gameCompatible}
                      onChange={(e) =>
                        updateLocal(idx, { gameCompatible: e.target.checked })
                      }
                    />
                    <Gamepad2 className="w-3.5 h-3.5 text-emerald-600" />
                    Game-Ready
                  </label>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, idx - 1)}
                    className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === exercises.length - 1}
                    onClick={() => handleMove(idx, idx + 1)}
                    className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(ex)}
                    title="Nhân bản câu hỏi"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-300 text-xs font-bold hover:bg-slate-50"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Nhân bản
                  </button>
                  <button
                    type="button"
                    disabled={savingId === ex.id}
                    onClick={() => handleSaveOne(ex, idx)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-sky-600 text-white text-xs font-bold hover:bg-sky-700"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingId === ex.id ? "Đang lưu..." : "Lưu câu"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteOne(ex.id)}
                    className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Prompt + Optional Media */}
              <div className="space-y-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Đề bài câu hỏi (hỗ trợ LaTeX $...$):
                  </label>
                  <textarea
                    rows={2}
                    value={ex.prompt.text}
                    onChange={(e) =>
                      updateLocal(idx, {
                        prompt: { ...ex.prompt, text: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <ImageIcon className="w-4 h-4 text-slate-500 shrink-0" />
                    <input
                      type="text"
                      value={ex.imageUrl || ""}
                      onChange={(e) =>
                        updateLocal(idx, { imageUrl: e.target.value || null })
                      }
                      placeholder="URL ảnh minh họa (tùy chọn)..."
                      className="flex-1 bg-transparent text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setMediaPicker({ exIdx: idx, field: "imageUrl" })}
                      className="text-[11px] font-bold text-sky-700 hover:underline shrink-0"
                    >
                      Chọn ảnh
                    </button>
                  </div>

                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <Volume2 className="w-4 h-4 text-slate-500 shrink-0" />
                    <input
                      type="text"
                      value={ex.audioUrl || ""}
                      onChange={(e) =>
                        updateLocal(idx, { audioUrl: e.target.value || null })
                      }
                      placeholder="URL audio đọc mẫu (tùy chọn)..."
                      className="flex-1 bg-transparent text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setMediaPicker({ exIdx: idx, field: "audioUrl" })}
                      className="text-[11px] font-bold text-sky-700 hover:underline shrink-0"
                    >
                      Chọn / Ghi âm
                    </button>
                  </div>
                </div>
              </div>

              {/* Dynamic Payload Builder */}
              {(ex.questionType === "single_choice" ||
                ex.questionType === "multiple_choice") && (() => {
                const isSingle = ex.questionType === "single_choice";
                const payload = ex.payload as
                  | SingleChoicePayload
                  | MultipleChoicePayload;
                const options = payload.options ?? [];

                return (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-600">
                      Các phương án (tích chọn đáp án đúng):
                    </div>
                    {options.map((opt, optIdx) => {
                      const isCorrect = isSingle
                        ? (payload as SingleChoicePayload).correct_option_id ===
                          opt.id
                        : (
                            (payload as MultipleChoicePayload)
                              .correct_option_ids ?? []
                          ).includes(opt.id);

                      return (
                        <div key={opt.id} className="flex items-center gap-2">
                          <input
                            type={isSingle ? "radio" : "checkbox"}
                            name={`correct-${ex.id}`}
                            checked={isCorrect}
                            onChange={() => {
                              if (isSingle) {
                                updateLocal(idx, {
                                  payload: {
                                    ...payload,
                                    correct_option_id: opt.id,
                                  },
                                });
                              } else {
                                const prev =
                                  (payload as MultipleChoicePayload)
                                    .correct_option_ids ?? [];
                                const next = prev.includes(opt.id)
                                  ? prev.filter((id) => id !== opt.id)
                                  : [...prev, opt.id];
                                updateLocal(idx, {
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
                              const nextOpts = [...options];
                              nextOpts[optIdx] = {
                                ...opt,
                                text: e.target.value,
                              };
                              updateLocal(idx, {
                                payload: { ...payload, options: nextOpts },
                              });
                            }}
                            className="flex-1 px-3 py-1.5 rounded border border-slate-300 text-sm"
                          />
                          {options.length > 2 && (
                            <button
                              type="button"
                              onClick={() => {
                                const nextOpts = options.filter((_, i) => i !== optIdx);
                                updateLocal(idx, {
                                  payload: { ...payload, options: nextOpts },
                                });
                              }}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        const newId = `opt-${Date.now().toString(36)}`;
                        updateLocal(idx, {
                          payload: {
                            ...payload,
                            options: [...options, { id: newId, text: "Phương án mới" }],
                          },
                        });
                      }}
                      className="text-xs font-bold text-sky-700 hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Thêm phương án
                    </button>
                  </div>
                );
              })()}

              {ex.questionType === "fill_in_blank" && (() => {
                const payload = ex.payload as FillInBlankPayload;
                const answers = payload.answers ?? [];
                return (
                  <div className="space-y-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Mẫu câu chứa chỗ trống (dùng <code>{"{{blank_1}}"}</code>, <code>{"{{blank_2}}"}</code>...):
                      </label>
                      <input
                        type="text"
                        value={payload.template_text || ""}
                        onChange={(e) => {
                          const text = e.target.value;
                          const matches = [...text.matchAll(/\{\{(blank_\d+)\}\}/g)].map(
                            (m) => m[1]
                          );
                          const existingMap = new Map(
                            answers.map((a) => [a.blank_id, a])
                          );
                          const nextAnswers = (matches.length ? matches : ["blank_1"]).map(
                            (id) =>
                              existingMap.get(id) ?? {
                                blank_id: id,
                                accepted_values: [""],
                              }
                          );
                          updateLocal(idx, {
                            payload: {
                              template_text: text,
                              answers: nextAnswers,
                            },
                          });
                        }}
                        className="w-full px-3 py-2 rounded border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    {answers.map((ans, aIdx) => (
                      <div key={ans.blank_id} className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold w-24">
                          {ans.blank_id}:
                        </span>
                        <input
                          type="text"
                          value={(ans.accepted_values ?? []).join(" | ")}
                          onChange={(e) => {
                            const nextAns = [...answers];
                            nextAns[aIdx] = {
                              ...ans,
                              accepted_values: e.target.value
                                .split("|")
                                .map((s) => s.trim()),
                            };
                            updateLocal(idx, {
                              payload: { ...payload, answers: nextAns },
                            });
                          }}
                          placeholder="Các đáp án đúng cách nhau bởi dấu |"
                          className="flex-1 px-3 py-1.5 rounded border border-slate-300 text-sm bg-white"
                        />
                      </div>
                    ))}
                  </div>
                );
              })()}

              {ex.questionType === "matching" && (() => {
                const payload = ex.payload as MatchingPayload;
                const pairs = payload.pairs ?? [];
                return (
                  <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div className="text-xs font-bold text-slate-600">
                      Danh sách các cặp ghép đúng (Vế trái ↔ Vế phải):
                    </div>
                    {pairs.map((p, pIdx) => (
                      <div key={p.id} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={p.left_item}
                          onChange={(e) => {
                            const next = [...pairs];
                            next[pIdx] = { ...p, left_item: e.target.value };
                            updateLocal(idx, { payload: { pairs: next } });
                          }}
                          className="flex-1 px-3 py-1.5 rounded border border-slate-300 text-sm bg-white"
                        />
                        <span className="text-xs font-bold text-slate-400">↔</span>
                        <input
                          type="text"
                          value={p.right_item}
                          onChange={(e) => {
                            const next = [...pairs];
                            next[pIdx] = { ...p, right_item: e.target.value };
                            updateLocal(idx, { payload: { pairs: next } });
                          }}
                          className="flex-1 px-3 py-1.5 rounded border border-slate-300 text-sm bg-white"
                        />
                        {pairs.length > 2 && (
                          <button
                            type="button"
                            onClick={() => {
                              updateLocal(idx, {
                                payload: { pairs: pairs.filter((_, i) => i !== pIdx) },
                              });
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateLocal(idx, {
                          payload: {
                            pairs: [
                              ...pairs,
                              {
                                id: `p-${Date.now()}`,
                                left_item: "",
                                right_item: "",
                              },
                            ],
                          },
                        })
                      }
                      className="text-xs font-bold text-sky-700 hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Thêm cặp
                    </button>
                  </div>
                );
              })()}

              {ex.questionType === "ordering" && (() => {
                const payload = ex.payload as OrderingPayload;
                const items = payload.items ?? [];
                return (
                  <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div className="text-xs font-bold text-slate-600">
                      Nhập các phần tử theo ĐÚNG THỨ TỰ CHUẨN (hệ thống tự xáo trộn khi hiển thị cho học sinh):
                    </div>
                    {items.map((it, itIdx) => (
                      <div key={it.id} className="flex items-center gap-2">
                        <span className="text-xs font-bold w-6 text-slate-500">
                          {itIdx + 1}.
                        </span>
                        <input
                          type="text"
                          value={it.text}
                          onChange={(e) => {
                            const next = [...items];
                            next[itIdx] = { ...it, text: e.target.value };
                            updateLocal(idx, { payload: { items: next } });
                          }}
                          className="flex-1 px-3 py-1.5 rounded border border-slate-300 text-sm bg-white"
                        />
                        {items.length > 2 && (
                          <button
                            type="button"
                            onClick={() => {
                              updateLocal(idx, {
                                payload: { items: items.filter((_, i) => i !== itIdx) },
                              });
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateLocal(idx, {
                          payload: {
                            items: [
                              ...items,
                              { id: `o-${Date.now()}`, text: "" },
                            ],
                          },
                        })
                      }
                      className="text-xs font-bold text-sky-700 hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Thêm thẻ
                    </button>
                  </div>
                );
              })()}

              {/* Hint & Explanation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Gợi ý (Hint)
                  </label>
                  <input
                    type="text"
                    value={ex.hint}
                    onChange={(e) => updateLocal(idx, { hint: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Lời giải chi tiết (Explanation)
                  </label>
                  <input
                    type="text"
                    value={ex.explanation}
                    onChange={(e) =>
                      updateLocal(idx, { explanation: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Paste Modal */}
      {quickOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Nhập nhanh nhiều câu hỏi từ văn bản
                </h3>
                <p className="text-xs text-slate-500">
                  Gõ hoặc dán mỗi dòng 1 câu, hệ thống tự tách thành bài tập tương tác & game.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuickOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                {
                  id: "single_choice" as const,
                  label: "Trắc nghiệm 1 đáp án",
                  sample: "2 + 3 = ? | 4 | *5 | 6 | 7\n10 - 4 = ? | *6 | 5 | 7 | 8",
                },
                {
                  id: "matching" as const,
                  label: "Ghép cặp",
                  sample: "Red | Màu đỏ\nBlue | Màu xanh dương\nYellow | Màu vàng",
                },
                {
                  id: "fill_in_blank" as const,
                  label: "Điền vào chỗ trống",
                  sample: "3 × 4 = [12]\nMỗi tuần lễ có [7] ngày.",
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setQuickMode(m.id);
                    setQuickText(m.sample);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    quickMode === m.id
                      ? "bg-slate-900 text-[#D4F638] border-slate-900"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950">
              {quickMode === "single_choice" && (
                <span>
                  <strong>Cú pháp:</strong>{" "}
                  <code>Câu hỏi | Đáp án A | *Đáp án đúng | Đáp án C | Đáp án D | Lời giải (tùy chọn)</code>{" "}
                  (thêm dấu <code>*</code> trước đáp án đúng).
                </span>
              )}
              {quickMode === "matching" && (
                <span>
                  <strong>Cú pháp:</strong> Mỗi dòng 1 cặp <code>Vế trái | Vế phải</code> (ít nhất 2 dòng sẽ tạo 1 câu Ghép cặp).
                </span>
              )}
              {quickMode === "fill_in_blank" && (
                <span>
                  <strong>Cú pháp:</strong> Đặt đáp án cần điền trong ngoặc vuông <code>[...]</code>. VD: <code>5 + [3] = 8</code>.
                </span>
              )}
            </div>

            <textarea
              rows={6}
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setQuickOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={quickAdding}
                onClick={handleQuickAddSubmit}
                className="px-5 py-2 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold"
              >
                {quickAdding ? "Đang tạo..." : "Thêm vào bài học"}
              </button>
            </div>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(mediaPicker)}
        filterType={mediaPicker?.field === "audioUrl" ? "audio" : "image"}
        onClose={() => setMediaPicker(null)}
        onSelect={(url) => {
          if (!mediaPicker) return;
          updateLocal(mediaPicker.exIdx, { [mediaPicker.field]: url });
        }}
      />
    </div>
  );
}
