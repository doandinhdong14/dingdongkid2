"use client";

import React from "react";
import { BookOpenText, Calculator, Languages } from "lucide-react";

export interface SubjectTabItem {
  code: string;
  label: string;
  colorClass: string;
  activeBorderClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

/**
 * Extensible subject list for Subject Sub-Nav.
 * Phase 3 can append Vật lí, Hóa học, Sinh học, Lịch sử, Địa lí without layout breakage.
 */
export const CAP2_SUBJECT_TABS: SubjectTabItem[] = [
  {
    code: "math",
    label: "MÔN TOÁN",
    colorClass: "text-[#2563EB]",
    activeBorderClass: "border-[#2563EB]",
    icon: Calculator,
  },
  {
    code: "vietnamese",
    label: "MÔN NGỮ VĂN",
    colorClass: "text-[#D97706]",
    activeBorderClass: "border-[#D97706]",
    icon: BookOpenText,
  },
  {
    code: "english",
    label: "MÔN TIẾNG ANH",
    colorClass: "text-[#1E40AF]",
    activeBorderClass: "border-[#1E40AF]",
    icon: Languages,
  },
];

export function SubjectSubNav({
  activeSubject,
  onSelect,
}: {
  activeSubject: string;
  onSelect: (code: string) => void;
}) {
  return (
    <div className="bg-white border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-center gap-4 sm:gap-10 overflow-x-auto">
          {CAP2_SUBJECT_TABS.map((sub) => {
            const Icon = sub.icon;
            const active = activeSubject === sub.code;
            return (
              <button
                key={sub.code}
                type="button"
                onClick={() => onSelect(sub.code)}
                className={`group flex flex-col items-center justify-center py-3 px-4 border-b-[3px] transition min-w-[110px] shrink-0 ${
                  active
                    ? `${sub.activeBorderClass} bg-slate-50/60`
                    : "border-transparent hover:bg-slate-50"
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
