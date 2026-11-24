import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider, QueryCache, MutationCache } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LearningProvider } from "@/contexts/LearningContext";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Index from "./pages/Index";
import About from "./pages/About";
import CoursesPage from "./pages/CoursesPage";
import TeachersPage from "./pages/TeachersPage";
import ZoomPage from "./pages/ZoomPage";
import Contact from "./pages/Contact";
import CourseDetail from "./pages/CourseDetail";
import TeacherDetail from "./pages/TeacherDetail";
import InstallGuide from "./pages/InstallGuide";
import PublicExamList from "./pages/public/PublicExamList";
import PublicExamRunner from "./pages/public/PublicExamRunner";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import LearningLayout from "./components/learning/LearningLayout";
import Dashboard from "./pages/learn/Dashboard";
import Reading from "./pages/learn/Reading";
import Speaking from "./pages/learn/Speaking";
import Writing from "./pages/learn/Writing";
import Listening from "./pages/learn/Listening";
import Vocabulary from "./pages/learn/Vocabulary";
import Exercises from "./pages/learn/Exercises";
import Zoom from "./pages/learn/Zoom";
import Achievements from "./pages/learn/Achievements";
import Courses from "./pages/learn/Courses";
import StudentCalendar from "./pages/learn/Calendar";
import Settings from "./pages/learn/Settings";
import Profile from "./pages/learn/Profile";
import MyClasses from "./pages/learn/MyClasses";
import StudentClassDetail from "./pages/learn/StudentClassDetail";
import Lessons from "./pages/learn/Lessons";
import LessonViewer from "./pages/learn/LessonViewer";
import Exams from "./pages/learn/Exams";
import ExamRunner from "./pages/learn/ExamRunner";
import VirtualExamRoom from "./pages/learn/VirtualExamRoom";
import JLPTExamRunner from "./pages/learn/JLPTExamRunner";
import { ThiThuRunner } from "./components/thithu/PracticeRunner";
import StudentNotifications from "./pages/learn/StudentNotifications";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCourses from "./pages/admin/AdminCourses";
import AdminLessons from "./pages/admin/AdminLessons";
import AdminVocabulary from "./pages/admin/AdminVocabulary";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminSubmissions from "./pages/admin/AdminSubmissions";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminWebsiteCMS from "./pages/admin/AdminWebsiteCMS";
import AdminBadges from "./pages/admin/AdminBadges";
import AdminStore from "./pages/admin/AdminStore";
import StorePage, { StoreContent } from "./pages/store/StorePage";
import AdminBlog from "./pages/admin/AdminBlog";
import AdminContactForm from "./pages/admin/AdminContactForm";
import AdminFAQ from "./pages/admin/AdminFAQ";
import AdminFinance from "./pages/admin/AdminFinance";
import AdminTeachers from "./pages/admin/AdminTeachers";
import AdminMockExams from "./pages/admin/AdminMockExams";
import Blog from "./pages/Blog";
import BlogDetail from "./pages/BlogDetail";
import TeacherLayout from "./pages/teacher/TeacherLayout";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import TeacherLessons from "./pages/teacher/TeacherLessons";
import TeacherClasses from "./pages/teacher/TeacherClasses";
import TeacherSubmissions from "./pages/teacher/TeacherSubmissions";
import TeacherZoom from "./pages/teacher/TeacherZoom";
import TeacherNotifications from "./pages/teacher/TeacherNotifications";
import TeacherBugReports from "./pages/teacher/TeacherBugReports";
import TeacherProfile from "./pages/teacher/TeacherProfile";
import TeacherCalendar from "./pages/teacher/TeacherCalendar";
import TeacherAttendance from "./pages/teacher/TeacherAttendance";
import UserGuide from "./pages/UserGuide";

import StudentGuide from "./pages/learn/StudentGuide";
import TeacherGuide from "./pages/teacher/TeacherGuide";
import AdminGuide from "./pages/admin/AdminGuide";

import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";
import EventsPage from "./pages/EventsPage";
import EventDetailPage from "./pages/EventDetail";
import AdminEvents from "./pages/admin/AdminEvents";
import AdminPopups from "./pages/admin/AdminPopups";
import ScrollToTop from "./components/ScrollToTop";
import MeetingRoom from "./pages/meeting/MeetingRoom";

import BackgroundMusicPlayer from "./components/shared/BackgroundMusicPlayer";
import PromotionalPopupModal from "./components/shared/PromotionalPopupModal";
import { toast } from "sonner";

const queryClient = new QueryClient({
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

import React, { Suspense } from "react";
import PageLoadingScreen from "@/components/shared/PageLoadingScreen";
import SeasonalEffects from "@/components/shared/SeasonalEffects";

import { ReloadPrompt } from "./components/shared/ReloadPrompt";
import { AppInit } from "./components/shared/AppInit";
import MobileBottomNav from "./components/navigation/MobileBottomNav";
import PWAInstallPrompt from "./components/shared/PWAInstallPrompt";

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
