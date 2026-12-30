import { Suspense } from 'react';
import { Outlet, Link, Navigate } from 'react-router-dom';
import {
  Award, Bell, BookOpen, Building, CalendarClock, CalendarDays, DollarSign, FileText, Globe, GraduationCap, HelpCircle,
  LayoutDashboard, Library, Megaphone, MessageSquareText, Newspaper, Settings, ShoppingBag, ShoppingCart, Users,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import PanelLayout, { type PanelLink } from '@/components/layout/PanelLayout';
import PageSpinner from '@/components/layout/PageSpinner';

type AdminLink = PanelLink & { moderator?: boolean };

const sections: { label?: string; items: AdminLink[] }[] = [
  { items: [{ name: 'Tổng quan', href: '/admin', icon: LayoutDashboard, moderator: true }] },
  {
    label: 'Đào tạo',
    items: [
      { name: 'Lớp học', href: '/admin/classes', icon: Building, moderator: true },
      { name: 'Khóa học', href: '/admin/courses', icon: Library, moderator: true },
      { name: 'Kho bài giảng', href: '/admin/lessons', icon: BookOpen, moderator: true },
      { name: 'Đề thi JLPT', href: '/admin/mock-exams', icon: FileText },
      { name: 'Giảng viên', href: '/admin/teachers', icon: GraduationCap, moderator: true },
    ],
  },
  {
    label: 'Kinh doanh',
    items: [
      { name: 'Đơn hàng', href: '/admin/orders', icon: ShoppingCart },
      { name: 'Tài chính', href: '/admin/finance', icon: DollarSign },
      { name: 'Lịch hẹn 1-1', href: '/admin/bookings', icon: CalendarClock, moderator: true },
      { name: 'Form liên hệ', href: '/admin/contact', icon: MessageSquareText },
    ],
  },
  {
    label: 'Website',
    items: [
      { name: 'Nội dung trang', href: '/admin/website', icon: Globe },
      { name: 'Blog', href: '/admin/blog', icon: Newspaper, moderator: true },
      { name: 'Sự kiện', href: '/admin/events', icon: CalendarDays },
      { name: 'Popup quảng cáo', href: '/admin/popups', icon: Megaphone },
      { name: 'Hỏi đáp', href: '/admin/faq', icon: HelpCircle },
      { name: 'XP & danh hiệu', href: '/admin/badges', icon: Award },
      { name: 'Cửa hàng & nhạc', href: '/admin/store', icon: ShoppingBag },
    ],
  },
  {
    label: 'Hệ thống',
    items: [
      { name: 'Người dùng', href: '/admin/users', icon: Users },
      { name: 'Thông báo', href: '/admin/notifications', icon: Bell },
      { name: 'Cài đặt', href: '/admin/settings', icon: Settings },
      { name: 'Hướng dẫn', href: '/admin/guide', icon: BookOpen, moderator: true },
    ],
  },
];

const footerLinks: PanelLink[] = [
  { name: 'Trang giảng viên', href: '/teacher', icon: GraduationCap },
  { name: 'Trang học viên', href: '/learn', icon: BookOpen },
];

const AdminLayout = () => {
  const { user, isAdmin, isModeratorOrAdmin, loading } = useAuth();

  if (loading) return <PageSpinner className="min-h-screen" />;
  if (!user) return <Navigate to="/auth" replace />;
  if (!isModeratorOrAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-center">
        <h1 className="text-2xl font-bold text-foreground">Không có quyền truy cập</h1>
        <Button asChild><Link to="/learn">Quay lại học</Link></Button>
      </div>
    );
  }

  return (
    <PanelLayout
      home="/admin"
      roleLabel={isAdmin ? 'Quản trị' : 'Điều phối'}
      sections={isAdmin ? sections : sections.map((s) => ({ ...s, items: s.items.filter((i) => i.moderator) })).filter((s) => s.items.length)}
      footerLinks={isAdmin ? footerLinks : footerLinks.slice(1)}
    >
      <Suspense fallback={<PageSpinner />}><Outlet /></Suspense>
    </PanelLayout>
  );
};

export default AdminLayout;
