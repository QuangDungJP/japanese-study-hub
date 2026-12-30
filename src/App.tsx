import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider, QueryCache, MutationCache } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LearningProvider } from "@/contexts/LearningContext";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Index from "./pages/Index";
import LearningLayout from "./components/learning/LearningLayout";
import AdminLayout from "./pages/admin/AdminLayout";
import TeacherLayout from "./pages/teacher/TeacherLayout";

import ScrollToTop from "./components/ScrollToTop";

import BackgroundMusicPlayer from "./components/shared/BackgroundMusicPlayer";
import PromotionalPopupModal from "./components/shared/PromotionalPopupModal";
import { toast } from "sonner";

import { lazy, Suspense } from "react";
import ErrorBoundary from "@/components/shared/ErrorBoundary";
import PageLoadingScreen from "@/components/shared/PageLoadingScreen";
import SeasonalEffects from "@/components/shared/SeasonalEffects";

import { ReloadPrompt } from "./components/shared/ReloadPrompt";
import { AppInit } from "./components/shared/AppInit";
import MobileBottomNav from "./components/navigation/MobileBottomNav";
import PWAInstallPrompt from "./components/shared/PWAInstallPrompt";

const About = lazy(() => import("./pages/About"));
const CoursesPage = lazy(() => import("./pages/CoursesPage"));
const TeachersPage = lazy(() => import("./pages/TeachersPage"));
const ZoomPage = lazy(() => import("./pages/ZoomPage"));
const Contact = lazy(() => import("./pages/Contact"));
const CourseDetail = lazy(() => import("./pages/CourseDetail"));
const TeacherDetail = lazy(() => import("./pages/TeacherDetail"));
const InstallGuide = lazy(() => import("./pages/InstallGuide"));
const PublicExamList = lazy(() => import("./pages/public/PublicExamList"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Auth = lazy(() => import("./pages/Auth"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Dashboard = lazy(() => import("./pages/learn/Dashboard"));
const Reading = lazy(() => import("./pages/learn/Reading"));
const Speaking = lazy(() => import("./pages/learn/Speaking"));
const Writing = lazy(() => import("./pages/learn/Writing"));
const Listening = lazy(() => import("./pages/learn/Listening"));
const Vocabulary = lazy(() => import("./pages/learn/Vocabulary"));
const Exercises = lazy(() => import("./pages/learn/Exercises"));
const Zoom = lazy(() => import("./pages/learn/Zoom"));
const Achievements = lazy(() => import("./pages/learn/Achievements"));
const Courses = lazy(() => import("./pages/learn/Courses"));
const StudentCalendar = lazy(() => import("./pages/learn/Calendar"));
const Settings = lazy(() => import("./pages/learn/Settings"));
const Profile = lazy(() => import("./pages/learn/Profile"));
const MyClasses = lazy(() => import("./pages/learn/MyClasses"));
const StudentClassDetail = lazy(() => import("./pages/learn/StudentClassDetail"));
const Lessons = lazy(() => import("./pages/learn/Lessons"));
const LessonViewer = lazy(() => import("./pages/learn/LessonViewer"));
const Exams = lazy(() => import("./pages/learn/Exams"));
const ExamRunner = lazy(() => import("./pages/learn/ExamRunner"));
const VirtualExamRoom = lazy(() => import("./pages/learn/VirtualExamRoom"));
const JLPTExamRunner = lazy(() => import("./pages/learn/JLPTExamRunner"));
const ThiThuRunner = lazy(() => import("./components/thithu/PracticeRunner").then((m) => ({ default: m.ThiThuRunner })));
const StudentNotifications = lazy(() => import("./pages/learn/StudentNotifications"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminCourses = lazy(() => import("./pages/admin/AdminCourses"));
const AdminLessons = lazy(() => import("./pages/admin/AdminLessons"));
const AdminVocabulary = lazy(() => import("./pages/admin/AdminVocabulary"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminSubmissions = lazy(() => import("./pages/admin/AdminSubmissions"));
const AdminNotifications = lazy(() => import("./pages/admin/AdminNotifications"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminBookings = lazy(() => import("./pages/admin/AdminBookings"));
const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
const AdminWebsiteCMS = lazy(() => import("./pages/admin/AdminWebsiteCMS"));
const AdminBadges = lazy(() => import("./pages/admin/AdminBadges"));
const AdminStore = lazy(() => import("./pages/admin/AdminStore"));
const StoreContent = lazy(() => import("./pages/store/StorePage").then((m) => ({ default: m.StoreContent })));
const AdminBlog = lazy(() => import("./pages/admin/AdminBlog"));
const AdminContactForm = lazy(() => import("./pages/admin/AdminContactForm"));
const AdminFAQ = lazy(() => import("./pages/admin/AdminFAQ"));
const AdminFinance = lazy(() => import("./pages/admin/AdminFinance"));
const AdminTeachers = lazy(() => import("./pages/admin/AdminTeachers"));
const AdminMockExams = lazy(() => import("./pages/admin/AdminMockExams"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogDetail = lazy(() => import("./pages/BlogDetail"));
const TeacherDashboard = lazy(() => import("./pages/teacher/TeacherDashboard"));
const TeacherLessons = lazy(() => import("./pages/teacher/TeacherLessons"));
const TeacherClasses = lazy(() => import("./pages/teacher/TeacherClasses"));
const TeacherSubmissions = lazy(() => import("./pages/teacher/TeacherSubmissions"));
const TeacherZoom = lazy(() => import("./pages/teacher/TeacherZoom"));
const TeacherNotifications = lazy(() => import("./pages/teacher/TeacherNotifications"));
const TeacherBugReports = lazy(() => import("./pages/teacher/TeacherBugReports"));
const TeacherProfile = lazy(() => import("./pages/teacher/TeacherProfile"));
const TeacherCalendar = lazy(() => import("./pages/teacher/TeacherCalendar"));
const TeacherAttendance = lazy(() => import("./pages/teacher/TeacherAttendance"));
const UserGuide = lazy(() => import("./pages/UserGuide"));
const StudentGuide = lazy(() => import("./pages/learn/StudentGuide"));
const TeacherGuide = lazy(() => import("./pages/teacher/TeacherGuide"));
const AdminGuide = lazy(() => import("./pages/admin/AdminGuide"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const Terms = lazy(() => import("./pages/Terms"));
const EventsPage = lazy(() => import("./pages/EventsPage"));
const EventDetailPage = lazy(() => import("./pages/EventDetail"));
const AdminEvents = lazy(() => import("./pages/admin/AdminEvents"));
const AdminPopups = lazy(() => import("./pages/admin/AdminPopups"));
const MeetingRoom = lazy(() => import("./pages/meeting/MeetingRoom"));

const queryClient = new QueryClient({
  // Saves Supabase egress: moving between pages or tabs reuses data fetched in the last minute.
  defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } },
  queryCache: new QueryCache({
    onError: (error: any) => {
      console.error('Query Error:', error);
      if (error.status === 400 || error.code === '400') {
        toast.error(error.message || 'Lỗi 400: Dữ liệu không hợp lệ (Bad Request)');
      } else if (error.message && !error.message.includes('No current user')) {
        toast.error(`Lỗi: ${error.message}`);
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error: any) => {
      console.error('Mutation Error:', error);
      if (error.status === 400 || error.code === '400') {
        toast.error(error.message || 'Lỗi 400: Dữ liệu gửi đi không hợp lệ');
      } else {
        toast.error(error.message || 'Đã có lỗi xảy ra. Vui lòng thử lại!');
      }
    },
  }),
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <SeasonalEffects />
      <TooltipProvider>
        <AuthProvider>
          <LearningProvider>
            <AppInit />
            <Toaster />
            <Sonner />
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <ScrollToTop />
              <ErrorBoundary>
              <Suspense fallback={<PageLoadingScreen text="Đang tải trang..." />}>
                <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/gioi-thieu" element={<About />} />
                <Route path="/khoa-hoc" element={<CoursesPage />} />
                <Route path="/giao-vien" element={<TeachersPage />} />

                <Route path="/meeting" element={<ZoomPage />} />
                <Route path="/zoom" element={<ZoomPage />} />
                <Route path="/lien-he" element={<Contact />} />
              <Route path="/khoa-hoc/:slug" element={<CourseDetail />} />
              <Route path="/giao-vien/:slug" element={<TeacherDetail />} />
              <Route path="/teacher/:slug" element={<TeacherDetail />} />
                <Route path="/faq" element={<About />} />
                <Route path="/guide" element={<UserGuide />} />
                <Route path="/huong-dan" element={<UserGuide />} />
                <Route path="/huong-dan-cai-dat" element={<InstallGuide />} />
                <Route path="/auth" element={<Auth />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<Terms />} />

              {/* Public Mock Exams */}
              <Route path="/thi-thu" element={<PublicExamList />} />
              <Route path="/thi-thu/:id" element={<ThiThuRunner />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogDetail />} />
              <Route path="/su-kien" element={<EventsPage />} />
              <Route path="/su-kien/:slug" element={<EventDetailPage />} />
              <Route path="/phong-hoc" element={<MeetingRoom />} />
              <Route path="/learn" element={<LearningLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="my-classes" element={<MyClasses />} />
                <Route path="my-classes/:id" element={<StudentClassDetail />} />
                {/* Notification links from send_class_announcement use /learn/classes/:id */}
                <Route path="classes" element={<MyClasses />} />
                <Route path="classes/:id" element={<StudentClassDetail />} />
                <Route path="lessons" element={<Lessons />} />
                <Route path="lessons/:id" element={<LessonViewer />} />
                <Route path="exams" element={<Exams />} />
                <Route path="exams/:id" element={<ExamRunner />} />
                <Route path="mock-exams" element={<VirtualExamRoom />} />
                <Route path="mock-exams/:id" element={<JLPTExamRunner />} />
                <Route path="reading" element={<Reading />} />
                <Route path="speaking" element={<Speaking />} />
                <Route path="writing" element={<Writing />} />
                <Route path="listening" element={<Listening />} />
                <Route path="vocabulary" element={<Vocabulary />} />
                <Route path="exercises" element={<Exercises />} />
                <Route path="meeting" element={<Zoom />} />
                <Route path="zoom" element={<Zoom />} />
                <Route path="calendar" element={<StudentCalendar />} />
                <Route path="achievements" element={<Achievements />} />
                <Route path="store" element={<StoreContent />} />
                <Route path="courses" element={<Courses />} />
                <Route path="guide" element={<StudentGuide />} />
                <Route path="notifications" element={<StudentNotifications />} />
                <Route path="settings" element={<Settings />} />
                <Route path="profile" element={<Profile />} />
              </Route>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="website" element={<AdminWebsiteCMS />} />
                <Route path="popups" element={<AdminPopups />} />
                <Route path="badges" element={<AdminBadges />} />
                <Route path="store" element={<AdminStore />} />
                <Route path="blog" element={<AdminBlog />} />
                <Route path="teachers" element={<AdminTeachers />} />
                <Route path="courses" element={<AdminCourses />} />
                <Route path="classes" element={<TeacherClasses />} />
                <Route path="lessons" element={<AdminLessons />} />
                <Route path="mock-exams" element={<AdminMockExams />} />
                <Route path="vocabulary" element={<AdminVocabulary />} />
                <Route path="finance" element={<AdminFinance />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="submissions" element={<AdminSubmissions />} />
                <Route path="contact" element={<AdminContactForm />} />
                <Route path="faq" element={<AdminFAQ />} />
                <Route path="notifications" element={<AdminNotifications />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="events" element={<AdminEvents />} />
                <Route path="guide" element={<AdminGuide />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
              <Route path="/teacher" element={<TeacherLayout />}>
                <Route index element={<TeacherDashboard />} />
                <Route path="lessons" element={<TeacherLessons />} />
                <Route path="classes" element={<TeacherClasses />} />
                <Route path="mock-exams" element={<AdminMockExams />} />
                <Route path="submissions" element={<TeacherSubmissions />} />
                <Route path="meeting" element={<TeacherZoom />} />
                <Route path="zoom" element={<TeacherZoom />} />
                <Route path="calendar" element={<TeacherCalendar />} />
                <Route path="attendance" element={<TeacherAttendance />} />
                <Route path="notifications" element={<TeacherNotifications />} />
                <Route path="bug-reports" element={<TeacherBugReports />} />
                <Route path="guide" element={<TeacherGuide />} />
                <Route path="profile" element={<TeacherProfile />} />
                <Route path="store" element={<StoreContent />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
              </Suspense>
              </ErrorBoundary>
            <PromotionalPopupModal />
            <BackgroundMusicPlayer />
            <ReloadPrompt />
            <PWAInstallPrompt />
            <MobileBottomNav />
          </BrowserRouter>
        </LearningProvider>
      </AuthProvider>
    </TooltipProvider>
  </ThemeProvider>
  </QueryClientProvider>
);

export default App;
