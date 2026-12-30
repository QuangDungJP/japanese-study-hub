import TelegramLinkCard from '@/components/shared/TelegramLinkCard';
import { useState, useEffect } from 'react';
import { Save, Globe, BookOpen, Layers, Volume2, Settings2, Loader2, Eye, Layout, Monitor, Home, Lock, FileEdit, Smartphone, RefreshCw, Shield, Zap, AlertTriangle, CheckCircle2, Wifi } from 'lucide-react';
import { APP_VERSION, APP_BUILD_TIME } from '@/lib/appVersion';
import HomepageSectionOrder from '@/components/admin/HomepageSectionOrder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { usePageVisibility, PageVisibilitySettings } from '@/hooks/usePageVisibility';
import { supabase } from '@/integrations/supabase/client';
import { THEME_OPTIONS, applyTheme } from '@/lib/themeUtils';

const supportedLanguages = [
  { code: 'english', name: 'English', flag: '🇬🇧', levels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
  { code: 'chinese', name: 'Chinese', flag: '🇨🇳', levels: ['HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5', 'HSK6'] },
  { code: 'korean', name: 'Korean', flag: '🇰🇷', levels: ['TOPIK I-1', 'TOPIK I-2', 'TOPIK II-3', 'TOPIK II-4', 'TOPIK II-5', 'TOPIK II-6'] },
  { code: 'japanese', name: 'Japanese', flag: '🇯🇵', levels: ['N5', 'N4', 'N3', 'N2', 'N1'] },
];

const exerciseTypes = [
  { id: 'reading', name: 'Bài đọc hiểu', icon: BookOpen, description: 'Đọc văn bản và trả lời câu hỏi' },
  { id: 'listening', name: 'Nghe hiểu', icon: Volume2, description: 'Nghe audio và trả lời câu hỏi' },
  { id: 'writing', name: 'Luyện viết', icon: Settings2, description: 'Viết essay, email, báo cáo' },
  { id: 'vocabulary', name: 'Từ vựng Flashcard', icon: Layers, description: 'Học từ vựng với flashcard' },
  { id: 'multiple_choice', name: 'Trắc nghiệm', icon: Settings2, description: 'Quiz nhiều lựa chọn' },
  { id: 'fill_blank', name: 'Điền vào chỗ trống', icon: Settings2, description: 'Điền từ còn thiếu' },
  { id: 'matching', name: 'Nối cặp', icon: Settings2, description: 'Ghép từ với nghĩa' },
  { id: 'sentence_order', name: 'Sắp xếp câu', icon: Settings2, description: 'Sắp xếp từ thành câu hoàn chỉnh' },
];

const publicPageLabels: Record<string, string> = {
  about: 'Giới thiệu (/gioi-thieu)',
  courses: 'Khóa học (/khoa-hoc)',
  teachers: 'Giáo viên (/giao-vien)',
  zoom: 'Meeting (/zoom)',
  blog: 'Blog (/blog)',
  faq: 'Hỏi đáp (/faq)',
  contact: 'Liên hệ (/lien-he)',
};

const navbarItemLabels: Record<string, string> = {
  about: 'Giới thiệu',
  courses: 'Khóa học',
  teachers: 'Giáo viên',
  zoom: 'Meeting',
  blog: 'Blog',
  faq: 'Hỏi đáp',
  contact: 'Liên hệ',
  mock_exams: 'Thi thử JLPT',
  events: 'Sự kiện',
};

const sidebarItemLabels: Record<string, string> = {
  dashboard: 'Dashboard',
  lessons: 'Bài học',
  exercises: 'Bài tập',
  zoom: 'Meeting Class',
  calendar: 'Lịch học',
  achievements: 'Thành tích',
  settings: 'Cài đặt',
};

interface AuthCmsSettings {
  welcome_text: string;
  login_title: string;
  signup_title: string;
  quote: string;
  vertical_text: string;
  image_url: string;
}

const defaultAuthCms: AuthCmsSettings = {
  welcome_text: 'Chào mừng bạn đến với mạng lưới đào tạo Nhật ngữ trực tuyến hàng đầu Việt Nam',
  login_title: 'Đăng nhập',
  signup_title: 'Đăng ký',
  quote: '“Bạn đã có những ngày tháng làm việc mệt mỏi, bạn đã sợ rằng ngoài 30, 40 tuổi thì không theo kịp nữa, nhưng hãy nhớ rằng nếu hôm nay bạn không đầu tư cho bản thân, năm 50, 60 bạn sẽ rơi vào vòng lặp hối tiếc”',
  vertical_text: 'Tiếng Nhật Quang Dũng Online',
  image_url: '/teachers/quang-dung.png',
};

interface PwaSettings {
  appName: string;
  shortName: string;
  themeColor: string;
  iconUrl: string;
}

const defaultPwaSettings: PwaSettings = {
  appName: 'Quang Dũng Nihongo',
  shortName: 'Quang Dũng',
  themeColor: '#ffffff',
  iconUrl: '/pwa-192x192.png', // or og-image.png, but pwa-192x192.png seems to be the brand logo
};

const AdminSettings = () => {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const { settings: pageVisibility, saveSettings: savePageVisibility } = usePageVisibility();
  const [localVisibility, setLocalVisibility] = useState<PageVisibilitySettings | null>(null);
  const [authCms, setAuthCms] = useState<AuthCmsSettings>(defaultAuthCms);
  const [authCmsId, setAuthCmsId] = useState<string | null>(null);
  const [pageSettingsList, setPageSettingsList] = useState<any[]>([]);
  const [globalTheme, setGlobalTheme] = useState<string>('sakura');
  const [themeDocId, setThemeDocId] = useState<string | null>(null);
  const [pwaSettings, setPwaSettings] = useState<PwaSettings>(defaultPwaSettings);
  const [pwaDocId, setPwaDocId] = useState<string | null>(null);
  const [forceUpdating, setForceUpdating] = useState(false);
  const [lastForceVersion, setLastForceVersion] = useState<string | null>(null);
  const [activeSeason, setActiveSeason] = useState<string>('none');

  const visibility = localVisibility || pageVisibility;

  const [settings, setSettings] = useState({
    enabledLanguages: ['english', 'chinese', 'korean', 'japanese'],
    enabledExerciseTypes: exerciseTypes.map(t => t.id),
    autoConfirmSubmissions: false,
    maxDailyLessons: 10,
    xpPerLesson: 25,
    streakBonus: 5,
  });

  useEffect(() => {
    supabase
      .from('website_content')
      .select('id, content, image_url')
      .eq('section_key', 'auth_settings')
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setAuthCmsId(data.id);
          if (data.content && typeof data.content === 'object') {
            const c = data.content as Record<string, string>;
            setAuthCms({
              welcome_text: c.welcome_text || defaultAuthCms.welcome_text,
              login_title: c.login_title || defaultAuthCms.login_title,
              signup_title: c.signup_title || defaultAuthCms.signup_title,
              quote: c.quote || defaultAuthCms.quote,
              vertical_text: c.vertical_text || defaultAuthCms.vertical_text,
              image_url: data.image_url || c.image_url || defaultAuthCms.image_url,
            });
          }
        }
      });
      
    supabase
      .from('website_content')
      .select('id, content')
      .eq('section_key', 'app_theme')
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setThemeDocId(data.id);
          if (data.content && typeof data.content === 'object') {
            const c = data.content as Record<string, string>;
            if (c.theme_id) setGlobalTheme(c.theme_id);
          }
        }
      });

    supabase
      .from('website_content')
      .select('id, content')
      .eq('section_key', 'pwa_settings')
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setPwaDocId(data.id);
          if (data.content && typeof data.content === 'object') {
            const c = data.content as unknown as PwaSettings;
            setPwaSettings({
              appName: c.appName || defaultPwaSettings.appName,
              shortName: c.shortName || defaultPwaSettings.shortName,
              themeColor: c.themeColor || defaultPwaSettings.themeColor,
              iconUrl: c.iconUrl || defaultPwaSettings.iconUrl,
            });
          }
        }
      });

    (supabase as any)
      .from('page_settings')
      .select('*')
      .order('order_index', { ascending: true })
      .then(({ data }: { data: any[] | null }) => {
        if (data) {
          setPageSettingsList(data);
          const seasonConfig = data.find(p => p.page_key === 'active_season');
          if (seasonConfig?.hero_badge_vi) {
            setActiveSeason(seasonConfig.hero_badge_vi);
          }
        }
      });
  }, []);

  const updatePageSetting = (id: string, field: string, value: string) => {
    setPageSettingsList(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const savePageSettings = async () => {
    for (const p of pageSettingsList) {
      await (supabase as any)
        .from('page_settings')
        .update({
          display_name: p.display_name,
          display_name_vi: p.display_name_vi,
          nav_label: p.nav_label,
          nav_label_vi: p.nav_label_vi,
          hero_title_vi: p.hero_title_vi,
          hero_subtitle_vi: p.hero_subtitle_vi,
        })
        .eq('id', p.id);
    }
    
    // Save active season
    const seasonConfig = pageSettingsList.find(p => p.page_key === 'active_season');
    if (seasonConfig) {
      await (supabase as any).from('page_settings').update({ hero_badge_vi: activeSeason }).eq('id', seasonConfig.id);
    } else {
      await (supabase as any).from('page_settings').insert({
        page_key: 'active_season',
        display_name: 'Active Season',
        display_name_vi: 'Giao diện theo mùa',
        route_path: '/admin/settings',
        hero_badge_vi: activeSeason,
        show_in_nav: false,
        is_active: true,
        order_index: 999,
      });
    }
  };

  const toggleLanguage = (code: string) => {
    setSettings(prev => ({
      ...prev,
      enabledLanguages: prev.enabledLanguages.includes(code) ? prev.enabledLanguages.filter(l => l !== code) : [...prev.enabledLanguages, code]
    }));
  };

  const toggleExerciseType = (id: string) => {
    setSettings(prev => ({
      ...prev,
      enabledExerciseTypes: prev.enabledExerciseTypes.includes(id) ? prev.enabledExerciseTypes.filter(e => e !== id) : [...prev.enabledExerciseTypes, id]
    }));
  };

  const toggleVisibility = (category: keyof PageVisibilitySettings, key: string) => {
    const current = localVisibility || pageVisibility;
    setLocalVisibility({
      ...current,
      [category]: { ...current[category], [key]: !current[category][key] }
    });
  };

  const saveAuthCms = async () => {
    const payload = {
      section_key: 'auth_settings',
      content: {
        welcome_text: authCms.welcome_text,
        login_title: authCms.login_title,
        signup_title: authCms.signup_title,
        quote: authCms.quote,
        vertical_text: authCms.vertical_text,
        image_url: authCms.image_url,
      },
      image_url: authCms.image_url,
      is_active: true,
    };

    if (authCmsId) {
      await supabase.from('website_content').update(payload).eq('id', authCmsId);
    } else {
      const { data } = await supabase.from('website_content').insert(payload).select('id').single();
      if (data) setAuthCmsId(data.id);
    }
  };

  const saveGlobalTheme = async () => {
    const payload = {
      section_key: 'app_theme',
      content: { theme_id: globalTheme },
      is_active: true,
    };
    if (themeDocId) {
      await supabase.from('website_content').update(payload).eq('id', themeDocId);
    } else {
      const { data } = await supabase.from('website_content').insert(payload).select('id').single();
      if (data) setThemeDocId(data.id);
    }
    applyTheme(globalTheme); // Apply immediately for the admin
  };

  const savePwaSettings = async () => {
    const payload = {
      section_key: 'pwa_settings',
      content: pwaSettings,
      is_active: true,
    };
    if (pwaDocId) {
      await supabase.from('website_content').update(payload as any).eq('id', pwaDocId);
    } else {
      const { data } = await supabase.from('website_content').insert(payload as any).select('id').single();
      if (data) setPwaDocId(data.id);
    }
  };

  // Force update: push a new version to Supabase so all clients will clear cache
  const triggerForceUpdate = async () => {
    setForceUpdating(true);
    try {
      const newVersion = `force-${Date.now()}`;
      const payload = {
        section_key: 'force_update_version',
        content: { version: newVersion, triggered_at: new Date().toISOString() },
        is_active: true,
      };

      // Check if record exists
      const { data: existing } = await supabase
        .from('website_content')
        .select('id')
        .eq('section_key', 'force_update_version')
        .maybeSingle();

      if (existing) {
        await supabase.from('website_content').update(payload as any).eq('id', existing.id);
      } else {
        await supabase.from('website_content').insert(payload as any);
      }

      setLastForceVersion(newVersion);
      toast({
        title: '✅ Đã gửi lệnh cập nhật',
        description: 'Tất cả user sẽ tự động xóa cache và tải lại khi mở app lần tiếp theo.',
      });
    } catch (err: any) {
      toast({ title: 'Lỗi', description: err.message || 'Không thể gửi lệnh', variant: 'destructive' });
    }
    setForceUpdating(false);
  };

  // Load last force update version on mount
  useEffect(() => {
    supabase
      .from('website_content')
      .select('content')
      .eq('section_key', 'force_update_version')
      .maybeSingle()
      .then(({ data }) => {
        if (data?.content) {
          setLastForceVersion((data.content as any)?.version || null);
        }
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (localVisibility) {
        await savePageVisibility(localVisibility);
      }
      await saveAuthCms();
      await saveGlobalTheme();
      await savePwaSettings();
      await savePageSettings();
      toast({ title: 'Thành công', description: 'Đã lưu cài đặt' });
    } catch {
      toast({ title: 'Lỗi', description: 'Không thể lưu cài đặt', variant: 'destructive' });
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Cài đặt hệ thống</h1>
          <p className="text-muted-foreground">Quản lý ngôn ngữ, bài tập, trang và cấu hình chung</p>
        </div>
        <Button onClick={handleSave} disabled={saving} variant="hero">
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Lưu cài đặt
        </Button>
      </div>

      <Tabs defaultValue="homepage" className="space-y-4">
        <TabsList className="flex flex-wrap h-auto w-full justify-start gap-1 p-1 mb-4">
          <TabsTrigger value="homepage" className="flex items-center gap-2">
            <Home className="w-4 h-4" />Trang chủ
          </TabsTrigger>
          <TabsTrigger value="auth" className="flex items-center gap-2">
            <Lock className="w-4 h-4" />Trang Auth
          </TabsTrigger>
          <TabsTrigger value="page-names" className="flex items-center gap-2">
            <FileEdit className="w-4 h-4" />Tên trang
          </TabsTrigger>
          <TabsTrigger value="pages" className="flex items-center gap-2">
            <Eye className="w-4 h-4" />Quản lý trang
          </TabsTrigger>
          <TabsTrigger value="languages" className="flex items-center gap-2">
            <Globe className="w-4 h-4" />Ngôn ngữ
          </TabsTrigger>
          <TabsTrigger value="exercises" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />Bài tập
          </TabsTrigger>
          <TabsTrigger value="theme" className="flex items-center gap-2">
            <Monitor className="w-4 h-4" />Giao diện
          </TabsTrigger>
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Settings2 className="w-4 h-4" />Chung
          </TabsTrigger>
          <TabsTrigger value="pwa" className="flex items-center gap-2">
            <Smartphone className="w-4 h-4" />Ứng dụng (PWA)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="homepage" className="space-y-4">
          <HomepageSectionOrder />
        </TabsContent>

        <TabsContent value="auth" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Nội dung trang Đăng nhập / Đăng ký</CardTitle>
              <CardDescription>Tùy chỉnh tiêu đề, câu trích dẫn, hình ảnh và văn bản trên trang Auth</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Dòng chào mừng (header)</label>
                <Input
                  value={authCms.welcome_text}
                  onChange={(e) => setAuthCms(prev => ({ ...prev, welcome_text: e.target.value }))}
                  placeholder="Chào mừng bạn đến với..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Tiêu đề Đăng nhập</label>
                  <Input
                    value={authCms.login_title}
                    onChange={(e) => setAuthCms(prev => ({ ...prev, login_title: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Tiêu đề Đăng ký</label>
                  <Input
                    value={authCms.signup_title}
                    onChange={(e) => setAuthCms(prev => ({ ...prev, signup_title: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Câu trích dẫn (quote)</label>
                <Textarea
                  value={authCms.quote}
                  onChange={(e) => setAuthCms(prev => ({ ...prev, quote: e.target.value }))}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground mt-1">Dùng xuống dòng (Enter) để chia thành nhiều hàng</p>
              </div>
              <div>
                <label className="text-sm font-medium">Chữ dọc bên phải ảnh</label>
                <Input
                  value={authCms.vertical_text}
                  onChange={(e) => setAuthCms(prev => ({ ...prev, vertical_text: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium">URL hình ảnh giáo viên</label>
                <Input
                  value={authCms.image_url}
                  onChange={(e) => setAuthCms(prev => ({ ...prev, image_url: e.target.value }))}
                  placeholder="/teachers/quang-dung.png"
                />
                {authCms.image_url && (
                  <div className="mt-2">
                    <img src={authCms.image_url} alt="Preview" className="w-32 h-32 object-contain rounded-lg border" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="page-names" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Tên hiển thị các trang</CardTitle>
              <CardDescription>
                Đổi tên hiển thị (Tiếng Việt / English) cho từng trang. Tên này được dùng trong navbar và tiêu đề trang.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {pageSettingsList.length === 0 ? (
                <p className="text-sm text-muted-foreground">Đang tải...</p>
              ) : (
                pageSettingsList.map((p) => (
                  <div key={p.id} className="border rounded-lg p-4 space-y-3 hover:border-primary/50 transition-colors">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline">{p.page_key}</Badge>
                      <span>{p.route_path}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Tên hiển thị (VI)</label>
                        <Input
                          value={p.display_name_vi || ''}
                          onChange={(e) => updatePageSetting(p.id, 'display_name_vi', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Tên hiển thị (EN)</label>
                        <Input
                          value={p.display_name || ''}
                          onChange={(e) => updatePageSetting(p.id, 'display_name', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Nhãn Navbar (VI)</label>
                        <Input
                          value={p.nav_label_vi || ''}
                          onChange={(e) => updatePageSetting(p.id, 'nav_label_vi', e.target.value)}
                          placeholder="Mặc định: dùng tên hiển thị"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Nhãn Navbar (EN)</label>
                        <Input
                          value={p.nav_label || ''}
                          onChange={(e) => updatePageSetting(p.id, 'nav_label', e.target.value)}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-xs font-medium text-muted-foreground">Tiêu đề Hero (VI)</label>
                        <Input
                          value={p.hero_title_vi || ''}
                          onChange={(e) => updatePageSetting(p.id, 'hero_title_vi', e.target.value)}
                          placeholder="Để trống dùng mặc định"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-xs font-medium text-muted-foreground">Phụ đề Hero (VI)</label>
                        <Textarea
                          value={p.hero_subtitle_vi || ''}
                          onChange={(e) => updatePageSetting(p.id, 'hero_subtitle_vi', e.target.value)}
                          rows={2}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pages" className="space-y-4">
          {/* Public pages */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Monitor className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Trang công khai</CardTitle>
                  <CardDescription>Ẩn/hiện các trang công khai trên website</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(publicPageLabels).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between p-4 border rounded-lg hover:border-primary/50 transition-colors">
                  <div>
                    <h4 className="font-medium">{label}</h4>
                    <p className="text-xs text-muted-foreground">{visibility.public_pages[key] ? 'Đang hiển thị' : 'Đang ẩn'}</p>
                  </div>
                  <Switch checked={visibility.public_pages[key] !== false} onCheckedChange={() => toggleVisibility('public_pages', key)} />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Navbar items */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Layout className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Menu Navbar</CardTitle>
                  <CardDescription>Ẩn/hiện các mục trong thanh điều hướng</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(navbarItemLabels).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between p-4 border rounded-lg hover:border-primary/50 transition-colors">
                  <h4 className="font-medium">{label}</h4>
                  <Switch checked={visibility.navbar_items[key] !== false} onCheckedChange={() => toggleVisibility('navbar_items', key)} />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Learn sidebar */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Sidebar học viên</CardTitle>
                  <CardDescription>Ẩn/hiện các mục trong sidebar trang học</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(sidebarItemLabels).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between p-4 border rounded-lg hover:border-primary/50 transition-colors">
                  <h4 className="font-medium">{label}</h4>
                  <Switch checked={visibility.learn_sidebar[key] !== false} onCheckedChange={() => toggleVisibility('learn_sidebar', key)} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="languages">
          <Card>
            <CardHeader>
              <CardTitle>Ngôn ngữ được hỗ trợ</CardTitle>
              <CardDescription>Chọn các ngôn ngữ muốn kích hoạt trong hệ thống</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {supportedLanguages.map(lang => (
                <div key={lang.code} className="flex items-center justify-between p-4 border rounded-lg hover:border-primary/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">{lang.flag}</span>
                    <div>
                      <h4 className="font-semibold">{lang.name}</h4>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {lang.levels.map(level => <Badge key={level} variant="secondary" className="text-xs">{level}</Badge>)}
                      </div>
                    </div>
                  </div>
                  <Switch checked={settings.enabledLanguages.includes(lang.code)} onCheckedChange={() => toggleLanguage(lang.code)} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="theme" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Giao diện Theo Mùa (Seasonal Theme)</CardTitle>
              <CardDescription>Bật giao diện Lễ hội để tự động thay đổi hiệu ứng toàn bộ trang web (Tuyết rơi, pháo hoa, hoa anh đào...).</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {[
                  { id: 'none', name: 'Mặc định (Tắt)' },
                  { id: 'spring', name: 'Mùa Xuân' },
                  { id: 'summer', name: 'Mùa Hạ' },
                  { id: 'autumn', name: 'Mùa Thu' },
                  { id: 'winter', name: 'Mùa Đông' },
                  { id: 'tet', name: 'Tết Nguyên Đán' },
                  { id: 'noel', name: 'Giáng Sinh (Noel)' },
                  { id: 'halloween', name: 'Halloween' },
                  { id: 'valentine', name: 'Lễ Tình Nhân' },
                ].map((season) => (
                  <div 
                    key={season.id}
                    onClick={() => setActiveSeason(season.id)}
                    className={`cursor-pointer p-4 rounded-xl border-2 text-center transition-all ${activeSeason === season.id ? 'border-primary bg-primary/10 font-bold' : 'border-border hover:border-primary/50'}`}
                  >
                    {season.name}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Giao diện chung (Global Theme)</CardTitle>
              <CardDescription>Chọn giao diện siêu đẹp mặc định cho toàn bộ người dùng (áp dụng tự động khi họ mở ứng dụng)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {THEME_OPTIONS.map((theme) => (
                  <div 
                    key={theme.id}
                    onClick={() => setGlobalTheme(theme.id)}
                    className={`cursor-pointer group relative overflow-hidden rounded-xl border-2 transition-all duration-300 ${globalTheme === theme.id ? 'border-primary ring-4 ring-primary/20 scale-[1.02]' : 'border-border hover:border-primary/50 hover:scale-[1.02]'}`}
                  >
                    <div className={`h-24 w-full bg-gradient-to-br ${theme.gradient} opacity-90`} />
                    <div className="p-4 bg-card">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-base">{theme.name}</h3>
                        <div className={`w-4 h-4 rounded-full ${globalTheme === theme.id ? 'bg-primary' : 'bg-muted'}`} />
                      </div>
                      <span className="text-xs font-medium px-2 py-1 bg-muted rounded-md mb-2 inline-block">
                        {theme.name_ja}
                      </span>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                        {theme.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="exercises">
          <Card>
            <CardHeader>
              <CardTitle>Loại bài tập</CardTitle>
              <CardDescription>Kích hoạt/vô hiệu hóa các loại bài tập</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {exerciseTypes.map(type => (
                <div key={type.id} className="flex items-center justify-between p-4 border rounded-lg hover:border-primary/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <type.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{type.name}</h4>
                      <p className="text-sm text-muted-foreground">{type.description}</p>
                    </div>
                  </div>
                  <Switch checked={settings.enabledExerciseTypes.includes(type.id)} onCheckedChange={() => toggleExerciseType(type.id)} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="general" className="space-y-4">
          <TelegramLinkCard />
          <div className="grid gap-4">
            <Card>
              <CardHeader><CardTitle>Cấu hình học tập</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Số bài học tối đa/ngày</label>
                    <Input type="number" value={settings.maxDailyLessons} onChange={(e) => setSettings({ ...settings, maxDailyLessons: parseInt(e.target.value) })} min={1} max={50} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">XP mỗi bài học</label>
                    <Input type="number" value={settings.xpPerLesson} onChange={(e) => setSettings({ ...settings, xpPerLesson: parseInt(e.target.value) })} min={5} max={100} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Bonus XP streak</label>
                  <Input type="number" value={settings.streakBonus} onChange={(e) => setSettings({ ...settings, streakBonus: parseInt(e.target.value) })} min={1} max={50} />
                  <p className="text-xs text-muted-foreground mt-1">XP bonus cho mỗi ngày streak liên tiếp</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Chấm bài tự động</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Tự động xác nhận bài nộp</h4>
                    <p className="text-sm text-muted-foreground">Bài nộp sẽ được xác nhận tự động sau khi học viên hoàn thành</p>
                  </div>
                  <Switch checked={settings.autoConfirmSubmissions} onCheckedChange={(checked) => setSettings({ ...settings, autoConfirmSubmissions: checked })} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="pwa" className="space-y-4">
          {/* PWA Status Dashboard */}
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Trạng thái ứng dụng (PWA)
              </CardTitle>
              <CardDescription>Thông tin phiên bản hiện tại và quản lý cập nhật cho tất cả người dùng.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl border bg-background flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Phiên bản</p>
                    <p className="text-sm font-mono font-bold">{APP_VERSION}</p>
                  </div>
                </div>
                <div className="p-3 rounded-xl border bg-background flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Wifi className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Build lúc</p>
                    <p className="text-sm font-mono">{new Date(APP_BUILD_TIME).toLocaleString('vi-VN')}</p>
                  </div>
                </div>
                <div className="p-3 rounded-xl border bg-background flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${lastForceVersion ? 'bg-amber-500/10' : 'bg-muted'}`}>
                    <RefreshCw className={`w-5 h-5 ${lastForceVersion ? 'text-amber-500' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Force Update</p>
                    <p className="text-sm font-mono">{lastForceVersion ? lastForceVersion.replace('force-', '').slice(0, 10) + '...' : 'Chưa có'}</p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border-2 border-dashed border-amber-400/50 bg-amber-50/50 dark:bg-amber-950/20 space-y-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-sm">Buộc tất cả user xóa cache & cập nhật</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Khi bạn đổi logo, cập nhật giao diện, hoặc fix lỗi quan trọng — bấm nút này để buộc tất cả user (đã cài app PWA) 
                      tự động xóa bộ nhớ cache cũ và tải phiên bản mới nhất khi mở app lần tiếp theo.
                    </p>
                  </div>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={forceUpdating}
                  onClick={triggerForceUpdate}
                  className="gap-2"
                >
                  {forceUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                  {forceUpdating ? 'Đang gửi...' : '🔄 Buộc cập nhật tất cả user'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* PWA Config Card */}
          <Card>
            <CardHeader>
              <CardTitle>Cấu hình Ứng dụng (PWA)</CardTitle>
              <CardDescription>Cài đặt Tên hiển thị, Tên rút gọn và Biểu tượng (Logo) khi học viên cài ứng dụng ra màn hình chính.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Tên ứng dụng (App Name)</label>
                  <Input
                    value={pwaSettings.appName}
                    onChange={(e) => setPwaSettings(prev => ({ ...prev, appName: e.target.value }))}
                    placeholder="Quang Dũng Nihongo"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Hiển thị khi cài đặt và trên trình quản lý máy tính.</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Tên rút gọn (Short Name)</label>
                  <Input
                    value={pwaSettings.shortName}
                    onChange={(e) => setPwaSettings(prev => ({ ...prev, shortName: e.target.value }))}
                    placeholder="Quang Dũng"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Hiển thị trên màn hình chính của điện thoại.</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Màu chủ đạo (Theme Color)</label>
                <div className="flex gap-3 mt-1">
                  <Input
                    type="color"
                    className="w-16 h-10 p-1 cursor-pointer"
                    value={pwaSettings.themeColor}
                    onChange={(e) => setPwaSettings(prev => ({ ...prev, themeColor: e.target.value }))}
                  />
                  <Input
                    value={pwaSettings.themeColor}
                    onChange={(e) => setPwaSettings(prev => ({ ...prev, themeColor: e.target.value }))}
                    placeholder="#ffffff"
                    className="flex-1 uppercase font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Đường dẫn Logo (Icon URL)</label>
                <Input
                  value={pwaSettings.iconUrl}
                  onChange={(e) => setPwaSettings(prev => ({ ...prev, iconUrl: e.target.value }))}
                  placeholder="/pwa-192x192.png"
                />
                <p className="text-xs text-muted-foreground mt-1">Khuyên dùng ảnh hình vuông (.png hoặc .jpg) dung lượng thấp.</p>
                {pwaSettings.iconUrl && (
                  <div className="mt-6 p-6 border rounded-xl bg-muted/20">
                    <p className="text-sm font-semibold mb-6 flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-primary" /> Preview ứng dụng (PWA)
                    </p>
                    <div className="flex flex-col lg:flex-row items-center lg:items-start gap-12">
                      {/* Icon preview */}
                      <div className="flex-1 min-w-[250px] space-y-4">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">1. Ngoài màn hình chính</p>
                        <div className="flex items-center gap-4 bg-background p-4 rounded-2xl shadow-sm border">
                          <div className="flex flex-col items-center gap-2">
                            <img src={pwaSettings.iconUrl} alt="App Icon" className="w-16 h-16 rounded-2xl object-cover shadow-md border" />
                            <span className="text-[11px] font-medium max-w-[70px] text-center truncate">{pwaSettings.shortName || pwaSettings.appName}</span>
                          </div>
                          <div className="flex-1 space-y-1.5">
                            <p className="font-bold text-sm leading-tight">{pwaSettings.appName}</p>
                            <p className="text-xs text-muted-foreground">{pwaSettings.shortName}</p>
                            <div className="flex items-center gap-2 pt-1">
                              <div className="w-4 h-4 rounded-full border shadow-sm" style={{ backgroundColor: pwaSettings.themeColor }} />
                              <span className="text-[11px] font-mono text-muted-foreground">{pwaSettings.themeColor}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Phone frame simulation */}
                      <div className="flex-1 flex flex-col items-center">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 self-start lg:self-center">2. Trải nghiệm trong App</p>
                        <div className="relative border-[10px] border-zinc-900 rounded-[2.5rem] h-[550px] w-[270px] shadow-2xl overflow-hidden bg-background shrink-0 ring-4 ring-black/5">
                          {/* Status bar simulation */}
                          <div className="absolute top-0 inset-x-0 h-7 flex items-center justify-between px-4 z-20" style={{ backgroundColor: pwaSettings.themeColor }}>
                            <span className="text-[10px] font-medium text-white mix-blend-difference">09:41</span>
                            <div className="flex gap-1 opacity-80 mix-blend-difference">
                              <div className="w-3 h-2.5 bg-white rounded-sm"></div>
                              <div className="w-3 h-2.5 bg-white rounded-sm"></div>
                              <div className="w-4 h-2.5 bg-white rounded-sm"></div>
                            </div>
                          </div>
                          {/* Notch */}
                          <div className="absolute top-0 inset-x-0 h-5 bg-zinc-900 rounded-b-2xl mx-auto w-[40%] z-30"></div>
                          
                          {/* App content iframe */}
                          <div className="absolute inset-0 pt-7 z-10 bg-background">
                            <iframe 
                              src="/"
                              className="w-full h-full border-0 rounded-b-[2rem]"
                              title="Mobile App Preview"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/50 dark:border-blue-800/50">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    <strong>Lưu ý:</strong> Thay đổi logo PWA sẽ có hiệu lực ngay cho các user mới cài app. 
                    Với user đã cài trước đó, bạn cần bấm "Buộc cập nhật tất cả user" ở phần trạng thái phía trên 
                    để user tự xóa cache cũ khi mở app lần tiếp theo.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminSettings;
