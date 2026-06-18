import { useQuery } from '@tanstack/react-query';
import { useRef, useEffect } from 'react';
import { Chart, DoughnutController, ArcElement, Tooltip, Legend } from 'chart.js';
import api from '../../services/api';
import PageHeader from '../../components/ui/PageHeader';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

export default function Reports() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef  = useRef<any>(null);
  const { data:summary } = useQuery({ queryKey:['reports-summary'], queryFn:()=>api.get('/reports/summary').then(r=>r.data) });
  const { data:dre=[] } = useQuery<any[]>({ queryKey:['dre'], queryFn:()=>api.get('/reports/dre').then(r=>r.data) });
  const { data:bycat=[] } = useQuery<any[]>({ queryKey:['exp-by-cat'], queryFn:()=>api.get('/reports/expenses-by-category').then(r=>r.data) });
  const { data:products=[] } = useQuery<any[]>({ queryKey:['product-margins'], queryFn:()=>api.get('/reports/product-margins').then(r=>r.data) });
  const { data:filaments=[] } = useQuery<any[]>({ queryKey:['filament-usage'], queryFn:()=>api.get('/reports/filament-usage').then(r=>r.data) });

  useEffect(()=>{
    if (!canvasRef.current || !bycat.length) return;
    if (chartRef.current) chartRef.current.destroy();
    const COLORS = ['#3b82f6','#ef4444','#10b981','#f59e0b','#8b5cf6','#ec4899'];
    chartRef.current = new Chart(canvasRef.current.getContext('2d')!,{ type:'doughnut', data:{ labels:bycat.map(r=>r.category), datasets:[{data:bycat.map(r=>Number(r.total)), backgroundColor:COLORS.slice(0,bycat.length), borderWidth:0}]}, options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{padding:8,usePointStyle:true,font:{size:11}}}}}});
  }, [bycat]);

  const inc=Number(summary?.totalRevenue??0), exp=Number(summary?.totalExpenses??0);
  const sr = (l:string,v:string,c?:string) => <div style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid #f3f4f6', fontSize:13 }}><span>{l}</span><span style={{ fontWeight:600, color:c }}>{v}</span></div>;

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <PageHeader title="Relatórios"/>
      <div style={{ flex:1, overflowY:'auto', padding:20, minHeight:0 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
          <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:10, padding:16 }}>
            <div style={{ fontWeight:600, fontSize:13, marginBottom:12 }}>DRE Simplificado</div>
            {sr('Receita bruta', `R$ ${inc.toFixed(2)}`, '#059669')}
            {sr('Total despesas', `R$ ${exp.toFixed(2)}`, '#dc2626')}
            <div style={{ height:1, background:'#e5e7eb', margin:'8px 0' }}/>
            <div style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', fontSize:14 }}><span style={{ fontWeight:600 }}>Lucro líquido</span><span style={{ fontWeight:700, fontSize:16, color:inc-exp>=0?'#059669':'#dc2626' }}>R$ {(inc-exp).toFixed(2)}</span></div>
            {sr('Margem líquida', `${inc>0?(((inc-exp)/inc)*100).toFixed(1):0}%`)}
            <div style={{ height:1, background:'#e5e7eb', margin:'8px 0' }}/>
            {sr('Modelos cadastrados', String(summary?.productCount??'—'))}
            {sr('Tipos de filamento', String(summary?.filamentCount??'—'))}
          </div>
          <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:10, padding:16 }}>
            <div style={{ fontWeight:600, fontSize:13, marginBottom:12 }}>Despesas por categoria</div>
            <div style={{ position:'relative', height:200 }}><canvas ref={canvasRef} role="img" aria-label="Despesas por categoria"/></div>
          </div>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:10, padding:16 }}>
            <div style={{ fontWeight:600, fontSize:13, marginBottom:12 }}>Produtos</div>
            {products.map((p:any)=>(
              <div key={p.id} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid #f3f4f6', fontSize:12 }}>
                <span>{p.name}</span>
                <div style={{ textAlign:'right' }}><div style={{ fontWeight:600 }}>R$ {Number(p.price).toFixed(2)}</div><div style={{ fontSize:10, color:'#9ca3af' }}>{p.status==='stock'?`Pot. R$ ${Number(p.stockValue).toFixed(2)}`:'Sob encomenda'}</div></div>
              </div>
            ))}
          </div>
          <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:10, padding:16 }}>
            <div style={{ fontWeight:600, fontSize:13, marginBottom:12 }}>Utilização de Filamentos</div>
            {filaments.map((f:any)=>{
              const pct=Math.min(100,(f.quantityKg/3)*100);
              return <div key={f.id} style={{ display:'flex', alignItems:'center', gap:8, padding:'6px 0', borderBottom:'1px solid #f3f4f6' }}>
                <span style={{ width:9, height:9, borderRadius:'50%', background:f.colorHex??'#888', display:'inline-block', flexShrink:0 }}/>
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:3 }}><span>{f.materialType} {f.color}</span><span>{Number(f.quantityKg).toFixed(2)}kg</span></div>
                  <div style={{ height:4, background:'#f3f4f6', borderRadius:3 }}><div style={{ height:'100%', width:`${pct}%`, background:pct<25?'#ef4444':pct<50?'#f59e0b':'#10b981', borderRadius:3 }}/></div>
                </div>
              </div>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
