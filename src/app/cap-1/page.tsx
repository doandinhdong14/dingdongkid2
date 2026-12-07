"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useCap1 } from "@/components/cap1/Cap1Context";
import { GradeIllustration } from "@/components/cap1/Cap1Illustrations";
import { playChime } from "@/lib/sound";

const GRADES = [
  {
    grade: 1,
    bg: "from-amber-50 to-orange-100/70",
    border: "border-amber-300 hover:border-amber-500",
    shadow: "shadow-[0_6px_0_#f59e0b]",
    pill: "bg-amber-400 text-white",
  },
  {
    grade: 2,
    bg: "from-sky-50 to-cyan-100/70",
    border: "border-sky-300 hover:border-sky-500",
    shadow: "shadow-[0_6px_0_#0ea5e9]",
    pill: "bg-sky-500 text-white",
  },
  {
    grade: 3,
    bg: "from-emerald-50 to-lime-100/70",
    border: "border-emerald-300 hover:border-emerald-500",
    shadow: "shadow-[0_6px_0_#10b981]",
    pill: "bg-emerald-500 text-white",
  },
  {
    grade: 4,
    bg: "from-violet-50 to-fuchsia-100/70",
    border: "border-violet-300 hover:border-violet-500",
    shadow: "shadow-[0_6px_0_#8b5cf6]",
    pill: "bg-violet-500 text-white",
  },
  {
    grade: 5,
    bg: "from-rose-50 to-amber-100/70",
    border: "border-rose-300 hover:border-rose-500",
    shadow: "shadow-[0_6px_0_#f43f5e]",
    pill: "bg-rose-500 text-white",
  },
];

export default function Cap1HomePage() {
  const router = useRouter();
  const { grade: currentGrade, setGrade } = useCap1();

  const handleSelectGrade = (g: number) => {
    playChime("success");
    setGrade(g);
    router.push(`/cap-1/lop/${g}`);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <h1 className="ddk-heading text-2xl sm:text-4xl font-extrabold text-slate-900 mb-8 text-center">
        Chọn Lớp
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 sm:gap-6 w-full">
        {GRADES.map((item) => {
          const isCurrent = currentGrade === item.grade;
          return (
            <button
              key={item.grade}
              type="button"
              onClick={() => handleSelectGrade(item.grade)}
              className={`group relative rounded-[28px] border-2 bg-gradient-to-b ${item.bg} ${item.border} ${item.shadow} p-5 sm:p-6 flex flex-col items-center justify-center gap-4 transition-all duration-200 hover:-translate-y-1.5 active:translate-y-1 cursor-pointer ${
                isCurrent ? "ring-4 ring-amber-300/70" : ""
              }`}
            >
              <div className="ddk-float">
                <GradeIllustration
                  grade={item.grade}
                  className="w-28 h-28 sm:w-32 sm:h-32"
                />
              </div>

              <span
                className={`ddk-heading px-5 py-1.5 rounded-full text-xl sm:text-2xl font-extrabold tracking-wide ${item.pill}`}
              >
                Lớp {item.grade}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
