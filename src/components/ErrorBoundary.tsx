import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * App-level error boundary. A thrown render error in any feature module (the
 * Three.js studios and canvas simulators are the likeliest culprits) would
 * otherwise blank the entire page; here it is caught and shown as a recoverable
 * panel instead.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('RF Lab crashed:', error, info.componentStack);
  }

  private handleReset = (): void => {
    this.setState({ error: null });
  };

  override render(): React.ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div
        role="alert"
        className="min-h-screen bg-base text-fg flex items-center justify-center p-6"
      >
        <div className="max-w-lg w-full bg-surface border border-line rounded-2xl p-8 shadow-2xl text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl bg-danger/10 border border-danger/30 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-danger-soft" />
          </div>
          <h1 className="text-xl font-bold text-fg-strong">Something went wrong</h1>
          <p className="text-sm text-fg-subtle leading-relaxed">
            A module failed to render. Your work is safe — nothing leaves your
            browser. You can try to recover without reloading the page.
          </p>
          <pre className="text-left text-[11px] font-mono text-danger-soft bg-base border border-line rounded-lg p-3 overflow-x-auto">
            {error.message}
          </pre>
          <button
            onClick={this.handleReset}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-strong text-primary-fg font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try again</span>
          </button>
        </div>
      </div>
    );
  }
}
