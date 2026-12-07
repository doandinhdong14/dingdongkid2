"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  GripVertical,
  HelpCircle,
  Link2,
  Volume2,
  XCircle,
} from "lucide-react";
import { MathRichText } from "./MathRichText";
import type {
  ChoiceOption,
  EducationLevel,
  GradedQuestionResult,
  StudentAnswerValue,
  StudentExerciseDTO,
} from "@/types/curriculum";
import { DIFFICULTY_LABELS, EXERCISE_TYPE_LABELS } from "@/types/curriculum";

interface ExerciseInteractiveProps {
  exercise: StudentExerciseDTO;
  index: number;
  level: EducationLevel;
  value: StudentAnswerValue | undefined;
  onChange: (val: StudentAnswerValue) => void;
  gradedResult?: GradedQuestionResult | null;
  disabled?: boolean;
}

const MATCH_COLORS = [
  "bg-sky-100 border-sky-400 text-sky-900",
  "bg-amber-100 border-amber-400 text-amber-900",
  "bg-emerald-100 border-emerald-400 text-emerald-900",
  "bg-violet-100 border-violet-400 text-violet-900",
  "bg-rose-100 border-rose-400 text-rose-900",
];

export function ExerciseInteractive({
  exercise,
  index,
  level,
  value,
  onChange,
  gradedResult,
  disabled = false,
}: ExerciseInteractiveProps) {
  const [showHint, setShowHint] = useState(false);
  const [selectedLeftMatch, setSelectedLeftMatch] = useState<string | null>(null);
  const isPrimary = level === "primary";

  const difficultyBadge =
    exercise.difficulty === "easy"
      ? "bg-emerald-100 text-emerald-800"
      : exercise.difficulty === "medium"
        ? "bg-amber-100 text-amber-800"
        : "bg-rose-100 text-rose-800";

  const radiusClass = isPrimary ? "rounded-2xl" : "rounded-lg";

  // Helper for Ordering initial state
  const orderingItems =
    exercise.questionType === "ordering"
      ? ((exercise.payload.items as { id: string; text: string }[]) ?? [])
      : [];
  const currentOrderedIds =
    value && "orderedIds" in value
      ? value.orderedIds
      : orderingItems.map((it) => it.id);

  const moveOrderingItem = (fromIdx: number, toIdx: number) => {
    if (disabled || toIdx < 0 || toIdx >= currentOrderedIds.length) return;
    const next = [...currentOrderedIds];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onChange({ orderedIds: next });
  };

  return (
    <div
      className={`ddk-card p-5 md:p-6 transition-all ${
        gradedResult
          ? gradedResult.isCorrect
            ? "border-emerald-400 bg-emerald-50/30"
            : "border-rose-400 bg-rose-50/30"
          : ""
      }`}
    >
      {/* Question Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 text-xs font-extrabold ${
              isPrimary
                ? "rounded-full bg-amber-400 text-white"
                : "rounded-md bg-slate-900 text-[#D4F638]"
            }`}
          >
            {isPrimary ? `${index + 1}` : `Câu ${index + 1}`}
          </span>
          {!isPrimary && (
            <>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded bg-slate-100 text-slate-700">
                {EXERCISE_TYPE_LABELS[exercise.questionType]}
              </span>
              <span
                className={`px-2.5 py-0.5 text-xs font-semibold rounded ${difficultyBadge}`}
              >
                {DIFFICULTY_LABELS[exercise.difficulty]}
              </span>
            </>
          )}
        </div>

        {exercise.hint && (
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            aria-label="Gợi ý"
            className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold border transition ${
              isPrimary ? "rounded-full" : "rounded-md"
            } bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100`}
          >
            <HelpCircle className="w-4 h-4" />
            {!isPrimary && (showHint ? "Ẩn gợi ý" : "Xem gợi ý")}
          </button>
        )}
      </div>

      {/* Prompt */}
      <div className="mb-4">
        {exercise.imageUrl && isPrimary && (
          <img
            src={exercise.imageUrl}
            alt="Minh họa câu hỏi"
            className="mb-3 mx-auto max-h-56 object-contain border-2 bg-white p-2 rounded-2xl border-amber-200"
          />
        )}
        {exercise.prompt.passage && (
          <div
            className={`mb-3 p-4 border bg-slate-50 text-slate-700 ${radiusClass} border-slate-200`}
          >
            <MathRichText content={exercise.prompt.passage} />
          </div>
        )}
        <MathRichText
          content={exercise.prompt.html || exercise.prompt.text}
          isHtml={Boolean(exercise.prompt.html)}
          className={`font-bold ${isPrimary ? "text-2xl text-slate-900" : "text-base md:text-lg"}`}
        />
        {exercise.imageUrl && !isPrimary && (
          <img
            src={exercise.imageUrl}
            alt="Minh họa câu hỏi"
            className={`mt-3 max-h-56 object-contain border bg-white p-2 ${radiusClass} border-slate-200`}
          />
        )}
        {exercise.audioUrl && (
          <div className="mt-3 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-sky-600" />
            <audio controls src={exercise.audioUrl} className="h-9" />
          </div>
        )}
      </div>

      {showHint && exercise.hint && (
        <div
          className={`mb-4 p-3 border bg-amber-50/90 border-amber-200 text-sm text-amber-900 ${radiusClass}`}
        >
          <strong>Gợi ý:</strong> <MathRichText content={exercise.hint} />
        </div>
      )}

      {/* Interactive Input by Question Type */}
      {exercise.questionType === "single_choice" && (() => {
        const options = (exercise.payload.options as ChoiceOption[]) ?? [];
        const selected = value && "optionId" in value ? value.optionId : "";
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {options.map((opt, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isSelected = selected === opt.id;
              const isCorrectOpt =
                gradedResult && gradedResult.correctAnswer === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange({ optionId: opt.id })}
                  className={`flex items-center gap-3 p-3.5 text-left border-2 transition ${radiusClass} ${
                    isCorrectOpt
                      ? "border-emerald-500 bg-emerald-50"
                      : isSelected && gradedResult && !gradedResult.isCorrect
                        ? "border-rose-500 bg-rose-50"
                        : isSelected
                          ? isPrimary
                            ? "border-amber-500 bg-amber-50 shadow-sm"
                            : "border-slate-900 bg-lime-100/70"
                          : "border-slate-200 bg-white hover:border-slate-400"
                  }`}
                >
                  <span
                    className={`w-8 h-8 shrink-0 flex items-center justify-center font-bold text-sm ${
                      isPrimary ? "rounded-full" : "rounded-md"
                    } ${
                      isSelected
                        ? isPrimary
                          ? "bg-amber-500 text-white"
                          : "bg-slate-900 text-[#D4F638]"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {letter}
                  </span>
                  <div className="flex-1">
                    <MathRichText content={opt.text} />
                    {opt.image_url && (
                      <img
                        src={opt.image_url}
                        alt={opt.text}
                        className="mt-2 max-h-24 object-contain"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        );
      })()}

      {exercise.questionType === "multiple_choice" && (() => {
        const options = (exercise.payload.options as ChoiceOption[]) ?? [];
        const selectedIds =
          value && "optionIds" in value ? value.optionIds : [];
        const correctIds = Array.isArray(gradedResult?.correctAnswer)
          ? (gradedResult?.correctAnswer as string[])
          : [];

        const toggle = (optId: string) => {
          if (disabled) return;
          const next = selectedIds.includes(optId)
            ? selectedIds.filter((id) => id !== optId)
            : [...selectedIds, optId];
          onChange({ optionIds: next });
        };

        return (
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-slate-500">
              (Có thể chọn nhiều đáp án đúng)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {options.map((opt) => {
                const isSelected = selectedIds.includes(opt.id);
                const isCorrectOpt = correctIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => toggle(opt.id)}
                    className={`flex items-center gap-3 p-3.5 text-left border-2 transition ${radiusClass} ${
                      gradedResult && isCorrectOpt
                        ? "border-emerald-500 bg-emerald-50"
                        : isSelected
                          ? isPrimary
                            ? "border-amber-500 bg-amber-50"
                            : "border-slate-900 bg-lime-100/70"
                          : "border-slate-200 bg-white hover:border-slate-400"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 shrink-0 flex items-center justify-center rounded border-2 ${
                        isSelected
                          ? isPrimary
                            ? "bg-amber-500 border-amber-500 text-white"
                            : "bg-slate-900 border-slate-900 text-[#D4F638]"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {isSelected && <Check className="w-4 h-4" />}
                    </span>
                    <MathRichText content={opt.text} className="flex-1" />
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {exercise.questionType === "fill_in_blank" && (() => {
        const template = String(exercise.payload.template_text || "");
        const blanks = value && "blanks" in value ? value.blanks : {};
        const parts = template.split(/(\{\{blank_\d+\}\})/g);

        return (
          <div
            className={`p-4 border bg-slate-50/70 border-slate-200 leading-loose ${radiusClass}`}
          >
            {parts.map((part, i) => {
              const match = part.match(/^\{\{(blank_\d+)\}\}$/);
              if (!match) {
                return (
                  <span key={i} className="inline">
                    <MathRichText content={part} className="inline [&>p]:inline" />
                  </span>
                );
              }
              const blankId = match[1];
              return (
                <input
                  key={blankId}
                  type="text"
                  disabled={disabled}
                  value={blanks[blankId] || ""}
                  onChange={(e) =>
                    onChange({
                      blanks: { ...blanks, [blankId]: e.target.value },
                    })
                  }
                  placeholder="Nhập đáp án..."
                  className={`mx-1.5 px-3 py-1 w-32 sm:w-40 border-2 bg-white text-center font-bold focus:outline-none ${
                    isPrimary
                      ? "rounded-xl border-amber-400 focus:border-sky-500"
                      : "rounded-md border-slate-400 focus:border-slate-900"
                  }`}
                />
              );
            })}
          </div>
        );
      })()}

      {exercise.questionType === "matching" && (() => {
        const leftItems =
          (exercise.payload.left_items as { id: string; text: string }[]) ?? [];
        const rightItems =
          (exercise.payload.right_items as { id: string; text: string }[]) ?? [];
        const matches = value && "matches" in value ? value.matches : {};

        const getPairColorIndex = (leftId: string) =>
          leftItems.findIndex((item) => item.id === leftId) % MATCH_COLORS.length;

        const handleRightClick = (rightId: string) => {
          if (disabled || !selectedLeftMatch) return;
          const next = { ...matches };
          // Remove any existing link pointing to this rightId
          for (const k of Object.keys(next)) {
            if (next[k] === rightId) delete next[k];
          }
          next[selectedLeftMatch] = rightId;
          onChange({ matches: next });
          setSelectedLeftMatch(null);
        };

        return (
          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Link2 className="w-4 h-4" />
              Bấm chọn 1 thẻ bên trái rồi bấm chọn thẻ tương ứng bên phải để ghép cặp.
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                {leftItems.map((left, idx) => {
                  const isActive = selectedLeftMatch === left.id;
                  const pairedRightId = matches[left.id];
                  const colorCls = pairedRightId
                    ? MATCH_COLORS[idx % MATCH_COLORS.length]
                    : isActive
                      ? "border-sky-500 bg-sky-50 ring-2 ring-sky-300"
                      : "border-slate-200 bg-white hover:border-slate-400";
                  return (
                    <button
                      key={left.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedLeftMatch(left.id)}
                      className={`w-full flex items-center justify-between p-3 border-2 text-left transition ${radiusClass} ${colorCls}`}
                    >
                      <span className="font-semibold">
                        <span className="mr-2 opacity-60">{idx + 1}.</span>
                        <MathRichText content={left.text} className="inline [&>p]:inline" />
                      </span>
                      {pairedRightId && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-white/80">
                          Đã nối #{idx + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                {rightItems.map((right) => {
                  const linkedLeftId = Object.keys(matches).find(
                    (k) => matches[k] === right.id
                  );
                  const linkedIdx = linkedLeftId
                    ? leftItems.findIndex((l) => l.id === linkedLeftId)
                    : -1;
                  const colorCls = linkedLeftId
                    ? MATCH_COLORS[getPairColorIndex(linkedLeftId)]
                    : selectedLeftMatch
                      ? "border-dashed border-sky-400 bg-sky-50/40 hover:bg-sky-50"
                      : "border-slate-200 bg-white";
                  return (
                    <button
                      key={right.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleRightClick(right.id)}
                      className={`w-full flex items-center justify-between p-3 border-2 text-left transition ${radiusClass} ${colorCls}`}
                    >
                      <MathRichText content={right.text} className="inline [&>p]:inline font-medium" />
                      {linkedIdx >= 0 && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-white/80">
                          Cặp #{linkedIdx + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {exercise.questionType === "ordering" && (() => {
        const itemMap = new Map(orderingItems.map((it) => [it.id, it]));
        return (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-500">
              Dùng nút mũi tên để sắp xếp các thẻ theo thứ tự đúng (từ trên xuống dưới):
            </div>
            <div className="space-y-2">
              {currentOrderedIds.map((id, idx) => {
                const item = itemMap.get(id);
                if (!item) return null;
                return (
                  <div
                    key={id}
                    className={`flex items-center justify-between gap-3 p-3 border-2 bg-white border-slate-200 ${radiusClass}`}
                  >
                    <div className="flex items-center gap-3">
                      <GripVertical className="w-4 h-4 text-slate-400" />
                      <span
                        className={`w-7 h-7 flex items-center justify-center text-xs font-bold ${
                          isPrimary
                            ? "rounded-full bg-amber-100 text-amber-800"
                            : "rounded bg-slate-100 text-slate-700"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <MathRichText content={item.text} className="font-semibold [&>p]:mb-0" />
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={disabled || idx === 0}
                        onClick={() => moveOrderingItem(idx, idx - 1)}
                        className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30"
                        title="Đưa lên"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={disabled || idx === currentOrderedIds.length - 1}
                        onClick={() => moveOrderingItem(idx, idx + 1)}
                        className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30"
                        title="Đưa xuống"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Graded Feedback & Explanation */}
      {gradedResult && (
        <div
          className={`mt-4 p-4 border ${radiusClass} ${
            gradedResult.isCorrect
              ? "bg-emerald-50 border-emerald-300 text-emerald-900"
              : "bg-rose-50 border-rose-300 text-rose-900"
          }`}
        >
          <div className="flex items-center gap-2 font-bold mb-1">
            {gradedResult.isCorrect ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Chính xác! Tuyệt vời!</span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-rose-600" />
                <span>Chưa đúng rồi, xem lời giải nhé:</span>
              </>
            )}
          </div>
          {gradedResult.explanation && (
            <div className="text-sm mt-1">
              <strong>Lời giải chi tiết:</strong>{" "}
              <MathRichText content={gradedResult.explanation} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
