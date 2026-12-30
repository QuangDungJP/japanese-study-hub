import { supabase } from '@/integrations/supabase/client';

/** Every exams column except `questions`, which holds the answers and cannot be selected directly. */
export const EXAM_LIST_COLUMNS =
  'id, class_id, teacher_id, title, title_vi, description, description_vi, instructions, exam_type, exam_category, level, exam_date, start_time, end_time, starts_at, ends_at, duration_minutes, timer_mode, location, meet_link, video_url, thumbnail_url, max_score, passing_score, max_attempts, score_mode, score_rounding, xp_reward, is_public, is_published, allowed_class_ids, anti_cheat, anti_cheat_max_violations, anti_cheat_penalty, anti_cheat_deduct_per_violation, ai_proctoring, proctoring_config, lock_after_end, show_answers_after, shuffle_questions, created_at, updated_at' as const;

/**
 * Adds `questions` to exam rows. Staff get everything; a student gets answers only after submitting
 * (`has_answers`), so never grade or save questions back when it is false.
 */
export async function withQuestions<T extends { id: string }>(exams: T[] | null | undefined): Promise<(T & { questions: any[]; has_answers: boolean })[]> {
  if (!exams?.length) return [];
  const { data, error } = await (supabase as any).rpc('get_exam_questions', { p_ids: exams.map((e) => e.id) });
  if (error) throw error;
  const byId = new Map<string, any>((data || []).map((r: any) => [r.id, r]));
  return exams.map((e) => ({ ...e, questions: byId.get(e.id)?.questions ?? [], has_answers: byId.get(e.id)?.has_answers ?? false }));
}
