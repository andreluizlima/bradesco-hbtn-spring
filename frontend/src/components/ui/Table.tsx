import { ReactNode } from 'react';
interface Props { headers:string[]; children:ReactNode; emptyMessage?:string; }
export default function Table({ headers, children, emptyMessage }: Props) {
  return (
    <div style={{ overflowX:'auto' }}>
      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
        <thead>
          <tr>{headers.map(h=>(
            <th key={h} style={{ textAlign:'left', padding:'7px 12px', fontSize:11, fontWeight:600, color:'#6b7280', borderBottom:'1px solid #e5e7eb', textTransform:'uppercase', letterSpacing:'.04em', whiteSpace:'nowrap' }}>{h}</th>
          ))}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Tr({ children, onClick }: { children:ReactNode; onClick?:()=>void }) {
  return <tr onClick={onClick} style={{ cursor:onClick?'pointer':undefined }} onMouseEnter={e=>{ if(e.currentTarget) (e.currentTarget as HTMLElement).style.background='#f9fafb'; }} onMouseLeave={e=>{ if(e.currentTarget) (e.currentTarget as HTMLElement).style.background=''; }}>{children}</tr>;
}

export function Td({ children, style }: { children?:ReactNode; style?:React.CSSProperties }) {
  return <td style={{ padding:'9px 12px', borderBottom:'1px solid #f3f4f6', verticalAlign:'middle', ...style }}>{children}</td>;
}
