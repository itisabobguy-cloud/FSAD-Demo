// App script for FSAD (Symbols Art Drawer)

// Main UI refs
const searchEl = document.getElementById('search');
const showAllBtn = document.getElementById('showAll');
const downloadAllBtn = document.getElementById('downloadAll');
const artListEl = document.getElementById('artList');
const artTitleEl = document.getElementById('artTitle');
const artAreaEl = document.getElementById('artArea');
const fontSizeEl = document.getElementById('fontSize');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');

let arts = [];
let current = null;
let currentIndex = 0;

function slugify(s){ return (s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }

function humanTitle(s){
  if (!s) return 'Untitled';
  return s.replace(/[^\w\s\-\u00C0-\u017F]+/g, ' ').replace(/\s+/g,' ').trim();
}

function parseFSAD(text){
  const lines = text.split(/\r?\n/);
  const result = [];
  for (let i=0;i<lines.length;i++){
    const line = lines[i];
    const ifMatch = line.match(/if\s*\(\s*input\s*==\s*"([^"]+)"\s*\)/i);
    if (ifMatch){
      const cmd = ifMatch[1].trim();
      // collect WriteLine strings until closing brace for this block
      let j = i+1; let artLines = [];
      while (j < lines.length){
        const l = lines[j];
        // treat only a line that consists only of a closing brace as block end — ignore '}' inside strings
        if (/^\s*\}\s*$/.test(l)) break;
        const wMatch = l.match(/System\.Console\.Write(?:Line)?\s*\(\s*"((?:\\.|[^"\\])*)"\s*\)\s*;/);
        if (wMatch){ artLines.push(wMatch[1]); }
        j++;
      }
      function unescapeCS(s){
        return s.replace(/\\\\/g,'\\').replace(/\\"/g,'"').replace(/\\r\\n/g,'\n').replace(/\\n/g,'\n').replace(/\\r/g,'\r');
      }
      const artText = artLines.map(unescapeCS).join('\n');
      result.push({ cmd, title: humanTitle(cmd), text: artText });
    }
  }
  return result;
}

function renderList(items, filter=''){
  artListEl.innerHTML = '';
  const q = (filter||'').toLowerCase().trim();
  items.forEach((item, idx) => {
    if (q && !(item.title.toLowerCase().includes(q) || item.cmd.toLowerCase().includes(q))) return;
    const li = document.createElement('li'); li.className='art-item'; li.dataset.index = idx;
    const btn = document.createElement('button'); btn.className='btn-link'; btn.type='button';
    const title = document.createElement('div'); title.className='art-name'; title.textContent = item.title || item.cmd;
    btn.appendChild(title);
    btn.addEventListener('click', ()=> { currentIndex = idx; showArt(item, idx); });
    li.appendChild(btn);
    artListEl.appendChild(li);
  });
  const countEl = document.getElementById('artCount'); if (countEl) countEl.textContent = items.length + ' items';
  // ensure first visible is active
  const first = artListEl.querySelector('.art-item');
  if (first){
    const idx = parseInt(first.dataset.index,10) || 0;
    currentIndex = idx;
    artListEl.querySelectorAll('.art-item').forEach(li => li.classList.remove('active'));
    first.classList.add('active');
  }
}

function showArt(item, idx){
  current = item;
  if (typeof idx === 'number') currentIndex = idx;
  artTitleEl.textContent = item.title || item.cmd;
  artAreaEl.textContent = item.text || 'No art available.';
  applyFont();
  // mark active
  artListEl.querySelectorAll('.art-item').forEach(li => li.classList.remove('active'));
  const sel = artListEl.querySelector(`.art-item[data-index="${currentIndex}"]`);
  if (sel) sel.classList.add('active');
}

function showAll(){
  const parts = arts.map(a => `=== ${a.title || a.cmd} ===\n${a.text}`);
  artTitleEl.textContent = 'All art';
  artAreaEl.textContent = parts.join('\n\n');
  applyFont();
}

function applyFont(){
  const size = parseInt(fontSizeEl.value||14,10);
  if (artAreaEl) artAreaEl.style.fontSize = size + 'px';
}

async function loadArts(){
  try {
    const r = await fetch('FSAD.cs');
    if (!r.ok) throw new Error('Failed to fetch FSAD.cs: ' + r.status);
    const txt = await r.text();
    arts = parseFSAD(txt);
    if (!arts.length){ artAreaEl.textContent = 'No art found in FSAD.cs'; return; }
    renderList(arts);
    currentIndex = 0;
    showArt(arts[0], 0);
  } catch (err){
    console.error(err);
    if (artAreaEl) artAreaEl.textContent = 'Error loading FSAD.cs — check that the file exists and is accessible.';
  }
}

function copyCurrent(){
  if (!current) return;
  navigator.clipboard.writeText(current.text).then(()=> {
    copyBtn.textContent = 'Copied!'; setTimeout(()=> copyBtn.textContent='Copy',1200);
  }).catch(()=> { copyBtn.textContent='Failed'; setTimeout(()=> copyBtn.textContent='Copy',1200); });
}

function downloadText(name, text){
  const blob = new Blob([text], {type:'text/plain;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}

function downloadCurrent(){
  if (!current) return;
  const fname = slugify(current.title || current.cmd) || 'art';
  downloadText(fname + '.txt', current.text);
}

function downloadAll(){
  const parts = arts.map(a => `=== ${a.title || a.cmd} ===\n${a.text}`);
  downloadText('all-art.txt', parts.join('\n\n'));
}

// Wire up UI
if (searchEl) searchEl.addEventListener('input', e => {
  renderList(arts, e.target.value);
  const first = artListEl.querySelector('.art-item');
  if (first){ const idx = parseInt(first.dataset.index,10) || 0; currentIndex = idx; showArt(arts[idx], idx); }
});
if (showAllBtn) showAllBtn.addEventListener('click', showAll);
if (downloadAllBtn) downloadAllBtn.addEventListener('click', downloadAll);
if (fontSizeEl) fontSizeEl.addEventListener('input', applyFont);
if (copyBtn) copyBtn.addEventListener('click', copyCurrent);
if (downloadBtn) downloadBtn.addEventListener('click', downloadCurrent);

// Keyboard navigation: arrow up/down to change selection, Enter to show
window.addEventListener('keydown', (e) => {
  if (!arts || !arts.length) return;
  if (document.activeElement && ['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); currentIndex = Math.min(currentIndex + 1, arts.length - 1); showArt(arts[currentIndex], currentIndex); }
  if (e.key === 'ArrowUp') { e.preventDefault(); currentIndex = Math.max(currentIndex - 1, 0); showArt(arts[currentIndex], currentIndex); }
  if (e.key === 'Enter') { e.preventDefault(); showArt(arts[currentIndex], currentIndex); }
});

// Start
window.addEventListener('load', ()=> loadArts());
