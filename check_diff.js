const fs = require('fs');
const txt = fs.readFileSync('FSAD.cs','utf8');
const lines = txt.split(/\r?\n/);

function unescapeCS(s){
  return s.replace(/\\\\/g,'\\').replace(/\\"/g,'"').replace(/\\r\\n/g,'\n').replace(/\\n/g,'\n').replace(/\\r/g,'\r');
}

const blocks = [];
for (let i=0;i<lines.length;i++){
  const ifMatch = lines[i].match(/if\s*\(\s*input\s*==\s*"([^"]+)"\s*\)/i);
  if (ifMatch){
    const cmd = ifMatch[1].trim();
    let j=i+1; let rawLines = [];
    while (j < lines.length){
      const l = lines[j];
      if (/^\s*\}\s*$/.test(l)) break;
      const w = l.match(/System\.Console\.Write(?:Line)?\s*\(\s*"((?:\\.|[^"\\])*)"\s*\)\s*;/);
      if (w) rawLines.push(w[1]);
      j++;
    }
    const expected = rawLines.map(unescapeCS).join('\n');
    blocks.push({cmd, rawLines, expected});
  }
}

// Now use the in-browser parser to get parsed output (we'll re-use same logic)
// For comparison we simulate parseFSAD
function parseFromText(text){
  const lines = text.split(/\r?\n/);
  const result = [];
  for (let i=0;i<lines.length;i++){
    const line = lines[i];
    const ifMatch = line.match(/if\s*\(\s*input\s*==\s*"([^\"]+)"\s*\)/i);
    if (ifMatch){
      const cmd = ifMatch[1].trim();
      let j = i+1; let artLines = [];
      while (j < lines.length){
        const l = lines[j];
        if (/^\s*\}\s*$/.test(l)) break;
        const wMatch = l.match(/System\.Console\.Write(?:Line)?\s*\(\s*"((?:\\.|[^"\\])*)"\s*\)\s*;/);
        if (wMatch){ artLines.push(wMatch[1]); }
        j++;
      }
      const artText = artLines.map(unescapeCS).join('\n');
      result.push({cmd, artText});
    }
  }
  return result;
}

const parsed = parseFromText(txt);

const issues = [];
for (const b of blocks){
  const p = parsed.find(x => x.cmd === b.cmd);
  if (!p) { issues.push({cmd:b.cmd, reason:'not parsed'}); continue; }
  if (p.artText !== b.expected){
    // produce a small diff
    const a = b.expected.split('\n');
    const c = p.artText.split('\n');
    let diffs = [];
    const len = Math.max(a.length,c.length);
    for (let i=0;i<len;i++){
      const A = a[i]||''; const C = c[i]||'';
      if (A !== C) diffs.push({line:i+1, expected:A, parsed:C});
    }
    issues.push({cmd:b.cmd, reason:'mismatch', diffs});
  }
}

if (!issues.length) console.log('All art blocks match source exactly.');
else {
  console.log('FOUND',issues.length,'issues:');
  for (const it of issues){
    console.log('\n---',it.cmd,'--',it.reason,'---');
    if (it.diffs){
      it.diffs.slice(0,5).forEach(d => {
        console.log(`line ${d.line}\n  expected: "${d.expected}"\n  parsed:   "${d.parsed}"\n`);
      });
    }
  }
}
