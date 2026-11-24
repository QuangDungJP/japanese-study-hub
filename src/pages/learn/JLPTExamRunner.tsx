// @ts-nocheck
import { useEffect, useState, useRef } from "react";
import { localMockExam } from '@/data/mockJlptExam';
import { getPracticePaper } from '@/data/practicePapers';
import { recordAnswers, computeMastery, loadAnswers, predictExam } from '@/lib/jlptMastery';
import { grantReward, addCoins } from '@/lib/rewards';
const isLocalExamId = (x?: string) => x === 'mock-local-1' || !!x?.startsWith('practice-');
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Sparkles, Clock, AlertTriangle, Loader2, Play, BookOpen, Headphones, ShieldAlert, CheckCircle2, Mic, Square } from "lucide-react";
import FormattedText from "@/components/shared/FormattedText";
import { StudentTextTools } from "@/components/learn/StudentTextTools";
import {
  gradeSingleItem,
  computeExamScore,
  isSystemConfigQuestion,
} from "@/lib/examGradingUtils";

const SECTION_TIMERS: Record<string, number> = {
  'vocab': 30 * 60,   // 30 mins
  'reading': 60 * 60, // 60 mins
  'listening': 35 * 60, // 35 mins
  'kaiwa': 15 * 60 // 15 mins for speaking
};

