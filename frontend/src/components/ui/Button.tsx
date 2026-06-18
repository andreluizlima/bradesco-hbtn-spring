import { ReactNode, ButtonHTMLAttributes } from 'react';

type Variant = 'primary'|'secondary'|'danger'|'success';
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> { variant?:Variant; children:ReactNode; size?:'sm'|'md'; }

const variants: Record<Variant,string> = {
  primary:  'background:#2563eb;color:#fff;border-color:#2563eb',
  secondary:'background:transparent;color:#374151;border-color:#d1d5db',
  danger:   'background:transparent;color:#ef4444;border-color:#fca5a5',
  success:  'background:#10b981;color:#fff;border-color:#10b981',
};

export default function Button({ variant='secondary', size='md', children, style, ...rest }: Props) {
  const pad = size==='sm' ? '4px 10px' : '7px 14px';
  const fs  = size==='sm' ? 12 : 13;
  return (
    <button style={{ display:'inline-flex', alignItems:'center', gap:5, padding:pad, fontSize:fs,
      border:'1px solid', borderRadius:6, cursor:'pointer', fontFamily:'inherit',
      ...Object.fromEntries(variants[variant].split(';').filter(Boolean).map(s=>s.split(':'))),
      ...style }} {...rest}>
      {children}
    </button>
  );
}
