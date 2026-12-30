import { supabase } from '@/integrations/supabase/client';

type Submission =
  | { kind: 'exam'; id: string }        // exam_attempts.id
  | { kind: 'assignment'; id: string }  // class_assignments.id
  | { kind: 'exercise'; id: string };   // exercises.id

/** Tells the class teachers and admins on Telegram. The server reads the details itself; a failure never affects the submission. */
export function notifySubmission(submission: Submission) {
  supabase.functions
    .invoke('telegram', { body: { action: 'submission', ...submission } })
    .then(({ error }) => error && console.warn('Telegram notify failed:', error.message));
}
