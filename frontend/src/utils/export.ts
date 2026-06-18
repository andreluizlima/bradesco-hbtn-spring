// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function exportToCsv(filename: string, rows: any[], columns?: string[], headers?: string[]) {
  if (!rows.length) return;
  const keys = columns ?? Object.keys(rows[0]);
  const headerRow = headers ?? keys;
  const csv = [
    headerRow.join(','),
    ...rows.map(r =>
      keys.map(k => {
        const v = r[k];
        if (v == null) return '';
        const s = String(v).replace(/"/g, '""');
        return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s}"` : s;
      }).join(',')
    ),
  ].join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(csv);
  a.download = filename;
  a.click();
}
