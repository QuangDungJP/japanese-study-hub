import { supabase } from '@/integrations/supabase/client';

export interface XpStreakResult {
  totalXp: number;
  streak: number;
  dailyProgress?: number;
}

/**
 * Award XP and update Streak for a user on completing an activity
 */
export async function awardUserXpAndStreak(
  userId: string,
  xpAmount: number,
  activityName?: string
): Promise<XpStreakResult> {
  if (!userId) {
    return { totalXp: 0, streak: 0 };
  }

  // XP, streak and badge unlocks are applied by the database (migration 20261230020000).
  const { data, error } = await supabase.rpc('award_user_xp_and_streak' as any, { p_user_id: userId, p_xp_amount: xpAmount });
  if (error) throw error;
  const row = data as any;
  return { totalXp: row?.total_xp || 0, streak: row?.streak || 0, dailyProgress: row?.daily_progress || 0 };
}

/**
 * Manually adjust (+ / -) XP or Streak for a student (Used by Admins & Teachers)
 */
export async function adjustUserXpAndStreak(params: {
  userId: string;
  xpDelta?: number;
  streakDelta?: number;
  streakSet?: number;
  reason?: string;
}): Promise<XpStreakResult> {
  const { userId, xpDelta = 0, streakDelta = 0, streakSet } = params;

  if (!userId) {
    return { totalXp: 0, streak: 0 };
  }

  const { data, error } = await supabase.rpc('adjust_user_xp_and_streak' as any, {
    p_user_id: userId,
    p_xp_delta: xpDelta,
    p_streak_delta: streakDelta,
    p_streak_set: streakSet ?? null,
  });
  if (error) throw error;
  const row = data as any;
  return { totalXp: row?.total_xp || 0, streak: row?.streak || 0 };
}
