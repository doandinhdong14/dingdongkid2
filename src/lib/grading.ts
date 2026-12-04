import { safeJsonParse, safeJsonStringify } from "./json";
import type {
  AdminExerciseDTO,
  DifficultyLevel,
  ExercisePayload,
  ExercisePrompt,
  ExerciseType,
  FillInBlankPayload,
  GradedQuestionResult,
  MatchingPayload,
  MultipleChoicePayload,
  OrderingPayload,
  SingleChoicePayload,
  StudentAnswerValue,
  StudentExerciseDTO,
} from "@/types/curriculum";

export interface RawExerciseLike {
  id: string;
  questionType: string;
  difficulty: string;
  prompt: unknown;
  payload: unknown;
  hint: string;
  explanation: string;
  audioUrl: string | null;
  imageUrl: string | null;
  gameCompatible: boolean;
  orderIndex: number;
}

/**
 * Normalizes an inline AdminExerciseDTO (from Exam.exercises JSON) into a RawExerciseLike
 * record suitable for toStudentExerciseDTO and gradeSingleExercise.
 */
export function inlineExerciseToRaw(ex: AdminExerciseDTO, index = 0): RawExerciseLike {
  return {
    id: ex.id,
    questionType: ex.questionType,
    difficulty: ex.difficulty || "easy",
    prompt: safeJsonStringify(ex.prompt ?? { text: "" }),
    payload: safeJsonStringify(ex.payload ?? {}),
    hint: ex.hint ?? "",
    explanation: ex.explanation ?? "",
    audioUrl: ex.audioUrl ?? null,
    imageUrl: ex.imageUrl ?? null,
    gameCompatible: Boolean(ex.gameCompatible),
    orderIndex: ex.orderIndex ?? index,
  };
}

function normalizeText(value: string, caseSensitive = false): string {
  const trimmed = value.trim().replace(/\s+/g, " ");
  return caseSensitive ? trimmed : trimmed.toLowerCase();
}

/**
 * Deterministic shuffle using a seed string (exerciseId) so ordering/matching
 * items are presented shuffled without flickering on re-render.
 */
export function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const copy = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  // Ensure ordering isn't accidentally identical to canonical order when >= 2 items
  if (
    copy.length >= 2 &&
    copy.every((item, idx) => item === items[idx])
  ) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}

/**
 * Auto-evaluates if an exercise is suitable for Phase 2 mini-games
 * (concise text, no long reading passage).
 */
export function computeGameCompatible(
  prompt: ExercisePrompt,
  questionType: ExerciseType
): boolean {
  if (prompt.passage && prompt.passage.trim().length > 120) return false;
  if (prompt.text && prompt.text.trim().length > 220) return false;
  if (questionType === "multiple_choice") return false;
  return true;
}

/**
 * Strips correct answer fields before sending exercises to students.
 */
export function toStudentExerciseDTO(raw: {
  id: string;
  questionType: string;
  difficulty: string;
  prompt: unknown;
  payload: unknown;
  hint: string;
  audioUrl: string | null;
  imageUrl: string | null;
  gameCompatible: boolean;
  orderIndex: number;
}): StudentExerciseDTO {
  const questionType = raw.questionType as ExerciseType;
  const prompt = safeJsonParse<ExercisePrompt>(raw.prompt, { text: "" });
  const payload = safeJsonParse<ExercisePayload>(raw.payload, {} as ExercisePayload);

  let safePayload: Record<string, unknown> = {};

  switch (questionType) {
    case "single_choice": {
      const p = payload as SingleChoicePayload;
      safePayload = { options: p.options ?? [] };
      break;
    }
    case "multiple_choice": {
      const p = payload as MultipleChoicePayload;
      safePayload = { options: p.options ?? [] };
      break;
    }
    case "fill_in_blank": {
      const p = payload as FillInBlankPayload;
      safePayload = {
        template_text: p.template_text ?? "",
        blank_ids: (p.answers ?? []).map((a) => a.blank_id),
      };
      break;
    }
    case "matching": {
      const p = payload as MatchingPayload;
      const pairs = p.pairs ?? [];
      const leftItems = pairs.map((pair) => ({
        id: pair.id,
        text: pair.left_item,
        image_url: pair.left_image_url,
      }));
      const rightItems = deterministicShuffle(
        pairs.map((pair) => ({
          id: pair.id,
          text: pair.right_item,
          image_url: pair.right_image_url,
        })),
        raw.id
      );
      safePayload = { left_items: leftItems, right_items: rightItems };
      break;
    }
    case "ordering": {
      const p = payload as OrderingPayload;
      safePayload = {
        items: deterministicShuffle(p.items ?? [], raw.id),
      };
      break;
    }
  }

  return {
    id: raw.id,
    questionType,
    difficulty: raw.difficulty as DifficultyLevel,
    prompt,
    payload: safePayload,
    hint: raw.hint,
    audioUrl: raw.audioUrl,
    imageUrl: raw.imageUrl,
    gameCompatible: raw.gameCompatible,
    orderIndex: raw.orderIndex,
  };
}

