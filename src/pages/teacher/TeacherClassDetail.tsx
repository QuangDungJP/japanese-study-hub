import { EXAM_LIST_COLUMNS } from '@/lib/examColumns';
import { compressImage } from '@/lib/compressImage';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Users, BookOpen, BookText, FileText, ClipboardList, Plus, Trash2, Upload, Link2, ExternalLink, Star, Flame, CalendarClock, GraduationCap, CalendarDays, Search, UserPlus, BarChart3, ClipboardCheck } from 'lucide-react';
import { format } from 'date-fns';
import ClassSessionsManager from '@/components/calendar/ClassSessionsManager';
import { ExamManager } from '@/components/calendar/ExamManager';
import MaterialsManager from '@/components/teacher/MaterialsManager';
import ClassBanner from '@/components/classroom/ClassBanner';
import ClassStream from '@/components/classroom/ClassStream';
import ClassworkTab from '@/components/classroom/ClassworkTab';
import Gradebook from '@/components/classroom/Gradebook';
import ClassAnalytics from '@/components/classroom/ClassAnalytics';
import ClassLessonOrganizer from '@/components/teacher/ClassLessonOrganizer';

const TeacherClassDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();
  const [cls, setCls] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [vocab, setVocab] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Assignment dialog
  const [aOpen, setAOpen] = useState(false);
  const [aForm, setAForm] = useState({ title: '', description: '', link_url: '', file_url: '', start_at: '', due_date: '', lesson_id: '' });
  const [uploading, setUploading] = useState(false);

  // Add student dialog
  const [addOpen, setAddOpen] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [searchUser, setSearchUser] = useState('');

  // Add teacher dialog & state
  const [coTeachers, setCoTeachers] = useState<any[]>([]);
  const [addTeacherOpen, setAddTeacherOpen] = useState(false);
  const [availableTeachers, setAvailableTeachers] = useState<any[]>([]);
  const [searchTeacher, setSearchTeacher] = useState('');

  useEffect(() => { if (id) fetchAll(); }, [id]);

  const fetchAll = async () => {
    setLoading(true);
    const sb: any = supabase;
    const [{ data: c }, { data: s }, { data: l }, { data: v }, { data: a }, { data: ex }] = await Promise.all([
      sb.from('classes').select('*').eq('id', id!).maybeSingle(),
      sb.from('class_students').select('*').eq('class_id', id!),
      sb.from('lessons').select('*').eq('class_id', id!).order('start_at', { ascending: true, nullsFirst: false }),
      sb.from('vocabulary').select('*').eq('class_id', id!).order('created_at', { ascending: false }),
      sb.from('class_assignments').select('*').eq('class_id', id!).order('start_at', { ascending: true, nullsFirst: false }),
      sb.from('exams').select(EXAM_LIST_COLUMNS).eq('class_id', id!).order('exam_date', { ascending: true }),
    ]);
    setCls(c);
    setAssignments(a || []);
    setLessons(l || []);
    setVocab(v || []);
    setExams(ex || []);

    // student profiles + progress
    const studentIds = (s || []).map((x: any) => x.student_id);
    if (studentIds.length) {
      const [{ data: profiles }, { data: progress }] = await Promise.all([
        supabase.from('profiles').select('user_id, full_name, avatar_url').in('user_id', studentIds),
        supabase.from('user_progress').select('*').in('user_id', studentIds),
      ]);
      setStudents((s || []).map((x: any) => ({
        ...x,
        profile: profiles?.find(p => p.user_id === x.student_id),
        progress: progress?.find(p => p.user_id === x.student_id),
      })));
    } else setStudents([]);

    // submissions for exercises in this class's lessons
    const lessonIds = (l || []).map((x: any) => x.id);
    if (lessonIds.length) {
      const { data: ex } = await supabase.from('exercises').select('id, title_vi, lesson_id').in('lesson_id', lessonIds);
      const exIds = (ex || []).map(x => x.id);
      if (exIds.length) {
        const { data: subs } = await supabase.from('student_submissions').select('*').in('exercise_id', exIds).order('submitted_at', { ascending: false });
        const userIds = [...new Set((subs || []).map(s => s.user_id))];
        const { data: profs } = await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds);
        setSubmissions((subs || []).map(s => ({
          ...s,
          exercise: ex?.find(e => e.id === s.exercise_id),
          profile: profs?.find(p => p.user_id === s.user_id),
        })));
      } else setSubmissions([]);
    } else setSubmissions([]);

    // class teachers (co-teachers)
    const { data: ct } = await sb.from('class_teachers').select('*').eq('class_id', id!);
    const ctIds = (ct || []).map((x: any) => x.teacher_id);
    if (ctIds.length) {
      const { data: ctProfs } = await supabase.from('profiles').select('user_id, full_name, avatar_url').in('user_id', ctIds);
      setCoTeachers((ct || []).map((x: any) => ({
        ...x,
        profile: ctProfs?.find(p => p.user_id === x.teacher_id),
      })));
    } else {
      setCoTeachers([]);
    }

    setLoading(false);
  };

  const removeStudent = async (sid: string) => {
    if (!confirm('Xóa học viên khỏi lớp?')) return;
    const { error } = await supabase.from('class_students').delete().eq('class_id', id!).eq('student_id', sid);
    if (error) return toast({ title: 'Lỗi', description: error.message, variant: 'destructive' });
    fetchAll();
  };

  const openAddStudent = async () => {
    setAddOpen(true);
    setSearchUser('');
    const existingIds = new Set((students || []).map((s: any) => s.student_id));
    const { data: profs, error } = await supabase
      .from('profiles')
      .select('user_id, full_name, avatar_url')
      .order('full_name', { ascending: true })
      .limit(500);
    if (error) { setAvailableUsers([]); return; }
    const candidateUsers = (profs || []).filter((p: any) => !existingIds.has(p.user_id));
    setAvailableUsers(candidateUsers);
  };

  const addStudent = async (uid: string) => {
    const { error } = await supabase.from('class_students').insert({ class_id: id, student_id: uid, status: 'active' });
    if (error) return toast({ title: 'Lỗi', description: error.message, variant: 'destructive' });
    toast({ title: 'Đã thêm học viên vào lớp' });
    setAvailableUsers((prev) => prev.filter((u) => u.user_id !== uid));
    fetchAll();
  };

  const openAddTeacher = async () => {
    if (!isAdmin) return;
    setAddTeacherOpen(true);
    setSearchTeacher('');
    const existingIds = [cls?.teacher_id, ...coTeachers.map(t => t.teacher_id)].filter(Boolean);
    const { data: roles } = await supabase.from('user_roles').select('user_id').in('role', ['teacher', 'senior_teacher', 'admin']);
    const candidateIds = (roles || []).map((r: any) => r.user_id).filter((u: string) => !existingIds.includes(u));
    if (candidateIds.length === 0) { setAvailableTeachers([]); return; }
    const { data: profs } = await supabase.from('profiles').select('user_id, full_name, avatar_url').in('user_id', candidateIds);
    setAvailableTeachers(profs || []);
  };

  const addTeacher = async (uid: string) => {
    if (!isAdmin) return;
    const { error } = await supabase.from('class_teachers').insert({ class_id: id, teacher_id: uid });
    if (error) return toast({ title: 'Lỗi', description: error.message, variant: 'destructive' });
    toast({ title: 'Đã thêm giáo viên phụ trách' });
    setAvailableTeachers(prev => prev.filter(u => u.user_id !== uid));
    fetchAll();
  };

  const removeTeacher = async (tid: string) => {
    if (!isAdmin) return;
    if (!confirm('Xóa giáo viên này khỏi lớp?')) return;
    const { error } = await supabase.from('class_teachers').delete().eq('class_id', id!).eq('teacher_id', tid);
    if (error) return toast({ title: 'Lỗi', description: error.message, variant: 'destructive' });
    fetchAll();
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const path = `${id}/${Date.now()}_${file.name}`;
      const { error } = await supabase.storage.from('class-assignments').upload(path, await compressImage(file), { cacheControl: '31536000' });
      if (error) throw error;
      const { data } = supabase.storage.from('class-assignments').getPublicUrl(path);
      setAForm(f => ({ ...f, file_url: data.publicUrl }));
      toast({ title: 'Đã tải file lên' });
    } catch (e: any) {
      toast({ title: 'Lỗi tải file', description: e.message, variant: 'destructive' });
    } finally { setUploading(false); }
  };

  const saveAssignment = async () => {
    if (!aForm.title.trim()) return toast({ title: 'Thiếu tiêu đề', variant: 'destructive' });
    const payload: any = {
      class_id: id,
      title: aForm.title,
      description: aForm.description || null,
      link_url: aForm.link_url || null,
      file_url: aForm.file_url || null,
      start_at: aForm.start_at || null,
      due_date: aForm.due_date || null,
      lesson_id: aForm.lesson_id || null,
      created_by: user?.id,
    };
    const { error } = await (supabase as any).from('class_assignments').insert(payload);
    if (error) return toast({ title: 'Lỗi', description: error.message, variant: 'destructive' });
    toast({ title: 'Đã tạo bài tập' });
    setAOpen(false);
    setAForm({ title: '', description: '', link_url: '', file_url: '', start_at: '', due_date: '', lesson_id: '' });
    fetchAll();
  };

  const deleteAssignment = async (aid: string) => {
    if (!confirm('Xóa bài tập?')) return;
    const { error } = await (supabase as any).from('class_assignments').delete().eq('id', aid);
    if (error) return toast({ title: 'Lỗi', description: error.message, variant: 'destructive' });
    fetchAll();
  };

  if (loading) return <div className="text-center py-12 text-muted-foreground">Đang tải...</div>;
  if (!cls) return <div className="text-center py-12">Không tìm thấy lớp học</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild><Link to="/teacher/classes"><ArrowLeft className="w-4 h-4" /></Link></Button>
        <span className="text-sm text-muted-foreground">Quay lại danh sách lớp</span>
      </div>
      <ClassBanner cls={cls} isTeacher onUpdated={fetchAll} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="flex items-center gap-2"><Users className="w-4 h-4 text-primary" /><span className="text-sm text-muted-foreground">Học viên</span></div><p className="text-2xl font-bold">{students.length}/{cls.max_students}</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-blue-500" /><span className="text-sm text-muted-foreground">Bài học</span></div><p className="text-2xl font-bold">{lessons.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center gap-2"><BookText className="w-4 h-4 text-purple-500" /><span className="text-sm text-muted-foreground">Từ vựng</span></div><p className="text-2xl font-bold">{vocab.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center gap-2"><ClipboardList className="w-4 h-4 text-orange-500" /><span className="text-sm text-muted-foreground">Bài tập</span></div><p className="text-2xl font-bold">{assignments.length}</p></CardContent></Card>
      </div>

      <Tabs defaultValue="stream">
        <TabsList className="flex-wrap">
          <TabsTrigger value="stream"><FileText className="w-4 h-4 mr-1" />Bảng tin</TabsTrigger>
          <TabsTrigger value="classwork"><ClipboardList className="w-4 h-4 mr-1" />Bài tập trên lớp</TabsTrigger>
          <TabsTrigger value="gradebook"><ClipboardCheck className="w-4 h-4 mr-1" />Sổ điểm</TabsTrigger>
          <TabsTrigger value="analytics"><BarChart3 className="w-4 h-4 mr-1" />Phân tích</TabsTrigger>
          <TabsTrigger value="students"><Users className="w-4 h-4 mr-1" />Học viên</TabsTrigger>
          <TabsTrigger value="teachers"><Users className="w-4 h-4 mr-1" />Giáo viên</TabsTrigger>
          <TabsTrigger value="sessions"><CalendarDays className="w-4 h-4 mr-1" />Lịch học</TabsTrigger>
          <TabsTrigger value="lessons"><BookOpen className="w-4 h-4 mr-1" />Bài học</TabsTrigger>
          <TabsTrigger value="materials"><FileText className="w-4 h-4 mr-1" />Tài liệu</TabsTrigger>
          <TabsTrigger value="vocab"><BookText className="w-4 h-4 mr-1" />Từ vựng</TabsTrigger>
          <TabsTrigger value="exams"><GraduationCap className="w-4 h-4 mr-1" />Kiểm tra</TabsTrigger>
          <TabsTrigger value="submissions"><FileText className="w-4 h-4 mr-1" />Bài nộp</TabsTrigger>
        </TabsList>

        <TabsContent value="stream" className="mt-4">
          {id && <ClassStream classId={id} isTeacher />}
        </TabsContent>

        <TabsContent value="classwork" className="mt-4">
          {id && <ClassworkTab classId={id} isTeacher />}
        </TabsContent>

        <TabsContent value="gradebook" className="mt-4">
          {id && <Gradebook classId={id} />}
        </TabsContent>

        <TabsContent value="analytics" className="mt-4">
          {id && <ClassAnalytics classId={id} />}
        </TabsContent>

        <TabsContent value="students" className="mt-4">
          <div className="flex justify-between items-center mb-3">
            <p className="text-sm text-muted-foreground">Quản lý học viên ({students.length}/{cls.max_students})</p>
            <Button size="sm" onClick={openAddStudent} disabled={students.length >= cls.max_students}>
              <UserPlus className="w-4 h-4 mr-1" />Thêm học viên
            </Button>
          </div>
          <Card><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow>
                <TableHead>Học viên</TableHead><TableHead>Streak</TableHead>
                <TableHead>Bài hoàn thành</TableHead><TableHead>Tham gia</TableHead><TableHead className="text-right">Thao tác</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {students.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Chưa có học viên. Quay lại trang lớp học để thêm.</TableCell></TableRow> :
                  students.map(s => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.profile?.full_name || '—'}</TableCell>
                      <TableCell><div className="flex items-center gap-1"><Flame className="w-3 h-3 text-orange-500" />{s.progress?.streak || 0}</div></TableCell>
                      <TableCell>{s.progress?.lessons_completed || 0}</TableCell>
                      <TableCell>{format(new Date(s.enrolled_at), 'dd/MM/yyyy')}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeStudent(s.student_id)}><Trash2 className="w-4 h-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="teachers" className="mt-4">
          <div className="flex justify-between items-center mb-3">
            <p className="text-sm text-muted-foreground">Giáo viên phụ trách</p>
            {isAdmin && (
              <Button size="sm" onClick={openAddTeacher}>
                <UserPlus className="w-4 h-4 mr-1" />Thêm giáo viên
              </Button>
            )}
          </div>
          <Card><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow>
                <TableHead>Giáo viên</TableHead><TableHead>Vai trò</TableHead><TableHead className="text-right">Thao tác</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Giáo viên chính (Bạn)</TableCell>
                  <TableCell><Badge>Primary</Badge></TableCell>
                  <TableCell className="text-right"></TableCell>
                </TableRow>
                {coTeachers.map(t => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.profile?.full_name || '—'}</TableCell>
                    <TableCell><Badge variant="outline">Co-Teacher</Badge></TableCell>
                    <TableCell className="text-right">
                      {isAdmin && <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeTeacher(t.teacher_id)}><Trash2 className="w-4 h-4" /></Button>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="sessions" className="mt-4">
          <Card><CardContent className="p-4">
            {id && <ClassSessionsManager classId={id} className={cls?.name_vi} canEdit />}
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="lessons" className="mt-4 space-y-4">
          <div className="flex justify-end mb-2">
            <Button asChild size="sm" variant="outline">
              <Link to="/teacher/lessons">
                <Plus className="w-4 h-4 mr-1" />
                Tạo / Quản lý kho bài học gốc
              </Link>
            </Button>
          </div>
          {id && <ClassLessonOrganizer classId={id} className={cls?.name_vi} isTeacher onRefreshNeeded={fetchAll} />}
        </TabsContent>

        <TabsContent value="materials" className="mt-4">
          {id && <MaterialsManager scope={{ kind: 'class', classId: id }} title="Tài liệu lớp học" />}
        </TabsContent>



        <TabsContent value="vocab" className="mt-4">
          <Card><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Từ</TableHead><TableHead>Nghĩa</TableHead><TableHead>Loại</TableHead></TableRow></TableHeader>
              <TableBody>
                {vocab.length === 0 ? <TableRow><TableCell colSpan={3} className="text-center py-8 text-muted-foreground">Chưa có từ vựng nào trong lớp.</TableCell></TableRow> :
                  vocab.map(v => (
                    <TableRow key={v.id}>
                      <TableCell className="font-medium">{v.word}</TableCell>
                      <TableCell>{v.meaning_vi || v.meaning}</TableCell>
                      <TableCell>{v.category || '—'}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="assignments" className="mt-4 space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setAOpen(true)}><Plus className="w-4 h-4 mr-1" />Giao bài tập</Button>
          </div>
          {assignments.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">Chưa có bài tập nào</CardContent></Card>
          ) : assignments.map(a => (
            <Card key={a.id}>
              <CardContent className="p-4 flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold">{a.title}</h3>
                  {a.description && <p className="text-sm text-muted-foreground mt-1">{a.description}</p>}
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
                    {a.start_at && <span className="text-muted-foreground flex items-center gap-1"><CalendarClock className="w-3 h-3" />Bắt đầu: {format(new Date(a.start_at), 'dd/MM/yyyy HH:mm')}</span>}
                    {a.due_date && <span className="text-muted-foreground">Hạn: {format(new Date(a.due_date), 'dd/MM/yyyy HH:mm')}</span>}
                    {a.file_url && <a href={a.file_url} target="_blank" rel="noreferrer" className="text-primary flex items-center gap-1"><ExternalLink className="w-3 h-3" />File đính kèm</a>}
                    {a.link_url && <a href={a.link_url} target="_blank" rel="noreferrer" className="text-primary flex items-center gap-1"><Link2 className="w-3 h-3" />Liên kết</a>}
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteAssignment(a.id)}><Trash2 className="w-4 h-4" /></Button>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="exams" className="mt-4">
          {id && <ExamManager classId={id} />}
        </TabsContent>

        <TabsContent value="submissions" className="mt-4">
          <Card><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Học viên</TableHead><TableHead>Bài tập</TableHead><TableHead>Trạng thái</TableHead><TableHead>Điểm</TableHead><TableHead>Nộp lúc</TableHead></TableRow></TableHeader>
              <TableBody>
                {submissions.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Chưa có bài nộp nào</TableCell></TableRow> :
                  submissions.map(s => (
                    <TableRow key={s.id}>
                      <TableCell>{s.profile?.full_name || '—'}</TableCell>
                      <TableCell>{s.exercise?.title_vi || '—'}</TableCell>
                      <TableCell>
                        <Badge className={s.status === 'graded' ? 'bg-green-500/10 text-green-600' : 'bg-yellow-500/10 text-yellow-700'}>
                          {s.status === 'graded' ? 'Đã chấm' : 'Chờ chấm'}
                        </Badge>
                      </TableCell>
                      <TableCell>{s.score ?? '—'}</TableCell>
                      <TableCell>{format(new Date(s.submitted_at), 'dd/MM/yyyy HH:mm')}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent></Card>
          <div className="text-right mt-3">
            <Button asChild variant="outline" size="sm"><Link to="/teacher/submissions">Sang trang chấm bài</Link></Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* Assignment dialog */}
      <Dialog open={aOpen} onOpenChange={setAOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Giao bài tập mới</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1"><Label>Tiêu đề *</Label><Input value={aForm.title} onChange={e => setAForm({ ...aForm, title: e.target.value })} /></div>
            <div className="space-y-1"><Label>Mô tả</Label><Textarea value={aForm.description} onChange={e => setAForm({ ...aForm, description: e.target.value })} rows={3} /></div>
            <div className="space-y-1">
              <Label>Liên kết bài học (tuỳ chọn)</Label>
              <select className="w-full h-10 rounded-md border bg-background px-3 text-sm" value={aForm.lesson_id} onChange={e => setAForm({ ...aForm, lesson_id: e.target.value })}>
                <option value="">— Không —</option>
                {lessons.map(l => <option key={l.id} value={l.id}>{l.title_vi}</option>)}
              </select>
            </div>
            <div className="space-y-1"><Label>Liên kết (URL)</Label><Input value={aForm.link_url} onChange={e => setAForm({ ...aForm, link_url: e.target.value })} placeholder="https://..." /></div>
            <div className="space-y-1">
              <Label className="flex items-center gap-2"><Upload className="w-4 h-4" />Tải file từ máy</Label>
              <Input type="file" disabled={uploading} onChange={e => e.target.files?.[0] && handleFileUpload(e.target.files[0])} />
              {aForm.file_url && <p className="text-xs text-muted-foreground truncate">Đã tải: {aForm.file_url}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Bắt đầu mở đề</Label>
                <Input type="datetime-local" value={aForm.start_at} onChange={e => setAForm({ ...aForm, start_at: e.target.value })} />
                <p className="text-[10px] text-muted-foreground">Để trống = Luôn mở</p>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Hạn nộp bài</Label>
                <Input type="datetime-local" value={aForm.due_date} onChange={e => setAForm({ ...aForm, due_date: e.target.value })} />
                <p className="text-[10px] text-muted-foreground">Để trống = Không hạn</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAOpen(false)}>Hủy</Button>
            <Button onClick={saveAssignment} disabled={uploading}>Tạo bài tập</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add student dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Thêm học viên vào lớp</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={searchUser} onChange={(e) => setSearchUser(e.target.value)} placeholder="Tìm theo tên..." className="pl-9" />
            </div>
            <div className="max-h-80 overflow-y-auto space-y-2">
              {availableUsers.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-6">Tất cả học viên đã ở trong lớp này hoặc chưa có học viên khả dụng</p>
              ) : availableUsers.filter((u) => !searchUser || (u.full_name || '').toLowerCase().includes(searchUser.toLowerCase())).length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-6">Không tìm thấy học viên nào khớp với "{searchUser}"</p>
              ) : availableUsers
                .filter((u) => !searchUser || (u.full_name || '').toLowerCase().includes(searchUser.toLowerCase()))
                .map((u) => (
                  <div key={u.user_id} className="flex items-center justify-between p-2 rounded-lg border hover:bg-muted/40">
                    <span className="text-sm font-medium">{u.full_name || 'Học viên'}</span>
                    <Button size="sm" variant="outline" onClick={() => addStudent(u.user_id)}>
                      <Plus className="w-3 h-3 mr-1" />Thêm
                    </Button>
                  </div>
                ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add teacher dialog */}
      <Dialog open={isAdmin && addTeacherOpen} onOpenChange={setAddTeacherOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Thêm giáo viên phụ trách</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={searchTeacher} onChange={(e) => setSearchTeacher(e.target.value)} placeholder="Tìm theo tên..." className="pl-9" />
            </div>
            <div className="max-h-80 overflow-y-auto space-y-2">
              {availableTeachers.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-6">Không có giáo viên khả dụng</p>
              ) : availableTeachers
                .filter((u) => !searchTeacher || (u.full_name || '').toLowerCase().includes(searchTeacher.toLowerCase()))
                .map((u) => (
                  <div key={u.user_id} className="flex items-center justify-between p-2 rounded-lg border hover:bg-muted/40">
                    <span className="text-sm">{u.full_name || 'Giáo viên'}</span>
                    <Button size="sm" variant="outline" onClick={() => addTeacher(u.user_id)}>
                      <Plus className="w-3 h-3 mr-1" />Thêm
                    </Button>
                  </div>
                ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAddTeacherOpen(false)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TeacherClassDetail;
