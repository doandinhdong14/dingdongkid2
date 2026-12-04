import * as XLSX from "xlsx";
import type {
  DifficultyLevel,
  ExercisePayload,
  ExercisePrompt,
  ExerciseType,
} from "@/types/curriculum";

export interface RawBulkExercise {
  questionType: ExerciseType;
  difficulty: DifficultyLevel;
  prompt: ExercisePrompt;
  payload: ExercisePayload;
  hint?: string;
  explanation?: string;
  audioUrl?: string | null;
  imageUrl?: string | null;
  gameCompatible?: boolean;
}

export function parseSpreadsheetRows(
  rows: Record<string, unknown>[]
): RawBulkExercise[] {
  const result: RawBulkExercise[] = [];

  for (const row of rows) {
    const qType = String(row.question_type || "single_choice").trim() as ExerciseType;
    const difficulty = String(row.difficulty || "easy").trim() as DifficultyLevel;
    const promptText = String(row.prompt || "").trim();
    if (!promptText) continue;

    const hint = String(row.hint || "").trim();
    const explanation = String(row.explanation || "").trim();

    if (qType === "single_choice" || qType === "multiple_choice") {
      const options = [
        { id: "a", text: String(row.option_a || "").trim() },
        { id: "b", text: String(row.option_b || "").trim() },
        { id: "c", text: String(row.option_c || "").trim() },
        { id: "d", text: String(row.option_d || "").trim() },
      ].filter((o) => o.text.length > 0);

      const rawCorrect = String(row.correct_answer || "a")
        .toLowerCase()
        .split(/[,;|]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const payload: ExercisePayload =
        qType === "single_choice"
          ? { options, correct_option_id: rawCorrect[0] || "a" }
          : {
              options,
              correct_option_ids: rawCorrect.length > 0 ? rawCorrect : ["a"],
            };

      result.push({
        questionType: qType,
        difficulty,
        prompt: { text: promptText },
        payload,
        hint,
        explanation,
      });
    } else if (qType === "fill_in_blank") {
      const templateText = String(row.template_text || promptText).trim();
      const accepted = String(row.correct_answer || "")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean);

      result.push({
        questionType: "fill_in_blank",
        difficulty,
        prompt: { text: promptText },
        payload: {
          template_text: templateText.includes("{{blank_1}}")
            ? templateText
            : `${templateText} {{blank_1}}`,
          answers: [
            {
              blank_id: "blank_1",
              accepted_values: accepted.length ? accepted : [""],
            },
          ],
        },
        hint,
        explanation,
      });
    }
  }

  return result;
}

export function parseSpreadsheetBuffer(buffer: ArrayBuffer): RawBulkExercise[] {
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, {
    defval: "",
  });
  return parseSpreadsheetRows(rows);
}
