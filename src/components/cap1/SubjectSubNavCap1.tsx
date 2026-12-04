"use client";

import React from "react";
import { BookOpenText, Calculator, Languages } from "lucide-react";

export interface Cap1SubjectTab {
  code: string;
  label: string;
  colorClass: string;
  activeBorderClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const CAP1_SUBJECT_TABS: Cap1SubjectTab[] = [
  {
    code: "math",
    label: "MÔN TOÁN",
    colorClass: "text-[#0284C7]",
    activeBorderClass: "border-[#0284C7]",
    icon: Calculator,
  },
  {
    code: "vietnamese",
    label: "MÔN TIẾNG VIỆT",
    colorClass: "text-[#D97706]",
    activeBorderClass: "border-[#D97706]",
    icon: BookOpenText,
  },
  {
    code: "english",
    label: "MÔN TIẾNG ANH",
    colorClass: "text-[#7C3AED]",
    activeBorderClass: "border-[#7C3AED]",
    icon: Languages,
  },
];

export function SubjectSubNavCap1({
  activeSubject,
  onSelect,
}: {
  activeSubject: string;
  onSelect: (code: string) => void;
}) {
  return (
    <div className="bg-white border-b border-amber-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-center gap-4 sm:gap-10 overflow-x-auto">
          {CAP1_SUBJECT_TABS.map((sub) => {
            const Icon = sub.icon;
            const active = activeSubject === sub.code;
            return (
              <button
                key={sub.code}
                type="button"
                onClick={() => onSelect(sub.code)}
                className={`group flex flex-col items-center justify-center py-3 px-4 border-b-[3px] transition min-w-[115px] shrink-0 ${
                  active
                    ? `${sub.activeBorderClass} bg-amber-50/70`
                    : "border-transparent hover:bg-amber-50/40"
                }`}
              >
                <Icon
                  className={`w-6 h-6 mb-1.5 transition-transform group-hover:scale-105 ${sub.colorClass}`}
                  aria-hidden="true"
                />
                <span
                  className={`text-xs font-extrabold tracking-wide uppercase ${
                    active ? "text-slate-900" : "text-slate-600"
                  }`}
                >
                  {sub.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
