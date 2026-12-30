import { cn } from '@/lib/utils';

const PageSpinner = ({ className }: { className?: string }) => (
  <div role="status" aria-label="Đang tải" className={cn('flex items-center justify-center py-24', className)}>
    <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-primary" />
  </div>
);

export default PageSpinner;
