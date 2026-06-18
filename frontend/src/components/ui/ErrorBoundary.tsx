import { Component, ReactNode } from 'react';

interface Props { children: ReactNode; }
interface State { error: Error | null; }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding:32, fontFamily:'monospace', background:'#fef2f2', minHeight:'100vh' }}>
          <h2 style={{ color:'#dc2626', marginBottom:12 }}>Erro na renderização</h2>
          <pre style={{ fontSize:12, whiteSpace:'pre-wrap', color:'#7f1d1d', background:'#fee2e2', padding:16, borderRadius:8 }}>
            {this.state.error.message}
            {'\n\n'}
            {this.state.error.stack}
          </pre>
          <button onClick={() => { this.setState({ error: null }); window.location.reload(); }}
            style={{ marginTop:16, padding:'8px 16px', background:'#dc2626', color:'#fff', border:'none', borderRadius:6, cursor:'pointer' }}>
            Recarregar página
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
