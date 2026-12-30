-- Saved answers are matched to questions by position, so moving or deleting a question in an exam that
-- already has attempts would show (and regrade) every later answer against the wrong question.
CREATE OR REPLACE FUNCTION private.question_keys(questions jsonb) RETURNS text[] LANGUAGE sql IMMUTABLE AS $$
  SELECT coalesce(array_agg(concat_ws('|', x->>'text', x->>'question_text', x->>'passage_title', x->>'options',
      (SELECT string_agg(concat_ws('|', s->>'text', s->>'options'), '|' ORDER BY m)
       FROM jsonb_array_elements(CASE WHEN jsonb_typeof(x->'sub_questions') = 'array' THEN x->'sub_questions' ELSE '[]' END) WITH ORDINALITY u(s, m)))
    ORDER BY n), '{}')
  FROM jsonb_array_elements(CASE WHEN jsonb_typeof(questions) = 'array' THEN questions ELSE '[]' END) WITH ORDINALITY t(x, n)
  WHERE jsonb_typeof(x) = 'object' AND coalesce(x->>'type', '') NOT IN ('system_config', 'pool_config') AND coalesce(x->>'id', '') <> 'scoring_rules_config'
$$;

CREATE OR REPLACE FUNCTION private.guard_exam_order() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE was text[]; now_ text[]; used int;
BEGIN
  IF NEW.questions IS NOT DISTINCT FROM OLD.questions THEN RETURN NEW; END IF;
  was := private.question_keys(OLD.questions); now_ := private.question_keys(NEW.questions);
  -- Rewording a question in place and adding questions at the end stay allowed.
  IF cardinality(now_) >= cardinality(was) AND NOT EXISTS (
    SELECT 1 FROM generate_subscripts(was, 1) i
    WHERE now_[i] IS DISTINCT FROM was[i] AND was[i] = ANY (now_)
  ) THEN RETURN NEW; END IF;
  SELECT count(*) INTO used FROM public.exam_attempts WHERE exam_id = OLD.id;
  IF used > 0 THEN
    RAISE EXCEPTION 'Đề đã có % lượt làm bài: không thể xoá, chèn giữa hoặc đổi thứ tự câu vì bài cũ sẽ bị lệch câu. Hãy thêm câu mới ở cuối, hoặc tạo bản sao của đề.', used;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS guard_exam_order ON public.exams;
CREATE TRIGGER guard_exam_order BEFORE UPDATE OF questions ON public.exams FOR EACH ROW EXECUTE FUNCTION private.guard_exam_order();

-- A makeup session lost its label as soon as it was marked completed or cancelled.
CREATE OR REPLACE FUNCTION public.sync_class_session_makeup() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status = 'makeup' THEN
    NEW.is_makeup := true;
  ELSIF TG_OP = 'UPDATE' AND OLD.status = 'makeup' AND NEW.status = 'scheduled' THEN
    NEW.is_makeup := false;
  ELSIF NEW.is_makeup AND coalesce(NEW.status, 'scheduled') = 'scheduled' THEN
    NEW.status := 'makeup';
  END IF;
  RETURN NEW;
END $$;

-- Same as before, except the clash check only looks at the sessions being moved: two old sessions that
-- already shared a time made every later shift of that class fail.
CREATE OR REPLACE FUNCTION public.shift_class_sessions(p_class_id uuid, p_updates jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE u jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT (public.is_class_teacher(p_class_id, auth.uid()) OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Không có quyền sửa lịch';
  END IF;
  PERFORM 1 FROM public.classes WHERE id = p_class_id FOR UPDATE;
  FOR u IN SELECT value FROM jsonb_array_elements(p_updates) LOOP
    UPDATE public.class_sessions SET session_date = (u->>'newDate')::date, updated_at = now()
    WHERE id = (u->>'id')::uuid AND class_id = p_class_id AND status = 'scheduled';
    IF NOT FOUND THEN RAISE EXCEPTION 'Lịch đã thay đổi, hãy tải lại'; END IF;
  END LOOP;
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(p_updates) x
    JOIN public.class_sessions m ON m.id = (x->>'id')::uuid
    JOIN public.class_sessions o ON o.class_id = m.class_id AND o.id <> m.id AND o.status <> 'cancelled'
      AND o.session_date = m.session_date AND o.start_time IS NOT DISTINCT FROM m.start_time
  ) THEN RAISE EXCEPTION 'Lịch mới trùng buổi học khác'; END IF;
END $$;
