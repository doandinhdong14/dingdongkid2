export type EducationLevel = "primary" | "secondary";
export type SubjectCode = "math" | "vietnamese" | "english";
export type TextbookCode = "gdpt2018";
export type UserRole = "student" | "teacher" | "super_admin";
export type LessonStatus = "draft" | "in_review" | "published" | "archived";
export type ProgressStatus =
  | "not_started"
  | "learning_theory"
  | "practicing"
  | "completed";

export type TheoryBlockType =
  | "objective"
  | "concept"
  | "rule_callout"
  | "worked_example"
  | "summary";

export type ExerciseType =
  | "single_choice"
  | "multiple_choice"
  | "fill_in_blank"
  | "matching"
  | "ordering";

export type DifficultyLevel = "easy" | "medium" | "hard";

export type GameTemplate = "flip_match" | "obstacle_run" | "train_sort";

export interface GameConfig {
  enabled: boolean;
  template: GameTemplate;
  title: string;
}

// Theory Block Contents
export interface ObjectiveContent {
  items: string[];
}

export interface ConceptContent {
  html: string;
  image_url?: string;
  audio_url?: string;
  caption?: string;
}

export interface RuleCalloutContent {
  html: string;
  formula?: string;
  label?: string;
}

export interface WorkedExampleContent {
  problem: string;
  steps: string;
  result: string;
  image_url?: string;
}

export interface SummaryContent {
  items: string[];
}

export type TheoryBlockContent =
  | ObjectiveContent
  | ConceptContent
  | RuleCalloutContent
  | WorkedExampleContent
  | SummaryContent;

export interface TheoryBlockDTO {
  id: string;
  lessonId?: string;
  blockType: TheoryBlockType;
  title: string;
  content: TheoryBlockContent;
  orderIndex: number;
}

// Exercise Prompt & Payloads
export interface ExercisePrompt {
  text: string;
  html?: string;
  passage?: string;
}

export interface ChoiceOption {
  id: string;
  text: string;
  image_url?: string;
}

export interface SingleChoicePayload {
  options: ChoiceOption[];
  correct_option_id: string;
}

export interface MultipleChoicePayload {
  options: ChoiceOption[];
  correct_option_ids: string[];
}

export interface FillBlankAnswer {
  blank_id: string;
  accepted_values: string[];
  case_sensitive?: boolean;
}

export interface FillInBlankPayload {
  template_text: string;
  answers: FillBlankAnswer[];
}

export interface MatchingPair {
  id: string;
  left_item: string;
  right_item: string;
  left_image_url?: string;
  right_image_url?: string;
}

export interface MatchingPayload {
  pairs: MatchingPair[];
}

export interface OrderingItem {
  id: string;
  text: string;
}

export interface OrderingPayload {
  items: OrderingItem[];
}

export type ExercisePayload =
  | SingleChoicePayload
  | MultipleChoicePayload
  | FillInBlankPayload
  | MatchingPayload
  | OrderingPayload;

// Student-safe exercise payload (answers stripped before submission)
export interface StudentExerciseDTO {
  id: string;
  questionType: ExerciseType;
  difficulty: DifficultyLevel;
  prompt: ExercisePrompt;
  payload: Record<string, unknown>;
  hint: string;
  audioUrl?: string | null;
  imageUrl?: string | null;
  gameCompatible: boolean;
  orderIndex: number;
}

export interface AdminExerciseDTO {
  id: string;
  lessonId?: string;
  questionType: ExerciseType;
  difficulty: DifficultyLevel;
  prompt: ExercisePrompt;
  payload: ExercisePayload;
  hint: string;
  explanation: string;
  audioUrl?: string | null;
  imageUrl?: string | null;
  gameCompatible: boolean;
  orderIndex: number;
}

// Student Submission Types
export type StudentAnswerValue =
  | { optionId: string } // single_choice
  | { optionIds: string[] } // multiple_choice
  | { blanks: Record<string, string> } // fill_in_blank
  | { matches: Record<string, string> } // matching: leftPairId -> rightPairId
  | { orderedIds: string[] }; // ordering

export interface GradedQuestionResult {
  exerciseId: string;
  isCorrect: boolean;
  difficulty: DifficultyLevel;
  questionType: ExerciseType;
  studentAnswer: StudentAnswerValue | null;
  correctAnswer: unknown;
  explanation: string;
}

export const TEXTBOOK_SERIES_LIST: {
  code: TextbookCode;
  name: string;
  shortName: string;
}[] = [
  {
    code: "gdpt2018",
    name: "Chương trình Giáo dục Phổ thông 2018 (Bộ GD&ĐT)",
    shortName: "Bộ GD&ĐT (GDPT 2018)",
  },
];

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  easy: "Nhận biết",
  medium: "Thông hiểu",
  hard: "Vận dụng",
};

export const STATUS_LABELS: Record<LessonStatus, string> = {
  draft: "Bản nháp",
  in_review: "Chờ duyệt",
  published: "Đã xuất bản",
  archived: "Lưu trữ",
};

export const BLOCK_TYPE_LABELS: Record<TheoryBlockType, string> = {
  objective: "Mục tiêu bài học",
  concept: "Kiến thức trọng tâm",
  rule_callout: "Quy tắc / Ghi nhớ",
  worked_example: "Ví dụ mẫu",
  summary: "Tóm tắt nhanh",
};

export const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  single_choice: "Trắc nghiệm 1 đáp án",
  multiple_choice: "Trắc nghiệm nhiều đáp án",
  fill_in_blank: "Điền vào chỗ trống",
  matching: "Ghép cặp",
  ordering: "Sắp xếp thứ tự",
};

export const GAME_TEMPLATE_LABELS: Record<GameTemplate, string> = {
  flip_match: "Lật thẻ ghép đôi (Matching)",
  obstacle_run: "Vượt chướng ngại vật (Single Choice)",
  train_sort: "Xếp toa tàu (Ordering)",
};

// Exam Types (Cấp 2)
export type ExamType = "15p" | "45p" | "semester";
export type ExamStatus = "draft" | "published" | "archived";

export const EXAM_TYPE_LABELS: Record<ExamType, string> = {
  "15p": "Kiểm tra 15 phút",
  "45p": "Kiểm tra 1 tiết",
  semester: "Kiểm tra học kì",
};

export const EXAM_TYPE_BADGES: Record<ExamType, string> = {
  "15p": "15P",
  "45p": "45P",
  semester: "HK",
};

export const EXAM_TYPE_DEFAULT_DURATION: Record<ExamType, number> = {
  "15p": 15,
  "45p": 45,
  semester: 90,
};

export const EXAM_STATUS_LABELS: Record<ExamStatus, string> = {
  draft: "Bản nháp",
  published: "Đã xuất bản",
  archived: "Lưu trữ",
};
