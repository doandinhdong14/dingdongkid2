"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useCap1 } from "@/components/cap1/Cap1Context";
import {
  GradeIllustration,
  SubjectIllustration,
} from "@/components/cap1/Cap1Illustrations";
import { playChime } from "@/lib/sound";

interface GradeSubjectSummary {
  id: string;
  code: string;
  name: string;
  chapterCount: number;
}

const SUBJECT_STYLES: Record<
  string,
  { bg: string; border: string; shadow: string; pill: string }
> = {
  math: {
    bg: "from-sky-50 to-cyan-100/60",
    border: "border-sky-300 hover:border-sky-500",
    shadow: "shadow-[0_6px_0_#0284c7]",
    pill: "bg-sky-500 text-white",
  },
  vietnamese: {
    bg: "from-amber-50 to-orange-100/60",
    border: "border-amber-300 hover:border-amber-500",
    shadow: "shadow-[0_6px_0_#d97706]",
    pill: "bg-amber-500 text-white",
  },
  english: {
    bg: "from-violet-50 to-fuchsia-100/60",
    border: "border-violet-300 hover:border-violet-500",
    shadow: "shadow-[0_6px_0_#7c3aed]",
    pill: "bg-violet-500 text-white",
  },
};

export default function Cap1GradePage({
  params,
}: {
  params: Promise<{ grade: string }>;
}) {
  const { grade: rawGrade } = use(params);
  const router = useRouter();
  const parsed = Number(rawGrade);
  const activeGrade = parsed >= 1 && parsed <= 5 ? parsed : 3;

  const { setGrade } = useCap1();
  const [subjects, setSubjects] = useState<GradeSubjectSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setGrade(activeGrade);
  }, [activeGrade, setGrade]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/cap1/overview?grade=${activeGrade}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setSubjects(d.subjects || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeGrade]);

  const handleSelectSubject = (code: string) => {
    playChime("success");
    router.push(`/cap-1/lop/${activeGrade}/${code}`);
  };

  return (
    <div className="flex-1 flex flex-col max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Minimal Top Bar */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <Link
          href="/cap-1"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-amber-200 hover:border-amber-400 text-sm font-extrabold text-slate-700 shadow-xs transition"
        >
          <ArrowLeft className="w-4 h-4 text-amber-600" />
          Lớp khác
        </Link>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-2 border-amber-200 shadow-xs">
          <GradeIllustration grade={activeGrade} className="w-7 h-7" />
          <span className="ddk-heading text-base font-extrabold text-slate-900">
            Lớp {activeGrade}
          </span>
        </div>
      </div>

      {/* Centered Subjects Grid */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <h1 className="ddk-heading text-2xl sm:text-4xl font-extrabold text-slate-900 mb-8 text-center">
          Chọn Môn
        </h1>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-64 rounded-[28px] bg-amber-50/70 border-2 border-amber-100 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
            {subjects.map((sub) => {
              const style = SUBJECT_STYLES[sub.code] || SUBJECT_STYLES.math;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSelectSubject(sub.code)}
                  className={`group rounded-[28px] border-2 bg-gradient-to-b ${style.bg} ${style.border} ${style.shadow} p-6 sm:p-7 flex flex-col items-center justify-center gap-4 transition-all duration-200 hover:-translate-y-1.5 active:translate-y-1 cursor-pointer`}
                >
                  <div className="ddk-float">
                    <SubjectIllustration
                      code={sub.code}
                      className="w-32 h-32 sm:w-36 sm:h-36"
                    />
                  </div>

                  <span
                    className={`ddk-heading px-6 py-2 rounded-full text-xl sm:text-2xl font-extrabold ${style.pill}`}
                  >
                    {sub.name}
                  </span>

                  <span className="text-xs font-extrabold text-slate-500">
                    {sub.chapterCount} chủ đề
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
