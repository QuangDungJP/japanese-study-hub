-- 1. Ensure quangtrieu.249@gmail.com (TNQDO / Dũng ss) has admin & teacher roles
INSERT INTO public.user_roles (user_id, role)
VALUES
  ('e12fb90b-08cf-48e0-a0b1-f7ede2910f7e', 'admin'),
  ('e12fb90b-08cf-48e0-a0b1-f7ede2910f7e', 'teacher')
ON CONFLICT (user_id, role) DO NOTHING;

-- 2. Ensure Minh Quân (husbando.cua.dung@gmail.com) has user role
INSERT INTO public.user_roles (user_id, role)
VALUES
  ('78105463-4406-4cb5-b088-ee2aa15b5c57', 'user')
ON CONFLICT (user_id, role) DO NOTHING;

-- 3. Ensure any profile that has no role in user_roles gets default 'user' role
INSERT INTO public.user_roles (user_id, role)
SELECT p.user_id, 'user'::app_role
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.user_id = ur.user_id
WHERE ur.user_id IS NULL
ON CONFLICT (user_id, role) DO NOTHING;

-- 4. Verify trigger handle_new_user to ensure new users always have 'user' role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name')
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user')
  ON CONFLICT (user_id, role) DO NOTHING;

  INSERT INTO public.user_progress (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$function$;