/**
 * Grades a single exercise against its stored payload.
 */
export function gradeSingleExercise(
  raw: {
    id: string;
    questionType: string;
    difficulty: string;
    payload: unknown;
    explanation: string;
  },
  answer: StudentAnswerValue | null | undefined
): GradedQuestionResult {
  const questionType = raw.questionType as ExerciseType;
  const difficulty = raw.difficulty as DifficultyLevel;
  const payload = safeJsonParse<ExercisePayload>(raw.payload, {} as ExercisePayload);

  let isCorrect = false;
  let correctAnswer: unknown = null;

  switch (questionType) {
    case "single_choice": {
      const p = payload as SingleChoicePayload;
      correctAnswer = p.correct_option_id;
      const studentOpt =
        answer && "optionId" in answer ? answer.optionId : null;
      isCorrect = Boolean(studentOpt && studentOpt === p.correct_option_id);
      break;
    }
    case "multiple_choice": {
      const p = payload as MultipleChoicePayload;
      const expected = [...(p.correct_option_ids ?? [])].sort();
      correctAnswer = expected;
      const actual =
        answer && "optionIds" in answer
          ? [...new Set(answer.optionIds)].sort()
          : [];
      isCorrect =
        expected.length > 0 &&
        expected.length === actual.length &&
        expected.every((val, i) => val === actual[i]);
      break;
    }
    case "fill_in_blank": {
      const p = payload as FillInBlankPayload;
      const answers = p.answers ?? [];
      correctAnswer = answers.reduce<Record<string, string[]>>((acc, a) => {
        acc[a.blank_id] = a.accepted_values;
        return acc;
      }, {});
      const studentBlanks =
        answer && "blanks" in answer ? answer.blanks : {};
      isCorrect =
        answers.length > 0 &&
        answers.every((blank) => {
          const rawInput = studentBlanks[blank.blank_id] ?? "";
          const normInput = normalizeText(rawInput, blank.case_sensitive);
          if (!normInput) return false;
          return blank.accepted_values.some(
            (accepted) =>
              normalizeText(accepted, blank.case_sensitive) === normInput
          );
        });
      break;
    }
    case "matching": {
      const p = payload as MatchingPayload;
      const pairs = p.pairs ?? [];
      correctAnswer = pairs.reduce<Record<string, string>>((acc, pair) => {
        acc[pair.id] = pair.id;
        return acc;
      }, {});
      const studentMatches =
        answer && "matches" in answer ? answer.matches : {};
      isCorrect =
        pairs.length > 0 &&
        pairs.every((pair) => studentMatches[pair.id] === pair.id);
      break;
    }
    case "ordering": {
      const p = payload as OrderingPayload;
      const expectedIds = (p.items ?? []).map((item) => item.id);
      correctAnswer = expectedIds;
      const actualIds =
        answer && "orderedIds" in answer ? answer.orderedIds : [];
      isCorrect =
        expectedIds.length > 0 &&
        expectedIds.length === actualIds.length &&
        expectedIds.every((id, idx) => id === actualIds[idx]);
      break;
    }
  }

  return {
    exerciseId: raw.id,
    isCorrect,
    difficulty,
    questionType,
    studentAnswer: answer ?? null,
    correctAnswer,
    explanation: raw.explanation,
  };
}
