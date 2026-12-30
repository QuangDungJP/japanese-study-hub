import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, UserProgress } from '@/types/learning';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { awardUserXpAndStreak } from '@/lib/xpStreakService';

interface LearningContextType {
  currentLanguage: Language;
  setCurrentLanguage: (lang: Language) => void;
  userProgress: UserProgress;
  addXp: (amount: number) => void;
  completedLessons: string[];
  completeLesson: (lessonId: string) => void;
  loading: boolean;
}

const defaultProgress: UserProgress = {
  totalXp: 0,
  streak: 0,
  lessonsCompleted: 0,
  vocabularyMastered: 0,
  dailyGoal: 50,
  dailyProgress: 0,
};

const LearningContext = createContext<LearningContextType | undefined>(undefined);

export const LearningProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [currentLanguage, setCurrentLanguage] = useState<Language>('japanese');
  const [userProgress, setUserProgress] = useState<UserProgress>(defaultProgress);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch user progress from database
  useEffect(() => {
    const fetchUserProgress = async () => {
      if (!user) {
        setUserProgress(defaultProgress);
        setCompletedLessons([]);
        setLoading(false);
        return;
      }

      try {
        const todayStr = new Date().toISOString().slice(0, 10);

        // ── Chạy song song tất cả queries ban đầu ──────────────────────────────────
        const [
          { data: progressData },
          { data: lessonsData },
          { data: profileData },
          { data: existingCheckin },
        ] = await Promise.all([
          supabase.from('user_progress').select('*').eq('user_id', user.id).maybeSingle(),
          supabase.from('completed_lessons').select('lesson_id').eq('user_id', user.id),
          supabase.from('profiles').select('current_language').eq('user_id', user.id).maybeSingle(),
          supabase.from('daily_checkins').select('id').eq('user_id', user.id).eq('checkin_date', todayStr).maybeSingle(),
        ]);

        // Áp dụng kết quả
        if (progressData) {
          setUserProgress({
            totalXp: progressData.total_xp || 0,
            streak: progressData.streak || 0,
            lessonsCompleted: progressData.lessons_completed || 0,
            vocabularyMastered: progressData.vocabulary_mastered || 0,
            dailyGoal: progressData.daily_goal || 50,
            dailyProgress: progressData.daily_progress || 0,
          });
        }

        if (lessonsData) {
          setCompletedLessons(lessonsData.map(l => l.lesson_id));
        }

        if (profileData?.current_language) {
          setCurrentLanguage(profileData.current_language as Language);
        }

        // ── Daily check-in: the database adds the XP, updates the streak and unlocks badges ──
        if (!existingCheckin) {
          await supabase.from('daily_checkins').insert({ user_id: user.id, checkin_date: todayStr });
          const { data: fresh } = await supabase.from('user_progress').select('total_xp, streak, daily_progress').eq('user_id', user.id).maybeSingle();
          if (fresh) {
            setUserProgress(prev => ({
              ...prev,
              totalXp: fresh.total_xp || 0,
              streak: fresh.streak || 0,
              dailyProgress: fresh.daily_progress || 0,
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching user progress:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProgress();
  }, [user]);

  const addXp = async (amount: number) => {
    if (!user) {
      setUserProgress(prev => ({
        ...prev,
        totalXp: prev.totalXp + amount,
        dailyProgress: Math.min(prev.dailyProgress + amount, prev.dailyGoal),
      }));
      return;
    }

    try {
      const res = await awardUserXpAndStreak(user.id, amount, 'learning_activity');
      setUserProgress(prev => ({
        ...prev,
        totalXp: res.totalXp,
        streak: res.streak,
        dailyProgress: res.dailyProgress !== undefined ? res.dailyProgress : prev.dailyProgress + amount,
      }));
    } catch (e) {
      console.error('Error adding XP:', e);
    }
  };

  const completeLesson = async (lessonId: string) => {
    if (completedLessons.includes(lessonId)) return;

    setCompletedLessons(prev => [...prev, lessonId]);
    const newProgress = {
      ...userProgress,
      lessonsCompleted: userProgress.lessonsCompleted + 1,
    };
    setUserProgress(newProgress);

    if (user) {
      // Insert completed lesson
      await supabase
        .from('completed_lessons')
        .insert({
          user_id: user.id,
          lesson_id: lessonId,
        });

      // Update user progress
      await supabase
        .from('user_progress')
        .update({
          lessons_completed: newProgress.lessonsCompleted,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);
    }
  };

  const handleLanguageChange = async (lang: Language) => {
    setCurrentLanguage(lang);
    
    if (user) {
      await supabase
        .from('profiles')
        .update({ current_language: lang })
        .eq('user_id', user.id);
    }
  };

  return (
    <LearningContext.Provider value={{
      currentLanguage,
      setCurrentLanguage: handleLanguageChange,
      userProgress,
      addXp,
      completedLessons,
      completeLesson,
      loading,
    }}>
      {children}
    </LearningContext.Provider>
  );
};

export const useLearning = () => {
  const context = useContext(LearningContext);
  if (!context) {
    throw new Error('useLearning must be used within LearningProvider');
  }
  return context;
};
