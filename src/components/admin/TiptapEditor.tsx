"use client";

import React, { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Sigma,
  Table as TableIcon,
  Underline as UnderlineIcon,
  X,
} from "lucide-react";
import { MathFormula } from "@/components/lesson/MathRichText";

interface TiptapEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

const MATH_SNIPPETS = [
  { label: "Phân số", tex: "\\frac{a}{b}" },
  { label: "Lũy thừa", tex: "x^{n}" },
  { label: "Căn bậc hai", tex: "\\sqrt{x}" },
  { label: "Nhân / Chia", tex: "3 \\times 4 = 12" },
  { label: "Góc", tex: "\\widehat{O_1}" },
  { label: "Thuộc tập Q", tex: "x \\in \\mathbb{Q}" },
];

export function TiptapEditor({
  value,
  onChange,
  placeholder = "Nhập nội dung lý thuyết...",
}: TiptapEditorProps) {
  const [mathModalOpen, setMathModalOpen] = useState(false);
  const [latexExpr, setLatexExpr] = useState("\\frac{3}{4}");
  const [displayMode, setDisplayMode] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || "", false);
    }
  }, [value, editor]);

  const insertLatex = () => {
    if (!editor || !latexExpr.trim()) return;
    const wrapped = displayMode
      ? `$$${latexExpr.trim()}$$`
      : `$${latexExpr.trim()}$`;
    editor.chain().focus().insertContent(` ${wrapped} `).run();
    setMathModalOpen(false);
  };

  if (!editor) return null;

  return (
    <div className="border border-slate-300 rounded-lg bg-white overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 bg-slate-50 border-b border-slate-200">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-1.5 rounded hover:bg-slate-200 ${
            editor.isActive("bold") ? "bg-slate-200 font-bold" : ""
          }`}
          title="In đậm"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-1.5 rounded hover:bg-slate-200 ${
            editor.isActive("italic") ? "bg-slate-200" : ""
          }`}
          title="In nghiêng"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`p-1.5 rounded hover:bg-slate-200 ${
            editor.isActive("underline") ? "bg-slate-200" : ""
          }`}
          title="Gạch chân"
        >
          <UnderlineIcon className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-slate-300 mx-1" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-1.5 rounded hover:bg-slate-200 ${
            editor.isActive("bulletList") ? "bg-slate-200" : ""
          }`}
          title="Danh sách gạch đầu dòng"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-1.5 rounded hover:bg-slate-200 ${
            editor.isActive("orderedList") ? "bg-slate-200" : ""
          }`}
          title="Danh sách đánh số"
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-slate-300 mx-1" />

        <button
          type="button"
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 2, cols: 2, withHeaderRow: true })
              .run()
          }
          className="p-1.5 rounded hover:bg-slate-200 inline-flex items-center gap-1 text-xs font-semibold"
          title="Chèn bảng"
        >
          <TableIcon className="w-4 h-4" />
          Bảng
        </button>

        <button
          type="button"
          onClick={() => setMathModalOpen(true)}
          className="ml-auto px-2.5 py-1 rounded bg-slate-900 text-[#D4F638] text-xs font-bold inline-flex items-center gap-1 hover:bg-slate-800"
        >
          <Sigma className="w-3.5 h-3.5" />
          Chèn Công thức Toán (LaTeX)
        </button>
      </div>

      {/* Editor Surface */}
      <div className="p-3 ddk-prose text-sm">
        <EditorContent editor={editor} />
      </div>

      {/* Visual LaTeX Formula Modal */}
      {mathModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">
                Trình gõ Công thức Toán (KaTeX)
              </h3>
              <button
                type="button"
                onClick={() => setMathModalOpen(false)}
                className="p-1 rounded hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {MATH_SNIPPETS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setLatexExpr(s.tex)}
                  className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold"
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Mã LaTeX:
              </label>
              <input
                type="text"
                value={latexExpr}
                onChange={(e) => setLatexExpr(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={displayMode}
                onChange={(e) => setDisplayMode(e.target.checked)}
              />
              Hiển thị căn giữa thành dòng riêng ($$...$$)
            </label>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <div className="text-[11px] font-bold text-slate-400 mb-1">
                XEM TRƯỚC TRỰC QUAN
              </div>
              <MathFormula formula={latexExpr} displayMode={displayMode} />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMathModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={insertLatex}
                className="px-4 py-2 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold"
              >
                Chèn vào bài giảng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
