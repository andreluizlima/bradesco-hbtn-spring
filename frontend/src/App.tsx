import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppLayout      from './components/layout/AppLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import ErrorBoundary  from './components/ui/ErrorBoundary';
import Login          from './modules/auth/Login';
import Dashboard      from './modules/dashboard/Dashboard';
import Models         from './modules/models/Models';
import Filaments      from './modules/filaments/Filaments';
import Profiles       from './modules/profiles/Profiles';
import Catalog        from './modules/catalog/Catalog';
import Calculator     from './modules/calculator/Calculator';
import Financial      from './modules/financial/Financial';
import Reports        from './modules/reports/Reports';

const qc = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      // Don't throw on error — let components handle it
    },
  },
});

function Wrap({ children }: { children: React.ReactNode }) {
  return <ErrorBoundary>{children}</ErrorBoundary>;
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard"  element={<Wrap><Dashboard /></Wrap>} />
              <Route path="models"     element={<Wrap><Models /></Wrap>} />
              <Route path="filaments"  element={<Wrap><Filaments /></Wrap>} />
              <Route path="profiles"   element={<Wrap><Profiles /></Wrap>} />
              <Route path="catalog"    element={<Wrap><Catalog /></Wrap>} />
              <Route path="calculator" element={<Wrap><Calculator /></Wrap>} />
              <Route path="financial"  element={<Wrap><Financial /></Wrap>} />
              <Route path="reports"    element={<Wrap><Reports /></Wrap>} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
