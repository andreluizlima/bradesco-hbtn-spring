import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { useUiStore } from '../../store/ui.store';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Table, { Tr, Td } from '../../components/ui/Table';
import FormField, { Input, Select } from '../../components/ui/FormField';
import type { PrintProfile, Model3D, Filament } from '../../types';

export default function Profiles() {
  const qc = useQueryClient(); const { addToast } = useUiStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name:'', modelId:'', filamentId:'', layerHeightMm:'0.2', nozzleTempC:'200', bedTempC:'60', speedMms:'60', infillPercent:'20', support:'none', adhesion:'skirt', estimatedTimeHours:'2' });
  const { data:profiles=[], isLoading } = useQuery<PrintProfile[]>({ queryKey:['profiles'], queryFn:()=>api.get('/profiles').then(r=>r.data) });
  const { data:models=[] } = useQuery<Model3D[]>({ queryKey:['models'], queryFn:()=>api.get('/models').then(r=>r.data) });
  const { data:filaments=[] } = useQuery<Filament[]>({ queryKey:['filaments'], queryFn:()=>api.get('/filaments').then(r=>r.data) });
  const create = useMutation({ mutationFn:(d:any)=>api.post('/profiles',d).then(r=>r.data), onSuccess:()=>{qc.invalidateQueries({queryKey:['profiles']});setOpen(false);addToast('Perfil salvo');} });
  const remove = useMutation({ mutationFn:(id:number)=>api.delete(`/profiles/${id}`), onSuccess:()=>{qc.invalidateQueries({queryKey:['profiles']});addToast('Perfil removido');} });
  function handleSubmit() {
    const { layerHeightMm, nozzleTempC, bedTempC, speedMms, infillPercent, support, adhesion, ...rest } = form;
    create.mutate({ ...rest, modelId:rest.modelId||undefined, filamentId:rest.filamentId||undefined, estimatedTimeHours:parseFloat(rest.estimatedTimeHours), slicerConfig:{ layerHeightMm:parseFloat(layerHeightMm), nozzleTempC:parseInt(nozzleTempC), bedTempC:parseInt(bedTempC), speedMms:parseInt(speedMms), infillPercent:parseInt(infillPercent), support, adhesion } });
  }
  const f = (k:string)=>(e:any)=>setForm(p=>({...p,[k]:e.target.value}));
  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <PageHeader title="Perfis de Impressão" actions={<Button variant="primary" size="sm" onClick={()=>setOpen(true)}>+ Novo</Button>}/>
      <div style={{ flex:1, overflowY:'auto', padding:20, minHeight:0 }}>
        <div style={{ background:'#fff', borderRadius:10, border:'1px solid #e5e7eb' }}>
          {isLoading ? <div style={{ padding:40, textAlign:'center', color:'#9ca3af' }}>Carregando...</div> : (
            <Table headers={['Nome','Modelo','Filamento','Camada','Temp.','Infill','Tempo','']}>
              {profiles.map(p=>(
                <Tr key={p.id}>
                  <Td style={{ fontWeight:600 }}>{p.name}</Td>
                  <Td style={{ fontSize:12, color:'#6b7280' }}>{p.model?.name??'—'}</Td>
                  <Td>{p.filament?<span style={{ display:'inline-flex', alignItems:'center', gap:5 }}><span style={{ width:9, height:9, borderRadius:'50%', background:p.filament.colorHex??'#888', display:'inline-block' }}></span>{p.filament.materialType} {p.filament.color}</span>:'—'}</Td>
                  <Td>{p.slicerConfig?.layerHeightMm??'—'}mm</Td>
                  <Td>{p.slicerConfig?.nozzleTempC??'—'}°C</Td>
                  <Td>{p.slicerConfig?.infillPercent??'—'}%</Td>
                  <Td>{p.estimatedTimeHours}h</Td>
                  <Td><Button variant="danger" size="sm" onClick={()=>remove.mutate(p.id)}>🗑</Button></Td>
                </Tr>
              ))}
            </Table>
          )}
        </div>
      </div>
      <Modal open={open} onClose={()=>setOpen(false)} title="Novo Perfil de Impressão" width={520}>
        <FormField label="Nome *"><Input value={form.name} onChange={f('name')} placeholder="Ex: PLA_0.2_Rapido"/></FormField>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          <FormField label="Modelo vinculado"><Select value={form.modelId} onChange={f('modelId')}><option value="">— Nenhum —</option>{models.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</Select></FormField>
          <FormField label="Filamento"><Select value={form.filamentId} onChange={f('filamentId')}><option value="">— Nenhum —</option>{filaments.map(fl=><option key={fl.id} value={fl.id}>{fl.materialType} {fl.color}</option>)}</Select></FormField>
          <FormField label="Altura camada (mm)"><Input type="number" value={form.layerHeightMm} onChange={f('layerHeightMm')} step="0.05" min="0.05" max="0.4"/></FormField>
          <FormField label="Temp. bico (°C)"><Input type="number" value={form.nozzleTempC} onChange={f('nozzleTempC')} step="5"/></FormField>
          <FormField label="Temp. mesa (°C)"><Input type="number" value={form.bedTempC} onChange={f('bedTempC')} step="5"/></FormField>
          <FormField label="Velocidade (mm/s)"><Input type="number" value={form.speedMms} onChange={f('speedMms')} step="5"/></FormField>
          <FormField label="Infill (%)"><Input type="number" value={form.infillPercent} onChange={f('infillPercent')} min="0" max="100" step="5"/></FormField>
          <FormField label="Tempo estimado (h)"><Input type="number" value={form.estimatedTimeHours} onChange={f('estimatedTimeHours')} step="0.5"/></FormField>
          <FormField label="Suporte"><Select value={form.support} onChange={f('support')}><option value="none">Sem suporte</option><option value="normal">Normal</option><option value="tree">Árvore</option></Select></FormField>
          <FormField label="Aderência"><Select value={form.adhesion} onChange={f('adhesion')}><option value="none">Nenhuma</option><option value="skirt">Skirt</option><option value="brim">Brim</option><option value="raft">Raft</option></Select></FormField>
        </div>
        <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:16 }}>
          <Button onClick={()=>setOpen(false)}>Cancelar</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={create.isPending}>Salvar</Button>
        </div>
      </Modal>
    </div>
  );
}
