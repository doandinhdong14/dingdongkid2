"use client";

import React from "react";
import { Check, FileText, Pencil } from "lucide-react";

/**
 * Gray document icon with green checkmark (if completed) or pencil badge (if not yet done).
 */
export function StatusDocIcon({ completed }: { completed: boolean }) {
  return (
    <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
      <FileText className="w-8 h-8 text-slate-400 stroke-[1.6]" />
      {completed ? (
        <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#52B800] text-white flex items-center justify-center ring-2 ring-white">
          <Check className="w-2.5 h-2.5 stroke-[3]" />
        </span>
      ) : (
        <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-slate-500 text-white flex items-center justify-center ring-2 ring-white">
          <Pencil className="w-2.5 h-2.5" />
        </span>
      )}
    </div>
  );
}
