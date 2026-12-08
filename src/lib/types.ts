export type Provider = "notion" | "onedrive";

export type ItemType = "exam" | "delivery" | "reminder";

export interface Profile {
  id: string;
  full_name: string;
  career: string | null;
  semester_label: string | null;
  created_at: string;
}

export interface Course {
  id: string;
  user_id: string;
  code: string;
  name: string;
  instructor: string | null;
  schedule_summary: string | null;
  passing_grade: number;
  max_grade: number;
  color_hex: string;
  is_archived: boolean;
  created_at: string;
}

export type EvaluationCategory = "quiz" | "midterm" | "final" | "project" | "lab";

export interface Evaluation {
  id: string;
  course_id: string;
  user_id: string;
  title: string;
  category: EvaluationCategory;
  weight_pct: number;
  score: number | null;
  max_score: number;
  due_date: string | null;
  completed: boolean;
  notes: string | null;
}

export interface Reminder {
  id: string;
  user_id: string;
  course_id: string | null;
  title: string;
  description: string | null;
  item_type: ItemType;
  remind_at: string;
  is_done: boolean;
  notified: boolean;
  created_at: string;
}

export interface ExternalConnection {
  id: string;
  user_id: string;
  provider: Provider;
  external_account_label: string;
  encrypted_access_token: string | null;
  encrypted_refresh_token: string | null;
  token_expires_at: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface LinkedResource {
  id: string;
  user_id: string;
  course_id: string | null;
  provider: Provider;
  resource_kind: string;
  external_id: string | null;
  title: string;
  external_url: string;
  mime_or_icon: string | null;
  last_synced_at: string;
}

export interface EngineeringPreset {
  id: string;
  user_id: string;
  course_id: string | null;
  tool_slug: string;
  title: string;
  input_payload: Record<string, unknown>;
  output_payload: Record<string, unknown> | null;
  created_at: string;
}
