import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[ErrorBoundary]", error, info);
  }

  reset = () => {
    this.setState({ error: null });
  };

  override render() {
    if (this.state.error) {
      return (
        <div className="grid min-h-screen place-items-center bg-bg px-6 text-text">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 text-center shadow-lg">
            <div className="mb-3 text-4xl" aria-hidden>
              💔
            </div>
            <h1 className="mb-2 text-lg font-black">Что-то пошло не так</h1>
            <p className="mb-5 text-sm text-text-sub">
              {this.state.error.message || "Неизвестная ошибка"}
            </p>
            <button
              type="button"
              onClick={this.reset}
              className="w-full rounded-xl bg-btn-gradient px-4 py-3 text-sm font-extrabold text-white"
            >
              Попробовать снова
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
