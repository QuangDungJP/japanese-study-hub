import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen, LayoutDashboard, Trophy, Video, Calendar, User, Building, Bell, ShoppingBag, FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Logo from '@/components/Logo';
import { usePageVisibility } from '@/hooks/usePageVisibility';
import DarkModeToggle from '@/components/theme/DarkModeToggle';


const allNavigation = [
  { name: 'Bảng điều khiển', href: '/learn', icon: LayoutDashboard, key: 'dashboard' },
  { name: 'Khóa học', href: '/learn/courses', icon: BookOpen, key: 'courses' },
  { name: 'Phòng thi ảo', href: '/learn/mock-exams', icon: FileText, key: 'mock_exams' },
  { name: 'Phòng học online', href: '/learn/zoom', icon: Video, key: 'zoom' },
  { name: 'Lớp học của tôi', href: '/learn/my-classes', icon: Building, key: 'my_classes' },
  { name: 'Thông báo', href: '/learn/notifications', icon: Bell, key: 'notifications' },
  { name: 'Lịch học', href: '/learn/calendar', icon: Calendar, key: 'calendar' },
  { name: 'Thành tích & BXH', href: '/learn/achievements', icon: Trophy, key: 'achievements' },
  { name: 'Cửa hàng & kho đồ', href: '/learn/store', icon: ShoppingBag, key: 'store' },
  { name: 'Hướng dẫn', href: '/learn/guide', icon: BookOpen, key: 'guide' },
  { name: 'Hồ sơ cá nhân', href: '/learn/profile', icon: User, key: 'profile' },
];

interface SidebarProps {
  onNavigate?: () => void;
}

const Sidebar = ({ onNavigate }: SidebarProps) => {
  const location = useLocation();
  const { settings } = usePageVisibility();

  const navigation = allNavigation.filter(item => settings.learn_sidebar[item.key] !== false);

  return (
    <>
      <div className="p-4 border-b border-border">
        <Logo className="flex items-center gap-2" imgClassName="w-10 h-10 rounded-xl object-cover" onClick={onNavigate} />
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href || (item.href !== '/learn' && location.pathname.startsWith(`${item.href}/`));
          return (
            <Link key={item.name} to={item.href!} onClick={onNavigate} className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
              isActive ? 'bg-primary text-primary-foreground shadow-md font-bold' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}>
              <item.icon className="w-5 h-5" />{item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border space-y-4">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/70">Chế độ hiển thị</span>
          <DarkModeToggle variant="compact" />
        </div>

      </div>
    </>
  );
};

export default Sidebar;
