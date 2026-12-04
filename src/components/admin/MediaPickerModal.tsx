"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Image as ImageIcon,
  Mic,
  Square,
  Upload,
  Volume2,
  X,
} from "lucide-react";

export interface MediaAssetItem {
  id: string;
  fileUrl: string;
  fileType: "image" | "audio";
  fileName: string;
  fileSize: number;
}

interface MediaPickerModalProps {
  open: boolean;
  filterType?: "image" | "audio" | "all";
  onClose: () => void;
  onSelect: (fileUrl: string) => void;
}

export function MediaPickerModal({
  open,
  filterType = "all",
  onClose,
  onSelect,
}: MediaPickerModalProps) {
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const loadAssets = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/media?type=${filterType}`);
      const data = await res.json();
      setAssets(data.assets || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) loadAssets();
  }, [open, filterType]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.asset) {
        setAssets((prev) => [data.asset, ...prev]);
      }
    } finally {
      setUploading(false);
    }
  };

  const toggleRecord = async () => {
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const file = new File([blob], `ghi-am-${Date.now()}.webm`, {
          type: "audio/webm",
        });
        await handleUpload(file);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);
    } catch {
      alert("Trình duyệt không hỗ trợ hoặc chưa cấp quyền Microphone.");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-base">
            Chọn hoặc Tải lên Media ({filterType === "audio" ? "Âm thanh" : filterType === "image" ? "Hình ảnh" : "Tất cả"})
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold cursor-pointer">
            <Upload className="w-4 h-4" />
            {uploading ? "Đang tải lên..." : "Tải tệp từ máy"}
            <input
              type="file"
              accept={
                filterType === "image"
                  ? "image/*"
                  : filterType === "audio"
                    ? "audio/*"
                    : "image/*,audio/*"
              }
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file);
              }}
            />
          </label>

          {(filterType === "audio" || filterType === "all") && (
            <button
              type="button"
              onClick={toggleRecord}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold border ${
                recording
                  ? "bg-rose-600 text-white border-rose-700 animate-pulse"
                  : "bg-white text-slate-800 border-slate-300 hover:bg-slate-100"
              }`}
            >
              {recording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-white" />
                  Dừng & Lưu ghi âm
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-rose-600" />
                  Ghi âm trực tiếp
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              Đang tải thư viện Media...
            </div>
          ) : assets.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              Chưa có tệp nào trong thư viện.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="border border-slate-200 rounded-lg p-3 flex flex-col justify-between gap-2 hover:border-slate-400"
                >
                  {asset.fileType === "image" ? (
                    <div className="h-28 bg-slate-50 rounded flex items-center justify-center overflow-hidden">
                      <img
                        src={asset.fileUrl}
                        alt={asset.fileName}
                        className="max-h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="h-28 bg-amber-50 rounded flex flex-col items-center justify-center p-2 gap-2">
                      <Volume2 className="w-6 h-6 text-amber-600" />
                      <audio controls src={asset.fileUrl} className="w-full h-8" />
                    </div>
                  )}
                  <div className="text-xs font-semibold truncate" title={asset.fileName}>
                    {asset.fileName}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(asset.fileUrl);
                      onClose();
                    }}
                    className="w-full py-1.5 rounded bg-slate-100 hover:bg-slate-900 hover:text-white text-xs font-bold inline-flex items-center justify-center gap-1 transition"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Chọn tệp này
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
