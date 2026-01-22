const fs=require('fs');
const txt=fs.readFileSync('FSAD.cs','utf8');
const lines=txt.split(/\r?\n/);
const res=[];
for (let i=0;i<lines.length;i++){
  const ifMatch = lines[i].match(/if\s*\(\s*input\s*==\s*"([^"]+)"\s*\)/i);
  if (ifMatch){
    const cmd = ifMatch[1].trim();
    let j=i+1; let art=[];
    while (j<lines.length) {
      const l = lines[j];
      if (/^\s*\}\s*$/.test(l)) break;
      const wMatch = l.match(/System\.Console\.Write(?:Line)?\s*\(\s*"((?:\\.|[^"\\])*)"\s*\)\s*;/);
      if (wMatch) art.push(wMatch[1]);
      j++;
    }
    res.push({cmd, text: art.map(s=>s.replace(/\\\\/g,'\\').replace(/\\"/g,'\"').replace(/\\r\\n/g,'\\n')).join('\n')});
  }
}
function show(name){
  const e = res.find(x=>x.cmd===name);
  console.log('---',name,'---');
  if (!e) console.log('NOT FOUND');
  else {
    console.log(e.text);
  }
}
show('Nupiesk suniuka');
console.log('====');
show('Nupiesk kaukuole');
