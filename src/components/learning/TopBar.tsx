import { Flame, Zap } from 'lucide-react';
import { useLearning } from '@/contexts/LearningContext';
import NotificationDropdown from './NotificationDropdown';
import UserDropdown from './UserDropdown';
import DarkModeToggle from '@/components/theme/DarkModeToggle';

const TopBar = () => {
  const { userProgress } = useLearning();

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-30">
      <div className="h-full px-6 flex items-center justify-end">
        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Dark Mode Toggle */}
          <DarkModeToggle />
          
          {/* Stats */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-orange-500">
              <Flame className="w-5 h-5" />
              <span className="font-bold">{userProgress.streak}</span>
            </div>
            <div className="flex items-center gap-1.5 text-accent">
              <Zap className="w-5 h-5" />
              <span className="font-bold">{userProgress.totalXp}</span>
            </div>
          </div>

          {/* Notifications */}
          <NotificationDropdown />

          {/* User Menu */}
          <UserDropdown />
        </div>
      </div>
    </header>
  );
};

export default TopBar;
