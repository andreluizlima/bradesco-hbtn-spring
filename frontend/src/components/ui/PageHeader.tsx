import { ReactNode } from 'react';
interface Props { title:string; actions?:ReactNode; }
export default function PageHeader({ title, actions }: Props) {
  return (
    <div style={{ padding:'14px 20px', background:'#fff', borderBottom:'1px solid #e5e7eb', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
      <h2 style={{ margin:0, fontSize:16, fontWeight:600 }}>{title}</h2>
      {actions && <div style={{ display:'flex', gap:8 }}>{actions}</div>}
    </div>
  );
}
