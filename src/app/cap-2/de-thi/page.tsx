"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Clock, HelpCircle, Layers } from "lucide-react";
import { useCap2 } from "@/components/cap2/Cap2Context";
import { SubjectSubNav } from "@/components/cap2/SubjectSubNav";
import { StatusDocIcon } from "@/components/cap2/StatusDocIcon";
import {
  EXAM_TYPE_BADGES,
  EXAM_TYPE_LABELS,
  type ExamType,
} from "@/types/curriculum";

interface ExamListItem {
  id: string;
  title: string;
  examType: ExamType;
  grade: number;
  subjectCode: string;
  subjectName: string;
  chapterScope: string;
  durationMinutes: number;
  questionCount: number;
  completed: boolean;
  attemptsCount: number;
  bestScore: number | null;
}

const SUBJECT_UPPER_MAP: Record<string, string> = {
  math: "MÔN TOÁN",
  vietnamese: "MÔN NGỮ VĂN",
  english: "MÔN TIẾNG ANH",
};

function ExamsListContent() {
  const searchParams = useSearchParams();
  const { grade, setGrade } = useCap2();

  const paramGrade = Number(searchParams.get("grade") || 0);
  const paramSubject = searchParams.get("subject");
  const paramType = searchParams.get("type");

  const [subject, setSubject] = useState<string>(paramSubject || "math");
  const [examType, setExamType] = useState<string>(paramType || "all");
  const [exams, setExams] = useState<ExamListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (paramGrade >= 6 && paramGrade <= 9) setGrade(paramGrade);
  }, [paramGrade, setGrade]);

  useEffect(() => {
    if (paramSubject) setSubject(paramSubject);
  }, [paramSubject]);

  useEffect(() => {
    if (paramType) setExamType(paramType);
  }, [paramType]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/exams?grade=${grade}&subject=${subject}&type=${examType}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setExams(d.exams || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [grade, subject, examType]);

  const subjectLabel = SUBJECT_UPPER_MAP[subject] || "MÔN TOÁN";
  const typeTitle =
    examType === "15p"
      ? "ĐỀ KIỂM TRA 15 PHÚT"
      : examType === "45p"
        ? "ĐỀ KIỂM TRA 1 TIẾT"
        : examType === "semester"
          ? "ĐỀ KIỂM TRA HỌC KÌ"
          : "TẤT CẢ ĐỀ THI & KIỂM TRA";

  const cardHeaderTitle =
    examType === "15p"
      ? "KIỂM TRA 15 PHÚT"
      : examType === "45p"
        ? "KIỂM TRA 1 TIẾT"
        : examType === "semester"
          ? "KIỂM TRA HỌC KÌ"
          : "DANH SÁCH ĐỀ KIỂM TRA";

  const getSimilarExamHref = (current: ExamListItem) => {
    const sibling = exams.find(
      (e) => e.id !== current.id && e.examType === current.examType
    );
    const other = sibling || exams.find((e) => e.id !== current.id);
    return other
      ? `/cap-2/de-thi/${other.id}`
      : `/cap-2/de-thi/${current.id}?retake=1`;
  };

  return (
    <div>
      <SubjectSubNav activeSubject={subject} onSelect={setSubject} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Page Title */}
        <h1 className="text-lg sm:text-xl font-extrabold uppercase text-[#0D9488] tracking-wide">
          {typeTitle} {subjectLabel} - LỚP {grade}
        </h1>

        {/* 2-Column Layout: 75% Left (9 cols) – 25% Right (3 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main List Card */}
          <div className="lg:col-span-9 cap2-card overflow-hidden">
            <div className="px-5 py-3.5 bg-white border-b border-[#E5E7EB] text-center">
              <h2 className="text-sm font-extrabold uppercase text-[#E68A00] tracking-wider">
                {cardHeaderTitle}
              </h2>
            </div>

            {loading ? (
              <div className="p-10 text-center text-xs text-slate-500">
                Đang tải danh sách đề thi Lớp {grade}...
              </div>
            ) : exams.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <Layers className="w-8 h-8 text-slate-300 mx-auto" />
                <div className="text-sm font-bold text-slate-700">
                  Chưa có đề thi cho bộ lọc này
                </div>
                <p className="text-xs text-slate-500">
                  Thử chọn &ldquo;Tất cả đề thi&rdquo; hoặc chuyển sang lớp/môn khác.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB]">
                {exams.map((exam) => (
                  <div
                    key={exam.id}
                    className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <StatusDocIcon completed={exam.completed} />
                      <div className="min-w-0">
                        <Link
                          href={`/cap-2/de-thi/${exam.id}`}
                          className="text-sm sm:text-[15px] font-bold text-slate-900 hover:text-[#0D9488] transition block"
                        >
                          {exam.title}
                        </Link>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                            {exam.questionCount} câu
                          </span>
                          <span className="text-slate-300">|</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {exam.durationMinutes} phút
                          </span>
                          {exam.chapterScope && (
                            <>
                              <span className="text-slate-300">|</span>
                              <span>{exam.chapterScope}</span>
                            </>
                          )}
                          {exam.completed && exam.bestScore !== null && (
                            <>
                              <span className="text-slate-300">|</span>
                              <span className="font-bold text-[#52B800]">
                                Điểm cao nhất: {exam.bestScore}/100
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {exam.completed ? (
                        <>
                          <Link
                            href={getSimilarExamHref(exam)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] border border-[#52B800] text-[#52B800] hover:bg-[#52B800] hover:text-white text-xs font-bold transition whitespace-nowrap"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                            Làm đề tương tự
                          </Link>
                          <Link
                            href={`/cap-2/de-thi/${exam.id}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] border border-slate-300 text-slate-600 hover:bg-slate-100 text-xs font-bold transition whitespace-nowrap"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                            Vào thi!
                          </Link>
                        </>
                      ) : (
                        <Link
                          href={`/cap-2/de-thi/${exam.id}`}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[4px] border border-[#52B800] text-[#52B800] hover:bg-[#52B800] hover:text-white text-xs font-bold transition whitespace-nowrap"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                          Vào thi!
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Sidebar: LỰA CHỌN */}
          <aside className="lg:col-span-3 cap2-card overflow-hidden">
            <div className="px-4 py-3.5 border-b border-[#E5E7EB] text-center">
              <h2 className="text-sm font-extrabold uppercase text-slate-800 tracking-wider">
                LỰA CHỌN
              </h2>
            </div>

            <div className="divide-y divide-[#E5E7EB]">
              {(["15p", "45p", "semester"] as ExamType[]).map((t) => {
                const active = examType === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setExamType(active ? "all" : t)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition ${
                      active
                        ? "bg-[#E8F5E9]/70 text-[#2E7D32] font-bold"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-full border flex items-center justify-center text-[11px] font-extrabold shrink-0 ${
                        active
                          ? "border-[#52B800] bg-[#52B800] text-white"
                          : "border-slate-300 bg-white text-slate-600"
                      }`}
                    >
                      {EXAM_TYPE_BADGES[t]}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold">
                      {EXAM_TYPE_LABELS[t]}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setExamType("all")}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition ${
                  examType === "all"
                    ? "bg-[#FFF7ED] text-[#E68A00] font-bold"
                    : "hover:bg-slate-50 text-slate-600"
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-full border flex items-center justify-center text-[10px] font-extrabold shrink-0 ${
                    examType === "all"
                      ? "border-[#E68A00] bg-[#E68A00] text-white"
                      : "border-slate-300 bg-white text-slate-500"
                  }`}
                >
                  ALL
                </span>
                <span className="text-xs sm:text-sm font-semibold">
                  Tất cả loại đề
                </span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function Cap2ExamsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-xs text-slate-500">
          Đang tải trang Đề thi...
        </div>
      }
    >
      <ExamsListContent />
    </Suspense>
  );
}
