const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = http.createServer((q, s) => { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); s.end(fs.readFileSync('/home/claude/multi-lojas-catalogo/pdv.html')); });
(async () => { await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/pdv.html?loja=teste`;
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport:{width:900,height:800} });
  await ctx.addInitScript(() => { try { Object.defineProperty(navigator,'serviceWorker',{get:()=>({controller:null,addEventListener(){},register(){return Promise.resolve({update(){return Promise.resolve()}})},ready:new Promise(()=>{})})}); } catch(e){} });
  await ctx.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType:'application/javascript', body: fs.readFileSync('/home/claude/work/imp/fake.pdv.js','utf8') }));
  await ctx.route(/cdn\.tailwindcss\.com/, r => r.fulfill({ contentType:'application/javascript', body:'window.tailwind=window.tailwind||{};' }));
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0,150)));
  await page.goto(url); await sleep(3500);
  const out = await page.evaluate(async () => {
    const L=[]; window.confirm=()=>true; window.loadCatalog=async()=>{}; window.renderReportModal=()=>{};
    let toasts=[]; window.showToast=m=>toasts.push(m); let calls=[];
    const mk=(id)=>({id,time:'10:00',client:'X',items:[{product_id:5,qty:2,name:'P'}],payments:[{method:'Dinheiro',amount:10}],total:10,discount:0,extra:0});
    // 1 normal
    sb.rpc=async(n,a)=>{calls.push([n,a]);return{data:{ok:true,already:false},error:null};};
    salesHistory=[mk(101)]; toasts=[]; await cancelRecordedSale(0);
    L.push('1) normal: chamou '+JSON.stringify(calls)+' | lista='+salesHistory.length+' | '+toasts.join(' / '));
    // 2 ja cancelada
    calls=[]; sb.rpc=async(n,a)=>{calls.push(n);return{data:{ok:true,already:true},error:null};};
    salesHistory=[mk(102)]; toasts=[]; await cancelRecordedSale(0);
    L.push('2) já cancelada em outro aparelho: lista='+salesHistory.length+' | '+toasts.join(' / '));
    // 3 erro
    sb.rpc=async()=>({data:null,error:{message:'falhou'}}); salesHistory=[mk(103)]; toasts=[]; await cancelRecordedSale(0);
    L.push('3) erro do banco: lista='+salesHistory.length+' (deve ficar 1) | '+toasts.join(' / '));
    // 4 sem internet
    calls=[]; sb.rpc=async(n)=>{calls.push(n);return{data:{ok:true},error:null};};
    Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});
    salesHistory=[mk(104)]; toasts=[]; await cancelRecordedSale(0);
    L.push('4) sem internet: lista='+salesHistory.length+' (deve ficar 1) | chamadas='+calls.length+' | '+toasts.join(' / '));
    // 5 fila offline (id texto)
    saveOfflineQueue([{local_uid:'pdv_abc',items:[]},{local_uid:'pdv_outra',items:[]}]);
    salesHistory=[mk('pdv_abc')]; toasts=[]; await cancelRecordedSale(0);
    L.push('5) venda na fila offline: lista='+salesHistory.length+' | fila='+getOfflineQueue().map(x=>x.local_uid).join(',')+' (deve sobrar só pdv_outra) | chamadas='+calls.length);
    Object.defineProperty(navigator,'onLine',{get:()=>true,configurable:true});
    // 6 reabrir venda ja cancelada em outro aparelho
    sb.rpc=async()=>({data:{ok:true,already:true},error:null}); cupom=[]; salesHistory=[mk(106)]; toasts=[]; await reopenSaleInCaixa(0);
    L.push('6) reabrir venda já cancelada: cupom='+cupom.length+' (deve ser 0) | lista='+salesHistory.length+' | '+toasts.join(' / '));
    // 7 reabrir normal
    sb.rpc=async()=>({data:{ok:true,already:false},error:null}); cupom=[]; salesHistory=[mk(107)]; toasts=[]; await reopenSaleInCaixa(0);
    L.push('7) reabrir venda normal: cupom='+cupom.length+' (deve ser 1) | '+toasts.join(' / '));
    return L.join('\n'); });
  console.log(out); console.log('erros JS:', errs); await b.close(); srv.close(); })();
