import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center px-4 sm:px-6">
          <div className="max-w-lg w-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-kicker)] mb-3">
              ZSFilm Production
            </p>
            <h1 className="font-editorial text-2xl font-bold tracking-tight mb-4">
              Something interrupted this view.
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">
              Please reload the page or return to the homepage to continue browsing.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="min-h-[46px] px-6 py-3 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-hover)] transition-colors"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
