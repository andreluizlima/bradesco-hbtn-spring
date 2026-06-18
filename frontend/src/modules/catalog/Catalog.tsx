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
import type { Product, PrintProfile } from '../../types';

export default function Catalog() {
  const qc = useQueryClient(); const { addToast } = useUiStore();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name:'', description:'', status:'stock', printProfileId:'', quantityAvailable:'0', price:'0' });
  const { data:products=[], isLoading } = useQuery<Product[]>({ queryKey:['products', search], queryFn:()=>api.get('/products',{params:search?{search}:{}}).then(r=>r.data) });
  const { data:profiles=[] } = useQuery<PrintProfile[]>({ queryKey:['profiles'], queryFn:()=>api.get('/profiles').then(r=>r.data) });
  const create = useMutation({ mutationFn:(d:any)=>api.post('/products',d).then(r=>r.data), onSuccess:()=>{qc.invalidateQueries({queryKey:['products']});setOpen(false);addToast('Produto adicionado');} });
  const remove = useMutation({ mutationFn:(id:number)=>api.delete(`/products/${id}`), onSuccess:()=>{qc.invalidateQueries({queryKey:['products']});addToast('Produto removido');} });
  const sell = useMutation({ mutationFn:(id:number)=>api.post(`/products/${id}/sell`).then(r=>r.data), onSuccess:(d:any)=>{qc.invalidateQueries({queryKey:['products']});qc.invalidateQueries({queryKey:['transactions']});addToast(`Venda R$ ${Number(d.product?.price??0).toFixed(2)} registrada`);} });
  function handleSubmit() { create.mutate({ ...form, printProfileId:form.printProfileId||undefined, quantityAvailable:parseInt(form.quantityAvailable), price:parseFloat(form.price) }); }
  const f = (k:string)=>(e:any)=>setForm(p=>({...p,[k]:e.target.value}));
  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <PageHeader title="Catálogo de Produtos" actions={<>
        <input placeholder="Buscar..." value={search} onChange={e=>setSearch(e.target.value)} style={{ padding:'6px 10px', border:'1px solid #d1d5db', borderRadius:6, fontSize:13, width:200 }}/>
        <Button size="sm" onClick={()=>exportToCsv('catalogo.csv', products, ['name','status','quantityAvailable','price'])}>⬇ CSV</Button>
        <Button variant="primary" size="sm" onClick={()=>setOpen(true)}>+ Novo</Button>
      </>}/>
      <div style={{ flex:1, overflowY:'auto', padding:20, minHeight:0 }}>
        <div style={{ background:'#fff', borderRadius:10, border:'1px solid #e5e7eb' }}>
          {isLoading ? <div style={{ padding:40, textAlign:'center', color:'#9ca3af' }}>Carregando...</div> : (
            <Table headers={['Produto','Status','Estoque','Preço','Perfil','Pot. receita','']}>
              {products.map(p=>(
                <Tr key={p.id}>
                  <Td><div style={{ fontWeight:600 }}>{p.name}</div><div style={{ fontSize:11, color:'#6b7280' }}>{p.description}</div></Td>
                  <Td><Badge color={p.status==='stock'?'green':'blue'}>{p.status==='stock'?'Em estoque':'Sob encomenda'}</Badge></Td>
                  <Td style={{ fontWeight:600 }}>{p.quantityAvailable}</Td>
                  <Td style={{ fontWeight:600 }}>R$ {Number(p.price).toFixed(2)}</Td>
                  <Td style={{ fontSize:12, color:'#6b7280' }}>{p.printProfile?.name??'—'}</Td>
                  <Td style={{ color:'#059669', fontSize:12 }}>R$ {(p.quantityAvailable*Number(p.price)).toFixed(2)}</Td>
                  <Td style={{ whiteSpace:'nowrap' }}>
                    <Button variant="success" size="sm" style={{ marginRight:4 }} onClick={()=>sell.mutate(p.id)}>💰 Vender</Button>
                    <Button variant="danger" size="sm" onClick={()=>remove.mutate(p.id)}>🗑</Button>
                  </Td>
                </Tr>
              ))}
            </Table>
          )}
        </div>
      </div>
      <Modal open={open} onClose={()=>setOpen(false)} title="Novo Produto">
        <FormField label="Nome *"><Input value={form.name} onChange={f('name')} placeholder="Ex: Vaso Decorativo"/></FormField>
        <FormField label="Descrição"><Textarea value={form.description} onChange={f('description')} rows={2}/></FormField>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          <FormField label="Status"><Select value={form.status} onChange={f('status')}><option value="stock">Em estoque</option><option value="made_to_order">Sob encomenda</option></Select></FormField>
          <FormField label="Perfil de impressão"><Select value={form.printProfileId} onChange={f('printProfileId')}><option value="">— Nenhum —</option>{profiles.map(pr=><option key={pr.id} value={pr.id}>{pr.name}</option>)}</Select></FormField>
          <FormField label="Quantidade disponível"><Input type="number" value={form.quantityAvailable} onChange={f('quantityAvailable')} min="0"/></FormField>
          <FormField label="Preço de venda (R$)"><Input type="number" value={form.price} onChange={f('price')} min="0" step="0.5"/></FormField>
        </div>
        <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:16 }}>
          <Button onClick={()=>setOpen(false)}>Cancelar</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={create.isPending}>Salvar</Button>
        </div>
      </Modal>
    </div>
  );
}
