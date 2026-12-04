"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
  Volume2,
} from "lucide-react";
import { TiptapEditor } from "./TiptapEditor";
import { MediaPickerModal } from "./MediaPickerModal";
import { MathFormula } from "@/components/lesson/MathRichText";
import type {
  ConceptContent,
  ObjectiveContent,
  RuleCalloutContent,
  SummaryContent,
  TheoryBlockDTO,
  TheoryBlockType,
  WorkedExampleContent,
} from "@/types/curriculum";
import { BLOCK_TYPE_LABELS } from "@/types/curriculum";

interface TheoryBuilderTabProps {
  lessonId: string;
  blocks: TheoryBlockDTO[];
  onChange: (blocks: TheoryBlockDTO[]) => void;
}

function defaultContentForType(type: TheoryBlockType) {
  switch (type) {
    case "objective":
      return { items: ["Mục tiêu 1: ..."] };
    case "concept":
      return { html: "<p>Nhập kiến thức trọng tâm tại đây...</p>", image_url: "", audio_url: "", caption: "" };
    case "rule_callout":
      return { label: "Ghi nhớ", formula: "", html: "<p>Nhập quy tắc cần nhớ...</p>" };
    case "worked_example":
      return { problem: "", steps: "", result: "" };
    case "summary":
      return { items: ["Ý chốt 1: ..."] };
  }
}

