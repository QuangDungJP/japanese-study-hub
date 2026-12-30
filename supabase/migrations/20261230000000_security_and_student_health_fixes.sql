-- 1. Privilege escalation: any signed-in user could insert their own teacher_profiles row, and the
--    sync trigger then granted them the 'teacher' role. Self-management now requires the role first.
DROP POLICY IF EXISTS "Teachers can manage own profile" ON public.teacher_profiles;
CREATE POLICY "Teachers can manage own profile"
  ON public.teacher_profiles
  FOR ALL
  TO authenticated
  USING (
    user_id = auth.uid()
    AND (public.has_role(auth.uid(), 'teacher'::public.app_role) OR public.has_role(auth.uid(), 'senior_teacher'::public.app_role))
  )
  WITH CHECK (
    user_id = auth.uid()
    AND (public.has_role(auth.uid(), 'teacher'::public.app_role) OR public.has_role(auth.uid(), 'senior_teacher'::public.app_role))
  );

-- 2. Students could not record an absence request (attendance had no student INSERT policy).
DROP POLICY IF EXISTS "Students report own absence" ON public.attendance;
CREATE POLICY "Students report own absence"
  ON public.attendance
  FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    AND status = 'excused'
    AND marked_by IS NULL
    AND class_id IS NOT NULL
    AND public.is_class_student(class_id, auth.uid())
  );

-- 3. Double clicks enrolled a student twice. Keep the evaluated row, else the oldest, then block repeats.
DELETE FROM public.class_students a
USING (
  SELECT id, row_number() OVER (
    PARTITION BY class_id, student_id
    ORDER BY (evaluated_at IS NULL), enrolled_at, id
  ) AS rn
  FROM public.class_students
) d
WHERE a.id = d.id AND d.rn > 1;
CREATE UNIQUE INDEX IF NOT EXISTS class_students_class_student_key
  ON public.class_students (class_id, student_id);

-- 4. Copied classes wrote status 'upcoming', which the schedule editor does not know.
UPDATE public.class_sessions SET status = 'scheduled' WHERE status = 'upcoming';

-- 5. question_bank was never created in production (20260923000000 shares its version number with another
--    migration), and its policies let anyone read the answers and any student edit them. Staff only here.
CREATE TABLE IF NOT EXISTS public.question_bank (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  skill text NOT NULL,
  text text NOT NULL,
  options jsonb,
  correct_index integer,
  points numeric DEFAULT 5,
  difficulty text DEFAULT 'medium',
  tags text[],
  is_passage boolean DEFAULT false,
  sub_questions jsonb,
  audio_url text,
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE public.question_bank ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read access to question bank" ON public.question_bank;
DROP POLICY IF EXISTS "Allow all actions for authenticated users" ON public.question_bank;
DROP POLICY IF EXISTS "Staff manage question bank" ON public.question_bank;
CREATE POLICY "Staff manage question bank"
  ON public.question_bank
  FOR ALL
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR public.has_role(auth.uid(), 'teacher'::public.app_role)
    OR public.has_role(auth.uid(), 'senior_teacher'::public.app_role)
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR public.has_role(auth.uid(), 'teacher'::public.app_role)
    OR public.has_role(auth.uid(), 'senior_teacher'::public.app_role)
  );
GRANT SELECT, INSERT, UPDATE, DELETE ON public.question_bank TO authenticated;
