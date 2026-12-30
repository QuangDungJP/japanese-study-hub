-- Staff link their own Telegram chat; the edge function (service role) reads these rows to send reports.
CREATE TABLE IF NOT EXISTS public.telegram_links (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  chat_id text NOT NULL CHECK (chat_id ~ '^-?[0-9]{5,20}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.telegram_links ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Staff manage own telegram link" ON public.telegram_links;
CREATE POLICY "Staff manage own telegram link"
  ON public.telegram_links
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (
    user_id = auth.uid()
    AND (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      OR public.has_role(auth.uid(), 'teacher'::public.app_role)
      OR public.has_role(auth.uid(), 'senior_teacher'::public.app_role)
    )
  );
GRANT SELECT, INSERT, UPDATE, DELETE ON public.telegram_links TO authenticated;
GRANT ALL ON public.telegram_links TO service_role;

-- One row per announced submission, so a repeat call cannot message teachers twice. No client access.
CREATE TABLE IF NOT EXISTS public.telegram_sent (
  ref text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.telegram_sent ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.telegram_sent TO service_role;
