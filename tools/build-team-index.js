// usage: node tools/build-team-index.js → jo/games/who-is-smarter/bank/index.json {slug: question count}
const fs=require('fs'),p=require('path');
const d=p.join(__dirname,'..','jo','games','who-is-smarter','bank');const o={};
fs.readdirSync(d).filter(f=>f.endsWith('.json')&&f!=='index.json').sort().forEach(f=>{o[f.slice(0,-5)]=JSON.parse(fs.readFileSync(p.join(d,f),'utf8')).length});
fs.writeFileSync(p.join(d,'index.json'),JSON.stringify(o));console.log(Object.keys(o).length,'banks');
