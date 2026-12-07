"use client";

import React from "react";
import type { GameTemplate } from "@/types/curriculum";

/**
 * Interactive Grade Mascot + Props SVG for Grades 1–5.
 * Hovering the parent `.group` animates inner elements for playful tactile feedback.
 */
export function GradeIllustration({
  grade,
  className = "w-28 h-28",
}: {
  grade: number;
  className?: string;
}) {
  switch (grade) {
    case 1:
      // Chick + Number blocks 1-2-3
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="62" r="48" fill="#FEF3C7" />
          {/* Floating blocks */}
          <g className="ddk-hover-pop transition-transform duration-300">
            <rect x="14" y="22" width="22" height="22" rx="6" fill="#F97316" />
            <text x="25" y="38" textAnchor="middle" fill="#FFF" fontSize="14" fontWeight="900">1</text>
            <rect x="84" y="24" width="22" height="22" rx="6" fill="#38BDF8" />
            <text x="95" y="40" textAnchor="middle" fill="#FFF" fontSize="14" fontWeight="900">A</text>
          </g>
          {/* Cute Chick */}
          <g className="ddk-hover-wiggle origin-bottom">
            <ellipse cx="60" cy="70" rx="26" ry="24" fill="#FBBF24" />
            <circle cx="60" cy="52" r="20" fill="#FCD34D" />
            {/* Crest */}
            <path d="M56 32 Q60 22 64 32 Q69 25 68 34" fill="#F59E0B" />
            {/* Eyes */}
            <circle cx="52" cy="50" r="3.2" fill="#1F2937" />
            <circle cx="68" cy="50" r="3.2" fill="#1F2937" />
            <circle cx="53" cy="49" r="1" fill="#FFF" />
            <circle cx="69" cy="49" r="1" fill="#FFF" />
            {/* Blush */}
            <ellipse cx="46" cy="55" rx="4" ry="2.3" fill="#FB7185" opacity="0.55" />
            <ellipse cx="74" cy="55" rx="4" ry="2.3" fill="#FB7185" opacity="0.55" />
            {/* Beak */}
            <polygon points="56,55 64,55 60,61" fill="#EA580C" />
            {/* Eggshell bottom */}
            <path
              d="M32 76 L42 68 L51 77 L60 67 L69 77 L78 68 L88 76 C86 93 74 102 60 102 C46 102 34 93 32 76 Z"
              fill="#FFFFFF"
              stroke="#FDE68A"
              strokeWidth="2.5"
            />
          </g>
        </svg>
      );

    case 2:
      // Duckling + Crayons & Plus/Minus
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="62" r="48" fill="#E0F2FE" />
          {/* Floating Math bubbles */}
          <g className="ddk-hover-pop transition-transform duration-300">
            <circle cx="24" cy="34" r="12" fill="#38BDF8" />
            <text x="24" y="39" textAnchor="middle" fill="#FFF" fontSize="16" fontWeight="900">+</text>
            <circle cx="96" cy="34" r="12" fill="#22C55E" />
            <text x="96" y="39" textAnchor="middle" fill="#FFF" fontSize="16" fontWeight="900">−</text>
          </g>
          {/* Cute Bird */}
          <g className="ddk-hover-wiggle origin-center">
            <ellipse cx="60" cy="76" rx="25" ry="21" fill="#38BDF8" />
            <circle cx="60" cy="52" r="21" fill="#7DD3FC" />
            {/* Wings */}
            <ellipse cx="34" cy="74" rx="8" ry="12" transform="rotate(20 34 74)" fill="#0284C7" />
            <ellipse cx="86" cy="74" rx="8" ry="12" transform="rotate(-20 86 74)" fill="#0284C7" />
            {/* Eyes */}
            <circle cx="52" cy="50" r="3.4" fill="#0F172A" />
            <circle cx="68" cy="50" r="3.4" fill="#0F172A" />
            <circle cx="53" cy="49" r="1.1" fill="#FFF" />
            <circle cx="69" cy="49" r="1.1" fill="#FFF" />
            {/* Beak */}
            <ellipse cx="60" cy="58" rx="7" ry="4.5" fill="#F59E0B" />
            {/* Book badge */}
            <rect x="46" y="75" width="28" height="18" rx="4" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
            <line x1="60" y1="75" x2="60" y2="93" stroke="#0284C7" strokeWidth="2" />
          </g>
        </svg>
      );

    case 3:
      // Clever Fox + Rocket & Multiplication Star
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="62" r="48" fill="#DCFCE7" />
          {/* Floating Multiply badge */}
          <g className="ddk-hover-pop transition-transform duration-300">
            <polygon points="95,18 99,26 108,27 101,33 103,42 95,37 87,42 89,33 82,27 91,26" fill="#FBBF24" />
            <circle cx="24" cy="34" r="11" fill="#10B981" />
            <text x="24" y="39" textAnchor="middle" fill="#FFF" fontSize="15" fontWeight="900">×</text>
          </g>
          {/* Cute Fox */}
          <g className="ddk-hover-wiggle origin-bottom">
            {/* Ears */}
            <polygon points="36,48 34,22 52,38" fill="#EA580C" />
            <polygon points="84,48 86,22 68,38" fill="#EA580C" />
            <polygon points="39,43 38,29 49,38" fill="#FED7AA" />
            <polygon points="81,43 82,29 71,38" fill="#FED7AA" />
            {/* Body */}
            <ellipse cx="60" cy="83" rx="22" ry="18" fill="#F97316" />
            <ellipse cx="60" cy="86" rx="12" ry="14" fill="#FFF7ED" />
            {/* Face */}
            <ellipse cx="60" cy="56" rx="24" ry="20" fill="#F97316" />
            <path d="M36 58 Q48 74 60 74 Q72 74 84 58 Q72 62 60 54 Q48 62 36 58 Z" fill="#FFF7ED" />
            {/* Eyes */}
            <circle cx="51" cy="53" r="3.2" fill="#1F2937" />
            <circle cx="69" cy="53" r="3.2" fill="#1F2937" />
            <circle cx="52" cy="52" r="1" fill="#FFF" />
            <circle cx="70" cy="52" r="1" fill="#FFF" />
            {/* Nose */}
            <ellipse cx="60" cy="64" rx="4" ry="3" fill="#1F2937" />
          </g>
        </svg>
      );

    case 4:
      // Friendly Panda + Fraction Pizza
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="62" r="48" fill="#EDE9FE" />
          {/* Fraction Pie */}
          <g className="ddk-hover-pop transition-transform duration-300">
            <circle cx="94" cy="34" r="14" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
            <path d="M94 34 L94 20 A14 14 0 0 1 108 34 Z" fill="#F97316" />
            <circle cx="24" cy="35" r="11" fill="#8B5CF6" />
            <text x="24" y="39" textAnchor="middle" fill="#FFF" fontSize="13" fontWeight="900">÷</text>
          </g>
          {/* Panda */}
          <g className="ddk-hover-wiggle origin-bottom">
            <circle cx="40" cy="38" r="10" fill="#1E293B" />
            <circle cx="80" cy="38" r="10" fill="#1E293B" />
            <ellipse cx="60" cy="84" rx="24" ry="18" fill="#1E293B" />
            <ellipse cx="60" cy="84" rx="14" ry="13" fill="#FFFFFF" />
            <circle cx="60" cy="56" r="23" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
            {/* Eye patches */}
            <ellipse cx="50" cy="54" rx="7" ry="8.5" transform="rotate(-15 50 54)" fill="#1E293B" />
            <ellipse cx="70" cy="54" rx="7" ry="8.5" transform="rotate(15 70 54)" fill="#1E293B" />
            <circle cx="51" cy="53" r="2.6" fill="#FFF" />
            <circle cx="69" cy="53" r="2.6" fill="#FFF" />
            <circle cx="51.5" cy="53" r="1.2" fill="#0F172A" />
            <circle cx="69.5" cy="53" r="1.2" fill="#0F172A" />
            {/* Nose & Smile */}
            <ellipse cx="60" cy="63" rx="4" ry="2.8" fill="#1E293B" />
            <path d="M55 68 Q60 72 65 68" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
            {/* Blush */}
            <ellipse cx="43" cy="63" rx="4" ry="2.2" fill="#FDA4AF" />
            <ellipse cx="77" cy="63" rx="4" ry="2.2" fill="#FDA4AF" />
          </g>
        </svg>
      );

    default:
      // Grade 5: Lion + Crown / Trophy %
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="62" r="48" fill="#FFE4E6" />
          <g className="ddk-hover-pop transition-transform duration-300">
            <circle cx="95" cy="32" r="12" fill="#F43F5E" />
            <text x="95" y="37" textAnchor="middle" fill="#FFF" fontSize="13" fontWeight="900">%</text>
            {/* Little Crown */}
            <polygon points="46,24 52,14 60,22 68,14 74,24" fill="#FBBF24" stroke="#D97706" strokeWidth="1.5" />
          </g>
          {/* Lion */}
          <g className="ddk-hover-wiggle origin-bottom">
            {/* Mane */}
            <circle cx="60" cy="60" r="29" fill="#D97706" />
            <circle cx="38" cy="46" r="10" fill="#D97706" />
            <circle cx="82" cy="46" r="10" fill="#D97706" />
            <circle cx="35" cy="66" r="10" fill="#D97706" />
            <circle cx="85" cy="66" r="10" fill="#D97706" />
            <circle cx="46" cy="82" r="10" fill="#D97706" />
            <circle cx="74" cy="82" r="10" fill="#D97706" />
            {/* Ears */}
            <circle cx="42" cy="39" r="7" fill="#F59E0B" />
            <circle cx="78" cy="39" r="7" fill="#F59E0B" />
            {/* Face */}
            <circle cx="60" cy="59" r="21" fill="#FCD34D" />
            <circle cx="52" cy="55" r="3.2" fill="#1F2937" />
            <circle cx="68" cy="55" r="3.2" fill="#1F2937" />
            <circle cx="53" cy="54" r="1" fill="#FFF" />
            <circle cx="69" cy="54" r="1" fill="#FFF" />
            <polygon points="56,62 64,62 60,67" fill="#B45309" />
            <path d="M54 70 Q60 75 66 70" fill="none" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </svg>
      );
  }
}

