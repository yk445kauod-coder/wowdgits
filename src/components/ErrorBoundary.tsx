import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  error: Error | null;
}

/** A broken widget should cost one screen, not the whole site. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('wowdgits crashed a route', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="detail shell nf" role="alert">
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          Something broke
        </p>
        <h1 className="fam-hero-title">This route stopped</h1>
        <p className="lede">
          The rest of the library still works. Reload, or go back to the gallery — the widget you were
          looking at is untouched.
        </p>
        <pre className="nf-trace">{error.message}</pre>
        <div className="fam-hero-actions">
          <button type="button" className="btn btn-lime" onClick={() => window.location.reload()}>
            Reload
          </button>
          <a className="btn btn-ghost" href="#/" onClick={() => this.setState({ error: null })}>
            All widgets
          </a>
        </div>
      </div>
    );
  }
}
