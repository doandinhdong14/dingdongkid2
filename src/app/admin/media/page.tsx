"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Copy,
  Mic,
  Search,
  Square,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";

interface MediaRow {
  id: string;
  fileUrl: string;
  fileType: "image" | "audio";
  fileName: string;
  fileSize: number;
  uploadedBy: string;
  createdAt: string;
}

export default function AdminMediaPage() {
  const [assets, setAssets] = useState<MediaRow[]>([]);
  const [typeFilter, setTypeFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const loadMedia = async () => {
    const params = new URLSearchParams();
    if (typeFilter !== "all") params.set("type", typeFilter);
    if (query.trim()) params.set("q", query.trim());
    const res = await fetch(`/api/admin/media?${params.toString()}`);
    const data = await res.json();
    setAssets(data.assets || []);
  };

  useEffect(() => {
    loadMedia();
  }, [typeFilter]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: fd,
      });
      if (res.ok) {
        await loadMedia();
      } else {
        const d = await res.json();
        alert(d.error || "Upload thất bại.");
      }
    } finally {
      setUploading(false);
    }
  };

  const toggleRecord = async () => {
    if (recording) {
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const file = new File([blob], `voice-${Date.now()}.webm`, {
          type: "audio/webm",
        });
        await handleUpload(file);
      };
      rec.start();
      recorderRef.current = rec;
      setRecording(true);
    } catch {
      alert("Không thể truy cập Microphone.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa tệp media này?")) return;
    await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    await loadMedia();
  };

  return (
    <AdminShell>
      <div className="space-y-6 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Thư viện Media (Media Library)
            </h1>
            <p className="text-sm text-slate-600">
              Kho lưu trữ tập trung hình ảnh minh họa và audio phát âm dùng lại giữa các bài giảng.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploading ? "Đang tải lên..." : "Tải ảnh / audio"}
              <input
                type="file"
                accept="image/*,audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUpload(f);
                }}
              />
            </label>

            <button
              type="button"
              onClick={toggleRecord}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold border ${
                recording
                  ? "bg-rose-600 text-white border-rose-700 animate-pulse"
                  : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
              }`}
            >
              {recording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-white" />
                  Dừng ghi âm
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-rose-600" />
                  Ghi âm đọc mẫu
                </>
              )}
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadMedia()}
              placeholder="Tìm tên tệp..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
          >
            <option value="all">Tất cả loại tệp</option>
            <option value="image">Hình ảnh</option>
            <option value="audio">Âm thanh (Audio)</option>
          </select>
          <button
            type="button"
            onClick={loadMedia}
            className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold"
          >
            Tìm
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              {asset.fileType === "image" ? (
                <div className="h-40 bg-slate-50 rounded-lg flex items-center justify-center overflow-hidden p-2">
                  <img
                    src={asset.fileUrl}
                    alt={asset.fileName}
                    className="max-h-full object-contain"
                  />
                </div>
              ) : (
                <div className="h-40 bg-amber-50 rounded-lg flex flex-col items-center justify-center p-4 gap-3">
                  <Volume2 className="w-8 h-8 text-amber-600" />
                  <audio controls src={asset.fileUrl} className="w-full h-9" />
                </div>
              )}

              <div>
                <div className="font-bold text-sm truncate" title={asset.fileName}>
                  {asset.fileName}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {(asset.fileSize / 1024).toFixed(1)} KB · {asset.uploadedBy}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(asset.fileUrl);
                    alert(`Đã sao chép đường dẫn: ${asset.fileUrl}`);
                  }}
                  className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold inline-flex items-center justify-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy URL
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(asset.id)}
                  className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
