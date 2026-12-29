// Phone-width (390x844, touch) audit of a page via raw CDP. No deps.
// Usage: node tools/phone-audit.js [path=/] [lang=ar]
// Checks: horizontal overflow, CLS, tap targets <40px, and for every .cat-tab:
// ONE tap must leave a tool card of that category inside the viewport.
const { spawn } = require('child_process');
const http = require('http');
const os = require('os'), path = require('path'), fs = require('fs');

const PAGE = '/' + (process.argv[2] || '').replace(/^[/]+/, '').replace(/^[A-Za-z]:.*?Git/, '');
const LANG = process.argv[3] || 'ar';
const PORT = 9761;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phaudit-'));

const get = (p, m = 'GET') => new Promise((res, rej) => {
  const r = http.request({ host: '127.0.0.1', port: PORT, path: p, method: m }, x => { let d = ''; x.on('data', c => d += c); x.on('end', () => res(JSON.parse(d))); });
  r.on('error', rej); r.end();
});
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const ch = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${dir}`, 'about:blank'], { stdio: 'ignore' });
  let tab;
  for (let i = 0; i < 40; i++) { try { tab = await get('/json/new?about:blank', 'PUT'); break; } catch (e) { await sleep(250); } }
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const pend = {};
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m.result || m.error); delete pend[m.id]; } };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result ? r.result.value : r; };

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lang','${LANG}')}catch(e){};window.__cls=0;window.__ls=[];new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput){window.__cls+=e.value;window.__ls.push(e.value.toFixed(3)+' t='+Math.round(e.startTime)+' '+e.sources.slice(0,3).map(s=>(s.node&&(s.node.id||s.node.className||s.node.nodeName)||'?').toString().slice(0,20)+' '+Math.round(s.previousRect.y)+'->'+Math.round(s.currentRect.y)).join(', '))}}).observe({type:'layout-shift',buffered:true});` });
  await send('Page.navigate', { url: 'https://adawati.space' + PAGE + (PAGE.includes('?') ? '&' : '?') + 'x=' + Date.now() });
  await sleep(5000);

  const base = await ev(`JSON.stringify({path:location.pathname,lang:document.documentElement.lang,overflowX:document.documentElement.scrollWidth-innerWidth,cls:+window.__cls.toFixed(3)})`);
  console.log('PAGE', base);

  console.log('SHIFTS', await ev('JSON.stringify(window.__ls)'));
  const small = await ev(`JSON.stringify([...document.querySelectorAll('a,button,.cat-tab,input,select')].filter(e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&(r.height<40||r.width<40)&&!(e.tagName==='A'&&e.textContent.trim().length>12&&r.height>=24)}).slice(0,25).map(e=>(e.id||e.className||e.tagName).toString().slice(0,30)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)))`);
  console.log('SMALL_TARGETS', small);

  const cats = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.cat-tab[data-cat]')].map(t=>t.dataset.cat))`));
  const tap = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); };
  for (const c of cats) {
    await ev(`window.scrollTo(0,0)`);
    await sleep(200);
    const pos = JSON.parse(await ev(`(function(){const t=document.querySelector('.cat-tab[data-cat="${c}"]');window.scrollTo({top:t.getBoundingClientRect().top+scrollY-300,behavior:'instant'});const r=t.getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2})})()`));
    await sleep(700);
    const p2 = JSON.parse(await ev(`(function(){const r=document.querySelector('.cat-tab[data-cat="${c}"]').getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2})})()`));
    const hit = await ev('(function(){const e=document.elementFromPoint('+p2.x+','+p2.y+');return e?e.tagName+"."+e.className+"#"+e.id:"none"})()');
    await tap(p2.x, p2.y);
    await sleep(600);
    const res = JSON.parse(await ev(`JSON.stringify((function(){const vh=innerHeight;const cards=[...document.querySelectorAll('#toolsGrid .tool-card,#countryGrid .tool-card')].filter(c=>c.offsetParent!==null);const inView=cards.filter(c=>{const r=c.getBoundingClientRect();return r.top<vh-60&&r.bottom>60});const fav=document.getElementById('favSection');return {active:document.querySelector('.cat-tab.active')?.dataset.cat,cards:cards.length,inView:inView.length,favShown:!!fav&&fav.style.display!=='none'}})())`));
    const ok = res.active === c && (c === 'all' || res.cards === 0 || res.inView > 0);
    console.log((ok ? 'OK  ' : 'FAIL') + ' chip', c, JSON.stringify(res), ok ? '' : 'hit=' + hit + ' y=' + Math.round(p2.y));
  }

  await ev(`(function(){const s=document.getElementById('toolSearch');s.value='zzzqqq';s.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  await sleep(800);
  console.log('EMPTY_STATE', await ev(`(function(){const n=document.getElementById('noResults');return n?getComputedStyle(n).display:'missing'})()`));

  ws.close(); ch.kill();
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  process.exit(0);
})();