/**
 * Interactive Subject SVG Scene for Toán, Tiếng Việt, Tiếng Anh.
 */
export function SubjectIllustration({
  code,
  className = "w-36 h-36",
}: {
  code: string;
  className?: string;
}) {
  if (code === "math") {
    return (
      <svg viewBox="0 0 140 140" className={className} aria-hidden="true">
        <circle cx="70" cy="70" r="58" fill="#E0F2FE" />
        {/* Floating Geometric Shapes */}
        <g className="ddk-hover-pop transition-transform duration-300">
          <polygon points="24,42 36,22 48,42" fill="#F59E0B" />
          <circle cx="114" cy="36" r="12" fill="#22C55E" />
          <text x="114" y="41" textAnchor="middle" fill="#FFF" fontSize="15" fontWeight="900">+</text>
          <rect x="102" y="88" width="22" height="22" rx="6" fill="#EC4899" />
          <text x="113" y="104" textAnchor="middle" fill="#FFF" fontSize="14" fontWeight="900">×</text>
        </g>
        {/* Smiling Calculator / Board */}
        <g className="ddk-hover-wiggle origin-center">
          <rect x="38" y="34" width="64" height="76" rx="14" fill="#0284C7" stroke="#0369A1" strokeWidth="3" />
          <rect x="46" y="42" width="48" height="24" rx="7" fill="#FFFFFF" />
          {/* Cute eyes inside screen */}
          <circle cx="60" cy="53" r="3" fill="#0F172A" />
          <circle cx="80" cy="53" r="3" fill="#0F172A" />
          <path d="M65 59 Q70 63 75 59" fill="none" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
          {/* Colorful Buttons */}
          <rect x="47" y="73" width="13" height="11" rx="3" fill="#38BDF8" />
          <rect x="63.5" y="73" width="13" height="11" rx="3" fill="#FBBF24" />
          <rect x="80" y="73" width="13" height="11" rx="3" fill="#4ADE80" />
          <rect x="47" y="88" width="13" height="11" rx="3" fill="#F472B6" />
          <rect x="63.5" y="88" width="29.5" height="11" rx="3" fill="#F97316" />
        </g>
      </svg>
    );
  }

  if (code === "vietnamese") {
    return (
      <svg viewBox="0 0 140 140" className={className} aria-hidden="true">
        <circle cx="70" cy="70" r="58" fill="#FEF3C7" />
        {/* Floating Letters */}
        <g className="ddk-hover-pop transition-transform duration-300">
          <circle cx="28" cy="40" r="14" fill="#F59E0B" />
          <text x="28" y="46" textAnchor="middle" fill="#FFF" fontSize="16" fontWeight="900">A</text>
          <circle cx="112" cy="38" r="13" fill="#EF4444" />
          <text x="112" y="44" textAnchor="middle" fill="#FFF" fontSize="15" fontWeight="900">Ă</text>
          <polygon points="114,90 117,97 125,98 119,103 121,111 114,107 107,111 109,103 103,98 111,97" fill="#FBBF24" />
        </g>
        {/* Smiling Open Storybook */}
        <g className="ddk-hover-wiggle origin-bottom">
          <path
            d="M28 52 Q50 42 70 54 Q90 42 112 52 L112 98 Q90 88 70 100 Q50 88 28 98 Z"
            fill="#FFFFFF"
            stroke="#D97706"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <line x1="70" y1="54" x2="70" y2="100" stroke="#F59E0B" strokeWidth="3" />
          {/* Colorful page lines */}
          <line x1="38" y1="64" x2="60" y2="61" stroke="#FCD34D" strokeWidth="4" strokeLinecap="round" />
          <line x1="38" y1="74" x2="58" y2="71" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
          <line x1="38" y1="84" x2="56" y2="81" stroke="#4ADE80" strokeWidth="4" strokeLinecap="round" />
          <line x1="80" y1="61" x2="102" y2="64" stroke="#F472B6" strokeWidth="4" strokeLinecap="round" />
          <line x1="80" y1="71" x2="102" y2="74" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" />
          {/* Cute Pencil */}
          <g transform="translate(82 68) rotate(-25)">
            <rect x="0" y="0" width="12" height="32" rx="3" fill="#F97316" />
            <polygon points="0,32 12,32 6,42" fill="#FDE68A" />
            <polygon points="4,38 8,38 6,42" fill="#1F2937" />
            <rect x="0" y="-5" width="12" height="7" rx="2" fill="#FB7185" />
          </g>
        </g>
      </svg>
    );
  }

  // English
  return (
    <svg viewBox="0 0 140 140" className={className} aria-hidden="true">
      <circle cx="70" cy="70" r="58" fill="#EDE9FE" />
      {/* Speech Bubble "Hi!" */}
      <g className="ddk-hover-pop transition-transform duration-300">
        <rect x="82" y="18" width="42" height="26" rx="12" fill="#EC4899" />
        <polygon points="90,42 98,42 86,50" fill="#EC4899" />
        <text x="103" y="36" textAnchor="middle" fill="#FFF" fontSize="14" fontWeight="900">Hi!</text>
        <circle cx="25" cy="40" r="11" fill="#FBBF24" />
        <text x="25" y="45" textAnchor="middle" fill="#FFF" fontSize="14" fontWeight="900">★</text>
      </g>
      {/* Smiling Earth / Globe */}
      <g className="ddk-hover-wiggle origin-center">
        <circle cx="68" cy="76" r="34" fill="#38BDF8" stroke="#7C3AED" strokeWidth="3" />
        {/* Continents */}
        <path d="M46 62 Q58 52 64 66 Q55 76 44 72 Z" fill="#4ADE80" />
        <path d="M74 56 Q90 58 92 74 Q80 84 72 72 Z" fill="#4ADE80" />
        <path d="M54 88 Q66 84 74 96 Q62 104 50 96 Z" fill="#4ADE80" />
        {/* Cute Eyes & Smile */}
        <circle cx="58" cy="74" r="3.4" fill="#0F172A" />
        <circle cx="78" cy="74" r="3.4" fill="#0F172A" />
        <circle cx="59" cy="73" r="1.1" fill="#FFF" />
        <circle cx="79" cy="73" r="1.1" fill="#FFF" />
        <ellipse cx="51" cy="80" rx="4" ry="2.2" fill="#FB7185" opacity="0.6" />
        <ellipse cx="85" cy="80" rx="4" ry="2.2" fill="#FB7185" opacity="0.6" />
        <path d="M62 82 Q68 88 74 82" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * Smart Topic / Chapter SVG Illustration based on subject & Vietnamese/English keywords.
 */
export function TopicIllustration({
  subjectCode,
  title,
  index,
  className = "w-24 h-24",
}: {
  subjectCode: string;
  title: string;
  index: number;
  className?: string;
}) {
  const t = title.toLowerCase();

  // Pizza / Phân số
  if (t.includes("phân số") || t.includes("chia phần")) {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <circle cx="50" cy="50" r="42" fill="#FEF3C7" />
        <g className="ddk-hover-wiggle origin-center">
          <circle cx="50" cy="50" r="30" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
          <path d="M50 50 L50 20 A30 30 0 0 1 80 50 Z" fill="#F97316" />
          <path d="M50 50 L80 50 A30 30 0 0 1 50 80 Z" fill="#FB923C" />
          <line x1="20" y1="50" x2="80" y2="50" stroke="#D97706" strokeWidth="2.5" />
          <line x1="50" y1="20" x2="50" y2="80" stroke="#D97706" strokeWidth="2.5" />
          <circle cx="62" cy="38" r="3" fill="#EF4444" />
          <circle cx="38" cy="62" r="3" fill="#22C55E" />
        </g>
      </svg>
    );
  }

  // Geometry / Hình học
  if (t.includes("hình") || t.includes("chu vi") || t.includes("diện tích")) {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <circle cx="50" cy="50" r="42" fill="#E0F2FE" />
        <g className="ddk-hover-pop transition-transform duration-300">
          <rect x="20" y="42" width="32" height="32" rx="6" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
          <polygon points="58,22 82,64 34,64" fill="#FBBF24" stroke="#D97706" strokeWidth="2.5" opacity="0.92" />
          <circle cx="70" cy="68" r="14" fill="#4ADE80" stroke="#16A34A" strokeWidth="2.5" />
        </g>
      </svg>
    );
  }

  // Family / Gia đình
  if (t.includes("family") || t.includes("gia đình") || t.includes("ở nhà") || t.includes("em lớn")) {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <circle cx="50" cy="50" r="42" fill="#FCE7F3" />
        <g className="ddk-hover-wiggle origin-bottom">
          <polygon points="20,48 50,22 80,48" fill="#F43F5E" />
          <rect x="27" y="48" width="46" height="32" rx="4" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
          <rect x="43" y="60" width="14" height="20" rx="3" fill="#FBBF24" />
          <circle cx="50" cy="39" r="5" fill="#FDE047" />
        </g>
      </svg>
    );
  }

  // Measurement / Đơn vị đo
  if (t.includes("đơn vị đo") || t.includes("mi-li-mét") || t.includes("nhiệt độ")) {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <circle cx="50" cy="50" r="42" fill="#E0F2FE" />
        <g className="ddk-hover-wiggle origin-center">
          <rect x="18" y="38" width="64" height="24" rx="5" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" transform="rotate(-12 50 50)" />
          <line x1="28" y1="42" x2="29" y2="50" stroke="#92400E" strokeWidth="2" />
          <line x1="38" y1="40" x2="39" y2="48" stroke="#92400E" strokeWidth="2" />
          <line x1="48" y1="38" x2="49" y2="48" stroke="#92400E" strokeWidth="2.5" />
          <line x1="58" y1="36" x2="59" y2="44" stroke="#92400E" strokeWidth="2" />
          <line x1="68" y1="34" x2="69" y2="42" stroke="#92400E" strokeWidth="2" />
          <circle cx="72" cy="70" r="11" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
          <text x="72" y="74" textAnchor="middle" fill="#FFF" fontSize="9" fontWeight="900">mm</text>
        </g>
      </svg>
    );
  }

  // Color / Animal / School / Numbers
  if (subjectCode === "math") {
    const palettes = [
      { bg: "#E0F2FE", badge: "#0284C7", sym: "× ÷" },
      { bg: "#DCFCE7", badge: "#16A34A", sym: "+ −" },
      { bg: "#FEF3C7", badge: "#D97706", sym: "123" },
    ];
    const p = palettes[index % palettes.length];
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <circle cx="50" cy="50" r="42" fill={p.bg} />
        <g className="ddk-hover-pop transition-transform duration-300">
          <rect x="22" y="26" width="56" height="48" rx="14" fill={p.badge} />
          <text x="50" y="57" textAnchor="middle" fill="#FFF" fontSize="22" fontWeight="900">
            {p.sym}
          </text>
          <circle cx="76" cy="28" r="10" fill="#FBBF24" />
          <text x="76" y="32" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="900">★</text>
        </g>
      </svg>
    );
  }

  if (subjectCode === "vietnamese") {
    const palettes = [
      { bg: "#FEF3C7", book: "#F59E0B", badge: "Vần" },
      { bg: "#FFE4E6", book: "#F43F5E", badge: "Từ" },
      { bg: "#DCFCE7", book: "#10B981", badge: "Câu" },
    ];
    const p = palettes[index % palettes.length];
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <circle cx="50" cy="50" r="42" fill={p.bg} />
        <g className="ddk-hover-wiggle origin-center">
          <rect x="24" y="25" width="52" height="50" rx="12" fill="#FFFFFF" stroke={p.book} strokeWidth="3" />
          <rect x="24" y="25" width="14" height="50" rx="6" fill={p.book} />
          <text x="58" y="56" textAnchor="middle" fill={p.book} fontSize="18" fontWeight="900">
            {p.badge}
          </text>
        </g>
      </svg>
    );
  }

  // English fallback
  const engPalettes = [
    { bg: "#EDE9FE", main: "#7C3AED", text: "ABC" },
    { bg: "#E0F2FE", main: "#0284C7", text: "Hi!" },
    { bg: "#FCE7F3", main: "#DB2777", text: "Fun" },
  ];
  const ep = engPalettes[index % engPalettes.length];
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="42" fill={ep.bg} />
      <g className="ddk-hover-pop transition-transform duration-300">
        <rect x="20" y="28" width="60" height="42" rx="14" fill={ep.main} />
        <polygon points="34,68 46,68 30,80" fill={ep.main} />
        <text x="50" y="55" textAnchor="middle" fill="#FFF" fontSize="18" fontWeight="900">
          {ep.text}
        </text>
      </g>
    </svg>
  );
}

