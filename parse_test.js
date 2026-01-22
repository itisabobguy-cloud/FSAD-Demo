const fs=require('fs');
const txt=fs.readFileSync('FSAD.cs','utf8');
const lines=txt.split(/\r?\n/);
const res=[];
for(let i=0;i<lines.length;i++){
  const line=lines[i];
  const m=line.match(/if\s*\(\s*input\s*==\s*"([^"]+)"\s*\)/i);
  if(m){
    const cmd=m[1].trim();
    let j=i+1;let art=[];
    while(j<lines.length){
      const l=lines[j];
      if(/\}/.test(l)) break;
      const w=l.match(/System\.Console\.Write(Line)?\s*\(\s*"([^\"]*)"\s*\)\s*;/);
      if(w) art.push(w[2]);
      j++;
    }
    res.push({cmd,lines:art.length});
  }
}
console.log('Found',res.length,'art blocks');
console.log(res.slice(0,10));
