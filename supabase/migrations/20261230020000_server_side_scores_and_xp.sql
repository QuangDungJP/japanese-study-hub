-- Scores, XP, streaks and badges are decided here, not by the browser.
-- "A client write" below means auth.uid() is set; the service role and SQL editor have no auth.uid().
CREATE SCHEMA IF NOT EXISTS private;

-- ── 1. Exam grading: same rules as src/lib/examGradingUtils.ts; change both together ──
CREATE OR REPLACE FUNCTION private.json_text(v jsonb) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE jsonb_typeof(v)
    WHEN 'array' THEN (SELECT string_agg(coalesce(x #>> '{}', ''), ',' ORDER BY n) FROM jsonb_array_elements(v) WITH ORDINALITY t(x, n))
    ELSE v #>> '{}' END
$$;

CREATE OR REPLACE FUNCTION private.answer_given(v jsonb) RETURNS boolean LANGUAGE plpgsql IMMUTABLE AS $$
BEGIN
  IF v IS NULL OR v IN ('null'::jsonb, '""'::jsonb) THEN RETURN false; END IF;
  IF jsonb_typeof(v) = 'array' THEN
    RETURN EXISTS (SELECT 1 FROM jsonb_array_elements(v) x WHERE private.answer_given(x));
  ELSIF jsonb_typeof(v) = 'object' THEN
    RETURN EXISTS (SELECT 1 FROM jsonb_each(v) x WHERE private.answer_given(x.value));
  END IF;
  RETURN true;
END $$;

CREATE OR REPLACE FUNCTION private.normalize_answer(t text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT lower(btrim(regexp_replace(
    translate(t, '.,/#!$%^&*;:{}=-_`~()。、，．！？／・「」『』【】（）', repeat(' ', 40)),
    '[\s\u3000\u00a0]+', ' ', 'g')))
$$;

CREATE OR REPLACE FUNCTION private.option_index(v jsonb, options jsonb) RETURNS numeric LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE
  s text; len int := 0; i int;
BEGIN
  IF v IS NULL OR v IN ('null'::jsonb, '""'::jsonb) THEN RETURN NULL; END IF;
  IF jsonb_typeof(v) = 'number' THEN RETURN (v #>> '{}')::numeric; END IF;
  IF jsonb_typeof(options) = 'array' THEN len := jsonb_array_length(options); END IF;
  s := btrim(private.json_text(v), E' \t\r\n\u3000');
  IF s = '' THEN RETURN NULL; END IF;
  IF s ~ '^[0-9]{1,6}$' AND (len = 0 OR s::int < len) THEN RETURN s::int; END IF;
  IF length(s) = 1 THEN
    i := strpos('ABCDEFGH', upper(s)) - 1;
    IF i >= 0 AND (len = 0 OR i < len) THEN RETURN i; END IF;
  END IF;
  IF len > 0 THEN
    SELECT n - 1 INTO i FROM jsonb_array_elements(options) WITH ORDINALITY t(o, n)
      WHERE lower(btrim(coalesce(o #>> '{}', ''), E' \t\r\n\u3000')) = lower(s) ORDER BY n LIMIT 1;
    RETURN i;
  END IF;
  RETURN NULL;
END $$;

CREATE OR REPLACE FUNCTION private.item_correct(item jsonb, ans jsonb) RETURNS boolean LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE
  kind text := coalesce(nullif(item->>'type', ''), 'multiple_choice');
  opts jsonb := CASE WHEN jsonb_typeof(item->'options') = 'array' THEN item->'options' ELSE '[]'::jsonb END;
  accepted text[]; parts text[]; given text; norm text; correct numeric; chosen numeric;
BEGIN
  IF NOT private.answer_given(ans) OR kind IN ('essay', 'speaking', 'roleplay', 'audio_record') THEN RETURN false; END IF;

  IF kind IN ('short_answer', 'fill_blank') THEN
    SELECT array_agg(a ORDER BY n) INTO accepted FROM (
      SELECT private.normalize_answer(raw) a, min(n) n FROM (
        SELECT x #>> '{}' raw, n FROM jsonb_array_elements(
          CASE WHEN jsonb_typeof(item->'accepted_answers') = 'array' THEN item->'accepted_answers' ELSE '[]'::jsonb END
        ) WITH ORDINALITY t(x, n)
        UNION ALL SELECT item->>'correct_answer', 100000
        UNION ALL SELECT item->>'answer', 100001
      ) r WHERE raw IS NOT NULL GROUP BY 1
    ) s WHERE a <> '';
    given := btrim(private.json_text(ans), E' \t\r\n\u3000');
    norm := private.normalize_answer(given);
    IF accepted IS NULL OR norm = '' THEN RETURN false; END IF;
    IF norm = ANY (accepted) OR norm = array_to_string(accepted, ' ') OR norm = array_to_string(accepted, '') THEN RETURN true; END IF;
    SELECT array_agg(p) INTO parts FROM (
      SELECT private.normalize_answer(x) p FROM regexp_split_to_table(given, '[/／\n,、;；\u3000]+|\s{2,}') x
    ) s WHERE p <> '';
    RETURN coalesce(array_length(parts, 1), 0) > 1 AND parts <@ accepted;
  END IF;

  IF kind = 'matching' THEN
    IF jsonb_typeof(item->'matching_pairs') IS DISTINCT FROM 'array' OR jsonb_array_length(item->'matching_pairs') = 0
      OR jsonb_typeof(ans) NOT IN ('array', 'object') THEN RETURN false; END IF;
    RETURN NOT EXISTS (
      SELECT 1 FROM jsonb_array_elements(item->'matching_pairs') WITH ORDINALITY t(p, n)
      WHERE (CASE jsonb_typeof(ans) WHEN 'array' THEN ans->(n - 1)::int ELSE ans->((n - 1)::text) END) IS DISTINCT FROM p->'right');
  END IF;

  correct := coalesce(private.option_index(item->'correct_index', opts), private.option_index(item->'correct_answer', opts),
                      private.option_index(item->'answer', opts), 0);
  IF kind = 'true_false' THEN
    IF jsonb_array_length(opts) < 2 THEN opts := '["Đúng (True)", "Sai (False)"]'; END IF;
    chosen := private.option_index(ans, opts);
    IF chosen IS NULL THEN
      given := lower(btrim(private.json_text(ans)));
      RETURN (correct = 0 AND given IN ('true', 'đúng')) OR (correct = 1 AND given IN ('false', 'sai'));
    END IF;
    RETURN chosen = correct;
  END IF;
  chosen := private.option_index(ans, opts);
  RETURN chosen IS NOT NULL AND chosen = correct;
END $$;

-- One row per gradable item. `answers` is the array the app stores: one entry per question, config rows excluded.
CREATE OR REPLACE FUNCTION private.graded_items(questions jsonb, answers jsonb)
RETURNS TABLE (question jsonb, is_sub boolean, points numeric, correct boolean) LANGUAGE sql IMMUTABLE AS $$
  WITH q AS (
    SELECT x, (row_number() OVER (ORDER BY n) - 1)::int i
    FROM jsonb_array_elements(CASE WHEN jsonb_typeof(questions) = 'array' THEN questions ELSE '[]'::jsonb END) WITH ORDINALITY t(x, n)
    WHERE jsonb_typeof(x) = 'object' AND coalesce(x->>'type', '') NOT IN ('system_config', 'pool_config')
      AND coalesce(x->>'id', '') <> 'scoring_rules_config'
  ), p AS (
    SELECT x, i, coalesce((x->>'is_passage')::boolean, false) AND jsonb_typeof(x->'sub_questions') = 'array'
                 AND jsonb_array_length(CASE WHEN jsonb_typeof(x->'sub_questions') = 'array' THEN x->'sub_questions' ELSE '[]'::jsonb END) > 0 AS passage
    FROM q
  )
  SELECT x, false, (x->>'points')::numeric, private.item_correct(x, answers->i) FROM p WHERE NOT passage
  UNION ALL
  SELECT x, true, (s->>'points')::numeric, private.item_correct(s, answers->i->(m - 1)::int)
  FROM p, jsonb_array_elements(CASE WHEN passage THEN x->'sub_questions' ELSE '[]'::jsonb END) WITH ORDINALITY u(s, m) WHERE passage
$$;

CREATE OR REPLACE FUNCTION private.grade_exam(e public.exams, answers jsonb) RETURNS jsonb LANGUAGE plpgsql STABLE AS $$
DECLARE
  raw numeric; total numeric; out_of numeric; scaled numeric;
  cfg jsonb; lvl text; has_vocab boolean;
  vc float8; vt float8; rc float8; rt float8; lc float8; lt float8;
  a int; b int; c int; pa int; pb int; pc int; breakdown jsonb; kaiwa numeric; score int;
BEGIN
  IF e.exam_type IS DISTINCT FROM 'jlpt_mock' THEN
    SELECT coalesce(sum(coalesce(points, CASE WHEN is_sub THEN 2 ELSE 1 END)) FILTER (WHERE correct), 0),
           coalesce(sum(coalesce(points, CASE WHEN is_sub THEN 2 ELSE 1 END)), 0)
      INTO raw, total FROM private.graded_items(e.questions, answers);
    IF e.score_mode = 'scaled' AND total > 0 THEN
      out_of := CASE WHEN coalesce(e.max_score, 0) > 0 THEN e.max_score ELSE total END;
      scaled := raw / total * out_of;
      scaled := CASE e.score_rounding WHEN 'floor' THEN floor(scaled) WHEN 'ceil' THEN ceil(scaled) ELSE round(scaled) END;
    ELSE
      out_of := CASE WHEN total > 0 THEN total WHEN coalesce(e.max_score, 0) > 0 THEN e.max_score ELSE 10 END;
      scaled := raw;
    END IF;
    RETURN jsonb_build_object('score', round(scaled), 'total', round(out_of), 'raw_score', raw, 'raw_total', total);
  END IF;

  SELECT x->'config' INTO cfg FROM jsonb_array_elements(e.questions) x WHERE x->>'type' = 'system_config' LIMIT 1;
  lvl := CASE WHEN upper(e.level) ~ '^N[1-5]$' THEN upper(e.level) WHEN upper(e.exam_category) ~ '^N[1-5]$' THEN upper(e.exam_category) ELSE 'N4' END;

  WITH g AS (
    SELECT coalesce(points, 5)::float8 pts, correct, coalesce(question->>'skill', '') skill, coalesce(question->>'audio_url', '') audio
    FROM private.graded_items(e.questions, answers)
  ), v AS (
    SELECT *, (skill IN ('vocabulary', 'kanji') OR (skill = '' AND audio = '')) is_vocab,
      bool_or(skill IN ('vocabulary', 'kanji') OR (skill = '' AND audio = '')) OVER () any_vocab FROM g
  ), s AS (
    SELECT pts, correct, CASE WHEN is_vocab OR NOT any_vocab THEN 'v' WHEN skill IN ('reading', 'grammar') THEN 'r'
      WHEN skill = 'listening' OR (audio <> '' AND skill <> 'kaiwa') THEN 'l' END sec FROM v
  )
  SELECT coalesce(sum(pts) FILTER (WHERE sec = 'v' AND correct), 0), coalesce(sum(pts) FILTER (WHERE sec = 'v'), 0),
         coalesce(sum(pts) FILTER (WHERE sec = 'r' AND correct), 0), coalesce(sum(pts) FILTER (WHERE sec = 'r'), 0),
         coalesce(sum(pts) FILTER (WHERE sec = 'l' AND correct), 0), coalesce(sum(pts) FILTER (WHERE sec = 'l'), 0)
    INTO vc, vt, rc, rt, lc, lt FROM s;

  pc := coalesce(nullif((cfg->'section_pass'->>'listening')::numeric, 0), 19);
  c := floor((CASE WHEN lt > 0 THEN lc / lt ELSE (vc + rc) / greatest(1, vt + rt) END) * 60 + 0.5);
  IF lvl IN ('N4', 'N5') THEN
    pa := coalesce(nullif((cfg->'section_pass'->>'combined')::numeric, 0), 38);
    a := floor((vc + rc) / greatest(1, vt + rt) * 120 + 0.5);
    score := a + c;
    breakdown := jsonb_build_object('knowledge', jsonb_build_object('score', a, 'max', 120, 'passed', a >= pa, 'min', pa, 'name', 'Kiến thức NN & Đọc hiểu'));
  ELSE
    pa := coalesce(nullif((cfg->'section_pass'->>'language')::numeric, 0), 19);
    pb := coalesce(nullif((cfg->'section_pass'->>'reading')::numeric, 0), 19);
    a := floor(vc / greatest(1, vt) * 60 + 0.5);
    b := floor(rc / greatest(1, rt) * 60 + 0.5);
    score := a + b + c;
    breakdown := jsonb_build_object(
      'vocab', jsonb_build_object('score', a, 'max', 60, 'passed', a >= pa, 'min', pa, 'name', 'Từ vựng/Ngữ pháp'),
      'reading', jsonb_build_object('score', b, 'max', 60, 'passed', b >= pb, 'min', pb, 'name', 'Đọc hiểu'));
  END IF;
  breakdown := breakdown || jsonb_build_object('listening', jsonb_build_object('score', c, 'max', 60, 'passed', c >= pc, 'min', pc, 'name', 'Nghe hiểu'));
  SELECT sum(coalesce(nullif((x->>'points')::numeric, 0), 10)) INTO kaiwa FROM jsonb_array_elements(e.questions) x
    WHERE x->>'skill' = 'kaiwa' OR x->>'type' = 'audio_record';
  IF kaiwa IS NOT NULL THEN
    breakdown := breakdown || jsonb_build_object('kaiwa', jsonb_build_object('score', 'Pending', 'max', kaiwa, 'passed', true, 'min', 0, 'name', 'Giao tiếp (Kaiwa)'));
  END IF;
  RETURN jsonb_build_object('score', score, 'total', coalesce(nullif(e.max_score, 0), 180), 'metadata', jsonb_build_object(
    'scoreBreakdown', breakdown,
    'predicted_real', least(180, greatest(0, floor(score * coalesce(nullif((cfg->>'difficulty_factor')::float8, 0), 1) + 0.5)))));
END $$;

CREATE OR REPLACE FUNCTION private.guard_exam_attempt() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  e public.exams; g jsonb; used int; who uuid := auth.uid();
BEGIN
  IF who IS NULL OR who IS DISTINCT FROM (CASE WHEN TG_OP = 'DELETE' THEN OLD.student_id ELSE NEW.student_id END)
     OR public.has_role(who, 'admin') THEN
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
  END IF;
  SELECT * INTO e FROM public.exams WHERE id = CASE WHEN TG_OP = 'INSERT' THEN NEW.exam_id ELSE OLD.exam_id END;

  -- The JLPT mock room allows retakes whatever max_attempts says.
  IF TG_OP = 'DELETE' THEN
    IF OLD.status <> 'in_progress' AND coalesce(e.max_attempts, 0) > 0 AND e.exam_type IS DISTINCT FROM 'jlpt_mock' THEN
      RAISE EXCEPTION 'Đề này giới hạn số lượt làm nên không thể xoá bài đã nộp';
    END IF;
    RETURN OLD;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF e.id IS NULL OR NOT (coalesce(e.is_published, false) OR coalesce(e.is_public, false)) THEN RAISE EXCEPTION 'Bài kiểm tra chưa được công bố'; END IF;
    IF e.starts_at > now() THEN RAISE EXCEPTION 'Bài kiểm tra chưa bắt đầu'; END IF;
    IF e.lock_after_end AND e.ends_at < now() THEN RAISE EXCEPTION 'Bài kiểm tra đã đóng'; END IF;
    IF coalesce(e.max_attempts, 0) > 0 AND e.exam_type IS DISTINCT FROM 'jlpt_mock' THEN
      SELECT count(*) INTO used FROM public.exam_attempts WHERE exam_id = e.id AND student_id = who AND status <> 'in_progress';
      IF used >= e.max_attempts THEN RAISE EXCEPTION 'Bạn đã dùng hết số lượt làm bài'; END IF;
    END IF;
    NEW.status := 'in_progress'; NEW.started_at := now(); NEW.submitted_at := NULL;
    NEW.score := NULL; NEW.total := NULL; NEW.raw_score := NULL; NEW.raw_total := NULL; NEW.metadata := NULL;
    NEW.teacher_feedback := NULL; NEW.reviewed_at := NULL; NEW.graded_at := NULL;
    RETURN NEW;
  END IF;

  IF OLD.status <> 'in_progress' THEN RAISE EXCEPTION 'Bài đã nộp, không thể sửa'; END IF;
  IF NEW.status NOT IN ('in_progress', 'submitted', 'auto_submitted') THEN RAISE EXCEPTION 'Trạng thái bài làm không hợp lệ'; END IF;
  NEW.exam_id := OLD.exam_id; NEW.started_at := OLD.started_at; NEW.created_at := OLD.created_at;
  NEW.score := OLD.score; NEW.total := OLD.total; NEW.raw_score := OLD.raw_score; NEW.raw_total := OLD.raw_total; NEW.metadata := OLD.metadata;
  NEW.teacher_feedback := OLD.teacher_feedback; NEW.review_status := OLD.review_status;
  NEW.reviewed_at := OLD.reviewed_at; NEW.graded_at := OLD.graded_at; NEW.submitted_at := OLD.submitted_at;
  IF NEW.status <> 'in_progress' THEN
    g := private.grade_exam(e, NEW.answers);
    NEW.score := (g->>'score')::int; NEW.total := (g->>'total')::int;
    NEW.raw_score := (g->>'raw_score')::numeric; NEW.raw_total := (g->>'raw_total')::numeric;
    NEW.metadata := g->'metadata';
    NEW.submitted_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS guard_exam_attempt ON public.exam_attempts;
CREATE TRIGGER guard_exam_attempt BEFORE INSERT OR UPDATE OR DELETE ON public.exam_attempts
  FOR EACH ROW EXECUTE FUNCTION private.guard_exam_attempt();

-- ── 2. Homework: students cannot grade themselves ──
CREATE OR REPLACE FUNCTION private.guard_assignment_submission() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE who uuid := auth.uid(); was public.class_assignment_submissions;
BEGIN
  IF who IS NULL OR who IS DISTINCT FROM NEW.student_id OR public.has_role(who, 'admin') THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' THEN was := OLD; END IF;
  NEW.score := was.score; NEW.feedback := was.feedback; NEW.rubric_scores := was.rubric_scores;
  NEW.graded_by := was.graded_by; NEW.graded_at := was.graded_at; NEW.returned_at := was.returned_at;
  IF NEW.status IN ('graded', 'returned') AND NEW.status IS DISTINCT FROM was.status THEN NEW.status := 'submitted'; END IF;
  IF NEW.status = 'submitted' AND (TG_OP = 'INSERT' OR NEW.submitted_at IS DISTINCT FROM was.submitted_at) THEN NEW.submitted_at := now(); END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS guard_assignment_submission ON public.class_assignment_submissions;
CREATE TRIGGER guard_assignment_submission BEFORE INSERT OR UPDATE ON public.class_assignment_submissions
  FOR EACH ROW EXECUTE FUNCTION private.guard_assignment_submission();

-- ── 3. XP, streaks, check-ins, badges ──
CREATE OR REPLACE FUNCTION private.add_xp(p_user uuid, p_amount int) RETURNS public.user_progress LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.user_progress; today date := current_date;
BEGIN
  INSERT INTO public.user_progress (user_id) VALUES (p_user) ON CONFLICT (user_id) DO NOTHING;
  UPDATE public.user_progress SET
    total_xp = greatest(0, coalesce(total_xp, 0) + p_amount),
    daily_progress = greatest(0, CASE WHEN last_activity_date = today THEN coalesce(daily_progress, 0) ELSE 0 END + p_amount),
    streak = CASE WHEN last_activity_date = today THEN greatest(1, coalesce(streak, 1))
                  WHEN last_activity_date = today - 1 THEN coalesce(streak, 0) + 1 ELSE 1 END,
    last_activity_date = today, updated_at = now()
  WHERE user_id = p_user;
  SELECT * INTO p FROM public.user_progress WHERE user_id = p_user;
  RETURN p;
END $$;

CREATE OR REPLACE FUNCTION public.award_user_xp_and_streak(p_user_id uuid, p_xp_amount integer DEFAULT 0)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.user_progress; v_amount int := greatest(0, coalesce(p_xp_amount, 0)); today_xp int;
BEGIN
  IF auth.uid() = p_user_id THEN
    -- shortcut: exercise XP is still reported by the browser, so cap it; grade exercises here if XP ever buys something of real value.
    SELECT CASE WHEN last_activity_date = current_date THEN coalesce(daily_progress, 0) ELSE 0 END INTO today_xp
      FROM public.user_progress WHERE user_id = p_user_id FOR UPDATE;
    v_amount := least(v_amount, 200, greatest(0, 500 - coalesce(today_xp, 0)));
  ELSIF auth.role() IS DISTINCT FROM 'service_role'
    AND NOT (coalesce(public.has_role(auth.uid(), 'admin'), false) OR coalesce(public.teacher_has_student(auth.uid(), p_user_id), false)) THEN
    RAISE EXCEPTION 'Không có quyền cộng XP cho người khác';
  END IF;
  p := private.add_xp(p_user_id, v_amount);
  RETURN jsonb_build_object('total_xp', p.total_xp, 'streak', p.streak, 'daily_progress', p.daily_progress);
END $$;

CREATE OR REPLACE FUNCTION public.adjust_user_xp_and_streak(p_user_id uuid, p_xp_delta integer DEFAULT 0, p_streak_delta integer DEFAULT 0, p_streak_set integer DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.user_progress;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role'
    AND NOT (coalesce(public.has_role(auth.uid(), 'admin'), false) OR coalesce(public.teacher_has_student(auth.uid(), p_user_id), false)) THEN
    RAISE EXCEPTION 'Chỉ admin hoặc giáo viên của học sinh mới được điều chỉnh XP';
  END IF;
  INSERT INTO public.user_progress (user_id) VALUES (p_user_id) ON CONFLICT (user_id) DO NOTHING;
  UPDATE public.user_progress SET total_xp = greatest(0, coalesce(total_xp, 0) + coalesce(p_xp_delta, 0)),
    streak = greatest(0, coalesce(p_streak_set, coalesce(streak, 0) + coalesce(p_streak_delta, 0))), updated_at = now()
  WHERE user_id = p_user_id;
  SELECT * INTO p FROM public.user_progress WHERE user_id = p_user_id;
  RETURN jsonb_build_object('total_xp', p.total_xp, 'streak', p.streak);
END $$;
REVOKE EXECUTE ON FUNCTION public.award_user_xp_and_streak(uuid, integer), public.adjust_user_xp_and_streak(uuid, integer, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.award_user_xp_and_streak(uuid, integer), public.adjust_user_xp_and_streak(uuid, integer, integer, integer) TO authenticated, service_role;

-- Direct writes keep working for daily_goal etc., but earned values are kept. Runs as the caller, so the
-- SECURITY DEFINER functions above (current_user = owner) pass through.
CREATE OR REPLACE FUNCTION public.guard_user_progress() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE was public.user_progress;
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') OR public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' THEN was := OLD; END IF;
  NEW.total_xp := coalesce(was.total_xp, 0); NEW.streak := coalesce(was.streak, 0);
  NEW.daily_progress := coalesce(was.daily_progress, 0); NEW.last_activity_date := was.last_activity_date;
  NEW.lessons_completed := (SELECT count(DISTINCT lesson_id) FROM public.completed_lessons WHERE user_id = NEW.user_id);
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS guard_user_progress ON public.user_progress;
CREATE TRIGGER guard_user_progress BEFORE INSERT OR UPDATE ON public.user_progress FOR EACH ROW EXECUTE FUNCTION public.guard_user_progress();

CREATE OR REPLACE FUNCTION private.daily_checkin() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.checkin_date := current_date; NEW.xp_earned := 10;
  IF EXISTS (SELECT 1 FROM public.daily_checkins WHERE user_id = NEW.user_id AND checkin_date = NEW.checkin_date) THEN RETURN NULL; END IF;
  NEW.streak := (private.add_xp(NEW.user_id, NEW.xp_earned)).streak;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS daily_checkin ON public.daily_checkins;
CREATE TRIGGER daily_checkin BEFORE INSERT ON public.daily_checkins FOR EACH ROW EXECUTE FUNCTION private.daily_checkin();
DROP POLICY IF EXISTS "Users can manage own checkins" ON public.daily_checkins;
DROP POLICY IF EXISTS "Users view own checkins" ON public.daily_checkins;
DROP POLICY IF EXISTS "Users add own checkins" ON public.daily_checkins;
CREATE POLICY "Users view own checkins" ON public.daily_checkins FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users add own checkins" ON public.daily_checkins FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION private.unlock_badges() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE bonus int;
BEGIN
  WITH won AS (
    INSERT INTO public.user_badges (user_id, badge_id, unlocked_by)
    SELECT NEW.user_id, b.id, 'system' FROM public.badges b
    WHERE b.is_active AND CASE b.req_type
      WHEN 'total_xp' THEN NEW.total_xp >= b.req_value
      WHEN 'streak_days' THEN NEW.streak >= b.req_value
      WHEN 'lessons_completed' THEN NEW.lessons_completed >= b.req_value
      WHEN 'exams_completed' THEN (SELECT count(DISTINCT exam_id) FROM public.exam_attempts WHERE student_id = NEW.user_id AND status <> 'in_progress') >= b.req_value
      ELSE false END
    ON CONFLICT (user_id, badge_id) DO NOTHING RETURNING badge_id
  )
  SELECT sum(b.bonus_xp) INTO bonus FROM won JOIN public.badges b ON b.id = won.badge_id;
  IF bonus > 0 THEN UPDATE public.user_progress SET total_xp = total_xp + bonus WHERE user_id = NEW.user_id; END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS unlock_badges ON public.user_progress;
CREATE TRIGGER unlock_badges AFTER INSERT OR UPDATE ON public.user_progress FOR EACH ROW EXECUTE FUNCTION private.unlock_badges();
DROP POLICY IF EXISTS "Users or Admins can unlock user badges" ON public.user_badges;
DROP POLICY IF EXISTS "Admins grant badges" ON public.user_badges;
CREATE POLICY "Admins grant badges" ON public.user_badges FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Admin and teacher screens read student XP, but no policy allowed it.
DROP POLICY IF EXISTS "Staff view student progress" ON public.user_progress;
CREATE POLICY "Staff view student progress" ON public.user_progress FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.teacher_has_student(auth.uid(), user_id));

-- ── 4. Tables that any signed-in user could write to ──
DROP POLICY IF EXISTS "Allow authenticated users full access to absence_requests" ON public.absence_requests;
DROP POLICY IF EXISTS "Students create own absence requests" ON public.absence_requests;
DROP POLICY IF EXISTS "Students view own absence requests" ON public.absence_requests;
DROP POLICY IF EXISTS "Staff manage absence requests" ON public.absence_requests;
CREATE POLICY "Students create own absence requests" ON public.absence_requests FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid() AND status = 'pending' AND public.is_class_student(class_id, auth.uid()));
CREATE POLICY "Students view own absence requests" ON public.absence_requests FOR SELECT TO authenticated USING (student_id = auth.uid());
CREATE POLICY "Staff manage absence requests" ON public.absence_requests FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.is_class_teacher(class_id, auth.uid()))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.is_class_teacher(class_id, auth.uid()));

-- Students still notify teachers (bookings, absences) but can no longer message other students.
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.notifications;
DROP POLICY IF EXISTS "Send notifications by role" ON public.notifications;
CREATE POLICY "Send notifications by role" ON public.notifications FOR INSERT TO authenticated WITH CHECK (
  user_id = auth.uid()
  OR public.has_role(auth.uid(), 'teacher') OR public.has_role(auth.uid(), 'senior_teacher')
  OR public.has_role(user_id, 'teacher') OR public.has_role(user_id, 'senior_teacher')
);

DROP POLICY IF EXISTS "Users can create own orders" ON public.orders;
CREATE POLICY "Users can create own orders" ON public.orders FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND payment_status = 'pending');
