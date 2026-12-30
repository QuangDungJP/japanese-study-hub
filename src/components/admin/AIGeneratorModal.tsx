import { supabase } from '@/integrations/supabase/client';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sparkles, BrainCircuit, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AIGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (questions: any[]) => void;
  defaultSkill?: string;
}

export default function AIGeneratorModal({ isOpen, onClose, onGenerate, defaultSkill = 'vocabulary' }: AIGeneratorModalProps) {
  const [skill, setSkill] = useState(defaultSkill === 'kaiwa' ? 'vocabulary' : defaultSkill);
  const [level, setLevel] = useState('N3');
  const [questionCount, setQuestionCount] = useState(5);
  const [textSource, setTextSource] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!textSource.trim()) {
      toast({ title: "Lỗi", description: "Vui lòng nhập nội dung để tạo câu hỏi", variant: "destructive" });
      return;
    }
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('classroom-ai', {
        body: { action: 'exam_questions', title: `${skill}: ${textSource.trim()}`, source: textSource.trim(), level, count: questionCount },
      });
      if (error || data?.error) throw new Error(data?.error || error?.message);
      const questions = (data?.questions || [])
        .filter((q: any) => q?.text && Array.isArray(q.options) && q.options.length > 1 && Number.isInteger(q.correct_index) && q.options[q.correct_index] !== undefined)
        .map((q: any) => ({ id: crypto.randomUUID(), type: 'multiple_choice', skill, text: q.text, options: q.options, correct_index: q.correct_index, explanation: q.explanation || '', points: 5 }));
      if (questions.length === 0) throw new Error('AI không trả về câu hỏi hợp lệ, hãy thử lại');
      onGenerate(questions);
      toast({ title: `Đã tạo ${questions.length} câu hỏi`, description: 'Hãy kiểm tra lại đáp án trước khi xuất bản.' });
      onClose();
    } catch (e: any) {
      toast({ title: 'Không tạo được câu hỏi', description: e.message, variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl p-0 overflow-hidden">
        
        {/* Header with Glassmorphism and animated gradient */}
        <div className="relative p-6 pb-8 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 border-b border-zinc-100 dark:border-zinc-900 overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-purple-500/20 blur-3xl rounded-full"></div>
          <DialogHeader className="relative z-10">
            <DialogTitle className="text-2xl font-black flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
              <Sparkles className="w-6 h-6 text-purple-500" /> TNQDO AI Generator
            </DialogTitle>
            <DialogDescription className="text-zinc-500 text-sm mt-2 font-medium">
              Sử dụng Trí tuệ nhân tạo để tạo câu hỏi trắc nghiệm từ văn bản. Luôn kiểm tra lại đáp án trước khi xuất bản.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-zinc-500">Kỹ năng</Label>
              <Select value={skill} onValueChange={setSkill}>
                <SelectTrigger className="font-bold"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="vocabulary">Từ vựng & Chữ Hán</SelectItem>
                  <SelectItem value="reading">Đọc hiểu & Ngữ pháp</SelectItem>
                  <SelectItem value="listening">Nghe hiểu</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-zinc-500">Cấp độ</Label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger className="font-bold"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="N1">JLPT N1</SelectItem>
                  <SelectItem value="N2">JLPT N2</SelectItem>
                  <SelectItem value="N3">JLPT N3</SelectItem>
                  <SelectItem value="N4">JLPT N4</SelectItem>
                  <SelectItem value="N5">JLPT N5</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-zinc-500">Số lượng sinh</Label>
              <Input type="number" min={1} max={15} value={questionCount} onChange={e => setQuestionCount(Math.min(15, Math.max(1, parseInt(e.target.value) || 5)))} className="font-bold" />
            </div>
          </div>

          <Textarea 
                placeholder="Dán nội dung văn bản, bài báo, bài luận, hoặc markdown vào đây để AI phân tích..."
                className="min-h-[250px] resize-none font-medium leading-relaxed"
                value={textSource}
                onChange={e => setTextSource(e.target.value)}
              />
        </div>

        <div className="p-6 bg-zinc-50 dark:bg-zinc-900/50 border-t border-zinc-100 dark:border-zinc-900 flex justify-between items-center">
          <div className="text-xs text-zinc-500 font-medium max-w-sm">
            AI có thể tốn từ 10 - 30 giây tùy thuộc vào độ dài tài liệu và số lượng câu hỏi yêu cầu.
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={onClose} disabled={isGenerating}>Hủy bỏ</Button>
            
            {isGenerating ? (
              <Button disabled className="bg-gradient-to-r from-purple-500 to-indigo-600 font-bold min-w-[160px]">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Đang tạo câu hỏi
              </Button>
            ) : (
              <Button onClick={handleGenerate} className="bg-gradient-to-r from-purple-500 hover:from-purple-600 to-indigo-600 hover:to-indigo-700 text-white font-bold shadow-lg shadow-purple-500/25 min-w-[160px] gap-2">
                <BrainCircuit className="w-4 h-4" /> Bắt đầu AI Tạo
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
