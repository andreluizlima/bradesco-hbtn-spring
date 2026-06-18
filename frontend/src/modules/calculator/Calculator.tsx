import { useState, useEffect, useRef } from 'react';
import { Chart, DoughnutController, ArcElement, Tooltip, Legend } from 'chart.js';
import { useUiStore } from '../../store/ui.store';
import api from '../../services/api';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import FormField, { Input } from '../../components/ui/FormField';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

function round(v: number, d=2) { return Math.round(v*10**d)/10**d; }

export default function Calculator() {
  const { addToast } = useUiStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<any>(null);
  const [p, setP] = useState({ fkg:'0.1', fcu:'120', hrs:'3', kw:'0.3', kwh:'0.85', mu:'100', px:'50' });
  const [res, setRes] = useState({ fc:12, ec:0.77, base:12.77, markup:12.77, suggested:25.54, margin:49 });

  useEffect(() => { compute(); }, [p]);

  function compute() {
    const fkg=parseFloat(p.fkg)||0, fcu=parseFloat(p.fcu)||0, hrs=parseFloat(p.hrs)||0, kw=parseFloat(p.kw)||0, kwh=parseFloat(p.kwh)||0, mu=parseFloat(p.mu)||0, px=parseFloat(p.px)||0;
    const fc=round(fkg*fcu), ec=round(hrs*kw*kwh), base=round(fc+ec), markup=round(base*(mu/100)), suggested=round(base+markup), margin=round(px>0?((px-base)/px)*100:0);
    setRes({fc,ec,base,markup,suggested,margin});
    updateChart(fc,ec,markup);
  }

  function updateChart(fc:number,ec:number,mk:number) {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d')!;
    if (chartRef.current) chartRef.current.destroy();
    chartRef.current = new Chart(ctx, { type:'doughnut', data:{ labels:['Filamento','Energia','Markup'], datasets:[{data:[Math.max(fc,.001),Math.max(ec,.001),Math.max(mk,.001)], backgroundColor:['#3b82f6','#10b981','#f59e0b'], borderWidth:0 }] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'bottom', labels:{ padding:10, usePointStyle:true, font:{ size:12 } } } } } });
  }

  async function saveCalc() {
    try {
      await api.post('/cost-calculator/save', { filamentUsedKg:parseFloat(p.fkg), unitCostPerKg:parseFloat(p.fcu), printTimeHours:parseFloat(p.hrs), printerPowerKw:parseFloat(p.kw), electricityRateKwh:parseFloat(p.kwh), markupPercentage:parseFloat(p.mu), salePrice:parseFloat(p.px) });
      addToast('Cálculo salvo');
    } catch { addToast('Erro ao salvar','error'); }
  }

  const row = (l:string,v:string,color?:string) => (
    <div style={{ display:'flex', justifyContent:'space-between', padding:'5px 0', fontSize:13 }}>
      <span style={{ color:'#6b7280' }}>{l}</span><span style={{ fontWeight:500, color:color }}>{v}</span>
    </div>
  );

  const fi = (k:string)=>(e:any)=>setP(prev=>({...prev,[k]:e.target.value}));

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <PageHeader title="Calculadora de Custos"/>
      <div style={{ flex:1, overflowY:'auto', padding:20, minHeight:0 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <div>
            <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:10, padding:20, marginBottom:16 }}>
              <div style={{ fontWeight:600, marginBottom:14 }}>Parâmetros de impressão</div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                <FormField label="Filamento usado (kg)"><Input type="number" value={p.fkg} onChange={fi('fkg')} step="0.01" min="0"/></FormField>
                <FormField label="Custo filamento (R$/kg)"><Input type="number" value={p.fcu} onChange={fi('fcu')} step="5" min="0"/></FormField>
                <FormField label="Tempo impressão (h)"><Input type="number" value={p.hrs} onChange={fi('hrs')} step="0.5" min="0"/></FormField>
                <FormField label="Potência impressora (kW)"><Input type="number" value={p.kw} onChange={fi('kw')} step="0.05" min="0"/></FormField>
                <FormField label="Tarifa energia (R$/kWh)"><Input type="number" value={p.kwh} onChange={fi('kwh')} step="0.01" min="0"/></FormField>
                <FormField label="Markup (%)"><Input type="number" value={p.mu} onChange={fi('mu')} step="5" min="0"/></FormField>
              </div>
            </div>
            <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:10, padding:20 }}>
              <div style={{ fontWeight:600, marginBottom:14 }}>Preço de venda</div>
              <FormField label="Preço praticado (R$)"><Input type="number" value={p.px} onChange={fi('px')} step="1" min="0"/></FormField>
              <div style={{ marginTop:10 }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:5 }}>
                  <span style={{ color:'#6b7280' }}>Margem sobre preço</span>
                  <span style={{ fontWeight:600, color:res.margin>0?'#059669':'#dc2626' }}>{res.margin.toFixed(1)}%</span>
                </div>
                <div style={{ height:6, background:'#f3f4f6', borderRadius:3, overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${Math.max(0,Math.min(100,res.margin))}%`, background:res.margin>30?'#10b981':res.margin>10?'#f59e0b':'#ef4444', transition:'width .3s', borderRadius:3 }}/>
                </div>
              </div>
            </div>
          </div>
          <div>
            <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:10, padding:20, marginBottom:16 }}>
              <div style={{ fontWeight:600, marginBottom:14 }}>Composição de custos</div>
              <div style={{ position:'relative', height:200 }}>
                <canvas ref={canvasRef} role="img" aria-label="Composição de custos"/>
              </div>
            </div>
            <div style={{ background:'#f9fafb', border:'1px solid #e5e7eb', borderRadius:10, padding:16 }}>
              {row('Custo filamento', `R$ ${res.fc.toFixed(2)}`)}
              {row('Custo energia', `R$ ${res.ec.toFixed(2)}`)}
              {row('Custo base', `R$ ${res.base.toFixed(2)}`)}
              {row(`Markup (${p.mu}%)`, `R$ ${res.markup.toFixed(2)}`)}
              <div style={{ borderTop:'1px solid #e5e7eb', marginTop:6, paddingTop:8 }}>
                {row('Preço mínimo sugerido', `R$ ${res.suggested.toFixed(2)}`)}
                {row('Margem bruta', `${res.margin.toFixed(1)}%`, res.margin>0?'#059669':'#dc2626')}
              </div>
              <Button variant="primary" style={{ width:'100%', justifyContent:'center', marginTop:14 }} onClick={saveCalc}>💾 Salvar cálculo</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
