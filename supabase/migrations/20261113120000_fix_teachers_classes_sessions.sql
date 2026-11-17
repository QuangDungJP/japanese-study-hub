-- 1. Clean up orphaned profile & user_roles row that was not in auth.users
DELETE FROM public.user_roles WHERE user_id = '9f420be8-936f-4cce-8ade-e246e6c3518b';
DELETE FROM public.profiles WHERE user_id = '9f420be8-936f-4cce-8ade-e246e6c3518b';

-- 2. Ensure real teacher & admin accounts in auth.users have their proper roles
INSERT INTO public.user_roles (user_id, role)
VALUES
  ('e12fb90b-08cf-48e0-a0b1-f7ede2910f7e', 'teacher'),
  ('a23b4bbf-4b3d-4cc3-9aad-49d0ca4bec1c', 'teacher'),
  ('5a92ff1c-04c5-4cd8-ae30-3de1fffe7705', 'teacher'),
  ('4455ac00-fa72-4fc8-af07-dea00f31aa5a', 'teacher'),
  ('47ef89ab-0d4e-4326-886c-63b13493701d', 'teacher'),
  ('384e7af3-142b-47b2-9aba-d4653c8f6b2d', 'teacher')
ON CONFLICT (user_id, role) DO NOTHING;

-- 3. Link existing teacher_profiles to their real accounts in auth.users
UPDATE public.teacher_profiles
SET user_id = '5a92ff1c-04c5-4cd8-ae30-3de1fffe7705'
WHERE id = '03d631eb-920c-4237-b5b8-14b6bda728ea' AND user_id IS NULL;

UPDATE public.teacher_profiles
SET user_id = 'a23b4bbf-4b3d-4cc3-9aad-49d0ca4bec1c'
WHERE id = '37b9be66-8c40-41d3-8fcd-70ea1f94a85e' AND user_id IS NULL;

-- Create teacher_profiles for Quang Dũng Sensei if missing
INSERT INTO public.teacher_profiles (user_id, display_name, headline, slug, is_available, is_featured, order_index)
VALUES (
  '384e7af3-142b-47b2-9aba-d4653c8f6b2d',
  'Quang Dũng Sensei',
  'Founder & Giảng viên JLPT',
  'quang-dung-sensei',
  true,
  true,
  0
)
ON CONFLICT (user_id) DO NOTHING;

-- 4. Auto-sync trigger between user_roles and teacher_profiles
CREATE OR REPLACE FUNCTION public.sync_user_role_to_teacher_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text;
  v_avatar text;
BEGIN
  IF NEW.role IN ('teacher', 'senior_teacher') THEN
    SELECT full_name, avatar_url INTO v_name, v_avatar
    FROM public.profiles
    WHERE user_id = NEW.user_id
    LIMIT 1;

    INSERT INTO public.teacher_profiles (
      user_id,
      display_name,
      headline,
      image_url,
      is_available
    )
    VALUES (
      NEW.user_id,
      COALESCE(NULLIF(TRIM(v_name), ''), 'Giảng viên mới'),
      CASE WHEN NEW.role = 'senior_teacher' THEN 'Giáo viên cao cấp' ELSE 'Giảng viên tiếng Nhật' END,
      v_avatar,
      true
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_user_role_to_teacher_profile ON public.user_roles;
CREATE TRIGGER trg_sync_user_role_to_teacher_profile
AFTER INSERT ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.sync_user_role_to_teacher_profile();

CREATE OR REPLACE FUNCTION public.sync_teacher_profile_to_user_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.user_id IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.user_id, 'teacher')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_teacher_profile_to_user_role ON public.teacher_profiles;
CREATE TRIGGER trg_sync_teacher_profile_to_user_role
AFTER INSERT OR UPDATE OF user_id ON public.teacher_profiles
FOR EACH ROW
EXECUTE FUNCTION public.sync_teacher_profile_to_user_role();

-- 5. Add cover_image_url to classes and keep banner_url & cover_image_url in sync
ALTER TABLE public.classes ADD COLUMN IF NOT EXISTS cover_image_url text;
UPDATE public.classes SET cover_image_url = banner_url WHERE cover_image_url IS NULL AND banner_url IS NOT NULL;
UPDATE public.classes SET banner_url = cover_image_url WHERE banner_url IS NULL AND cover_image_url IS NOT NULL;

CREATE OR REPLACE FUNCTION public.sync_class_cover_banner()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.cover_image_url IS DISTINCT FROM OLD.cover_image_url AND NEW.cover_image_url IS NOT NULL THEN
    NEW.banner_url := NEW.cover_image_url;
  ELSIF NEW.banner_url IS DISTINCT FROM OLD.banner_url AND NEW.banner_url IS NOT NULL THEN
    NEW.cover_image_url := NEW.banner_url;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_class_cover_banner ON public.classes;
CREATE TRIGGER trg_sync_class_cover_banner
BEFORE INSERT OR UPDATE ON public.classes
FOR EACH ROW
EXECUTE FUNCTION public.sync_class_cover_banner();

-- 6. Sync is_makeup boolean with status = 'makeup' on class_sessions
UPDATE public.class_sessions SET is_makeup = true WHERE status = 'makeup' AND (is_makeup IS NULL OR is_makeup = false);
UPDATE public.class_sessions SET status = 'makeup' WHERE is_makeup = true AND (status IS NULL OR status = 'scheduled');

CREATE OR REPLACE FUNCTION public.sync_class_session_makeup()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status = 'makeup' THEN
    NEW.is_makeup := true;
  ELSIF NEW.is_makeup = true AND (NEW.status IS NULL OR NEW.status = 'scheduled') THEN
    NEW.status := 'makeup';
  ELSIF NEW.status IN ('scheduled', 'completed', 'cancelled') AND OLD.status = 'makeup' AND NEW.status <> 'makeup' THEN
    NEW.is_makeup := false;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_class_session_makeup ON public.class_sessions;
CREATE TRIGGER trg_sync_class_session_makeup
BEFORE INSERT OR UPDATE ON public.class_sessions
FOR EACH ROW
EXECUTE FUNCTION public.sync_class_session_makeup();

-- 7. Ensure RLS policies allow senior_teacher as well as admin & class teachers
DROP POLICY IF EXISTS "Senior teachers can manage all classes" ON public.classes;
CREATE POLICY "Senior teachers can manage all classes"
ON public.classes
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'senior_teacher'::app_role) OR has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'senior_teacher'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Senior teachers manage class_sessions" ON public.class_sessions;
CREATE POLICY "Senior teachers manage class_sessions"
ON public.class_sessions
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'senior_teacher'::app_role) OR has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'senior_teacher'::app_role) OR has_role(auth.uid(), 'admin'::app_role));
