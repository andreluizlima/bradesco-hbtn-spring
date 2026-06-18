type Color = 'green'|'blue'|'red'|'yellow'|'gray';
interface Props { color?:Color; children:React.ReactNode; }
const colors: Record<Color,[string,string]> = {
  green:  ['#dcfce7','#166534'], blue: ['#dbeafe','#1e40af'],
  red:    ['#fee2e2','#991b1b'], yellow:['#fef9c3','#854d0e'], gray:['#f3f4f6','#374151'],
};
export default function Badge({ color='gray', children }: Props) {
  const [bg,tc] = colors[color];
  return <span style={{ display:'inline-flex', alignItems:'center', padding:'2px 8px', borderRadius:20, fontSize:11, fontWeight:500, background:bg, color:tc }}>{children}</span>;
}
