import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ScrollReveal from '@/components/ScrollReveal';
import { 
  BookOpen, 
  GraduationCap, 
  Shield, 
  Video, 
  FileText, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Users,
  Search,
  ChevronDown,
  ChevronUp,
  Building,
  Target,
  Flame,
  Award,
  BookMarked,
  MessageSquare
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const UserGuide = () => {
  const [activeRole, setActiveRole] = useState('student');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const studentSteps = [
    {
      step: '01',
      title: 'Tham gia Lớp học Google Classroom 5 Tab',
      description: 'Truy cập mục "Lớp học của tôi" để trải nghiệm không gian học tập trực tuyến đồng bộ 5 Tab.',
      details: [
        '📌 Stream (Bảng tin): Nơi nhận thông báo học, tài liệu tải về và link phòng học Google Meet/Zoom trực tiếp.',
        '📚 Tab Bài học: Xem danh sách bài giảng tương tác đa phương tiện (âm thanh bản xứ, furigana, từ vựng theo ngữ cảnh).',
        '🖥️ Slide & Trình chiếu: Ôn bài dễ dàng với giao diện chuẩn màn hình rộng, dãn dòng thoáng mắt.',
        '📝 Tab Bài tập & Thi: Làm trắc nghiệm JLPT có chấm điểm tự động, nộp file ghi âm phát âm Kaiwa và bài viết.',
        '👥 Tab Học viên & Thảo luận: Xem danh sách bạn cùng lớp, đặt câu hỏi trực tiếp dưới bài giảng để giảng viên giải đáp.'
      ]
    },
    {
      step: '02',
      title: 'Rèn luyện 4 Kỹ năng chuẩn JLPT N5 - N1',
      description: 'Luyện tập chuyên sâu từng kỹ năng với phương pháp tương tác phản xạ và phân tích lỗi sai.',
      details: [
        '📖 Đọc hiểu (Reading): Văn bản JLPT dãn dòng thoáng, tra nghĩa từng câu, hỗ trợ chú thích Furigana trên chữ Hán.',
        '🎧 Luyện nghe (Listening): Audio chuẩn giọng Tokyo bản xứ, nghe 1 lần mô phỏng thi thật kèm script đối chiếu.',
        '🗣️ Luyện nói (Kaiwa): Thu âm trực tiếp trên trình duyệt, lưu bản ghi âm để thầy cô nhận xét khẩu hình và ngữ điệu.',
        '✍️ Luyện viết (Writing): Tập viết Kanji theo thứ tự nét, viết đoạn văn ngắn theo chủ đề và nhận sửa lỗi ngữ pháp.'
      ]
    },
    {
      step: '03',
      title: 'Thi Thử JLPT & Phân Tích Điểm Số Chi Tiết',
      description: 'Hệ thống phòng thi trực tuyến mô phỏng 100% cấu trúc đề thi thực tế theo chuẩn JEES.',
      details: [
        '⏱️ Đồng hồ đếm ngược từng phần: Kiến thức ngôn ngữ (Từ vựng/Hán tự), Ngữ pháp - Đọc hiểu, Nghe hiểu.',
        '🎯 Điểm liệt & Điểm đỗ: Báo cáo kết quả chi tiết từng phần thi theo chuẩn JLPT, cảnh báo điểm liệt rõ ràng.',
        '📊 Phân tích bài nộp chi tiết: Xem lại từng câu hỏi, đối chiếu đáp án học viên chọn với đáp án chuẩn và lời giải thích.',
        '🔄 Luyện lại câu sai: Tính năng làm lại riêng những câu đã chọn sai giúp khắc sâu kiến thức.'
      ]
    },
    {
      step: '04',
      title: 'Tích lũy Điểm XP, Chuỗi Streak & Kho Võ Cụ Samurai',
      description: 'Học tập cuốn hút như một tựa game nhập vai, duy trì kỷ luật học tập hàng ngày.',
      details: [
        '⚡ Điểm XP & Cấp bậc: Mỗi bài hoàn thành tích lũy điểm kinh nghiệm để thăng hạng Samurai từ Tân binh lên Đại tướng.',
        '🔥 Chuỗi Streak ngọn lửa: Học ít nhất 1 bài mỗi ngày để giữ vững chuỗi ngày học liên tục không bị gián đoạn.',
        '🎁 Kho Võ cụ & Thẻ bài: Đổi huy hiệu, khung đại diện avatar độc quyền và phần thưởng trong Cửa hàng.',
        '🏆 Bảng vàng vinh danh: Đua Top XP hàng tuần cùng hàng ngàn học viên trên toàn quốc.'
      ]
    },
    {
      step: '05',
      title: 'Đặt Lịch Meeting 1:1 & Lớp Học Trực Tuyến',
      description: 'Chủ động chọn lịch luyện phản xạ giao tiếp 1:1 cùng đội ngũ Giảng viên trình độ N1/Bản xứ.',
      details: [
        '📅 Chọn Giảng viên & Ca học: Xem hồ sơ, video giới thiệu và chọn khung giờ trống phù hợp trong tuần.',
        '🔗 1-Click vào phòng học: Nút tham gia Google Meet/Zoom trực quan hiển thị ngay khi tới giờ học.',
        '📩 Đơn xin nghỉ phép & Dời lịch: Gửi yêu cầu xin nghỉ phép có lý do trực tiếp trên hệ thống khi có việc đột xuất.'
      ]
    }
  ];

  const teacherSteps = [
    {
      step: '01',
      title: 'Điều Hành Lớp Học 5 Tab Chuẩn Google Classroom',
      description: 'Quản lý toàn diện tiến độ, nội dung bài giảng và tương tác hai chiều với học viên.',
      details: [
        '📌 Stream (Bảng tin): Đăng thông báo, dán link phòng học Google Meet/Zoom cố định và nhắc nhở hạn nộp bài.',
        '📚 Tab Bài học: Xem ngân hàng bài giảng 4 kỹ năng chuẩn JLPT và đưa bài vào lộ trình lớp học.',
        '🖥️ Chế độ Trình chiếu Máy chiếu: Kích hoạt Fullscreen visual sắc nét khi giảng dạy trực tiếp hoặc chia sẻ màn hình.',
        '📝 Tab Bài kiểm tra: Theo dõi bài nộp, danh sách học viên đã nộp/chưa nộp và tiến độ hoàn thành.',
        '👥 Tab Học viên: Xem danh sách lớp, thông tin liên lạc và tỷ lệ chuyên cần của từng bạn.'
      ]
    },
    {
      step: '02',
      title: 'Trình Chiếu Bài Giảng Fullscreen Tương Tác',
      description: 'Công cụ đắc lực hỗ trợ giảng dạy trực tiếp trên lớp hoặc qua Google Meet.',
      details: [
        '🎬 Trình chiếu 1-Click: Giao diện tối ưu máy chiếu, chữ to rõ ràng, hỗ trợ Furigana chuẩn xác.',
        '🔊 Bộ phát Audio tích hợp: Phát file nghe chuẩn bản xứ trực tiếp trên slide mà không cần mở tab ngoài.',
        '👁️ Ẩn/Hiện đáp án & Bản dịch: Giúp giảng viên đặt câu hỏi gợi mở cho học viên suy nghĩ trước khi hiện đáp án.',
        '⚡ Phím tắt điều khiển: Dùng phím mũi tên chuyển slide mượt mà, chuyên nghiệp.'
      ]
    },
    {
      step: '03',
      title: 'Chấm Bài Tự Luận, Thu Âm & Viết Nhận Xét Chi Tiết',
      description: 'Đánh giá chính xác năng lực và đưa ra lời khuyên cá nhân hóa cho từng học viên.',
      details: [
        '🔔 Thông báo bài nộp mới: Nhận cảnh báo ngay khi học viên nộp bài ghi âm Kaiwa hoặc bài làm văn.',
        '🎧 Nghe file thu âm trực tiếp: Đánh giá ngữ điệu, phát âm trường âm, ngắt nghỉ của học viên.',
        '💯 Chấm điểm & Nhận xét: Nhập điểm (thang 0-100) và viết feedback định hướng cải thiện.',
        '📈 Đồng bộ điểm vào hồ sơ: Điểm số và nhận xét tự động gửi vào trang thông báo của học viên.'
      ]
    },
    {
      step: '04',
      title: 'Điểm Danh 1-Click & Bảng Chấm Công Giảng Dạy',
      description: 'Quản lý sĩ số lớp học chính xác và theo dõi thù lao giảng dạy minh bạch.',
      details: [
        '✅ Điểm danh chuyên cần: Đánh dấu Có mặt, Vắng mặt, Đi muộn, Có phép trong 30 giây.',
        '📊 Tự động tính tỷ lệ chuyên cần: Cảnh báo học viên vắng nhiều để trung tâm kịp thời đôn đốc.',
        '📅 Quản lý Lịch dạy & Ca Meeting: Xem tổng quan lịch dạy trong tuần và phê duyệt đơn xin nghỉ của học viên.',
        '💼 Bảng chấm công (Timesheet): Tự động tổng hợp số giờ giảng và ca dạy phục vụ tính lương tháng.'
      ]
    }
  ];

  const adminSteps = [
    {
      step: '01',
      title: 'Quản Trị Người Dùng & Phân Quyền Giảng Viên',
      description: 'Quản lý tập trung toàn bộ dữ liệu người dùng, phân cấp vai trò chặt chẽ và bảo mật.',
      details: [
        '👥 Danh sách Người dùng: Tìm kiếm học viên theo email, tên, khóa học; xem XP, Streak và điểm thi.',
        '🛡️ Phân quyền an toàn: Cấp quyền Giảng viên (Teacher) hoặc Điều hành viên (Moderator) theo đúng quy trình.',
        '🔒 Bảo mật Quyền Admin: Khóa tính năng tự chỉnh sửa vai trò Admin tối cao nhằm ngăn chặn chiếm quyền.',
        '👨‍🏫 Hồ sơ Giảng viên: Cập nhật bằng cấp JLPT N1/N2, tiểu sử, số năm kinh nghiệm và video giới thiệu.'
      ]
    },
    {
      step: '02',
      title: 'Điều Phối Lịch Bookings Meeting 1:1',
      description: 'Quản trị tập trung các ca hẹn học giao tiếp 1:1 giữa Học viên và Giảng viên.',
      details: [
        '📅 Quản lý lịch hẹn: Kiểm tra danh sách yêu cầu đặt lịch, ca học đã xác nhận và ca học đã hoàn tất.',
        '🔗 Cung cấp link Google Meet: Tự động gửi link phòng học trực tuyến và thông báo email cho cả 2 bên.',
        '✔️ Xử lý sự cố lịch: Hỗ trợ dời ca, hủy ca hoặc hoàn lại buổi học khi học viên/giảng viên gặp trục trặc.'
      ]
    },
    {
      step: '03',
      title: 'Quản Lý Khóa Học, Lớp Học & Ngân Hàng Đề Thi',
      description: 'Xây dựng và chuẩn hóa chương trình đào tạo Tiếng Nhật chất lượng cao từ N5 đến N1.',
      details: [
        '🏫 Tạo Lớp học mới: Thiết lập mã lớp, thời gian học, phân công giảng viên và gán khóa học tương ứng.',
        '📚 Ngân hàng Bài giảng: Quản lý bài học 4 kỹ năng (Đọc, Nghe, Nói, Viết), chỉnh sửa nội dung và audio.',
        '📝 Ngân hàng Đề thi JLPT: Soạn thảo câu hỏi trắc nghiệm, bài đọc hiểu kèm đoạn văn dãn dòng và Furigana.'
      ]
    },
    {
      step: '04',
      title: 'Quản Trị CMS Website, Blog & Truyền Thông',
      description: 'Tùy biến toàn bộ nội dung hiển thị trên trang chủ và các trang công khai.',
      details: [
        '🌐 CMS Website: Sửa Banner Hero, Câu chuyện thương hiệu, Giới thiệu trung tâm và Chân trang Footer.',
        '📰 Quản lý Blog: Đăng bài viết chia sẻ phương pháp học, ghim 3 bài viết tiêu biểu lên khối Blog Trang chủ.',
        '🎉 Quản lý Workshop & Sự kiện: Đăng tải lịch hội thảo trực tuyến và phát hành quà tặng tài liệu.'
      ]
    },
    {
      step: '05',
      title: 'Duyệt Đơn Hàng Mua Khóa Học & Báo Cáo Tài Chính',
      description: 'Kiểm soát thanh toán học phí chính xác và theo dõi doanh thu thời gian thực.',
      details: [
        '💳 Duyệt Đơn hàng: Đối chiếu thông tin chuyển khoản ngân hàng và hình ảnh ủy nhiệm chi/biên lai.',
        '✅ Tự động kích hoạt: 1-Click mở khóa toàn bộ bài giảng và cấp quyền truy cập lớp cho học viên.',
        '📊 Báo cáo Doanh thu: Biểu đồ trực quan doanh thu theo ngày, tuần, tháng và theo từng gói khóa học.'
      ]
    }
  ];

  const faqs = [
    {
      q: 'TNQDO Japanese Study Hub hỗ trợ những cấp độ tiếng Nhật nào?',
      a: 'Hệ thống cung cấp đầy đủ giáo trình và bài tập luyện thi từ trình độ N5 căn bản đến N1 cao cấp, bao gồm đầy đủ 4 kỹ năng Đọc, Nghe, Nói, Viết.'
    },
    {
      q: 'Làm thế nào để học viên vào Lớp học Google Classroom?',
      a: 'Sau khi đăng ký lớp, học viên truy cập vào mục "Lớp học của tôi" trên menu chính. Tại đây bạn sẽ thấy danh sách tất cả các lớp học mình đã đăng ký và có thể bấm "Vào lớp học" để xem bài giảng, bài tập và lịch Meeting.'
    },
    {
      q: 'Giảng viên sử dụng Chế độ Trình chiếu slide như thế nào?',
      a: 'Trong trang chi tiết Lớp học của giảng viên, tại Tab "Bài học", giảng viên nhấp vào nút "Trình chiếu" bên cạnh bài giảng. Màn hình trình chiếu sẽ mở ra với giao diện tối ưu hóa cho màn hình máy chiếu hoặc chia sẻ qua Meeting.'
    },
    {
      q: 'Điểm XP và Chuỗi Streak được tính như thế nào?',
      a: 'Khi bạn hoàn thành 1 bài học hoặc bài tập, hệ thống sẽ cộng điểm XP tương ứng vào tài khoản. Chuỗi Streak ghi nhận số ngày bạn học liên tục không ngắt quãng.'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Header with TNQDO Logo */}
      <section className="relative pt-28 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10">
          <div className="absolute top-20 left-10 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float animation-delay-200" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <ScrollReveal>
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-card border border-border/80 shadow-sm mb-6 backdrop-blur-md">
                <img src="/pwa-192x192.png" alt="TNQDO Logo" className="w-7 h-7 rounded-lg object-cover" />
                <span className="text-sm font-bold text-foreground">TNQDO Japanese Study Hub</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4 tracking-tight leading-tight">
                Cẩm nang & <span className="text-primary bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Hướng dẫn sử dụng</span>
              </h1>
              <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto font-medium">
                Hướng dẫn chi tiết từng tính năng dành cho Học viên, Giảng viên và Quản trị viên trên hệ thống học tiếng Nhật TNQDO.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Main Guide Tabs */}
      <section className="pb-20">
        <div className="container mx-auto px-4">
          <Tabs value={activeRole} onValueChange={setActiveRole} className="space-y-10">
            <div className="flex justify-center">
              <TabsList className="p-1.5 bg-card border border-border/80 rounded-2xl shadow-sm grid grid-cols-3 w-full max-w-xl">
                <TabsTrigger value="student" className="rounded-xl gap-2 font-bold py-3 text-sm">
                  <GraduationCap className="w-4 h-4" /> Học viên
                </TabsTrigger>
                <TabsTrigger value="teacher" className="rounded-xl gap-2 font-bold py-3 text-sm">
                  <Users className="w-4 h-4" /> Giảng viên
                </TabsTrigger>
                <TabsTrigger value="admin" className="rounded-xl gap-2 font-bold py-3 text-sm">
                  <Shield className="w-4 h-4" /> Quản trị viên
                </TabsTrigger>
              </TabsList>
            </div>

            {/* STUDENT GUIDE CONTENT */}
            <TabsContent value="student" className="space-y-8">
              <div className="text-center max-w-2xl mx-auto mb-8">
                <Badge className="bg-primary/10 text-primary border-primary/20 mb-2 px-3 py-1 font-bold">
                  Dành cho Học viên
                </Badge>
                <h2 className="text-2xl font-bold text-foreground">Quy trình học tập hiệu quả tại TNQDO</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {studentSteps.map((item) => (
                  <Card key={item.step} className="border-border shadow-soft hover:shadow-xl transition-all rounded-3xl overflow-hidden group">
                    <CardHeader className="pb-3 flex flex-row items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary font-black text-xl flex items-center justify-center shrink-0 border border-primary/20">
                        {item.step}
                      </div>
                      <div>
                        <CardTitle className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                          {item.title}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-2">
                      <ul className="space-y-2.5">
                        {item.details.map((detail, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground font-medium">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* TEACHER GUIDE CONTENT */}
            <TabsContent value="teacher" className="space-y-8">
              <div className="text-center max-w-2xl mx-auto mb-8">
                <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 mb-2 px-3 py-1 font-bold">
                  Dành cho Giảng viên
                </Badge>
                <h2 className="text-2xl font-bold text-foreground">Hướng dẫn công cụ giảng dạy & Quản lý lớp</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {teacherSteps.map((item) => (
                  <Card key={item.step} className="border-border shadow-soft hover:shadow-xl transition-all rounded-3xl overflow-hidden group">
                    <CardHeader className="pb-3 flex flex-row items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 font-black text-xl flex items-center justify-center shrink-0 border border-emerald-500/20">
                        {item.step}
                      </div>
                      <div>
                        <CardTitle className="text-lg font-bold text-foreground group-hover:text-emerald-600 transition-colors">
                          {item.title}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-2">
                      <ul className="space-y-2.5">
                        {item.details.map((detail, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground font-medium">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* ADMIN GUIDE CONTENT */}
            <TabsContent value="admin" className="space-y-8">
              <div className="text-center max-w-2xl mx-auto mb-8">
                <Badge className="bg-purple-500/10 text-purple-600 border-purple-500/20 mb-2 px-3 py-1 font-bold">
                  Dành cho Quản trị viên
                </Badge>
                <h2 className="text-2xl font-bold text-foreground">Hướng dẫn vận hành & Quản trị hệ thống</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {adminSteps.map((item) => (
                  <Card key={item.step} className="border-border shadow-soft hover:shadow-xl transition-all rounded-3xl overflow-hidden group">
                    <CardHeader className="pb-3 flex flex-row items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 font-black text-xl flex items-center justify-center shrink-0 border border-purple-500/20">
                        {item.step}
                      </div>
                      <div>
                        <CardTitle className="text-lg font-bold text-foreground group-hover:text-purple-600 transition-colors">
                          {item.title}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-2">
                      <ul className="space-y-2.5">
                        {item.details.map((detail, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground font-medium">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {/* FAQ Section */}
          <div className="max-w-3xl mx-auto mt-20">
            <div className="text-center mb-10">
              <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 mb-2 px-3 py-1 font-bold">
                Câu hỏi thường gặp
              </Badge>
              <h2 className="text-3xl font-extrabold text-foreground">Giải đáp thắc mắc người dùng</h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, index) => (
                <div key={index} className="bg-card border border-border/80 rounded-2xl overflow-hidden transition-all shadow-sm">
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-foreground hover:text-primary transition-colors"
                  >
                    <span className="text-base">{faq.q}</span>
                    {openFaqIndex === index ? (
                      <ChevronUp className="w-5 h-5 text-primary shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
                    )}
                  </button>
                  {openFaqIndex === index && (
                    <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed border-t border-border/50 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* CTA Banner */}
          <div className="mt-16 text-center max-w-2xl mx-auto bg-gradient-to-r from-primary/10 via-background to-accent/10 p-8 rounded-3xl border border-primary/20">
            <h3 className="text-2xl font-extrabold text-foreground mb-2">Bạn đã sẵn sàng học cùng TNQDO?</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Đăng ký tài khoản ngay hôm nay để trải nghiệm môi trường học tiếng Nhật hiệu quả và chuyên nghiệp.
            </p>
            <Button size="lg" className="font-bold gap-2 shadow-md" asChild>
              <Link to="/auth">
                Bắt đầu học ngay <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default UserGuide;
