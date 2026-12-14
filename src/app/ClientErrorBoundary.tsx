import { Component, type ErrorInfo, type ReactNode } from "react";

type ClientErrorBoundaryProps = { children: ReactNode };
type ClientErrorBoundaryState = { error: Error | null };

export class ClientErrorBoundary extends Component<ClientErrorBoundaryProps, ClientErrorBoundaryState> {
  public state: ClientErrorBoundaryState = { error: null };

  public static getDerivedStateFromError(error: Error): ClientErrorBoundaryState {
    return { error };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled Zee Chat desktop error", { error, componentStack: info.componentStack });
  }

  private reload = () => window.location.reload();

  public render() {
    if (!this.state.error) return this.props.children;

    return <main className="application-error" role="alert"><section><p className="eyebrow">Zee Chat</p><h1>Something went wrong</h1><p>Reload the application to reconnect. If this keeps happening, contact support with the time of this error.</p><button className="primary-button" type="button" onClick={this.reload}>Reload application</button></section></main>;
  }
}
