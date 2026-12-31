import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D Scene Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#050608] px-6 text-center text-[#edeae4]">
          <p className="timecode text-xs uppercase tracking-[0.28em] text-[#f4a950]">
            WebGL Fallback Mode
          </p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-wide">
            CINEMA STUDIO VIEW
          </h2>
          <p className="mt-3 max-w-md text-sm text-[#a6aab4]">
            Your browser paused hardware 3D rendering. You can still browse every film,
            service, and contact detail below.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
