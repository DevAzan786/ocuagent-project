import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (import.meta.env.DEV) console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-xl w-full bg-white border border-rose-200 rounded-xl p-6 shadow-md space-y-4">
            <div className="flex items-center space-x-3 text-rose-600">
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">error</span>
              <h2 className="text-lg font-bold">Something went wrong</h2>
            </div>
            <p className="text-sm text-slate-700">
              The clinical workspace could not load this view. Reload the page to try again.
            </p>
            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold shadow-xs hover:bg-[#004f49]"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-200"
              >
                Return to Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
