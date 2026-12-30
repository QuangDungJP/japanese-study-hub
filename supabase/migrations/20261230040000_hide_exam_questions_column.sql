-- Step 2 of 2. Run ONLY after the new web app is live: the old one does select('*') on exams, which this blocks.
-- Undo with: GRANT SELECT ON public.exams TO anon, authenticated;
-- A column added to exams later is unreadable until granted: GRANT SELECT (new_column) ON public.exams TO anon, authenticated;
DO $$
DECLARE cols text;
BEGIN
  SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position) INTO cols
  FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'exams' AND column_name <> 'questions';
  REVOKE SELECT ON public.exams FROM anon, authenticated;
  EXECUTE format('GRANT SELECT (%s) ON public.exams TO anon, authenticated', cols);
END $$;
