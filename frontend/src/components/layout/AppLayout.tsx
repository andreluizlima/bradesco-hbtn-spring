import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useUiStore } from '../../store/ui.store';

const nav = [
  { label: 'Dashboard',   path: 'dashboard',  icon: '📊' },
  { label: 'Modelos 3D',  path: 'models',     icon: '🗂️' },
  { label: 'Filamentos',  path: 'filaments',  icon: '🧵' },
  { label: 'Perfis',      path: 'profiles',   icon: '⚙️' },
  { label: 'Catálogo',    path: 'catalog',    icon: '📦' },
  { label: 'Calculadora', path: 'calculator', icon: '🧮' },
  { label: 'Financeiro',  path: 'financial',  icon: '💰' },
  { label: 'Relatórios',  path: 'reports',    icon: '📈' },
];

export default function AppLayout() {
  const { toasts, removeToast } = useUiStore();
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  }

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', fontFamily: 'system-ui, sans-serif', fontSize: 14, background: '#f9fafb' }}>

      {/* Sidebar */}
      <aside style={{ width: 210, flexShrink: 0, background: '#fff', borderRight: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: '#111' }}>🖨️ AMC3DPrint</div>
          <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Manager v2.0</div>
        </div>
        <nav style={{ flex: 1, overflowY: 'auto', paddingTop: 6 }}>
          {nav.map(n => (
            <NavLink
              key={n.path}
              to={'/' + n.path}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 16px', textDecoration: 'none', fontSize: 13,
                color: isActive ? '#2563eb' : '#374151',
                background: isActive ? '#eff6ff' : 'transparent',
                borderLeft: `3px solid ${isActive ? '#2563eb' : 'transparent'}`,
                fontWeight: isActive ? 600 : 400,
              })}
            >
              <span style={{ fontSize: 15 }}>{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div style={{ padding: '12px 16px', borderTop: '1px solid #e5e7eb' }}>
          <button
            onClick={logout}
            style={{ width: '100%', padding: '8px', background: 'transparent', border: '1px solid #e5e7eb', borderRadius: 6, cursor: 'pointer', fontSize: 12, color: '#6b7280', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            🚪 Sair
          </button>
        </div>
      </aside>

      {/* Page content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Outlet />
      </div>

      {/* Toasts */}
      <div style={{ position: 'fixed', bottom: 20, right: 20, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 9999 }}>
        {toasts.map(t => (
          <div
            key={t.id}
            onClick={() => removeToast(t.id)}
            style={{
              padding: '10px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13, maxWidth: 320,
              background: t.type === 'error' ? '#ef4444' : t.type === 'warning' ? '#f59e0b' : '#10b981',
              color: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,.2)',
            }}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
