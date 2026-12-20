import React from 'react';

interface State {
  hasError: boolean;
}

export class WebGLErrorBoundary extends React.Component<
  {
    children: React.ReactNode;
    fallback?: React.ReactNode;
  },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="w-full h-full flex items-center justify-center bg-[#14121B] text-[#F8F6FC] p-8">
            <div className="text-center max-w-sm">
              <p className="text-xs tracking-[0.26em] uppercase text-[#C7B8EA] mb-2">
                ORVEL 3D
              </p>
              <p className="font-display text-2xl">
                3D view is not available on this device.
              </p>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
