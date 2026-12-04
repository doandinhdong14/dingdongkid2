"use client";

import React, { useState } from "react";
import { CheckCircle2, KeyRound } from "lucide-react";

export default function Cap2ActivationPage() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setMessage(
      "Mã kích hoạt đã được ghi nhận ở chế độ demo. Toàn bộ học liệu Phase 1 đang mở miễn phí cho học sinh trải nghiệm!"
    );
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10">
      <div className="cap2-card p-6 sm:p-8 space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#E8F5E9] text-[#52B800] flex items-center justify-center">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-[#0D9488] uppercase">
            KÍCH HOẠT TÀI KHOẢN HỌC TẬP
          </h1>
          <p className="text-xs text-slate-600">
            Nhập mã thẻ kích hoạt DingDongKids Cấp 2 gồm 12 ký tự để mở khóa gói học tập.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="VD: DDK2-2026-XXXX"
            className="w-full px-4 py-2.5 rounded-[4px] border border-[#E5E7EB] text-center font-mono text-sm font-bold tracking-widest focus:outline-none focus:border-[#52B800]"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-[4px] bg-[#E68A00] hover:bg-[#D97706] text-white text-xs font-extrabold uppercase tracking-wide transition"
          >
            Kích hoạt ngay
          </button>
        </form>

        {message && (
          <div className="p-3.5 rounded-[4px] bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32] text-xs font-semibold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
