import { Component, ReactNode } from 'react';

interface Props { children: ReactNode; }
interface State { hasError: boolean; error: string; }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="glass-card p-8 text-center m-8">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-red-400 mb-2">Something went wrong</h2>
          <p className="text-slate-400 mb-4">{this.state.error}</p>
          <button className="btn-primary" onClick={() => this.setState({ hasError: false, error: '' })}>
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
