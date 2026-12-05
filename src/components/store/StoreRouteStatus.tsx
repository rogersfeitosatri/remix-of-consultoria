import { Component, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '@/styles/store.css';

export function StoreRouteStatus({ failed = false }: { failed?: boolean }) {
  return <div className="rf-store">
    <main className="store-main store-container">
      <section className="store-message" role={failed ? 'alert' : 'status'}>
        <h1 className="mb-3 text-2xl font-medium">
          {failed ? 'Não foi possível abrir esta página da loja' : 'Carregando a loja…'}
        </h1>
        {failed && <>
          <p>Recarregue para tentar novamente. Não é necessário limpar os dados do navegador.</p>
          <button className="store-button" type="button" onClick={() => window.location.reload()}>Recarregar página</button>
          <Link className="store-text-button ml-4" to="/loja">Voltar à loja</Link>
        </>}
      </section>
    </main>
  </div>;
}

class StoreRouteErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <StoreRouteStatus failed /> : this.props.children; }
}

export function StoreRouteRecovery({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  return <StoreRouteErrorBoundary key={pathname + search}>{children}</StoreRouteErrorBoundary>;
}
