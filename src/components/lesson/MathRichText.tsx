"use client";

import React, { useMemo } from "react";
import katex from "katex";

/**
 * Renders text or HTML containing inline $...$ and block $$...$$ KaTeX math expressions.
 */
export function renderMathInsideHtml(input: string): string {
  if (!input) return "";

  // First replace display math $$...$$
  let processed = input.replace(/\$\$([\s\S]+?)\$\$/g, (_match, expr) => {
    try {
      return `<div class="my-2 overflow-x-auto">${katex.renderToString(expr.trim(), {
        displayMode: true,
        throwOnError: false,
      })}</div>`;
    } catch {
      return expr;
    }
  });

  // Then replace inline math $...$
  processed = processed.replace(/\$([^$\n]+?)\$/g, (_match, expr) => {
    try {
      return katex.renderToString(expr.trim(), {
        displayMode: false,
        throwOnError: false,
      });
    } catch {
      return expr;
    }
  });

  return processed;
}

export function MathFormula({
  formula,
  displayMode = true,
  className = "",
}: {
  formula: string;
  displayMode?: boolean;
  className?: string;
}) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(formula, {
        displayMode,
        throwOnError: false,
      });
    } catch {
      return formula;
    }
  }, [formula, displayMode]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function MathRichText({
  content,
  isHtml = false,
  className = "",
}: {
  content: string;
  isHtml?: boolean;
  className?: string;
}) {
  const rendered = useMemo(() => {
    if (!content) return "";
    if (isHtml) {
      return renderMathInsideHtml(content);
    }
    const escaped = content
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br/>");
    return renderMathInsideHtml(escaped);
  }, [content, isHtml]);

  return (
    <div
      className={`ddk-prose ${className}`}
      dangerouslySetInnerHTML={{ __html: rendered }}
    />
  );
}
