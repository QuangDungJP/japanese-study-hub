import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Trash2, Users, Crown, Plus, Building } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AssignTeacherToClassModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teacherId: string | null;
  teacherName: string | null;
  onAssigned?: () => void;
}

export default function AssignTeacherToClassModal({
  open,
  onOpenChange,
  teacherId,
  teacherName,
  onAssigned,
}: AssignTeacherToClassModalProps) {
  const [classes, setClasses] = useState<any[]>([]);
  const [coTaughtClassIds, setCoTaughtClassIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [removingClassId, setRemovingClassId] = useState<string | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [assignRoleType, setAssignRoleType] = useState<'co_teacher' | 'primary_teacher'>('co_teacher');
  const { toast } = useToast();

  useEffect(() => {
    if (open && teacherId) {
      fetchData();
      setSelectedClassId('');
      setAssignRoleType('co_teacher');
    }
  }, [open, teacherId]);

  const fetchData = async () => {
    if (!teacherId) return;
    setLoading(true);
    try {
      const [{ data: classesData, error: classesErr }, { data: ctData, error: ctErr }] = await Promise.all([
        supabase
          .from('classes')
          .select('id, name, name_vi, teacher_id, is_active')
          .order('created_at', { ascending: false }),
        supabase
          .from('class_teachers')
          .select('class_id')
          .eq('teacher_id', teacherId),
      ]);

      if (classesErr) throw classesErr;
      if (ctErr) throw ctErr;

      setClasses(classesData || []);
      setCoTaughtClassIds((ctData || []).map((r: any) => r.class_id));
    } catch (error: any) {
      toast({
        title: 'Lỗi',
        description: error.message || 'Không thể tải danh sách lớp học.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const assignedClasses = classes.filter(
    (c) => c.teacher_id === teacherId || coTaughtClassIds.includes(c.id)
  );

  const handleAssign = async () => {
    if (!teacherId || !selectedClassId) return;
    const targetClass = classes.find((c) => c.id === selectedClassId);
    if (!targetClass) return;

    setAssigning(true);
    try {
      if (assignRoleType === 'primary_teacher') {
        const previousPrimaryId = targetClass.teacher_id;
        const { error: updateErr } = await supabase
          .from('classes')
          .update({ teacher_id: teacherId })
          .eq('id', selectedClassId);

        if (updateErr) throw updateErr;

        // Keep previous primary teacher as co-teacher so they don't lose access
        if (previousPrimaryId && previousPrimaryId !== teacherId) {
          await supabase
            .from('class_teachers')
            .upsert(
              { class_id: selectedClassId, teacher_id: previousPrimaryId },
              { onConflict: 'class_id,teacher_id' }
            );
        }

        // Remove new primary teacher from co_teachers if present
        await supabase
          .from('class_teachers')
          .delete()
          .eq('class_id', selectedClassId)
          .eq('teacher_id', teacherId);

        toast({
          title: 'Đã cập nhật Giáo viên chính',
          description: `Đã đặt ${teacherName} làm Giáo viên chính của lớp "${targetClass.name_vi || targetClass.name}".`,
        });
      } else {
        if (targetClass.teacher_id === teacherId) {
          toast({
            title: 'Thông báo',
            description: 'Giáo viên này đang là Giáo viên chính của lớp này.',
          });
          setAssigning(false);
          return;
        }

        const { error } = await supabase
          .from('class_teachers')
          .upsert(
            {
              class_id: selectedClassId,
              teacher_id: teacherId,
            },
            { onConflict: 'class_id,teacher_id' }
          );

        if (error) throw error;

        toast({
          title: 'Thành công',
          description: `Đã thêm ${teacherName} làm Giáo viên đồng phụ trách lớp "${targetClass.name_vi || targetClass.name}".`,
        });
      }

      setSelectedClassId('');
      await fetchData();
      onAssigned?.();
    } catch (error: any) {
      toast({
        title: 'Lỗi phân công lớp',
        description: error.message || 'Không thể gán giáo viên vào lớp.',
        variant: 'destructive',
      });
    } finally {
      setAssigning(false);
    }
  };

  const handleRemoveFromClass = async (classId: string) => {
    if (!teacherId) return;
    setRemovingClassId(classId);
    try {
      const { error } = await supabase
        .from('class_teachers')
        .delete()
        .eq('class_id', classId)
        .eq('teacher_id', teacherId);

      if (error) throw error;

      toast({
        title: 'Đã gỡ khỏi lớp',
        description: 'Đã gỡ giáo viên đồng phụ trách khỏi lớp học.',
      });
      await fetchData();
      onAssigned?.();
    } catch (error: any) {
      toast({
        title: 'Lỗi',
        description: error.message || 'Không thể gỡ giáo viên khỏi lớp.',
        variant: 'destructive',
      });
    } finally {
      setRemovingClassId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Phân công Lớp học cho Giảng viên
          </DialogTitle>
          <DialogDescription>
            Quản lý các lớp học mà giảng viên <strong className="text-foreground">{teacherName}</strong> đang phụ trách hoặc đồng giảng dạy.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-5 py-2">
            {/* Existing Assigned Classes */}
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Lớp đang phụ trách ({assignedClasses.length})
              </Label>
              {assignedClasses.length === 0 ? (
                <div className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
                  Giảng viên này chưa được phân công vào lớp học nào.
                </div>
              ) : (
                <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                  {assignedClasses.map((cls) => {
                    const isPrimary = cls.teacher_id === teacherId;
                    return (
                      <div
                        key={cls.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl border bg-muted/30"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Building className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span className="font-bold text-sm truncate">
                              {cls.name_vi || cls.name}
                            </span>
                            {isPrimary ? (
                              <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30 text-[10px] gap-1">
                                <Crown className="w-3 h-3" /> GV Chính
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="text-[10px]">
                                Đồng phụ trách
                              </Badge>
                            )}
                          </div>
                        </div>
                        {!isPrimary && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-destructive hover:bg-destructive/10 shrink-0"
                            disabled={removingClassId === cls.id}
                            onClick={() => handleRemoveFromClass(cls.id)}
                            title="Gỡ khỏi lớp này"
                          >
                            {removingClassId === cls.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Add to Class Form */}
            <div className="space-y-3 rounded-xl border p-3.5 bg-card">
              <Label className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Thêm / Chuyển giao Lớp học
              </Label>

              <div className="space-y-2">
                <Label className="text-xs font-semibold">Chọn lớp học</Label>
                <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                  <SelectTrigger className="w-full h-10 rounded-xl">
                    <SelectValue placeholder="-- Chọn lớp học --" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[240px]">
                    {classes.map((c) => {
                      const isPrimary = c.teacher_id === teacherId;
                      const isCo = coTaughtClassIds.includes(c.id);
                      return (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name_vi || c.name}
                          {isPrimary ? ' (Đang là GV Chính)' : isCo ? ' (Đang đồng phụ trách)' : ''}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold">Vai trò trong lớp</Label>
                <Select
                  value={assignRoleType}
                  onValueChange={(v) => setAssignRoleType(v as 'co_teacher' | 'primary_teacher')}
                >
                  <SelectTrigger className="w-full h-10 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="co_teacher">
                      👥 Giáo viên đồng phụ trách (Thêm vào đội ngũ GV của lớp)
                    </SelectItem>
                    <SelectItem value="primary_teacher">
                      👑 Đặt làm Giáo viên chính của lớp (Chuyển quyền chủ nhiệm)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl">
            Đóng
          </Button>
          <Button
            onClick={handleAssign}
            disabled={!selectedClassId || assigning}
            className="rounded-xl bg-primary hover:bg-primary/90 gap-1.5"
          >
            {assigning && <Loader2 className="h-4 w-4 animate-spin" />}
            {assigning ? 'Đang lưu...' : 'Xác nhận Phân công'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
