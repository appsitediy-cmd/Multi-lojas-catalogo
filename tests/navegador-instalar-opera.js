const {chromium}=require('playwright'); const http=require('http'), fs=require('fs');
const srv=http.createServer((q,s)=>{s.writeHead(200,{'content-type':'text/html; charset=utf-8'});s.end(fs.readFileSync('/home/claude/multi-lojas-catalogo/index.html'));});
(async()=>{await new Promise(r=>srv.listen(0,r));const url=`http://localhost:${srv.address().port}/index.html?loja=teste`; const b=await chromium.launch();
 async function run(nome,ua,mobile){
  const ctx=await b.newContext({userAgent:ua,hasTouch:!!mobile,isMobile:!!mobile}); const errs=[];
  await ctx.route(/cdn\.tailwindcss\.com/,r=>r.fulfill({contentType:'application/javascript',body:'window.tailwind=window.tailwind||{};'}));
  await ctx.route(/cdn\.jsdelivr\.net/,r=>r.fulfill({contentType:'application/javascript',body:'window.supabase=undefined;'}));
  const pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message)); await pg.goto(url); await pg.waitForTimeout(800);
  const r=await pg.evaluate(async()=>{ deferredInstallPrompt=null; await triggerPwaInstall(); return {sub:document.getElementById('pwa-help-sub').innerText, dyn:document.getElementById('pwa-help-dyn').innerText.replace(/\n+/g,' | '), aberto:!document.getElementById('pwa-help-modal').classList.contains('hidden')}; });
  console.log(nome+'\n   título: '+r.sub+'\n   texto: '+r.dyn+'\n   erros: '+errs.length); await ctx.close(); }
 await run('Opera computador','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 OPR/106.0.0.0');
 await run('Chrome computador','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
 await run('Firefox computador','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0');
 await run('Opera Android (celular)','Mozilla/5.0 (Linux; Android 13; SM-A135F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 OPR/76.0.0.0',true);
 await b.close(); srv.close();})();
