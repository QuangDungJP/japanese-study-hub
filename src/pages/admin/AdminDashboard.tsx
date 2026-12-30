import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { subDays } from 'date-fns';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { computeHealth } from '@/lib/adminHealth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PageSpinner from '@/components/layout/PageSpinner';
import RoleBanner from '@/components/home/RoleBanner';
import ActivityChart from '@/components/admin/ActivityChart';
import SkillDistributionChart from '@/components/admin/SkillDistributionChart';
import TopLearnersCard from '@/components/admin/TopLearnersCard';

const day = (d: Date) => d.toLocaleDateString('en-CA');

async function fetchOverview() {
  const today = day(new Date());
  const monthAgo = day(subDays(new Date(), 30));
  const results = await Promise.all([
    supabase.from('user_roles').select('user_id, role'),
    supabase.from('class_students').select('student_id, class_id').eq('status', 'active'),
    supabase.from('user_progress').select('user_id, last_activity_date'),
    supabase.from('classes').select('id, approval_status').eq('is_active', true),
    supabase.from('class_sessions').select('class_id, session_date').gte('session_date', monthAgo).lt('session_date', today).neq('status', 'cancelled'),
    supabase.from('attendance').select('class_id, session_date').gte('session_date', monthAgo),
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('payment_status', 'pending'),
    supabase.from('contact_submissions').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    supabase.from('class_assignment_submissions').select('id', { count: 'exact', head: true }).eq('status', 'submitted'),
  ]);
  const failed = results.find((r) => r.error);
  if (failed?.error) throw failed.error;

  const [roles, enrollments, progress, classes, pastSessions, attendance, orders, contacts, ungraded] = results;
  return {
    ...computeHealth({
      roles: roles.data!, enrollments: enrollments.data!, progress: progress.data!,
      classes: classes.data!, pastSessions: pastSessions.data!, attendance: attendance.data!,
    }, day(subDays(new Date(), 7))),
    classes: classes.data!.length,
    pendingOrders: orders.count ?? 0,
    newContacts: contacts.count ?? 0,
    ungraded: ungraded.count ?? 0,
  };
}

const AdminDashboard = () => {
  const { isAdmin } = useAuth();
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['admin-overview'], queryFn: fetchOverview, staleTime: 60_000, enabled: isAdmin });

  const tasks = data ? [
    { label: 'Đơn hàng chờ duyệt', count: data.pendingOrders, href: '/admin/orders' },
    { label: 'Liên hệ mới', count: data.newContacts, href: '/admin/contact' },
    { label: 'Lớp chờ duyệt', count: data.pendingClasses, href: '/admin/classes' },
    { label: 'Bài tập chờ chấm', count: data.ungraded, href: '/admin/classes' },
    { label: 'Buổi học 30 ngày qua chưa điểm danh', count: data.unmarkedSessions, href: '/teacher/attendance' },
    { label: 'Học viên chưa xếp lớp', count: data.withoutClass, href: '/admin/classes' },
    { label: 'Học viên có lớp nhưng 7 ngày chưa học', count: data.inactive, href: '/admin/users' },
    { label: 'Lớp chưa có học viên', count: data.emptyClasses, href: '/admin/classes' },
  ].filter((t) => t.count > 0) : [];

  const stats = data ? [
    { label: 'Học viên', value: data.students },
    { label: 'Học trong 7 ngày qua', value: data.activeStudents },
    { label: 'Lớp đang mở', value: data.classes },
  ] : [];

  return (
    <div className="space-y-6">
      <RoleBanner role="admin" />

      {isAdmin && (isLoading ? <PageSpinner /> : isError ? (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
            <p className="text-sm text-destructive">Không tải được số liệu tổng quan.</p>
            <Button size="sm" variant="outline" onClick={() => refetch()}>Thử lại</Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <dl className="grid grid-cols-3 divide-x divide-border rounded-xl border border-border bg-card">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse justify-end p-3 sm:p-4">
                <dt className="text-xs text-muted-foreground sm:text-sm">{s.label}</dt>
                <dd className="text-2xl font-bold tabular-nums text-foreground sm:text-3xl">{s.value}</dd>
              </div>
            ))}
          </dl>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-lg">Cần xử lý</CardTitle></CardHeader>
            <CardContent className="p-2 pt-0">
              {tasks.length === 0 ? (
                <p className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Không còn việc nào đang chờ.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {tasks.map((t) => (
                    <li key={t.label}>
                      <Link to={t.href} className="flex min-h-11 items-center gap-3 rounded-lg px-4 py-2.5 text-sm transition-colors hover:bg-muted">
                        <span className="w-8 text-right text-base font-bold tabular-nums text-foreground">{t.count}</span>
                        <span className="flex-1 text-foreground">{t.label}</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      ))}

      <ActivityChart />
      <div className="grid gap-6 lg:grid-cols-2">
        <SkillDistributionChart />
        <TopLearnersCard />
      </div>
    </div>
  );
};

export default AdminDashboard;