/**
 * Visual badge for a Lesson Card inside a Topic.
 */
export function LessonIllustration({
  template,
  completed,
  className = "w-16 h-16",
}: {
  template?: GameTemplate;
  completed?: boolean;
  className?: string;
}) {
  if (completed) {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <circle cx="40" cy="40" r="35" fill="#DCFCE7" stroke="#22C55E" strokeWidth="3" />
        <polygon
          points="40,16 47,30 62,32 51,43 54,58 40,51 26,58 29,43 18,32 33,30"
          fill="#FBBF24"
          stroke="#D97706"
          strokeWidth="2"
        />
      </svg>
    );
  }

  if (template === "flip_match") {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <circle cx="40" cy="40" r="35" fill="#EDE9FE" />
        <rect x="18" y="22" width="24" height="32" rx="6" fill="#A78BFA" transform="rotate(-10 30 38)" />
        <rect x="34" y="24" width="26" height="34" rx="6" fill="#7C3AED" stroke="#FFF" strokeWidth="2" />
        <text x="47" y="46" textAnchor="middle" fill="#FFF" fontSize="16" fontWeight="900">★</text>
      </svg>
    );
  }

  if (template === "train_sort") {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <circle cx="40" cy="40" r="35" fill="#E0F2FE" />
        <rect x="18" y="30" width="44" height="22" rx="6" fill="#0284C7" />
        <rect x="23" y="34" width="12" height="10" rx="2" fill="#BAE6FD" />
        <rect x="40" y="34" width="12" height="10" rx="2" fill="#BAE6FD" />
        <circle cx="28" cy="55" r="5" fill="#1E293B" />
        <circle cx="52" cy="55" r="5" fill="#1E293B" />
      </svg>
    );
  }

  // Default: cute frog / obstacle run / star
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="35" fill="#FEF3C7" />
      <ellipse cx="40" cy="47" rx="20" ry="15" fill="#22C55E" />
      <circle cx="31" cy="33" r="6" fill="#22C55E" />
      <circle cx="49" cy="33" r="6" fill="#22C55E" />
      <circle cx="31" cy="33" r="3" fill="#FFF" />
      <circle cx="49" cy="33" r="3" fill="#FFF" />
      <circle cx="31.5" cy="33" r="1.5" fill="#0F172A" />
      <circle cx="49.5" cy="33" r="1.5" fill="#0F172A" />
      <path d="M33 48 Q40 54 47 48" fill="none" stroke="#14532D" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Luxury glowing Lightbulb SVG icon for "Khám phá" (no text).
 */
