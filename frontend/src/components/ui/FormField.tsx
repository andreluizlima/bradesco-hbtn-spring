import { ReactNode } from 'react';
interface Props { label:string; children:ReactNode; }
export default function FormField({ label, children }: Props) {
  return (
    <div style={{ marginBottom:12 }}>
      <label style={{ display:'block', fontSize:12, color:'#6b7280', marginBottom:4 }}>{label}</label>
      {children}
    </div>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} style={{ width:'100%', padding:'7px 10px', border:'1px solid #d1d5db', borderRadius:6, fontSize:13, fontFamily:'inherit', boxSizing:'border-box', ...props.style }} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { children:ReactNode }) {
  return <select {...props} style={{ width:'100%', padding:'7px 10px', border:'1px solid #d1d5db', borderRadius:6, fontSize:13, fontFamily:'inherit', background:'#fff', ...props.style }}>{props.children}</select>;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} style={{ width:'100%', padding:'7px 10px', border:'1px solid #d1d5db', borderRadius:6, fontSize:13, fontFamily:'inherit', resize:'vertical', boxSizing:'border-box', ...props.style }} />;
}
