-- Step 1 of 2. Adds the function the new web app uses to load questions. Safe to run while the old app is live.
CREATE OR REPLACE FUNCTION private.strip_answers(q jsonb) RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN jsonb_typeof(q) <> 'object' THEN q ELSE
    (q - ARRAY['correct_index', 'correct_answer', 'answer', 'accepted_answers', 'explanation', 'sub_questions', 'matching_pairs'])
    || CASE WHEN jsonb_typeof(q->'sub_questions') = 'array' THEN jsonb_build_object('sub_questions',
         (SELECT coalesce(jsonb_agg(private.strip_answers(s) ORDER BY n), '[]') FROM jsonb_array_elements(q->'sub_questions') WITH ORDINALITY t(s, n))) ELSE '{}' END
    -- Keep both columns of a matching question, but sort the right one so it no longer lines up with the left.
    || CASE WHEN jsonb_typeof(q->'matching_pairs') = 'array' THEN jsonb_build_object('matching_pairs', (
         SELECT coalesce(jsonb_agg((l.p - 'right') || jsonb_build_object('right', r.v) ORDER BY l.n), '[]')
         FROM jsonb_array_elements(q->'matching_pairs') WITH ORDINALITY l(p, n)
         JOIN (SELECT x->'right' v, row_number() OVER (ORDER BY x->>'right') n FROM jsonb_array_elements(q->'matching_pairs') x) r USING (n))) ELSE '{}' END
  END
$$;

CREATE OR REPLACE FUNCTION public.get_exam_questions(p_ids uuid[])
RETURNS TABLE (id uuid, questions jsonb, has_answers boolean) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH me AS (
    SELECT auth.uid() uid, EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid()
      AND r.role IN ('admin', 'teacher', 'senior_teacher')) staff
  ), e AS (
    SELECT x.id, x.questions, x.starts_at, me.staff OR x.teacher_id IS NOT DISTINCT FROM me.uid AND me.uid IS NOT NULL AS manages,
      x.is_public, x.show_answers_after AND EXISTS (SELECT 1 FROM public.exam_attempts a
        WHERE a.exam_id = x.id AND a.student_id = me.uid AND a.status <> 'in_progress') AS reviewed
    FROM public.exams x, me
    WHERE x.id = ANY (p_ids) AND (x.is_published OR x.is_public OR me.staff OR x.teacher_id = me.uid)
  ), f AS (
    -- Public mock exams are graded in the visitor's browser, so their answers stay readable.
    SELECT *, coalesce(manages OR is_public OR reviewed, false) AS full_access FROM e
  )
  SELECT f.id,
    CASE WHEN full_access THEN f.questions
         WHEN f.starts_at > now() OR jsonb_typeof(f.questions) <> 'array' THEN '[]'::jsonb
         ELSE (SELECT coalesce(jsonb_agg(private.strip_answers(q) ORDER BY n), '[]') FROM jsonb_array_elements(f.questions) WITH ORDINALITY t(q, n)) END,
    full_access
  FROM f
$$;
REVOKE EXECUTE ON FUNCTION public.get_exam_questions(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_exam_questions(uuid[]) TO anon, authenticated, service_role;