export function LuxuryLightbulbIcon({
  className = "w-10 h-10",
  active = true,
}: {
  className?: string;
  active?: boolean;
}) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="ddk-bulb-aura" cx="50%" cy="42%" r="50%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity={active ? "0.75" : "0.25"} />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ddk-bulb-glass" x1="25%" y1="10%" x2="75%" y2="90%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="48%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="ddk-bulb-base" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="50%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>

      {/* Outer radiant aura */}
      <circle cx="32" cy="27" r="26" fill="url(#ddk-bulb-aura)" />

      {/* Crisp Golden Rays */}
      <g stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" opacity={active ? 0.95 : 0.45}>
        <line x1="32" y1="3" x2="32" y2="7" />
        <line x1="12" y1="11" x2="15.5" y2="14.5" />
        <line x1="52" y1="11" x2="48.5" y2="14.5" />
        <line x1="6" y1="27" x2="10.5" y2="27" />
        <line x1="58" y1="27" x2="53.5" y2="27" />
      </g>

      {/* Sparkles */}
      <path
        d="M52 17 L53.3 20 L56.3 21.3 L53.3 22.6 L52 25.6 L50.7 22.6 L47.7 21.3 L50.7 20 Z"
        fill="#FEF08A"
      />

      {/* Sculpted Glass Bulb */}
      <path
        d="M32 10 C22.5 10 15.5 17 15.5 26 C15.5 32 19 36.2 22.2 39.8 C23.7 41.5 24.5 43.2 24.7 45.2 L39.3 45.2 C39.5 43.2 40.3 41.5 41.8 39.8 C45 36.2 48.5 32 48.5 26 C48.5 17 41.5 10 32 10 Z"
        fill="url(#ddk-bulb-glass)"
        stroke="#B45309"
        strokeWidth="1.6"
      />

      {/* Glass Specular Shine */}
      <path
        d="M22.5 18 C20.2 20.5 19.5 24 20 27.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Glowing Filament */}
      <path
        d="M27.5 44 L27.5 31.5 C27.5 28.5 29.8 27 32 29.2 C34.2 27 36.5 28.5 36.5 31.5 L36.5 44"
        fill="none"
        stroke="#FFFBEB"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Metallic Screw Base */}
      <rect x="24.2" y="45" width="15.6" height="4.2" rx="2.1" fill="url(#ddk-bulb-base)" stroke="#475569" strokeWidth="1" />
      <rect x="25.2" y="49.5" width="13.6" height="4" rx="2" fill="url(#ddk-bulb-base)" stroke="#475569" strokeWidth="1" />
      <path d="M27.5 53.8 L36.5 53.8 L34.2 57.5 C33.5 58.5 30.5 58.5 29.8 57.5 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="1" />
    </svg>
  );
}

