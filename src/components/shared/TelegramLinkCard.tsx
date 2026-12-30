import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const links = () => (supabase as any).from('telegram_links');

async function callTelegram(action: 'test' | 'daily_report') {
  const { data, error } = await supabase.functions.invoke('telegram', { body: { action } });
  if (!error) return data as { sent: number; failed?: number };
  const body = await (error as any).context?.json?.().catch(() => null);
  throw new Error(body?.error || error.message);
}

const TelegramLinkCard = () => {
  const { user, isAdmin } = useAuth();
  const [chatId, setChatId] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    links().select('chat_id').eq('user_id', user.id).maybeSingle()
      .then(({ data }: any) => setChatId(data?.chat_id ?? ''));
  }, [user?.id]);

  const run = async (job: () => Promise<string>) => {
    setBusy(true);
    try {
      toast.success(await job());
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const save = () => run(async () => {
    const id = chatId.trim();
    if (!id) {
      const { error } = await links().delete().eq('user_id', user!.id);
      if (error) throw error;
      return 'Đã tắt thông báo Telegram';
    }
    if (!/^-?\d{5,20}$/.test(id)) throw new Error('Chat ID chỉ gồm chữ số');
    const { error } = await links().upsert({ user_id: user!.id, chat_id: id });
    if (error) throw error;
    await callTelegram('test');
    return 'Đã lưu và gửi tin nhắn thử';
  });

  const sendReport = () => run(async () => {
    const r = await callTelegram('daily_report');
    if (r.failed) throw new Error(`Gửi được ${r.sent}, lỗi ${r.failed} người nhận`);
    return `Đã gửi báo cáo tới ${r.sent} người`;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg"><Send className="h-5 w-5 text-primary" /> Thông báo Telegram</CardTitle>
        <CardDescription>
          Nhận tin khi học viên nộp bài và báo cáo hằng ngày. Mở bot của trung tâm, bấm Start, rồi nhập Chat ID lấy từ @userinfobot.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-end gap-2">
        <div className="min-w-48 flex-1 space-y-1.5">
          <Label htmlFor="telegram-chat-id">Chat ID</Label>
          <Input id="telegram-chat-id" inputMode="numeric" value={chatId} onChange={(e) => setChatId(e.target.value)} placeholder="Để trống để tắt" />
        </div>
        <Button onClick={save} disabled={busy}>Lưu & gửi thử</Button>
        {isAdmin && <Button variant="outline" onClick={sendReport} disabled={busy}>Gửi báo cáo ngay</Button>}
      </CardContent>
    </Card>
  );
};

export default TelegramLinkCard;
