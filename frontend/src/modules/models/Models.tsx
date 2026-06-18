import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { useUiStore } from '../../store/ui.store';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import FormField, { Input, Select, Textarea } from '../../components/ui/FormField';
import type { Model3D } from '../../types';

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899'];

export default function Models() {
  const qc = useQueryClient();
  const { addToast } = useUiStore();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name:'', description:'', fileType:'stl', filePathOrUrl:'', tags:'' });

  const { data: models=[], isLoading } = useQuery<Model3D[]>({
    queryKey: ['models', search],
    queryFn: () => api.get('/models', { params: search ? { search } : {} }).then(r=>r.data),
  });

  const create = useMutation({
    mutationFn: (d:any) => api.post('/models', d).then(r=>r.data),
    onSuccess: () => { qc.invalidateQueries({queryKey:['models']}); setOpen(false); addToast('Modelo salvo'); },
    onError: () => addToast('Erro ao salvar','error'),
  });

  const remove = useMutation({
    mutationFn: (id:number) => api.delete(`/models/${id}`),
    onSuccess: () => { qc.invalidateQueries({queryKey:['models']}); addToast('Modelo removido'); },
  });

  function handleSubmit() {
    create.mutate({ ...form, tags: form.tags.split(',').map(t=>t.trim()).filter(Boolean) });
  }

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <PageHeader title="Modelos 3D" actions={<>
        <input placeholder="Buscar..." value={search} onChange={e=>setSearch(e.target.value)} style={{ padding:'6px 10px', border:'1px solid #d1d5db', borderRadius:6, fontSize:13, width:200 }}/>
        <Button variant="primary" size="sm" onClick={()=>setOpen(true)}>+ Novo</Button>
      </>}/>
      <div style={{ flex:1, overflowY:'auto', padding:20, minHeight:0 }}>
        {isLoading ? <div style={{ padding:40, textAlign:'center', color:'#9ca3af' }}>Carregando...</div> : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))', gap:16 }}>
            {models.map((m,i)=>(
              <div key={m.id} style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:10, overflow:'hidden' }}>
                <div style={{ height:90, background:`${COLORS[i%COLORS.length]}18`, display:'flex', alignItems:'center', justifyContent:'center', position:'relative' }}>
                  <span style={{ fontSize:36, opacity:.5 }}>🗂️</span>
                  <span style={{ position:'absolute', top:8, right:8, background:'#f3f4f6', borderRadius:12, padding:'2px 8px', fontSize:10, fontWeight:500 }}>{m.files?.[0]?.fileType?.toUpperCase()??'N/A'}</span>
                </div>
                <div style={{ padding:'10px 12px' }}>
                  <div style={{ fontWeight:600, fontSize:13, marginBottom:3 }}>{m.name}</div>
                  <div style={{ fontSize:11, color:'#6b7280', marginBottom:8, lineHeight:1.4 }}>{m.description||'—'}</div>
                  <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:8 }}>
                    {(m.tags||[]).map(t=><span key={t} style={{ background:'#f3f4f6', borderRadius:12, padding:'2px 7px', fontSize:10, color:'#374151' }}>{t}</span>)}
                  </div>
                  <div style={{ display:'flex', justifyContent:'flex-end' }}>
                    <Button variant="danger" size="sm" onClick={()=>remove.mutate(m.id)}>🗑</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Modal open={open} onClose={()=>setOpen(false)} title="Novo Modelo 3D">
        <FormField label="Nome *"><Input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Ex: Vaso Geométrico"/></FormField>
        <FormField label="Descrição"><Textarea value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} rows={2}/></FormField>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          <FormField label="Tipo"><Select value={form.fileType} onChange={e=>setForm(p=>({...p,fileType:e.target.value}))}><option value="stl">STL</option><option value="obj">OBJ</option><option value="link">Link externo</option></Select></FormField>
          <FormField label="Tags (vírgula)"><Input value={form.tags} onChange={e=>setForm(p=>({...p,tags:e.target.value}))} placeholder="vaso, decoração"/></FormField>
        </div>
        <FormField label="Caminho / URL"><Input value={form.filePathOrUrl} onChange={e=>setForm(p=>({...p,filePathOrUrl:e.target.value}))} placeholder="modelos/arquivo.stl"/></FormField>
        <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:16 }}>
          <Button onClick={()=>setOpen(false)}>Cancelar</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={create.isPending}>Salvar</Button>
        </div>
      </Modal>
    </div>
  );
}
