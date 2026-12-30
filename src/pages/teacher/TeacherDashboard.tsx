import RoleBanner from '@/components/home/RoleBanner';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Video, Clock, ArrowRight } from 'lucide-react';
import { formatWithJST, formatTimeWithJST } from '@/lib/dateUtils';
import BadgeShowcase from '@/components/shared/BadgeShowcase';

interface DashboardStats {
  totalLessons: number;
  publishedLessons: number;
  draftLessons: number;
  totalClasses: number;
  totalStudents: number;
  pendingSubmissions: number;
  upcomingZooms: number;
}

interface UpcomingBooking {
  id: string;
  booking_date: string;
  booking_time: string;
  duration_minutes: number;
  profiles?: { full_name: string };
}

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalLessons: 0,
    publishedLessons: 0,
    draftLessons: 0,
    totalClasses: 0,
    totalStudents: 0,
    pendingSubmissions: 0,
    upcomingZooms: 0,
  });
  const [upcomingBookings, setUpcomingBookings] = useState<UpcomingBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
      const channel = supabase
        .channel('public:teacher-dashboard-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, fetchDashboardData)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'student_submissions' }, fetchDashboardData)
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      // RLS returns classes owned by this teacher and classes they co-teach.
      const { data: classes } = await supabase.from('classes').select('id');
      const classIds = (classes || []).map((classroom) => classroom.id);

      let lessonsQuery = supabase.from('lessons').select('id, is_published');
      lessonsQuery = classIds.length > 0
        ? lessonsQuery.or(`teacher_id.eq.${user?.id},class_id.in.(${classIds.join(',')})`)
        : lessonsQuery.eq('teacher_id', user?.id);
      const { data: lessons } = await lessonsQuery;

      // Fetch students count
      let totalStudents = 0;
      if (classes && classes.length > 0) {
        const { count } = await supabase
          .from('class_students')
          .select('id', { count: 'exact' })
          .in('class_id', classIds);
        totalStudents = count || 0;
      }

      // Fetch upcoming bookings
      const today = new Date().toISOString().split('T')[0];
      const { data: bookings, count: upcomingCount } = await supabase
        .from('bookings')
        .select('id, booking_date, booking_time, duration_minutes, user_id', { count: 'exact' })
        .eq('teacher_id', user?.id)
        .gte('booking_date', today)
        .order('booking_date', { ascending: true })
        .order('booking_time', { ascending: true })
        .limit(5);

      const bookingsWithProfiles: UpcomingBooking[] = [];
      if (bookings && bookings.length > 0) {
        for (const booking of bookings) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('user_id', booking.user_id)
            .maybeSingle();

          bookingsWithProfiles.push({
            ...booking,
            profiles: profile || { full_name: 'Học viên' }
          });
        }
      }

      // Fetch pending submissions count
      let pendingSubmissionsCount = 0;
      if (lessons && lessons.length > 0) {
        const lessonIds = lessons.map(l => l.id);
        const { data: exercises } = await supabase
          .from('exercises')
          .select('id')
          .in('lesson_id', lessonIds);
        
        if (exercises && exercises.length > 0) {
          const exerciseIds = exercises.map(e => e.id);
          const { count } = await supabase
            .from('student_submissions')
            .select('id', { count: 'exact' })
            .in('exercise_id', exerciseIds)
            .eq('status', 'pending');
          pendingSubmissionsCount = count || 0;
        }
      }

      setStats({
        totalLessons: lessons?.length || 0,
        publishedLessons: lessons?.filter(l => l.is_published).length || 0,
        draftLessons: lessons?.filter(l => !l.is_published).length || 0,
        totalClasses: classes?.length || 0,
        totalStudents,
        pendingSubmissions: pendingSubmissionsCount,
        upcomingZooms: upcomingCount || 0,
      });
      setUpcomingBookings(bookingsWithProfiles);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <RoleBanner role="teacher" />

      {/* Dynamic Teacher Badge Showcase & Level Widget */}
      {user && (
        <BadgeShowcase userId={user.id} role="teacher" compact />
      )}

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-4">
        {[
          { label: 'Bài chờ chấm', value: stats.pendingSubmissions, href: '/teacher/submissions' },
          { label: 'Lớp phụ trách', value: stats.totalClasses, href: '/teacher/classes' },
          { label: 'Học viên', value: stats.totalStudents, href: '/teacher/classes' },
          { label: `Bài giảng (${stats.draftLessons} nháp)`, value: stats.totalLessons, href: '/teacher/lessons' },
        ].map((s) => (
          <Link key={s.label} to={s.href} className="bg-card p-4 transition-colors hover:bg-muted">
            <p className="text-2xl font-bold tabular-nums text-foreground sm:text-3xl">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </Link>
        ))}
      </div>

      {/* Main Row: Upcoming Bookings & Quick Actions */}
      <div>
        {/* Bookings / Live Zoom */}
        <Card className="border-border shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Video className="w-5 h-5 text-primary" /> Lịch dạy Meeting & Đặt lịch sắp tới
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/teacher/meeting">Xem tất cả <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </CardHeader>
          <CardContent>
            {upcomingBookings.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Video className="w-12 h-12 mx-auto mb-3 opacity-40" />
                <p>Chưa có lịch dạy Meeting hay buổi đặt lịch học viên sắp tới.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-4 rounded-xl border bg-card hover:shadow-sm transition-shadow">
                    <div className="space-y-1">
                      <p className="font-bold text-foreground">{booking.profiles?.full_name || 'Học viên'}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1 font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          {formatWithJST(booking.booking_date, false)} lúc {formatTimeWithJST(booking.booking_time)}
                        </span>
                        <span>• {booking.duration_minutes} phút</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                      Sắp diễn ra
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default TeacherDashboard;