/**
 * Sleek Game Console / Gamepad SVG icon for "Vận dụng" (no text).
 */
export function LuxuryGamepadIcon({
  className = "w-10 h-10",
  active = true,
}: {
  className?: string;
  active?: boolean;
}) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ddk-pad-body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id="ddk-pad-screen" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      {/* Soft Glow */}
      <ellipse cx="32" cy="34" rx="27" ry="19" fill="#34D399" opacity={active ? "0.22" : "0.08"} />

      {/* Handheld Console Body */}
      <rect
        x="5"
        y="15"
        width="54"
        height="34"
        rx="14"
        fill="url(#ddk-pad-body)"
        stroke="#065F46"
        strokeWidth="2"
      />
      {/* Glossy Top Rim */}
      <path
        d="M16 18 L48 18"
        stroke="#A7F3D0"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Center Mini Display Screen */}
      <rect
        x="22"
        y="21"
        width="20"
        height="22"
        rx="4.5"
        fill="url(#ddk-pad-screen)"
        stroke="#064E3B"
        strokeWidth="1.6"
      />
      {/* Star inside screen */}
      <polygon
        points="32,25.5 33.8,29.5 38.2,30 34.9,33 35.8,37.4 32,35.2 28.2,37.4 29.1,33 25.8,30 30.2,29.5"
        fill="#FACC15"
      />

      {/* Left D-Pad */}
      <path
        d="M12.5 26.5 H15.5 V29.5 H18.5 V32.5 H15.5 V35.5 H12.5 V32.5 H9.5 V29.5 H12.5 Z"
        fill="#FFFFFF"
        stroke="#065F46"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Right Action Buttons */}
      <circle cx="50" cy="27" r="2.6" fill="#FBBF24" stroke="#FFF" strokeWidth="0.9" />
      <circle cx="54.2" cy="31.5" r="2.6" fill="#F43F5E" stroke="#FFF" strokeWidth="0.9" />
      <circle cx="45.8" cy="31.5" r="2.6" fill="#38BDF8" stroke="#FFF" strokeWidth="0.9" />
      <circle cx="50" cy="36" r="2.6" fill="#A78BFA" stroke="#FFF" strokeWidth="0.9" />
    </svg>
  );
}

