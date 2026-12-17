'use strict';
/* 够用的 Markdown → HTML：标题、段落、表格、列表、引用、围栏代码、行内加粗 / 链接 / 代码，以及单独一行的裸 HTML 锚点。 */
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => '<a href="' + u + '"' + (/^https?:/.test(u) ? ' rel="noopener"' : '') + '>' + t + '</a>');
}

const isRow = l => /^\s*\|/.test(l);
const isSep = l => /^\s*\|[\s:|-]+\|?\s*$/.test(l);
const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
const listType = l => /^\s*-\s+/.test(l) ? 'ul' : /^\s*\d+\.\s+/.test(l) ? 'ol' : null;

function table(lines, i) {
  const head = cells(lines[i]), body = [];
  let j = i + 2;
  while (j < lines.length && isRow(lines[j])) { body.push(cells(lines[j])); j++; }
  /* 列数多的表：保持自然列宽，在容器里横向滚动；容器窄于一屏时改成一格一行（见样式里的容器查询） */
  const wide = head.length >= 5;
  const out = ['<div class="table-wrap"><table' + (wide ? ' class="wide"' : '') + '>'];
  out.push('<thead><tr>' + head.map(h => '<th scope="col">' + inline(h) + '</th>').join('') + '</tr></thead><tbody>');
  for (const row of body) out.push('<tr>' + head.map((h, k) => '<td data-label="' + esc(h) + '">' + inline(row[k] == null ? '' : row[k]) + '</td>').join('') + '</tr>');
  out.push('</tbody></table></div>');
  return [out.join(''), j];
}

function md(src) {
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0, para = [];
  const flush = () => { if (para.length) { out.push('<p>' + para.map(inline).join('<br>') + '</p>'); para = []; } };
  while (i < lines.length) {
    const l = lines[i];
    const fence = l.match(/^\s*(```|~~~)\s*(\S*)\s*$/);
    if (fence) {
      flush(); const buf = []; i++;
      while (i < lines.length && !new RegExp('^\\s*' + fence[1] + '\\s*$').test(lines[i])) { buf.push(lines[i]); i++; }
      i++;
      out.push('<pre><code' + (fence[2] ? ' class="language-' + esc(fence[2].replace(/^language-/, '')) + '"' : '') + '>' + esc(buf.join('\n')) + '</code></pre>');
      continue;
    }
    if (isRow(l) && i + 1 < lines.length && isSep(lines[i + 1])) { flush(); const [html, j] = table(lines, i); out.push(html); i = j; continue; }
    const h = l.match(/^(#{1,4})\s+(.*)$/);
    if (h) { flush(); out.push('<h' + h[1].length + '>' + inline(h[2]) + '</h' + h[1].length + '>'); i++; continue; }
    if (/^\s*>\s?/.test(l)) {
      flush(); const buf = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
      out.push('<blockquote>' + md(buf.join('\n')) + '</blockquote>'); continue;
    }
    if (/^\s*<a id="[^"]+"><\/a>\s*$/.test(l)) { flush(); out.push(l.trim()); i++; continue; }
    const lt = listType(l);
    if (lt) {
      flush(); const items = []; let k = 0;
      while (i < lines.length && listType(lines[i]) === lt) {
        const t = lines[i].replace(/^\s*(-|\d+\.)\s+/, '');
        if (k++ === 0) items.push('');
        // 以两个空格结尾表示列表项内的换行
        if (/  $/.test(lines[i]) && i + 1 < lines.length && listType(lines[i + 1]) === lt) items[items.length - 1] += t.replace(/\s+$/, '') + '<br>';
        else items[items.length - 1] += t;
        i++;
      }
      out.push('<' + lt + '>' + items.map(t => '<li>' + inline(t) + '</li>').join('') + '</' + lt + '>');
      continue;
    }
    if (!l.trim()) { flush(); i++; continue; }
    para.push(l); i++;
  }
  flush();
  return out.join('\n');
}

module.exports = { md, inline, esc };
