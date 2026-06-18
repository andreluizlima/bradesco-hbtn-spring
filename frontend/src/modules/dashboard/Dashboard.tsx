import { useQuery } from '@tanstack/react-query';
import { useRef, useEffect } from 'react';
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import api from '../../services/api';
import type { Filament, FinancialTransaction } from '../../types';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function Dashboard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef  = useRef<Chart | null>(null);

  const { data: summary, error: sumErr }    = useQuery({ queryKey: ['financial-summary'], queryFn: () => api.get('/financial/summary').then(r => r.data) });
  const { data: filaments = [] }            = useQuery<Filament[]>({ queryKey: ['filaments'], queryFn: () => api.get('/filaments').then(r => r.data) });
  const { data: txs = [] }                  = useQuery<FinancialTransaction[]>({ queryKey: ['transactions-dash'], queryFn: () => api.get('/financial').then(r => r.data) });
  const { data: rptSummary }                = useQuery({ queryKey: ['reports-summary'], queryFn: () => api.get('/reports/summary').then(r => r.data) });

  const inc = Number(summary?.income ?? 0);
  const exp = Number(summary?.expenses ?? 0);
  const low = filaments.filter(f => Number(f.quantityKg) < 1);

  useEffect(() => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    chartRef.current?.destroy();
    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
        datasets: [
          { label: 'Receitas', data: [180, 320, 250, 400, 280, Math.max(inc, 440)], backgroundColor: 'rgba(59,130,246,.8)', borderRadius: 4 },
          { label: 'Despesas', data: [90, 150, 180, 220, 160, Math.max(exp, 303)],  backgroundColor: 'rgba(239,68,68,.7)',  borderRadius: 4 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { ticks: { callback: (v: any) => 'R$' + v } },
        },
      },
    });
    return () => { chartRef.current?.destroy(); };
  }, [inc, exp]);

  if (sumErr) {
    return (
      <div style={{ padding: 32, color: '#dc2626' }}>
        <h3>Erro ao carregar dados do dashboard</h3>
        <pre style={{ fontSize: 12 }}>{String(sumErr)}</pre>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '14px 20px', background: '#fff', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Dashboard</h2>
        <span style={{ fontSize: 12, color: '#9ca3af' }}>
          {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
      </div>

      {/* Scrollable body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>

        {/* Alert */}
        {low.length > 0 && (
          <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#92400e' }}>
            ⚠️ Estoque crítico: {low.map(f => `${f.materialType} ${f.color} (${Number(f.quantityKg).toFixed(2)}kg)`).join(' · ')}
          </div>
        )}

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Receita total', value: `R$ ${inc.toFixed(2)}`,          color: '#059669' },
            { label: 'Despesas',      value: `R$ ${exp.toFixed(2)}`,          color: '#dc2626' },
            { label: 'Saldo',         value: `R$ ${(inc - exp).toFixed(2)}`,  color: inc - exp >= 0 ? '#059669' : '#dc2626' },
            { label: 'Produtos',      value: String(rptSummary?.productCount ?? '—'), color: '#374151' },
          ].map(k => (
            <div key={k.label} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '12px 14px' }}>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>{k.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: k.color }}>{k.value}</div>
            </div>
          ))}
        </div>

        {/* Two columns */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          {/* Filaments */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>Estoque de Filamentos</div>
            {filaments.length === 0
              ? <div style={{ fontSize: 12, color: '#9ca3af' }}>Nenhum filamento cadastrado</div>
              : filaments.map(f => {
                  const qty = Number(f.quantityKg);
                  const pct = Math.min(100, (qty / 3) * 100);
                  return (
                    <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: f.colorHex ?? '#888', display: 'inline-block', flexShrink: 0 }} />
                      <span style={{ flex: 1, fontSize: 12 }}>{f.materialType} {f.color}</span>
                      <span style={{ fontSize: 11, color: '#9ca3af', marginRight: 6 }}>{qty.toFixed(2)}kg</span>
                      <div style={{ width: 56, height: 4, background: '#f3f4f6', borderRadius: 3 }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: pct < 25 ? '#ef4444' : pct < 50 ? '#f59e0b' : '#10b981', borderRadius: 3 }} />
                      </div>
                    </div>
                  );
                })}
          </div>

          {/* Transactions */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>Últimas Transações</div>
            {txs.length === 0
              ? <div style={{ fontSize: 12, color: '#9ca3af' }}>Nenhuma transação registrada</div>
              : txs.slice(0, 6).map(t => (
                  <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #f3f4f6', fontSize: 12 }}>
                    <div>
                      <div>{t.description || '—'}</div>
                      <div style={{ fontSize: 11, color: '#9ca3af' }}>{t.date} · {t.category}</div>
                    </div>
                    <div style={{ fontWeight: 600, color: t.type === 'income' ? '#059669' : '#dc2626', flexShrink: 0, marginLeft: 10 }}>
                      {t.type === 'income' ? '+' : '-'}R$ {Number(t.amount).toFixed(2)}
                    </div>
                  </div>
                ))}
          </div>
        </div>

        {/* Chart */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontWeight: 600, fontSize: 13 }}>Receitas × Despesas — últimos 6 meses</span>
            <div style={{ display: 'flex', gap: 12, fontSize: 11, color: '#6b7280' }}>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#3b82f6', marginRight: 4 }} />Receitas</span>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#ef4444', marginRight: 4 }} />Despesas</span>
            </div>
          </div>
          <div style={{ position: 'relative', height: 200 }}>
            <canvas ref={canvasRef} />
          </div>
        </div>

      </div>
    </div>
  );
}
