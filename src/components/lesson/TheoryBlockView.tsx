"use client";

import React from "react";
import {
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Target,
  Volume2,
} from "lucide-react";
import { MathFormula, MathRichText } from "./MathRichText";
import type {
  ConceptContent,
  EducationLevel,
  ObjectiveContent,
  RuleCalloutContent,
  SummaryContent,
  TheoryBlockDTO,
  WorkedExampleContent,
} from "@/types/curriculum";
import { BLOCK_TYPE_LABELS } from "@/types/curriculum";

export function TheoryBlockView({
  block,
  level,
  index,
}: {
  block: TheoryBlockDTO;
  level: EducationLevel;
  index: number;
}) {
  const isPrimary = level === "primary";

  const badgeStyles: Record<string, string> = {
    objective: isPrimary
      ? "bg-sky-100 text-sky-800 border-sky-300"
      : "bg-slate-100 text-slate-800 border-slate-300",
    concept: isPrimary
      ? "bg-amber-100 text-amber-900 border-amber-300"
      : "bg-blue-50 text-blue-900 border-blue-200",
    rule_callout: isPrimary
      ? "bg-emerald-100 text-emerald-900 border-emerald-300"
      : "bg-lime-100 text-slate-900 border-lime-400",
    worked_example: isPrimary
      ? "bg-violet-100 text-violet-900 border-violet-300"
      : "bg-indigo-50 text-indigo-900 border-indigo-200",
    summary: isPrimary
      ? "bg-rose-100 text-rose-900 border-rose-300"
      : "bg-slate-900 text-[#D4F638] border-slate-900",
  };

  const renderIcon = () => {
    switch (block.blockType) {
      case "objective":
        return <Target className="w-5 h-5" />;
      case "concept":
        return <BookOpen className="w-5 h-5" />;
      case "rule_callout":
        return <Sparkles className="w-5 h-5" />;
      case "worked_example":
        return <Lightbulb className="w-5 h-5" />;
      case "summary":
        return <CheckCircle2 className="w-5 h-5" />;
    }
  };

  return (
    <div
      id={`theory-block-${block.id || index}`}
      className={`ddk-card p-6 md:p-7 transition-all ${
        block.blockType === "rule_callout"
          ? isPrimary
            ? "bg-gradient-to-br from-emerald-50 to-amber-50 border-emerald-300"
            : "bg-lime-50/60 border-lime-400"
          : ""
      }`}
    >
      {!isPrimary && (
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold border rounded-md ${
              badgeStyles[block.blockType] || badgeStyles.concept
            }`}
          >
            {renderIcon()}
            {BLOCK_TYPE_LABELS[block.blockType]}
          </span>
          <span className="text-xs font-semibold text-slate-400">
            Phần {index + 1}
          </span>
        </div>
      )}

      <h3
        className={`ddk-heading font-extrabold mb-4 ${
          isPrimary ? "text-2xl sm:text-3xl text-slate-900 flex items-center gap-2.5" : "text-xl text-slate-900"
        }`}
      >
        {isPrimary && (
          <span
            className={`w-10 h-10 rounded-2xl inline-flex items-center justify-center shrink-0 border ${
              badgeStyles[block.blockType] || badgeStyles.concept
            }`}
          >
            {renderIcon()}
          </span>
        )}
        <span>{block.title}</span>
      </h3>

      {block.blockType === "objective" && (
        <ul className="space-y-3">
          {((block.content as ObjectiveContent).items ?? []).map((item, i) => (
            <li
              key={i}
              className={`flex items-start gap-3 p-3 ${
                isPrimary
                  ? "bg-sky-50/80 rounded-2xl border border-sky-100"
                  : "bg-slate-50 rounded-lg border border-slate-200"
              }`}
            >
              <CheckCircle2
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  isPrimary ? "text-sky-500" : "text-emerald-600"
                }`}
              />
              <MathRichText content={item} className="flex-1" />
            </li>
          ))}
        </ul>
      )}

      {block.blockType === "concept" && (() => {
        const c = block.content as ConceptContent;
        return (
          <div className="space-y-4">
            {c.image_url && (
              <figure
                className={`overflow-hidden border bg-white p-3 ${
                  isPrimary ? "rounded-3xl border-2 border-amber-200" : "mt-4 rounded-lg border-slate-200"
                }`}
              >
                <img
                  src={c.image_url}
                  alt={c.caption || block.title}
                  className={`mx-auto object-contain ${isPrimary ? "max-h-80 w-full" : "max-h-72"}`}
                />
                {c.caption && !isPrimary && (
                  <figcaption className="mt-2 text-center text-sm text-slate-500">
                    {c.caption}
                  </figcaption>
                )}
              </figure>
            )}
            {c.audio_url && (
              <div
                className={`flex flex-wrap items-center gap-3 p-3 border ${
                  isPrimary
                    ? "bg-amber-50 border-amber-200 rounded-2xl"
                    : "bg-slate-50 border-slate-200 rounded-lg"
                }`}
              >
                <span className="inline-flex items-center gap-2 text-sm font-bold text-amber-800">
                  <Volume2 className="w-5 h-5" />
                  {!isPrimary && "Nghe đọc mẫu:"}
                </span>
                <audio controls src={c.audio_url} className="h-9 max-w-full" />
              </div>
            )}
            {c.html && <MathRichText content={c.html} isHtml className={isPrimary ? "text-xl font-bold text-slate-800" : ""} />}
          </div>
        );
      })()}

      {block.blockType === "rule_callout" && (() => {
        const c = block.content as RuleCalloutContent;
        return (
          <div className="space-y-3">
            {c.label && (
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                {c.label}
              </div>
            )}
            {c.formula && (
              <div
                className={`p-4 text-center bg-white border ${
                  isPrimary
                    ? "rounded-2xl border-emerald-200 text-xl"
                    : "rounded-lg border-slate-200 text-lg"
                }`}
              >
                <MathFormula formula={c.formula} displayMode />
              </div>
            )}
            <MathRichText content={c.html || ""} isHtml />
          </div>
        );
      })()}

      {block.blockType === "worked_example" && (() => {
        const c = block.content as WorkedExampleContent;
        return (
          <div className="space-y-4">
            {c.problem && (
              <div
                className={`p-4 border ${
                  isPrimary
                    ? "bg-violet-50/70 border-violet-200 rounded-2xl text-xl"
                    : "bg-slate-50 border-slate-200 rounded-lg"
                }`}
              >
                {!isPrimary && (
                  <div className="text-xs font-bold uppercase tracking-wider text-violet-700 mb-1">
                    Đề bài ví dụ
                  </div>
                )}
                <MathRichText content={c.problem} className="font-bold" />
              </div>
            )}

            {c.steps && (
              <div
                className={`p-4 border ${
                  isPrimary
                    ? "bg-white border-amber-200 rounded-2xl text-xl"
                    : "bg-white border-slate-200 rounded-lg"
                }`}
              >
                {!isPrimary && (
                  <div className="text-xs font-bold uppercase tracking-wider text-sky-700 mb-1">
                    Các bước giải / Phân tích
                  </div>
                )}
                <MathRichText content={c.steps} />
              </div>
            )}

            {c.result && (
              <div
                className={`p-4 border ${
                  isPrimary
                    ? "bg-emerald-50 border-emerald-300 rounded-2xl text-xl"
                    : "bg-lime-50 border-lime-400 rounded-lg"
                }`}
              >
                {!isPrimary && (
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                    Kết quả
                  </div>
                )}
                <MathRichText content={c.result} className="font-extrabold text-emerald-900" />
              </div>
            )}
          </div>
        );
      })()}

      {block.blockType === "summary" && (
        <ul className="space-y-2.5">
          {((block.content as SummaryContent).items ?? []).map((item, i) => (
            <li
              key={i}
              className={`flex items-start gap-3 p-3 ${
                isPrimary
                  ? "bg-rose-50/70 rounded-2xl border border-rose-100"
                  : "bg-slate-50 rounded-lg border border-slate-200"
              }`}
            >
              <span
                className={`w-6 h-6 shrink-0 flex items-center justify-center text-xs font-bold ${
                  isPrimary
                    ? "rounded-full bg-rose-500 text-white"
                    : "rounded bg-slate-900 text-[#D4F638]"
                }`}
              >
                {i + 1}
              </span>
              <MathRichText content={item} className="flex-1" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
