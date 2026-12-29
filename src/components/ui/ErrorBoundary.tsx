import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { GlassButton } from './GlassButton';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-canvas p-4 text-ink">
          <GlassCard variant="reading" padding="lg" className="max-w-md space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-bg text-danger">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-heading">কিছু একটা সমস্যা হয়েছে</h1>
            <p className="text-sm text-ink-muted">
              অপ্রত্যাশিত ত্রুটির কারণে পৃষ্ঠাটি লোড করা যায়নি। অনুগ্রহ করে পুনরায় লোড করুন।
            </p>
            {this.state.message ? (
              <p className="rounded-xl bg-surface-elevated px-3 py-2 font-mono text-xs text-ink-muted break-words">
                {this.state.message}
              </p>
            ) : null}
            <GlassButton
              variant="primary"
              onClick={() => window.location.reload()}
              leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
            >
              পুনরায় লোড করুন
            </GlassButton>
          </GlassCard>
        </div>
      );
    }

    return this.props.children;
  }
}
