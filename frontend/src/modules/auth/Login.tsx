import { useState, FormEvent } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export default function Login() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Chamada direta sem o interceptor para evitar qualquer problema de unwrap
      const res = await axios.post(`${API_URL}/api/auth/login`, { email, password });
      const body = res.data;
      // Backend retorna { data: { accessToken, refreshToken, user }, meta: {...} }
      const tokens = body?.data ?? body;

      if (!tokens?.accessToken) {
        setError('Resposta inválida do servidor');
        return;
      }

      localStorage.setItem('accessToken',  tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken ?? '');

      // Full reload garante que todos os módulos leem o token correto
      window.location.href = '/dashboard';
    } catch (err: any) {
      const msg = err.response?.data?.error?.message
               ?? err.response?.data?.message
               ?? 'Email ou senha inválidos';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f9fafb' }}>
      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:12, padding:36, width:380, maxWidth:'90vw', boxShadow:'0 4px 24px rgba(0,0,0,.08)' }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ fontSize:40, marginBottom:8 }}>🖨️</div>
          <h1 style={{ margin:0, fontSize:22, fontWeight:700, color:'#111' }}>AMC3DPrint</h1>
          <p style={{ margin:'6px 0 0', fontSize:13, color:'#6b7280' }}>Manager v2.0 — Faça login para continuar</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom:14 }}>
            <label style={{ display:'block', fontSize:12, color:'#374151', fontWeight:500, marginBottom:5 }}>Email</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="admin@amc3d.com" required autoFocus
              style={{ width:'100%', padding:'9px 12px', border:'1px solid #d1d5db', borderRadius:7, fontSize:14, fontFamily:'inherit', boxSizing:'border-box' as any }}
            />
          </div>

          <div style={{ marginBottom:20 }}>
            <label style={{ display:'block', fontSize:12, color:'#374151', fontWeight:500, marginBottom:5 }}>Senha</label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" required
              style={{ width:'100%', padding:'9px 12px', border:'1px solid #d1d5db', borderRadius:7, fontSize:14, fontFamily:'inherit', boxSizing:'border-box' as any }}
            />
          </div>

          {error && (
            <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:7, padding:'9px 12px', marginBottom:16, fontSize:13, color:'#b91c1c' }}>
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit" disabled={loading}
            style={{ width:'100%', padding:'10px', background: loading ? '#93c5fd' : '#2563eb', color:'#fff', border:'none', borderRadius:7, fontSize:14, fontWeight:600, cursor: loading ? 'not-allowed' : 'pointer', fontFamily:'inherit' }}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p style={{ marginTop:20, textAlign:'center', fontSize:12, color:'#9ca3af' }}>
          Sem conta ainda?<br />
          <code style={{ fontSize:11, background:'#f3f4f6', padding:'2px 6px', borderRadius:4 }}>
            POST /api/auth/register
          </code>
        </p>
      </div>
    </div>
  );
}
