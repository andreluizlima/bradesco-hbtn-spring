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
import FormField, { Input, Select } from '../../components/ui/FormField';
import type { Filament } from '../../types';

const MATERIALS = ['PLA','ABS','PETG','TPU','NYLON','OUTRO'];

export default function Filaments() {
  const qc = useQueryClient();
  const { addToast } = useUiStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ brand:'', materialType:'PLA', color:'', colorHex:'#3b82f6', quantityKg:'1', unitCostPerKg:'120' });

  const { data: filaments = [], isLoading } = useQuery<Filament[]>({
    queryKey: ['filaments'],
    queryFn: () => api.get('/filaments').then(r => r.data),
  });

  const create = useMutation({
    mutationFn: (d: any) => api.post('/filaments', d).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['filaments'] }); setOpen(false); addToast('Filamento cadastrado'); },
    onError: () => addToast('Erro ao salvar filamento', 'error'),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/filaments/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['filaments'] }); addToast('Filamento removido'); },
  });

  const low = filaments.filter(f => Number(f.quantityKg) < 1);

  function handleSubmit() {
    create.mutate({ ...form, quantityKg: parseFloat(form.quantityKg), unitCostPerKg: parseFloat(form.unitCostPerKg) });
  }

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <PageHeader title="Filamentos" actions={<>
        <Button size="sm" onClick={() => exportToCsv('filamentos.csv', filaments, ['materialType','brand','color','quantityKg','unitCostPerKg'])}>⬇ CSV</Button>
        <Button variant="primary" size="sm" onClick={() => setOpen(true)}>+ Novo</Button>
      </>} />
      <div style={{ flex:1, overflowY:'auto', padding:20, minHeight:0 }}>
        {low.length > 0 && (
          <div style={{ background:'#fef3c7', border:'1px solid #fde68a', borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:13, color:'#92400e' }}>
            ⚠️ {low.length} filamento(s) com estoque crítico: {low.map(f => `${f.materialType} ${f.color}`).join(', ')}
          </div>
        )}
        <div style={{ background:'#fff', borderRadius:10, border:'1px solid #e5e7eb' }}>
          {isLoading ? (
            <div style={{ padding:40, textAlign:'center', color:'#9ca3af' }}>Carregando...</div>
          ) : (
            <Table headers={['Material','Marca','Cor','Estoque (kg)','Custo/kg','Valor total','Status','']}>
              {filaments.map(f => {
                const qty = Number(f.quantityKg);
                const status = qty < 1 ? 'red' : qty < 1.5 ? 'yellow' : 'green';
                const label  = qty < 1 ? 'Crítico' : qty < 1.5 ? 'Baixo' : 'OK';
                return (
                  <Tr key={f.id}>
                    <Td><Badge color="blue">{f.materialType}</Badge></Td>
                    <Td>{f.brand || '—'}</Td>
                    <Td>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:6 }}>
                        <span style={{ width:10, height:10, borderRadius:'50%', background:f.colorHex ?? '#888', display:'inline-block' }} />
                        {f.color}
                      </span>
                    </Td>
                    <Td style={{ fontWeight:600 }}>{qty.toFixed(2)}</Td>
                    <Td>R$ {Number(f.unitCostPerKg).toFixed(2)}</Td>
                    <Td>R$ {(qty * Number(f.unitCostPerKg)).toFixed(2)}</Td>
                    <Td><Badge color={status}>{label}</Badge></Td>
                    <Td><Button variant="danger" size="sm" onClick={() => remove.mutate(f.id)}>🗑</Button></Td>
                  </Tr>
                );
              })}
            </Table>
          )}
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Novo Filamento">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          <FormField label="Material *">
            <Select value={form.materialType} onChange={e => setForm(p => ({ ...p, materialType: e.target.value }))}>
              {MATERIALS.map(m => <option key={m}>{m}</option>)}
            </Select>
          </FormField>
          <FormField label="Marca"><Input value={form.brand} onChange={e => setForm(p => ({ ...p, brand: e.target.value }))} placeholder="Ex: Polymaker" /></FormField>
          <FormField label="Cor (nome) *"><Input value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} placeholder="Ex: Branco" /></FormField>
          <FormField label="Cor (hex)"><Input type="color" value={form.colorHex} onChange={e => setForm(p => ({ ...p, colorHex: e.target.value }))} style={{ height:36, padding:3 }} /></FormField>
          <FormField label="Quantidade (kg) *"><Input type="number" value={form.quantityKg} onChange={e => setForm(p => ({ ...p, quantityKg: e.target.value }))} min="0" step="0.1" /></FormField>
          <FormField label="Custo por kg (R$) *"><Input type="number" value={form.unitCostPerKg} onChange={e => setForm(p => ({ ...p, unitCostPerKg: e.target.value }))} min="0" step="5" /></FormField>
        </div>
        <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:16 }}>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={create.isPending}>Salvar</Button>
        </div>
      </Modal>
    </div>
  );
}
