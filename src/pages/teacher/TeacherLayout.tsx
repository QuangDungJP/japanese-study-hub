import { Suspense } from 'react';
import { Outlet, Link, Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bell, BookOpen, Bug, Calendar, ClipboardCheck, FileText, LayoutDashboard, PenLine, ShoppingBag, User, Users, Video,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import PanelLayout, { type PanelLink, type PanelSection } from '@/components/layout/PanelLayout';
import PageSpinner from '@/components/layout/PageSpinner';

const storeLink: PanelLink = { name: 'Cửa hàng & kho đồ', href: '/teacher/store', icon: ShoppingBag };

const sections: PanelSection[] = [
  {
    items: [
      { name: 'Tổng quan', href: '/teacher', icon: LayoutDashboard },
      { name: 'Lớp học', href: '/teacher/classes', icon: Users },
      { name: 'Chấm bài', href: '/teacher/submissions', icon: PenLine },
      { name: 'Điểm danh', href: '/teacher/attendance', icon: ClipboardCheck },
      { name: 'Lịch dạy', href: '/teacher/calendar', icon: Calendar },
      { name: 'Phòng học online', href: '/teacher/meeting', icon: Video },
    ],
  },
  {
    label: 'Học liệu',
    items: [
      { name: 'Kho bài giảng', href: '/teacher/lessons', icon: BookOpen },
      { name: 'Đề thi JLPT', href: '/teacher/mock-exams', icon: FileText },
    ],
  },
  {
    label: 'Cá nhân',
    items: [
      { name: 'Gửi thông báo', href: '/teacher/notifications', icon: Bell },
      { name: 'Hồ sơ', href: '/teacher/profile', icon: User },
      { name: 'Hướng dẫn', href: '/teacher/guide', icon: BookOpen },
      { name: 'Báo lỗi', href: '/teacher/bug-reports', icon: Bug },
    ],
  },
];

const TeacherLayout = () => {
  const { user, loading, isAdmin, isTeacherOrAbove, isSeniorTeacher } = useAuth();
  const teacherRole = isAdmin ? 'admin' : isSeniorTeacher ? 'senior_teacher' : 'teacher';

  // The store tab appears only when an admin has switched the store on
  const { data: isStoreEnabled = false } = useQuery({
    queryKey: ['store-system-enabled'],
    queryFn: async () => {
      const { data } = await supabase
        .from('website_content')
        .select('content')
        .eq('section_key', 'store_system_settings')
        .maybeSingle();
      return Boolean((data?.content as any)?.is_store_enabled);
    },
    staleTime: 60_000,
  });

  if (loading) return <PageSpinner className="min-h-screen" />;
  if (!user) return <Navigate to="/auth" replace />;
  if (!isTeacherOrAbove) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-center">
        <h1 className="text-2xl font-bold text-foreground">Không có quyền truy cập</h1>
        <p className="text-muted-foreground">Bạn không phải là giảng viên.</p>
        <Button asChild><Link to="/learn">Quay lại học</Link></Button>
      </div>
    );
  }

  return (
    <PanelLayout
      home="/teacher"
      roleLabel={teacherRole === 'admin' ? 'Quản trị' : teacherRole === 'senior_teacher' ? 'Giảng viên cao cấp' : 'Giảng viên'}
      sections={isStoreEnabled ? sections.map((s) => (s.label === 'Cá nhân' ? { ...s, items: [...s.items, storeLink] } : s)) : sections}
      footerLinks={[
        ...(isAdmin ? [{ name: 'Trang quản trị', href: '/admin', icon: LayoutDashboard }] : []),
        { name: 'Trang học viên', href: '/learn', icon: BookOpen },
      ]}
    >
      <Suspense fallback={<PageSpinner />}><Outlet context={{ teacherRole }} /></Suspense>
    </PanelLayout>
  );
};

export default TeacherLayout;
