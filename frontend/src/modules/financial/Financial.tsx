import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { useUiStore } from '../../store/ui.store';
import { exportToCsv } from '../../utils/export';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Table, { Tr, Td } from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import FormField, { Input, Select, Textarea } from '../../components/ui/FormField';
import type { FinancialTransaction } from '../../types';

const CATS = ['Venda','Filamento','Energia','Manutenção','Embalagem','Outros'];

export default function Financial() {
  const qc = useQueryClient(); const { addToast } = useUiStore();
  const [open, setOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [form, setForm] = useState({ type:'income', amount:'', category:'Venda', description:'', date:new Date().toISOString().split('T')[0] });
  const { data:txs=[], isLoading } = useQuery<FinancialTransaction[]>({
    queryKey:['transactions', typeFilter, catFilter],
    queryFn:()=>api.get('/financial',{params:{...(typeFilter?{type:typeFilter}:{}), ...(catFilter?{category:catFilter}:{})}}).then(r=>r.data),
  });
  const { data:summary } = useQuery({ queryKey:['financial-summary'], queryFn:()=>api.get('/financial/summary').then(r=>r.data) });
  const create = useMutation({ mutationFn:(d:any)=>api.post('/financial',d).then(r=>r.data), onSuccess:()=>{qc.invalidateQueries({queryKey:['transactions']});qc.invalidateQueries({queryKey:['financial-summary']});setOpen(false);addToast('Lançamento registrado');} });
  const remove = useMutation({ mutationFn:(id:number)=>api.delete(`/financial/${id}`), onSuccess:()=>{qc.invalidateQueries({queryKey:['transactions']});qc.invalidateQueries({queryKey:['financial-summary']});addToast('Lançamento removido');} });
  const f = (k:string)=>(e:any)=>setForm(p=>({...p,[k]:e.target.value}));
  const inc = Number(summary?.income??0), exp = Number(summary?.expenses??0);
  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <PageHeader title="Controle Financeiro" actions={<>
        <Button size="sm" onClick={()=>exportToCsv('financeiro.csv', txs, ['date','type','category','description','amount'])}>⬇ CSV</Button>
        <Button variant="primary" size="sm" onClick={()=>setOpen(true)}>+ Lançamento</Button>
      </>}/>
      <div style={{ flex:1, overflowY:'auto', padding:20, minHeight:0 }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:12, marginBottom:20 }}>
          {[['Receitas', `R$ ${inc.toFixed(2)}`, '#059669'],['Despesas', `R$ ${exp.toFixed(2)}`, '#dc2626'],['Saldo líquido', `R$ ${(inc-exp).toFixed(2)}`, inc-exp>=0?'#059669':'#dc2626']].map(([l,v,c])=>(
            <div key={l} style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:8, padding:'12px 16px' }}>
              <div style={{ fontSize:11, color:'#6b7280', marginBottom:3 }}>{l}</div>
              <div style={{ fontSize:20, fontWeight:700, color:c as string }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ background:'#fff', borderRadius:10, border:'1px solid #e5e7eb' }}>
          <div style={{ padding:'12px 16px', borderBottom:'1px solid #e5e7eb', display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
            {[['','Todos'],['income','Receitas'],['expense','Despesas']].map(([v,l])=>(
              <button key={v} onClick={()=>setTypeFilter(v)} style={{ padding:'5px 14px', borderRadius:20, border:'1px solid', borderColor:typeFilter===v?'#2563eb':'#d1d5db', background:typeFilter===v?'#eff6ff':'transparent', color:typeFilter===v?'#2563eb':'#374151', cursor:'pointer', fontSize:12 }}>{l}</button>
            ))}
            <Select value={catFilter} onChange={e=>setCatFilter(e.target.value)} style={{ width:160 }}><option value="">Todas categorias</option>{CATS.map(c=><option key={c}>{c}</option>)}</Select>
          </div>
          {isLoading ? <div style={{ padding:40, textAlign:'center', color:'#9ca3af' }}>Carregando...</div> : (
            <Table headers={['Data','Descrição','Categoria','Tipo','Valor','']}>
              {txs.map(t=>(
                <Tr key={t.id}>
                  <Td style={{ fontSize:12, color:'#6b7280', whiteSpace:'nowrap' }}>{t.date}</Td>
                  <Td>{t.description||'—'}</Td>
                  <Td><Badge color="gray">{t.category}</Badge></Td>
                  <Td><Badge color={t.type==='income'?'green':'red'}>{t.type==='income'?'Receita':'Despesa'}</Badge></Td>
                  <Td style={{ fontWeight:600, color:t.type==='income'?'#059669':'#dc2626', whiteSpace:'nowrap' }}>{t.type==='income'?'+':'-'}R$ {Number(t.amount).toFixed(2)}</Td>
                  <Td><Button variant="danger" size="sm" onClick={()=>remove.mutate(t.id)}>🗑</Button></Td>
                </Tr>
              ))}
            </Table>
          )}
        </div>
      </div>
      <Modal open={open} onClose={()=>setOpen(false)} title="Novo Lançamento Financeiro">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          <FormField label="Tipo *"><Select value={form.type} onChange={f('type')}><option value="income">Receita</option><option value="expense">Despesa</option></Select></FormField>
          <FormField label="Valor (R$) *"><Input type="number" value={form.amount} onChange={f('amount')} step="0.01" min="0" placeholder="0.00"/></FormField>
          <FormField label="Categoria"><Select value={form.category} onChange={f('category')}>{CATS.map(c=><option key={c}>{c}</option>)}</Select></FormField>
          <FormField label="Data"><Input type="date" value={form.date} onChange={f('date')}/></FormField>
        </div>
        <FormField label="Descrição"><Textarea value={form.description} onChange={f('description')} rows={2}/></FormField>
        <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:16 }}>
          <Button onClick={()=>setOpen(false)}>Cancelar</Button>
          <Button variant="primary" onClick={()=>create.mutate({...form,amount:parseFloat(form.amount)})} disabled={create.isPending}>Registrar</Button>
        </div>
      </Modal>
    </div>
  );
}
