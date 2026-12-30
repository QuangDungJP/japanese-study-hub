import { Component, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

/** Keeps a crash in one page from leaving the whole site blank. */
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Page crashed:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center">
        <h1 className="text-xl font-bold text-foreground">Trang này gặp lỗi</h1>
        <p className="max-w-md text-muted-foreground">Bạn thử tải lại trang. Nếu vẫn lỗi, hãy báo cho giáo viên hoặc quản trị viên.</p>
        <div className="flex gap-2">
          <Button onClick={() => window.location.reload()}>Tải lại</Button>
          <Button variant="outline" onClick={() => window.location.assign('/')}>Về trang chủ</Button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