export default function JLPTExamRunner() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [exam, setExam] = useState<any>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [locked, setLocked] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [recordingId, setRecordingId] = useState<string | null>(null);
  
  // Section state
  const [currentSection, setCurrentSection] = useState<'vocab' | 'reading' | 'listening' | 'kaiwa'>('vocab');
  const [sectionElapsed, setSectionElapsed] = useState(0);
  const [sectionStartedAt, setSectionStartedAt] = useState<number>(Date.now());
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [result, setResult] = useState<any>(null);

  // Grouped questions
  const [sections, setSections] = useState<{ vocab: any[], reading: any[], listening: any[], kaiwa: any[] }>({
    vocab: [], reading: [], listening: [], kaiwa: []
  });

  useEffect(() => {
    if (authLoading) return;
    const init = async () => {
      if (!id) return;
      if (!user) {
        toast({ title: "Yêu cầu đăng nhập", description: "Vui lòng đăng nhập để vào phòng thi." });
        navigate("/auth");
        return;
      }
      setLoading(true);
      
      try {
        let data: any = null;
        let attempts: any[] = [];
        
        if (isLocalExamId(id)) {
          data = id === 'mock-local-1' ? localMockExam : getPracticePaper(id);
          const localStr = localStorage.getItem(`mock_attempts_${user.id}`);
          if (localStr) {
             try { attempts = JSON.parse(localStr).filter((a: any) => a.exam_id === id); } catch(e) { console.error(e); }
          }
        } else {
          const res = await supabase.from("exams").select("*").eq("id", id).maybeSingle();
          if (res.error || !res.data) {
            toast({ title: "Không tìm thấy đề thi", variant: "destructive" });
            navigate("/learn/mock-exams");
            return;
          }
          data = res.data;
          
          const attemptsRes = await supabase
            .from("exam_attempts")
            .select("*")
            .eq("exam_id", id)
            .eq("student_id", user.id)
            .order("started_at", { ascending: false });
          attempts = attemptsRes.data || [];
        }

        if (!data.is_published) {
          setLocked("Đề thi chưa được công bố."); 
          setLoading(false); 
          return;
        }

        // Group questions while preserving original index
        const qs = (data.questions || [])
          .filter((q: any) => !isSystemConfigQuestion(q))
          .map((q: any, origIdx: number) => ({ ...q, _origIdx: origIdx }));
        const grouped = {
          vocab: qs.filter((q: any) => q.skill === 'vocabulary' || q.skill === 'kanji' || (!q.skill && !q.audio_url)),
          reading: qs.filter((q: any) => q.skill === 'reading' || q.skill === 'grammar'),
          listening: qs.filter((q: any) => q.skill === 'listening' || (q.audio_url && q.skill !== 'kaiwa')),
          kaiwa: qs.filter((q: any) => q.skill === 'kaiwa' || q.type === 'audio_record')
        };
        
        // Ensure some questions exist
        if (grouped.vocab.length === 0 && qs.length > 0) {
          grouped.vocab = qs; // fallback
        }
        
        setSections(grouped);
        setExam(data);

        // Fetch or create attempt
        const inProgress = (attempts || []).find((a: any) => a.status === "in_progress");
        
        if (inProgress) {
          setAttemptId(inProgress.id);
          if (inProgress.answers) {
            const map: Record<number, any> = {};
            const arr = Array.isArray(inProgress.answers) ? inProgress.answers : Object.values(inProgress.answers);
            arr.forEach((v, i) => { if (v !== null && v !== undefined) map[i] = v; });
            setAnswers(map);
          }
        } else {
          const newAttempt = { id: `attempt_${Date.now()}`, exam_id: id, student_id: user.id, status: "in_progress", started_at: new Date().toISOString() };
          if (isLocalExamId(id)) {
            const localStr = localStorage.getItem(`mock_attempts_${user.id}`);
            let allAtts = [];
            if (localStr) try { allAtts = JSON.parse(localStr); } catch(e) { console.error(e); }
            allAtts.push(newAttempt);
            localStorage.setItem(`mock_attempts_${user.id}`, JSON.stringify(allAtts));
            setAttemptId(newAttempt.id);
          } else {
            const { data: ins } = await supabase
              .from("exam_attempts")
              .insert({ exam_id: id, student_id: user.id, status: "in_progress", started_at: new Date().toISOString() })
              .select("id").single();
            if (ins) setAttemptId(ins.id);
          }
        }

        setLoading(false);
      } catch (err: any) {
        toast({ title: "Lỗi kết nối", description: err.message, variant: "destructive" });
        setLoading(false);
      }
    };
    init();
  }, [id, user?.id, authLoading]);

  // Timer tick for section
  useEffect(() => {
    if (!exam || locked || result) return;
    
    const interval = setInterval(() => {
      const sec = Math.floor((Date.now() - sectionStartedAt) / 1000);
      setSectionElapsed(sec);
      
      const maxTime = SECTION_TIMERS[currentSection] || 1800;
      if (sec >= maxTime) {
        toast({ title: "Hết giờ!", description: `Đã hết thời gian cho phần ${currentSection}.`, variant: "destructive" });
        handleNextSection(true);
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [exam, currentSection, sectionStartedAt, locked, result]);

  const handleNextSection = (force = false) => {
    if (!force && !window.confirm("Bạn có chắc chắn muốn nộp phần thi này và chuyển sang phần tiếp theo? Bạn sẽ KHÔNG thể quay lại sửa bài.")) {
      return;
    }
    
    setCompletedSections(prev => [...prev, currentSection]);
    
    if (currentSection === 'vocab') {
      setCurrentSection('reading');
      setSectionStartedAt(Date.now());
      setSectionElapsed(0);
    } else if (currentSection === 'reading') {
      setCurrentSection('listening');
      setSectionStartedAt(Date.now());
      setSectionElapsed(0);
    } else if (currentSection === 'listening' && sections.kaiwa.length > 0) {
      setCurrentSection('kaiwa');
      setSectionStartedAt(Date.now());
      setSectionElapsed(0);
    } else {
      submitExam();
    }
  };

  const submitExam = async () => {
    if (!attemptId) return;
    setSubmitting(true);
    
    try {
      const validExamQuestions = (exam.questions || []).filter((q: any) => !isSystemConfigQuestion(q));
      const answersArr = validExamQuestions.map((q: any, i: number) => {
        const origIdx = q?._origIdx !== undefined ? Number(q._origIdx) : i;
        if (q?.is_passage && Array.isArray(q.sub_questions) && q.sub_questions.length > 0) {
          return q.sub_questions.map((sq: any, sIdx: number) => {
            const sqVal =
              answers[`${origIdx}_${sIdx}`] !== undefined
                ? answers[`${origIdx}_${sIdx}`]
                : answers[`${i}_${sIdx}`] !== undefined
                ? answers[`${i}_${sIdx}`]
                : extractSubQuestionAnswer(answers, origIdx, q, sIdx, sq);
            return sqVal !== undefined ? sqVal : null;
          });
        }
        const val =
          answers[origIdx] !== undefined
            ? answers[origIdx]
            : answers[i] !== undefined
            ? answers[i]
            : extractRegularAnswer(answers, origIdx, q);
        return val !== undefined ? val : null;
      });
      
      // Calculate scores per section
      let vocabCorrect = 0, readingCorrect = 0, listeningCorrect = 0;
      let vocabTotal = 0, readingTotal = 0, listeningTotal = 0;
      
      const configQ = exam.questions.find((q: any) => q.type === 'system_config');
      const scoringConfig = configQ?.config || {
        difficulty_factor: 1.0,
        section_pass: { language: 19, reading: 19, listening: 19, combined: 38 }
      };

      const masteryItems: any[] = [];
      exam.questions.forEach((q: any, i: number) => {
        if (q.type === 'system_config') return;
        
        const processQuestion = (question: any, answerKey: string | number, origIdx?: number, sIdx?: number) => {
          let ansVal = answers[answerKey];
          if (ansVal === undefined && origIdx !== undefined) {
            ansVal = sIdx !== undefined
              ? extractSubQuestionAnswer(answers, origIdx, q, sIdx, question)
              : extractRegularAnswer(answers, origIdx, question);
          }
          const isCorrect = gradeSingleItem(question, ansVal);
          const pts = question.points !== undefined ? Number(question.points) : 5;
          masteryItems.push({ level: question.jlpt_level || q.jlpt_level || exam.level || 'N4', skill: question.skill || q.skill, correct: isCorrect });
          if (sections.vocab.some(vq => vq._origIdx === i || (vq.id && vq.id === q.id) || vq === q)) {
            vocabTotal += pts; if (isCorrect) vocabCorrect += pts;
          } else if (sections.reading.some(rq => rq._origIdx === i || (rq.id && rq.id === q.id) || rq === q)) {
            readingTotal += pts; if (isCorrect) readingCorrect += pts;
          } else if (sections.listening.some(lq => lq._origIdx === i || (lq.id && lq.id === q.id) || lq === q)) {
            listeningTotal += pts; if (isCorrect) listeningCorrect += pts;
          }
        };

        if (q.is_passage && q.sub_questions) {
          q.sub_questions.forEach((sq: any, sIdx: number) => {
            processQuestion(sq, `${i}_${sIdx}`, i, sIdx);
          });
        } else {
          processQuestion(q, i, i);
        }
      });
      
      const level = exam.exam_category || exam.level || 'N4';
      let scoreBreakdown: any = {};
      let totalScore = 0;
      let passed = false;
      const passTotal = exam.passing_score || 90;
      
      if (level === 'N4' || level === 'N5') {
        // N4/N5: Knowledge (Vocab+Reading) 120pts, Listening 60pts
        const knowledgePts = Math.round(((vocabCorrect + readingCorrect) / Math.max(1, vocabTotal + readingTotal)) * 120);
        const listeningPts = Math.round((listeningTotal ? listeningCorrect / listeningTotal : (vocabCorrect + readingCorrect) / Math.max(1, vocabTotal + readingTotal)) * 60);
        totalScore = knowledgePts + listeningPts;
        
        const passKnowledge = knowledgePts >= (scoringConfig.section_pass.combined || 38);
        const passListen = listeningPts >= (scoringConfig.section_pass.listening || 19);
        passed = passKnowledge && passListen && (totalScore >= passTotal);
        
        scoreBreakdown = {
          knowledge: { score: knowledgePts, max: 120, passed: passKnowledge, min: scoringConfig.section_pass.combined || 38, name: "Kiến thức NN & Đọc hiểu" },
          listening: { score: listeningPts, max: 60, passed: passListen, min: scoringConfig.section_pass.listening || 19, name: "Nghe hiểu" }
        };
      } else {
        // N1/N2/N3: Vocab 60, Reading 60, Listening 60
        const vocabPts = Math.round((vocabCorrect / Math.max(1, vocabTotal)) * 60);
        const readingPts = Math.round((readingCorrect / Math.max(1, readingTotal)) * 60);
        const listeningPts = Math.round((listeningTotal ? listeningCorrect / listeningTotal : (vocabCorrect + readingCorrect) / Math.max(1, vocabTotal + readingTotal)) * 60);
        totalScore = vocabPts + readingPts + listeningPts;
        
        const passV = vocabPts >= (scoringConfig.section_pass.language || 19);
        const passR = readingPts >= (scoringConfig.section_pass.reading || 19);
        const passL = listeningPts >= (scoringConfig.section_pass.listening || 19);
        passed = passV && passR && passL && (totalScore >= passTotal);
        
        scoreBreakdown = {
          vocab: { score: vocabPts, max: 60, passed: passV, min: scoringConfig.section_pass.language || 19, name: "Từ vựng/Ngữ pháp" },
          reading: { score: readingPts, max: 60, passed: passR, min: scoringConfig.section_pass.reading || 19, name: "Đọc hiểu" },
          listening: { score: listeningPts, max: 60, passed: passL, min: scoringConfig.section_pass.listening || 19, name: "Nghe hiểu" }
        };
      }
      
      if (sections.kaiwa.length > 0) {
        let kaiwaMax = 0;
        sections.kaiwa.forEach(q => kaiwaMax += (q.points || 10));
        scoreBreakdown.kaiwa = { score: 'Pending', max: kaiwaMax, passed: true, min: 0, name: "Giao tiếp (Kaiwa)" };
      }
      
      // Calculate predicted real score
      const predictedScore = Math.min(180, Math.max(0, Math.round(totalScore * (scoringConfig.difficulty_factor || 1.0))));
      
      if (isLocalExamId(id)) {
        const localStr = localStorage.getItem(`mock_attempts_${user.id}`);
        let allAtts = [];
        if (localStr) try { allAtts = JSON.parse(localStr); } catch(e) { console.error(e); }
        const updatedAtts = allAtts.map(a => {
          if (a.id === attemptId) {
            return {
              ...a,
              answers: answersArr,
              status: "submitted",
              score: totalScore,
              total: exam.max_score || 180,
              metadata: { scoreBreakdown, predicted_real: predictedScore },
              submitted_at: new Date().toISOString()
            };
          }
          return a;
        });
        localStorage.setItem(`mock_attempts_${user.id}`, JSON.stringify(updatedAtts));
      } else {
        const payload: any = {
          answers: answersArr,
          status: "submitted",
          score: totalScore,
          total: exam.max_score || 180,
          metadata: { scoreBreakdown, predicted_real: predictedScore },
          submitted_at: new Date().toISOString()
        };
        let { error } = await supabase.from("exam_attempts").update(payload).eq("id", attemptId);
        if (error && error.message?.includes('metadata')) {
          delete payload.metadata;
          ({ error } = await supabase.from("exam_attempts").update(payload).eq("id", attemptId));
        }
        if (error) throw error;
      }
      
      let reward: any = null;
      if (user) {
        recordAnswers(user.id, masteryItems);
        addCoins(user.id, masteryItems.filter((x: any) => x.correct).length * 5);
        const mm = computeMastery(loadAnswers(user.id));
        reward = grantReward(user.id, predictExam(mm.theta, (level as any) || mm.level).probability);
        if (reward) toast({ title: `🎁 Phần thưởng hạng ${reward.tier}: ${reward.icon} ${reward.name}`, description: 'Đã thêm vào tủ đồ ở trang chủ.' });
      }
      setResult({ score: totalScore, total: exam.max_score || 180, passed, breakdown: scoreBreakdown, level, predicted_real: predictedScore });
    } catch (err) {
      toast({ title: "Lỗi nộp bài", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950"><Loader2 className="w-10 h-10 animate-spin text-zinc-400" /></div>;
  if (locked) return <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950"><div className="p-12 text-center text-red-500 font-bold bg-white dark:bg-zinc-900 rounded-3xl shadow-xl">{locked}</div></div>;

  if (result) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <Card className="p-8 md:p-12 border-0 shadow-2xl rounded-[2rem] bg-white dark:bg-zinc-900 relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-full h-3 ${result.passed ? 'bg-emerald-500' : 'bg-red-500'}`} />
            
            <div className="text-center space-y-4 mb-10">
              <div className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center mb-6 ${result.passed ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
                {result.passed ? <CheckCircle2 className="w-12 h-12" /> : <AlertTriangle className="w-12 h-12" />}
              </div>
              <h2 className="text-4xl font-black text-zinc-900 dark:text-zinc-100">
                {result.passed ? "CHÚC MỪNG BẠN ĐÃ ĐỖ!" : "THẬT ĐÁNG TIẾC, BẠN CHƯA ĐẠT!"}
              </h2>
              <p className="text-xl text-zinc-500 dark:text-zinc-400">Kết quả thi thử JLPT {result.level}</p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-950 p-8 rounded-3xl mb-8 border border-zinc-100 dark:border-zinc-800 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10"><Trophy className="w-24 h-24" /></div>
              <p className="text-7xl font-black tracking-tighter text-zinc-900 dark:text-zinc-100 mb-2">
                {result.score}<span className="text-4xl text-zinc-400">/180</span>
              </p>
              <p className="text-zinc-500 font-medium mb-4">Điểm đỗ yêu cầu: {exam.passing_score}</p>
              
              {result.predicted_real !== undefined && (
                <div className="inline-flex flex-col items-center justify-center bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 w-full max-w-sm mx-auto shadow-sm">
                  <span className="text-amber-800 dark:text-amber-400 text-sm font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5"><Sparkles className="w-4 h-4"/> Dự đoán điểm thi thật</span>
                  <div className="text-3xl font-black text-amber-600 dark:text-amber-500">{result.predicted_real} <span className="text-xl font-medium text-amber-700/50">/180</span></div>
                  <p className="text-xs text-amber-700/70 dark:text-amber-500/70 mt-2">Dựa trên độ khó của đề thi này</p>
                </div>
              )}
            </div>

            <div className="space-y-4 mb-10">
              <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 mb-4 border-b border-zinc-100 dark:border-zinc-800 pb-2">Chi tiết từng phần thi (Có điểm liệt)</h3>
              {Object.entries(result.breakdown).map(([key, part]: [string, any]) => (
                <div key={key} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 gap-4">
                  <div className="flex-1">
                    <p className="font-bold text-zinc-800 dark:text-zinc-200">{part.name}</p>
                    <p className="text-xs text-zinc-500 mt-1">Điểm liệt: dưới {part.min}</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className={`text-2xl font-black ${!part.passed ? 'text-red-500' : 'text-zinc-900 dark:text-zinc-100'}`}>
                        {part.score}<span className="text-base font-medium text-zinc-400">/{part.max}</span>
                      </p>
                    </div>
                    <Badge variant={part.passed ? "outline" : "destructive"} className={part.passed ? "bg-emerald-50 text-emerald-700 border-emerald-200" : ""}>
                      {part.passed ? "Đạt" : "Điểm liệt"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            <Button onClick={() => navigate("/learn/mock-exams")} className="w-full h-14 text-lg rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 font-bold transition-all">
              Quay lại sảnh chờ
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  const currentQuestions = sections[currentSection] || [];
  const maxTime = SECTION_TIMERS[currentSection] || 1800;
  const timeLeft = Math.max(0, maxTime - sectionElapsed);
  const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const secs = (timeLeft % 60).toString().padStart(2, '0');
  
  // Find global index offset for the current section to map to 'answers' state properly
  const getGlobalIndex = (q: any) => exam.questions.findIndex((eq: any) => eq.id === q.id || eq === q);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24">
      <StudentTextTools />
      {/* Header bar */}
      <div className="sticky top-0 z-40 bg-card border-b p-4 shadow-sm flex items-center justify-between rounded-b-xl">
        <div>
          <Badge className="mb-1" variant="outline">JLPT Mock</Badge>
          <h1 className="text-lg font-bold line-clamp-1">{exam.title_vi}</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 font-mono text-xl font-bold px-4 py-2 rounded-lg ${timeLeft < 300 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-muted text-foreground'}`}>
            <Clock className="w-5 h-5" />
            {mins}:{secs}
          </div>
          <Button 
            variant="destructive" 
            onClick={() => handleNextSection(false)}
            disabled={submitting}
          >
            {currentSection === 'listening' ? 'Nộp bài thi' : 'Nộp phần này & Đi tiếp'}
          </Button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Badge variant={currentSection === 'vocab' ? 'default' : completedSections.includes('vocab') ? 'outline' : 'secondary'} className="px-4 py-2 text-sm">
          Từ vựng & Chữ hán
        </Badge>
        <Badge variant={currentSection === 'reading' ? 'default' : completedSections.includes('reading') ? 'outline' : 'secondary'} className="px-4 py-2 text-sm">
          Ngữ pháp & Đọc hiểu
        </Badge>
        <Badge variant={currentSection === 'listening' ? 'default' : completedSections.includes('listening') ? 'outline' : 'secondary'} className="px-4 py-2 text-sm">
          Nghe hiểu
        </Badge>
        {sections.kaiwa.length > 0 && (
          <Badge variant={currentSection === 'kaiwa' ? 'default' : completedSections.includes('kaiwa') ? 'outline' : 'secondary'} className="px-4 py-2 text-sm">
            Kaiwa (Giao tiếp)
          </Badge>
        )}
      </div>

      <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-xl border border-amber-200 dark:border-amber-900 flex gap-3 text-sm text-amber-800 dark:text-amber-200">
        <ShieldAlert className="w-5 h-5 shrink-0" />
        <p>Hệ thống đang mô phỏng thời gian thi JLPT thực tế. Hết giờ, bài của phần này sẽ tự động thu. <strong>Bạn không thể quay lại phần đã thi.</strong></p>
      </div>

      {/* Questions list */}
      <div className="space-y-6">
        {currentQuestions.map((q, localIdx) => {
          const globalIdx = getGlobalIndex(q);
          const ans = answers[globalIdx];
          
          return (
            <Card key={globalIdx} className="border border-border/50 shadow-sm overflow-hidden">
              <div className="bg-muted/30 px-4 py-2 border-b flex items-center justify-between">
                <span className="font-bold text-sm">Câu {localIdx + 1}</span>
              </div>
              <CardContent className="p-0">
                {q.is_passage ? (
                  <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x border-t">
                    <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
                      <div className="font-medium text-base md:text-lg leading-[2.2] tracking-wide reading-passage whitespace-pre-wrap"><FormattedText text={q.passage_text || q.text || q.question_text || ''} asInline={false} /></div>
                      
                      {q.image_url && <img src={q.image_url} alt="Minh họa" className="max-w-full rounded-lg border" />}
                      
                      {q.audio_url && currentSection === 'listening' && (
                        <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 sticky bottom-0">
                          <p className="text-xs font-bold text-primary mb-2 flex items-center gap-1"><Headphones className="w-4 h-4"/> Audio Nghe Hiểu (Chỉ nghe 1 lần)</p>
                          <audio src={q.audio_url} controls controlsList="nodownload" className="w-full h-10" />
                        </div>
                      )}
                    </div>
                    
                    <div className="p-5 space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar bg-muted/10 relative">
                      <h4 className="font-bold text-sm text-primary sticky top-0 bg-muted/80 backdrop-blur-md z-10 py-2 px-1 -mx-1 -mt-2">Các câu hỏi phụ</h4>
                      {(q.sub_questions || []).map((sq: any, sIdx: number) => {
                        const sqKey = `${globalIdx}_${sIdx}`;
                        const sqAns = answers[sqKey];
                        return (
                          <Card key={sq.id || sIdx} className="border bg-card shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-purple-500/50" />
                            <CardContent className="p-4 space-y-4">
                              <div className="font-bold text-sm text-purple-700 dark:text-purple-400">Câu {localIdx + 1}.{sIdx + 1}</div>
                              <div className="font-medium text-base"><FormattedText text={sq.text || ''} /></div>
                              <div className="space-y-2">
                                {(!sq.type || sq.type === 'multiple_choice') ? (
                                  (sq.options || []).map((opt: string, optIdx: number) => (
                                    <label 
                                      key={optIdx} 
                                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${sqAns === optIdx ? 'bg-primary/10 border-primary shadow-sm' : 'hover:bg-muted/50 border-border'}`}
                                    >
                                      <input 
                                        type="radio" 
                                        name={`q_${sqKey}`} 
                                        checked={sqAns === optIdx}
                                        onChange={() => setAnswers(prev => ({
                                          ...prev,
                                          [sqKey]: optIdx,
                                          [`${globalIdx}_${sIdx}`]: optIdx,
                                          [`${localIdx}_${sIdx}`]: optIdx,
                                          ...(q._origIdx !== undefined ? { [`${q._origIdx}_${sIdx}`]: optIdx } : {}),
                                        }))}
                                        className="mt-1 w-4 h-4 accent-primary"
                                      />
                                      <span className="flex-1"><FormattedText text={opt} /></span>
                                    </label>
                                  ))
                                ) : sq.type === 'short_answer' ? (
                                  <div className="pt-2">
                                    <input 
                                      type="text" 
                                      placeholder="Nhập câu trả lời..."
                                      value={sqAns || ''}
                                      onChange={(e) => setAnswers(prev => ({ ...prev, [sqKey]: e.target.value }))}
                                      className="w-full p-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 text-base"
                                    />
                                  </div>
                                ) : sq.type === 'speaking' ? (
                                    <div className="flex flex-col items-center justify-center p-6 bg-muted/30 rounded-xl border-2 border-dashed gap-4">
                                      {sqAns ? (
                                        <div className="text-center space-y-3">
                                          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                                            <CheckCircle2 className="w-6 h-6" />
                                          </div>
                                          <p className="font-bold text-sm text-emerald-600">Đã lưu bản ghi âm</p>
                                          <Button variant="outline" size="sm" onClick={() => setAnswers(prev => { const n = {...prev}; delete n[sqKey]; return n; })}>
                                            Ghi âm lại
                                          </Button>
                                        </div>
                                      ) : recordingId === sqKey ? (
                                        <div className="text-center space-y-3">
                                          <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto animate-pulse">
                                            <Mic className="w-6 h-6" />
                                          </div>
                                          <p className="font-bold text-sm text-red-600 animate-pulse">Đang ghi âm...</p>
                                          <Button variant="destructive" size="sm" onClick={() => {
                                            setRecordingId(null);
                                            setAnswers(prev => ({ ...prev, [sqKey]: "recorded_audio_blob_url" }));
                                          }}>
                                            <Square className="w-4 h-4 mr-2" /> Dừng & Lưu
                                          </Button>
                                        </div>
                                      ) : (
                                        <Button size="sm" onClick={() => setRecordingId(sqKey)} className="bg-red-500 hover:bg-red-600 text-white gap-2 rounded-full px-6">
                                          <Mic className="w-4 h-4" /> Bắt đầu ghi âm
                                        </Button>
                                      )}
                                    </div>
                                ) : null}
                              </div>
                            </CardContent>
                          </Card>
                        )
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="p-5 space-y-4">
                    <div className="font-medium text-base"><FormattedText text={q.text || ''} /></div>
                    
                    {q.image_url && <img src={q.image_url} alt="Minh họa" className="max-w-md rounded-lg border" />}
                    
                    {q.audio_url && currentSection === 'listening' && (
                      <div className="bg-primary/5 p-4 rounded-xl border border-primary/20">
                        <p className="text-xs font-bold text-primary mb-2 flex items-center gap-1"><Headphones className="w-4 h-4"/> Audio Nghe Hiểu (Chỉ nghe 1 lần)</p>
                        <audio src={q.audio_url} controls controlsList="nodownload" className="w-full h-10" />
                      </div>
                    )}
                    
                    <div className="space-y-2 mt-4">
                      {q.skill === 'kaiwa' || q.type === 'audio_record' ? (
                        <div className="flex flex-col items-center justify-center p-8 bg-muted/30 rounded-xl border-2 border-dashed gap-4">
                          {ans ? (
                            <div className="text-center space-y-4">
                              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle2 className="w-8 h-8" />
                              </div>
                              <p className="font-bold text-emerald-600">Đã lưu bản ghi âm</p>
                              <Button variant="outline" size="sm" onClick={() => setAnswers(prev => { const n = {...prev}; delete n[globalIdx]; return n; })}>
                                Ghi âm lại
                              </Button>
                            </div>
                          ) : recordingId === q.id ? (
                            <div className="text-center space-y-4">
                              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto animate-pulse">
                                <Mic className="w-8 h-8" />
                              </div>
                              <p className="font-bold text-red-600 animate-pulse">Đang ghi âm...</p>
                              <Button variant="destructive" onClick={() => {
                                setRecordingId(null);
                                setAnswers(prev => ({ ...prev, [globalIdx]: "recorded_audio_blob_url" }));
                              }}>
                                <Square className="w-4 h-4 mr-2" /> Dừng & Lưu
                              </Button>
                            </div>
                          ) : (
                            <Button size="lg" onClick={() => setRecordingId(q.id)} className="bg-red-500 hover:bg-red-600 text-white gap-2 rounded-full px-8">
                              <Mic className="w-5 h-5" /> Bắt đầu ghi âm
                            </Button>
                          )}
                        </div>
                      ) : (
                        (q.options || []).map((opt: string, optIdx: number) => (
                          <label 
                            key={optIdx} 
                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${ans === optIdx ? 'bg-primary/10 border-primary shadow-sm' : 'hover:bg-muted/50 border-border'}`}
                          >
                            <input 
                              type="radio" 
                              name={`q_${globalIdx}`} 
                              checked={ans === optIdx}
                              onChange={() => setAnswers(prev => ({ ...prev, [globalIdx]: optIdx }))}
                              className="mt-1 w-4 h-4 accent-primary"
                            />
                            <span className="flex-1"><FormattedText text={opt} /></span>
                          </label>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
        
        {currentQuestions.length === 0 && (
          <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
            Không có câu hỏi nào trong phần thi này.
          </div>
        )}
      </div>
      
      <div className="flex justify-end pt-6">
        <Button size="lg" onClick={() => handleNextSection(false)} disabled={submitting}>
          {currentSection === 'listening' && sections.kaiwa.length === 0 ? 'Nộp bài thi' : currentSection === 'kaiwa' ? 'Nộp bài thi' : 'Hoàn thành phần này'}
        </Button>
      </div>
    </div>
  );
}
