import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';

function esc(s) {
  return (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r'))
    ? '"' + s.replaceAll('"', '""') + '"' : s;
}

function convert(text) {
  const data = JSON.parse(text);
  const rows = Array.isArray(data) ? data : [data];
  const colSet = new Set();
  const flat = new Array(rows.length);
  for (let i = 0; i < rows.length; i++) {
    const out = Object.create(null);
    const stack = [[rows[i], '']];
    while (stack.length) {
      const [v, prefix] = stack.pop();
      if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        const keys = Object.keys(v);
        for (let k = keys.length - 1; k >= 0; k--) {
          const key = keys[k];
          stack.push([v[key], prefix ? prefix + '.' + key : key]);
        }
      } else if (prefix) {
        let s;
        if (v === null || v === undefined) s = '';
        else if (typeof v === 'string') s = v;
        else if (Array.isArray(v)) s = JSON.stringify(v);
        else s = String(v);
        out[prefix] = s;
        colSet.add(prefix);
      }
    }
    flat[i] = out;
  }
  const cols = [...colSet].sort();
  const parts = [cols.map(esc).join(',')];
  for (let i = 0; i < flat.length; i++) {
    const r = flat[i];
    const cells = new Array(cols.length);
    for (let c = 0; c < cols.length; c++) {
      const v = r[cols[c]];
      cells[c] = v === undefined || v === '' ? '' : esc(v);
    }
    parts.push(cells.join(','));
  }
  return parts.join('\n') + '\n';
}

if (existsSync('/input')) {
  mkdirSync('/output', { recursive: true });
  for (const f of readdirSync('/input')) {
    if (f.endsWith('.in')) {
      writeFileSync('/output/' + f.slice(0, -3) + '.out', convert(readFileSync('/input/' + f, 'utf8')));
    }
  }
} else {
  process.stdout.write(convert(readFileSync(0, 'utf8')));
}
