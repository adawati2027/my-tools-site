module.exports = async function (sc, h) {
  const { send, ev, shot, key, open, sleep } = h;
  if (sc === 'basic') {
    await open(390, 844, true);
    console.log('state', await ev('window.__sr&&__sr.state'));
    await shot('t1_menu');
    await ev("document.getElementById('srPlay').click()"); await sleep(300);
    console.log('state after play', await ev('__sr.state'));
    const t0 = await ev('__sr.score'); let moves = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    for (let i = 0; i < 40; i++) { await key(moves[(Math.random() * 4) | 0]); await sleep(500); if (i === 14) await shot('t2_mid'); if ((await ev('__sr.state')) !== 'run') break; }
    console.log('score', t0, '->', await ev('__sr.score'), 'state', await ev('__sr.state'), 'fps', await ev('__sr.fps'));
    for (let i = 0; i < 20 && (await ev('__sr.state')) !== 'over'; i++) await sleep(500);
    await sleep(1500); console.log('state', await ev('__sr.state')); await shot('t3_over');
    await ev("document.getElementById('srAgain').click()"); await sleep(1500);
    console.log('restart state', await ev('__sr.state'), 'score', await ev('__sr.score'));
  }
  if (sc === 'trad') {
    await open(390, 844, true);
    const ids = (process.argv[3] || 'jo+,sa+,jp+,mx+,jo').split(',');
    const own = {}; ids.forEach(i => own[i] = 1);
    await ev("localStorage.setItem('sr_tradown','" + JSON.stringify(own) + "');localStorage.setItem('sr_coins','99999');var d=new Date(),p=n=>('0'+n).slice(-2),t=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());localStorage.setItem('sr_daily',JSON.stringify({last:t,max:t,streak:1}));location.reload()"); await sleep(5000);
    await ev("window.__ui=[];var _c=document.getElementById('srShop');new MutationObserver(function(){window.__ui.push(_c.className+'@'+Math.round(performance.now()))}).observe(_c,{attributes:true});document.getElementById('srShopBtn').click()"); await sleep(1200); console.log('mut', await ev('JSON.stringify(window.__ui)'), await ev('document.getElementById("srShop").className'));
    await ev("document.querySelectorAll('.sr-tab')[3].click()"); await sleep(600); await ev('document.getElementById("srShopGrid").parentElement.scrollTop=0'); await shot('tr_shop'); await ev('(function(){var h=document.querySelector(".sr-sec");if(h)h.scrollIntoView()})()'); await sleep(400); await shot('tr_royal');
    await ev("document.querySelector('#srShopList, .sr-grid, #srItems')&&0");
    await ev("(function(){var l=SR.trad.list;var i=l.findIndex(x=>x.id==='" + ids[0] + "');localStorage.setItem('sr_trad',i);localStorage.setItem('sr_tradid','" + ids[0] + "');})()");
    await ev('location.reload()'); await sleep(2500);
    console.log('trad', await ev("localStorage.getItem('sr_trad')"));
    await shot('tr_menu');
    await ev("document.getElementById('srPlay').click()"); await sleep(2500); await shot('tr_run');
    console.log('err', await ev('window.__errs||null'), 'state', await ev('__sr.state'));
  }
  if (sc === 'tradz') {
    await open(390, 844, true);
    const ids = (process.argv[3] || 'sa').split(','); const fsx = require('fs');
    for (const id of ids) {
      await ev("localStorage.setItem('sr_tradown',JSON.stringify({'" + id + "':1}));localStorage.setItem('sr_tradid','" + id + "');localStorage.setItem('sr_trad','1');location.reload()"); await sleep(4500);
      const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 130, y: 470, width: 130, height: 150, scale: 5 } }); fsx.writeFileSync(require('path').join(process.env.SR_OUT || require('os').tmpdir(), 'z_' + id.replace('+', 'R') + '.png'), Buffer.from(r.data, 'base64'));
    }
  }
  if (sc === 'lives') {
    await open(390, 844, true);
    await ev("localStorage.setItem('sr_lives','3');var d=new Date(),p=n=>('0'+n).slice(-2),t=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());localStorage.setItem('sr_daily',JSON.stringify({last:t,max:t,streak:1}))");
    await ev('location.reload()'); await sleep(4000); await shot('lv_menu');
    await ev("document.getElementById('srLivesOpen').click()"); await sleep(400); await shot('lv_panel');
    await ev("document.getElementById('srLivesClose').click()"); await sleep(200);
    await ev("document.getElementById('srPlay').click()");
    let got = false;
    for (let i = 0; i < 60 && !got; i++) { await sleep(500); got = await ev("document.getElementById('srRevive').classList.contains('on')"); }
    console.log('revive shown', got); await shot('lv_revive');
    if (got) {
      await ev("document.getElementById('srReviveGo').click()"); await sleep(600); await shot('lv_after');
      console.log('state', await ev('__sr.state'), 'lives', await ev("localStorage.getItem('sr_lives')"));
    }
    console.log('err', await ev('window.__errs||null'));
  }
  if (sc === 'prev') {
    await open(1200, 760, false, 'http://127.0.0.1:8765/jo/games/snow-rush/_prev.html'); await sleep(2500); console.log('done', await ev('window.__done')); await shot('prev', 85);
  }
  if (sc === 'god') {
    await open(390, 844, true);
    await ev('__sr.god=true'); await ev("document.getElementById('srPlay').click()");
    const sh = parseInt(process.argv[3] || '0');
    if (sh) await ev('__sr.trav=' + sh);
    for (let i = 0; i < 6; i++) { await sleep(1500); await key(['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'ArrowLeft'][i]); await shot('g' + i); }
    console.log('score', await ev('__sr.score'), 'fps', await ev('__sr.fps'), 'trav', await ev('__sr.trav'));
  }
  if (sc === 'obs') {
    await open(390, 844, true);
    await ev('__sr.god=true'); await ev("document.getElementById('srPlay').click()"); await ev('__sr.trav=' + (process.argv[3] || 900));
    await sleep(3000);
    for (let i = 0; i < 8; i++) { await ev('window.__freeze=false'); await sleep(900); await ev('window.__freeze=true'); await sleep(150); await shot('o' + i, 60); }
  }
  if (sc === 'ui') {
    await open(390, 844, true);
    await ev("localStorage.setItem('sr_coins','400')"); await ev('location.reload()'); await sleep(1800);
    await ev("document.getElementById('srShopBtn').click()"); await sleep(900); await ev("window.addEventListener('error',function(e){window.__e=e.message+' '+e.lineno})"); console.log('shop0', await ev("(function(){try{SR.__t=1;return typeof openShop+' '+document.getElementById('srShopBtn')+' '+document.getElementById('srShopBtn').offsetParent}catch(e){return String(e)}})()")); console.log('shop', await ev('window.__e'), await ev("getComputedStyle(document.getElementById('srShop')).display+' '+document.getElementById('srShop').className")); await shot('u_shop');
    await ev("document.querySelectorAll('.sr-tab')[1].click()"); await sleep(300); await shot('u_shop2');
    await ev("document.getElementById('srShopClose').click()"); await sleep(300);
    await ev("document.getElementById('srPlay').click()"); await sleep(2500);
    await ev("document.getElementById('srPauseBtn').click()"); await sleep(400); await shot('u_pause');
    await ev("document.getElementById('srResume').click()");
    for (let i = 0; i < 40 && (await ev('__sr.state')) === 'run'; i++) await sleep(250);
    await sleep(350); await shot('u_crash', 70); await sleep(2200); await shot('u_over');
  }
  if (sc === 'og') { await open(1200, 630, false); await ev('__sr.god=true'); await ev("document.getElementById('srPlay').click()"); await ev('__sr.trav=500'); await sleep(3800); await shot('jo_games_snow-rush', 88); }
  if (sc === 'desk') {
    await open(1280, 720, false);
    await shot('d_menu'); await ev('__sr.god=true'); await ev("document.getElementById('srPlay').click()"); await sleep(5000); await shot('d_run');
    console.log('fps', await ev('__sr.fps'));
  }
  if (sc === 'scene') {
    const kinds = (process.argv[3] || 'village,tunnel,bridge,lake,cave,canyon').split(','), W = +(process.argv[4] || 390), H = +(process.argv[5] || 844);
    for (const k of kinds) {
      await open(W, H, W < 800);
      await ev('__sr.god=true'); await ev("document.getElementById('srPlay').click()"); await ev('__sr.trav=700'); await sleep(2500);
      console.log(k, await ev('__sr.seg("' + k + '", 46)'));
      for (const [i, w] of [[0, 1200], [1, 1000], [2, 1100], [3, 2200], [4, 3200]]) { await sleep(w); await shot('s_' + k + '_' + i + '_' + W); }
      console.log(' tun', await ev('__sr.tun'), 'nsc', await ev('__sr.nsc'), 'fps', await ev('__sr.fps'));
    }
  }
  if (sc === 'board') {
    const click = id => ev("document.getElementById('" + id + "').click()");
    const txt = id => ev("document.getElementById('" + id + "').innerText");
    const crash = async () => { await click('srPlay'); for (let i = 0; i < 80 && (await ev('__sr.state')) === 'run'; i++) await sleep(250); await sleep(1800); };
    await open(390, 844, true);
    await ev("localStorage.clear()"); await ev('location.reload()'); await sleep(1800);
    console.log('A) real SDK, rules unpublished');
    await click('srBoardBtn'); await sleep(6000); console.log(' list:', JSON.stringify(await txt('srLbList'))); await shot('b1_real');
    await click('srBoardClose');
    console.log('B) game over, no name');
    await crash(); console.log(' state', await ev('__sr.state'), 'nameRowHidden', await ev("document.getElementById('srNameRow').hidden")); await shot('b2_over_name');
    await ev("document.getElementById('srNameIn').value='  <b>أحمد</b> الثلجي 123456789  '");
    await click('srNameSave'); await sleep(7000);
    console.log(' name saved:', await ev("localStorage.getItem('sr_name')"), 'sent', await ev("localStorage.getItem('sr_sent')"), 'msg', JSON.stringify(await txt('srOvLb')), 'rowHidden', await ev("document.getElementById('srNameRow').hidden")); await shot('b3_after_save');
    console.log('   restart works:'); await click('srAgain'); await sleep(1200); console.log(' state', await ev('__sr.state'), 'fps', await ev('__sr.fps'));
    await ev('__sr.god=true'); await sleep(800);
    console.log('C) fake DB');
    await open(390, 844, true);
    await ev(`(function(){var rows=[];var names=['سلطان','Ali','ليلى الثلج','محمد أبو عمر','Penguin King','Sara','نور','خالد','Tom','رنا','هديل','Omar','يزن','Dana','فادي','Lina','ريم','Zaid','ابراهيم الطويل جدا','Hana'];names.forEach(function(n,i){rows.push({id:i==6?(localStorage.getItem('sr_pid')||'x'):'id'+i,data:function(){return {name:n,score:98000-i*4100-i*i*37,t:1};}});});
      window.__fakeSets=[];window.__srFakeDb={collection:function(c){return {orderBy:function(){return {limit:function(){return {get:function(){return Promise.resolve({forEach:function(f){rows.forEach(f);}});}};}};},doc:function(id){return {set:function(d){window.__fakeSets.push({c:c,id:id,d:d});return Promise.resolve();}};}};}};})()`);
    await ev("localStorage.setItem('sr_pid','mypid0123456789abcdefg')"); await ev("localStorage.setItem('sr_name','نور'); localStorage.setItem('sr_best','50000')");
    await ev('location.reload()'); await sleep(1800);
    await ev(`window.__srFakeDb=window.__srFakeDb`);
    console.log(' (fake db injected before reload is lost; re-inject)');
    await ev(`(function(){var rows=[];var names=['سلطان','Ali','ليلى الثلج','محمد أبو عمر','Penguin King','Sara','نور','خالد','Tom','رنا','هديل','Omar','يزن','Dana','فادي','Lina','ريم','Zaid','ابراهيم الطويل جدا','Hana'];names.forEach(function(n,i){rows.push({id:i==6?'mypid0123456789abcdefg':'id'+i,data:function(){return {name:n,score:98000-i*4100-i*i*37,t:1};}});});
      window.__fakeSets=[];window.__srFakeDb={collection:function(c){return {orderBy:function(){return {limit:function(){return {get:function(){return Promise.resolve({forEach:function(f){rows.forEach(f);}});}};}};},doc:function(id){return {set:function(d){window.__fakeSets.push({c:c,id:id,d:d});return Promise.resolve();}};}};}};})()`);
    await click('srBoardBtn'); await sleep(1500); console.log(' rows', await ev("document.querySelectorAll('#srLbList li').length"), 'me rows', await ev("document.querySelectorAll('#srLbList li.me').length"), 'sets', JSON.stringify(await ev('window.__fakeSets')));
    await shot('b4_fake'); await ev("document.getElementById('srLbList').scrollTop=9999"); await sleep(200); await shot('b5_fake_scrolled');
    await ev("document.getElementById('srLbName').value='Nour2'"); await click('srLbSave'); await sleep(800); console.log(' rename sets', JSON.stringify(await ev('window.__fakeSets')), 'msg', JSON.stringify(await txt('srLbMsg')));
    await click('srBoardClose');
    console.log('D) game over with name + fake db');
    await ev("localStorage.setItem('sr_best','1')"); await ev('location.reload()'); await sleep(1800);
    await ev(`window.__fakeSets=[];window.__srFakeDb={collection:function(c){return {doc:function(id){return {set:function(d){window.__fakeSets.push({c:c,id:id,d:d});return Promise.resolve();}};}};}};`);
    await crash(); console.log(' sets', JSON.stringify(await ev('window.__fakeSets')), 'lb msg', JSON.stringify(await txt('srOvLb')), 'nameRowHidden', await ev("document.getElementById('srNameRow').hidden")); await shot('b6_over_named');
    console.log('E) offline / blocked gstatic');
    await send('Network.enable'); await send('Network.setBlockedURLs', { urls: ['*gstatic.com*'] });
    await open(390, 844, true); await ev("localStorage.setItem('sr_name','نور')"); await ev('location.reload()'); await sleep(1800);
    await click('srBoardBtn'); await sleep(2500); console.log(' list:', JSON.stringify(await txt('srLbList'))); await shot('b7_blocked'); await click('srBoardClose');
    await crash(); console.log(' state', await ev('__sr.state')); await click('srAgain'); await sleep(1000); console.log(' restart state', await ev('__sr.state'));
    await send('Network.setBlockedURLs', { urls: [] });
  }
};
module.exports.extra = null;