export function TheoryBuilderTab({
  lessonId,
  blocks,
  onChange,
}: TheoryBuilderTabProps) {
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [mediaPicker, setMediaPicker] = useState<{
    blockIdx: number;
    field: "image_url" | "audio_url";
  } | null>(null);

  const addBlock = (blockType: TheoryBlockType) => {
    const newBlock: TheoryBlockDTO = {
      id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      blockType,
      title: BLOCK_TYPE_LABELS[blockType],
      content: defaultContentForType(blockType),
      orderIndex: blocks.length + 1,
    };
    setHasUnsaved(true);
    onChange([...blocks, newBlock]);
  };

  const applyStandardTemplate = () => {
    const standardOrder: TheoryBlockType[] = [
      "objective",
      "concept",
      "rule_callout",
      "worked_example",
      "summary",
    ];
    const existingTypes = new Set(blocks.map((b) => b.blockType));
    const missing = standardOrder
      .filter((t) => !existingTypes.has(t))
      .map((t, idx) => ({
        id: `temp-${Date.now()}-${idx}-${t}`,
        blockType: t,
        title: BLOCK_TYPE_LABELS[t],
        content: defaultContentForType(t),
        orderIndex: blocks.length + idx + 1,
      }));
    if (missing.length === 0) {
      setSavedNotice("Bài học đã có đủ cả 5 loại block chuẩn!");
      setTimeout(() => setSavedNotice(""), 2500);
      return;
    }
    setHasUnsaved(true);
    onChange([...blocks, ...missing]);
  };

  const updateBlock = (idx: number, patch: Partial<TheoryBlockDTO>) => {
    const next = [...blocks];
    next[idx] = { ...next[idx], ...patch };
    setHasUnsaved(true);
    onChange(next);
  };

  const removeBlock = (idx: number) => {
    setHasUnsaved(true);
    onChange(blocks.filter((_, i) => i !== idx));
  };

  const moveBlock = (from: number, to: number) => {
    if (to < 0 || to >= blocks.length) return;
    const next = [...blocks];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setHasUnsaved(true);
    onChange(next);
  };

  const handleSaveTheory = async () => {
    setSaving(true);
    setSavedNotice("");
    try {
      const res = await fetch(`/api/admin/lessons/${lessonId}/theory`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blocks }),
      });
      const data = await res.json();
      if (res.ok && data.blocks) {
        onChange(data.blocks);
        setHasUnsaved(false);
        setSavedNotice("Đã lưu toàn bộ khối Lý thuyết!");
        setTimeout(() => setSavedNotice(""), 3000);
      } else {
        alert(data.error || "Không thể lưu lý thuyết.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={applyStandardTemplate}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-300 text-xs font-extrabold text-amber-950 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Nạp khung 5 phần chuẩn
          </button>
          <span className="text-xs font-bold text-slate-500 mx-1">
            hoặc thêm lẻ:
          </span>
          {(Object.keys(BLOCK_TYPE_LABELS) as TheoryBlockType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => addBlock(type)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              {BLOCK_TYPE_LABELS[type]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {hasUnsaved && (
            <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
              Có thay đổi chưa lưu
            </span>
          )}
          {savedNotice && (
            <span className="text-xs font-bold text-emerald-600">
              {savedNotice}
            </span>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveTheory}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold hover:bg-slate-800 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Đang lưu..." : "Lưu Lý thuyết"}
          </button>
        </div>
      </div>

      {/* Block List */}
      {blocks.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-slate-500 text-sm">
          Chưa có khối lý thuyết nào. Bấm các nút <strong>+ Thêm Block</strong> phía trên để bắt đầu lắp ghép bài giảng!
        </div>
      ) : (
        <div className="space-y-4">
          {blocks.map((block, idx) => (
            <div
              key={block.id || idx}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null && dragIdx !== idx) {
                  moveBlock(dragIdx, idx);
                }
                setDragIdx(null);
              }}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4"
            >
              {/* Block Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                  <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
                  <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-bold shrink-0">
                    #{idx + 1} · {BLOCK_TYPE_LABELS[block.blockType]}
                  </span>
                  <input
                    type="text"
                    value={block.title}
                    onChange={(e) =>
                      updateBlock(idx, { title: e.target.value })
                    }
                    placeholder="Tiêu đề block..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-bold"
                  />
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveBlock(idx, idx - 1)}
                    className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30"
                    title="Lên"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === blocks.length - 1}
                    onClick={() => moveBlock(idx, idx + 1)}
                    className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30"
                    title="Xuống"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBlock(idx)}
                    className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 ml-1"
                    title="Xóa block"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Block Body Editor */}
              {(block.blockType === "objective" ||
                block.blockType === "summary") && (() => {
                const items =
                  ((block.content as ObjectiveContent | SummaryContent).items) ??
                  [];
                return (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-600">
                      Danh sách các ý (hỗ trợ công thức LaTeX dạng <code>$...$</code>):
                    </div>
                    {items.map((it, itemIdx) => (
                      <div key={itemIdx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={it}
                          onChange={(e) => {
                            const nextItems = [...items];
                            nextItems[itemIdx] = e.target.value;
                            updateBlock(idx, { content: { items: nextItems } });
                          }}
                          className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const nextItems = items.filter(
                              (_, i) => i !== itemIdx
                            );
                            updateBlock(idx, { content: { items: nextItems } });
                          }}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock(idx, {
                          content: { items: [...items, ""] },
                        })
                      }
                      className="text-xs font-bold text-sky-700 hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Thêm dòng
                    </button>
                  </div>
                );
              })()}

              {block.blockType === "concept" && (() => {
                const c = block.content as ConceptContent;
                return (
                  <div className="space-y-3">
                    <TiptapEditor
                      value={c.html || ""}
                      onChange={(html) =>
                        updateBlock(idx, { content: { ...c, html } })
                      }
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700 inline-flex items-center gap-1">
                            <ImageIcon className="w-3.5 h-3.5" /> Ảnh minh họa
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setMediaPicker({ blockIdx: idx, field: "image_url" })
                            }
                            className="text-xs font-bold text-sky-700 hover:underline"
                          >
                            Chọn từ Thư viện
                          </button>
                        </div>
                        <input
                          type="text"
                          value={c.image_url || ""}
                          onChange={(e) =>
                            updateBlock(idx, {
                              content: { ...c, image_url: e.target.value },
                            })
                          }
                          placeholder="/media/... hoặc URL ảnh"
                          className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs bg-white"
                        />
                        <input
                          type="text"
                          value={c.caption || ""}
                          onChange={(e) =>
                            updateBlock(idx, {
                              content: { ...c, caption: e.target.value },
                            })
                          }
                          placeholder="Chú thích ảnh (tùy chọn)..."
                          className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs bg-white"
                        />
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700 inline-flex items-center gap-1">
                            <Volume2 className="w-3.5 h-3.5" /> Audio đọc mẫu
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setMediaPicker({ blockIdx: idx, field: "audio_url" })
                            }
                            className="text-xs font-bold text-sky-700 hover:underline"
                          >
                            Chọn / Ghi âm Audio
                          </button>
                        </div>
                        <input
                          type="text"
                          value={c.audio_url || ""}
                          onChange={(e) =>
                            updateBlock(idx, {
                              content: { ...c, audio_url: e.target.value },
                            })
                          }
                          placeholder="/uploads/... hoặc URL audio"
                          className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs bg-white"
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}

              {block.blockType === "rule_callout" && (() => {
                const c = block.content as RuleCalloutContent;
                return (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Nhãn khung nổi bật
                        </label>
                        <input
                          type="text"
                          value={c.label || ""}
                          onChange={(e) =>
                            updateBlock(idx, {
                              content: { ...c, label: e.target.value },
                            })
                          }
                          placeholder="VD: Định lí / Quy tắc vàng"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Công thức Toán LaTeX nổi bật (tùy chọn)
                        </label>
                        <input
                          type="text"
                          value={c.formula || ""}
                          onChange={(e) =>
                            updateBlock(idx, {
                              content: { ...c, formula: e.target.value },
                            })
                          }
                          placeholder="VD: x = \frac{a}{b}"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                        />
                      </div>
                    </div>
                    {c.formula && (
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
                        <MathFormula formula={c.formula} displayMode />
                      </div>
                    )}
                    <TiptapEditor
                      value={c.html || ""}
                      onChange={(html) =>
                        updateBlock(idx, { content: { ...c, html } })
                      }
                    />
                  </div>
                );
              })()}

              {block.blockType === "worked_example" && (() => {
                const c = block.content as WorkedExampleContent;
                return (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        1. Đề bài ví dụ
                      </label>
                      <textarea
                        rows={2}
                        value={c.problem || ""}
                        onChange={(e) =>
                          updateBlock(idx, {
                            content: { ...c, problem: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        2. Các bước giải / Phân tích
                      </label>
                      <textarea
                        rows={3}
                        value={c.steps || ""}
                        onChange={(e) =>
                          updateBlock(idx, {
                            content: { ...c, steps: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        3. Kết quả
                      </label>
                      <input
                        type="text"
                        value={c.result || ""}
                        onChange={(e) =>
                          updateBlock(idx, {
                            content: { ...c, result: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold"
                      />
                    </div>
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
      )}

      <MediaPickerModal
        open={Boolean(mediaPicker)}
        filterType={mediaPicker?.field === "audio_url" ? "audio" : "image"}
        onClose={() => setMediaPicker(null)}
        onSelect={(url) => {
          if (!mediaPicker) return;
          const b = blocks[mediaPicker.blockIdx];
          if (!b) return;
          updateBlock(mediaPicker.blockIdx, {
            content: { ...b.content, [mediaPicker.field]: url },
          });
        }}
      />
    </div>
  );
}
