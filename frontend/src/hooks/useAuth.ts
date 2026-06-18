import { useState } from 'react';
import api from '../services/api';

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function login(email: string, password: string) {
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      return data;
    } catch (e: any) {
      setError(e.response?.data?.error?.message ?? 'Erro ao autenticar');
      throw e;
    } finally { setLoading(false); }
  }

  function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  }

  function isAuthenticated() { return !!localStorage.getItem('accessToken'); }

  return { login, logout, isAuthenticated, loading, error };
}
