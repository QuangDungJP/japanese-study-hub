-- 1. Create teacher_pinned_classes table so individual teachers/admins can pin classes they want
CREATE TABLE IF NOT EXISTS public.teacher_pinned_classes (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, class_id)
);

ALTER TABLE public.teacher_pinned_classes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their own pinned classes" ON public.teacher_pinned_classes;
CREATE POLICY "Users can manage their own pinned classes"
  ON public.teacher_pinned_classes
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 2. Fix private.is_class_teacher to include co-teachers in public.class_teachers
CREATE OR REPLACE FUNCTION private.is_class_teacher(_class_id uuid, _user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.classes WHERE id = _class_id AND teacher_id = _user_id
  ) OR EXISTS (
    SELECT 1 FROM public.class_teachers WHERE class_id = _class_id AND teacher_id = _user_id
  );
$function$;

-- 3. Allow primary class teacher, senior_teacher, and admin to manage class_teachers
DROP POLICY IF EXISTS "Primary teachers can manage class_teachers" ON public.class_teachers;
CREATE POLICY "Primary teachers can manage class_teachers"
  ON public.class_teachers
  FOR ALL
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR public.has_role(auth.uid(), 'senior_teacher'::public.app_role)
    OR EXISTS (SELECT 1 FROM public.classes c WHERE c.id = class_teachers.class_id AND c.teacher_id = auth.uid())
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR public.has_role(auth.uid(), 'senior_teacher'::public.app_role)
    OR EXISTS (SELECT 1 FROM public.classes c WHERE c.id = class_teachers.class_id AND c.teacher_id = auth.uid())
  );

-- 4. Allow teachers to view user_roles and profiles so they can add students and co-teachers to classes
DROP POLICY IF EXISTS "Teachers can view roles" ON public.user_roles;
CREATE POLICY "Teachers can view roles"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'teacher'::public.app_role)
    OR public.has_role(auth.uid(), 'senior_teacher'::public.app_role)
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

DROP POLICY IF EXISTS "Teachers can view all profiles" ON public.profiles;
CREATE POLICY "Teachers can view all profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'teacher'::public.app_role)
    OR public.has_role(auth.uid(), 'senior_teacher'::public.app_role)
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- 5. Add thumbnail_url, level, allowed_class_ids to public.exams
ALTER TABLE public.exams
  ADD COLUMN IF NOT EXISTS thumbnail_url text,
  ADD COLUMN IF NOT EXISTS level text DEFAULT 'N5',
  ADD COLUMN IF NOT EXISTS allowed_class_ids uuid[] DEFAULT '{}'::uuid[];

-- 6. Allow viewing published exams on /thi-thu so users can see both public & class-locked exams (and teachers/admins can manage mock exams)
DROP POLICY IF EXISTS "Anyone can view published exams" ON public.exams;
CREATE POLICY "Anyone can view published exams"
  ON public.exams
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR is_public = true);

DROP POLICY IF EXISTS "Teachers can manage mock exams" ON public.exams;
CREATE POLICY "Teachers can manage mock exams"
  ON public.exams
  FOR ALL
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'teacher'::public.app_role)
    OR public.has_role(auth.uid(), 'senior_teacher'::public.app_role)
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'teacher'::public.app_role)
    OR public.has_role(auth.uid(), 'senior_teacher'::public.app_role)
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- 7. Allow public/authenticated to view basic class info (name_vi, is_active) so /thi-thu can show which class a restricted exam belongs to
DROP POLICY IF EXISTS "Anyone can view active classes metadata" ON public.classes;
CREATE POLICY "Anyone can view active classes metadata"
  ON public.classes
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);
