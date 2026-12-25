/* Testa o Bingo: cartelas (Node) e uma sala com três abas ligadas pelo transporte local do #dev.
   node tests/bingo.js [pasta para screenshots] */
const path=require('path'),assert=require('assert'),{chromium}=require('playwright');
const {cartela,grupos,faltam,seq}=require('../bingo/regras.js');
for(let i=0;i<20000;i++){
  const a=cartela('ABCDE',1,'j'+i,0,0,75),n=a.flat();
  assert(new Set(n).size===25&&a[2][2]===0);a.forEach(l=>l.forEach((x,c)=>assert(x===0||(x>c*15&&x<=c*15+15))));
  const g=cartela('ABCDE',1,'j'+i,0,0,90),m=g.flat().filter(x=>x!==null);
  assert(new Set(m).size===15&&g.every(l=>l.filter(x=>x!==null).length===5));
  seq(0,8).forEach(c=>{const k=g.map(l=>l[c]).filter(x=>x!==null);assert(k.length>=1&&k.length<=3&&k.every((x,j)=>(!j||x>k[j-1])&&Math.min(8,Math.floor(x/10))===c))});
}
const g=cartela('ABCDE',1,'x',0,0,75);assert.deepStrictEqual(cartela('ABCDE',1,'x',0,0,75),g);
assert(grupos(g,75,'linha').length===12);assert(faltam(g,75,'linha',new Set(g[2]))===0&&faltam(g,75,'cheia',new Set())===24&&faltam(g,75,'cantos',new Set())===4);
console.log('cartelas ok');
(async()=>{
  const out=process.argv[2],br=await chromium.launch(),erros=[];
  const ctx=await br.newContext({viewport:{width:390,height:844}});
  await ctx.route(/^https?:/,r=>r.request().url().startsWith('http://bingo.test/')?r.fulfill({path:path.resolve(__dirname,'..'+new URL(r.request().url()).pathname)}):r.abort());
  const abre=async(sala='')=>{const p=await ctx.newPage();p.on('pageerror',e=>erros.push(e.message));await p.goto('http://bingo.test/bingo.html'+sala+'#dev');return p};
  const A=(p,a,v='')=>p.evaluate(([a,v])=>__bingo.act(a,v),[a,v]),st=p=>p.evaluate(()=>__bingo.S());
  const ate=(p,f,arg,t=15000)=>p.waitForFunction(f,arg,{timeout:t,polling:100});
  const foto=async(p,n)=>{if(out){await p.waitForTimeout(400);await p.screenshot({path:path.join(out,n+'.png'),fullPage:true})}const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(w<=0,n+' passa da largura: '+w)};
  const h=await abre();await foto(h,'capa');await h.fill('#nome','Ana');await h.click('[data-a=criar]');await ate(h,()=>__bingo.S());
  const cod=(await st(h)).cod;
  const entra=async n=>{const p=await abre('?sala='+cod);await p.fill('#nome',n);await p.click('[data-a=entrar]');await ate(p,()=>__bingo.S());return p};
  const p1=await entra('Beto'),p2=await entra('<img src=x onerror=alert(1)>');
  await ate(h,()=>__bingo.JOG().length===3);
  await A(h,'qr');await foto(h,'lobby');await A(h,'qr');await foto(p1,'lobby-convidado');
  /* troca de cartela vale na rodada */
  await A(p1,'troca');const c0=await p1.evaluate(()=>JSON.stringify(__bingo.cartelasDe(__bingo.id)));await p1.waitForTimeout(500);
  await A(h,'pr','cantos');await A(h,'auto','0');await A(h,'comeca');await ate(p1,()=>__bingo.S().fase==='jogo');
  assert.strictEqual(await p1.evaluate(()=>JSON.stringify(__bingo.cartelasDe(__bingo.id))),c0);
  const id1=await p1.evaluate(()=>__bingo.id);assert.strictEqual(await h.evaluate(i=>JSON.stringify(__bingo.cartelasDe(i)),id1),c0);
  /* alarme falso */
  await A(h,'bola');await A(p1,'bingo');await p1.waitForSelector('.bt.bg:disabled');assert((await st(h)).venc.length===0);
  /* convidado não comanda */
  const n0=(await st(h)).bolas.length;await A(p1,'bola');await p1.waitForTimeout(200);assert.strictEqual((await st(h)).bolas.length,n0);
  /* joga até o fim: cada um pede bingo quando fecha */
  await A(p1,'pauto');await A(p2,'pauto');let fotoJogo=0;
  for(let i=0;i<80&&(await st(h)).fase==='jogo';i++){
    await A(h,'bola');const s=await st(h);
    for(const p of [p1,p2]){await ate(p,v=>__bingo.S().v>=v,s.v);if(await p.evaluate(()=>!!document.querySelector('.bt.bg.pr'))){await A(p,'bingo');await p.waitForTimeout(250);if(out&&!fotoJogo){fotoJogo=1;await foto(p,'bingo-pop')}}}
    if(i===20){await h.evaluate(()=>{__bingo.S().bolas.slice(0,18).forEach(n=>__bingo.act('marca',n))});await foto(h,'jogo');await h.setViewportSize({width:1200,height:850});await foto(h,'jogo-pc');await h.setViewportSize({width:390,height:844})}
  }
  let s=await st(h);assert(s.fase==='fim'&&s.venc.some(v=>v.k==='cheia'),'rodada terminou');
  await ate(p1,()=>__bingo.S().fase==='fim');await p1.evaluate(()=>__bingo.act('fecha'));await foto(p1,'fim');console.log('rodada ok:',s.bolas.length,'bolas,',s.venc.map(v=>v.k+' '+v.nome).join(', '));
  /* anfitrião recarrega e retoma */
  await A(h,'nova');await A(h,'tipo','90');await A(h,'cart','4');await A(h,'auto','4');await foto(h,'lobby90');await A(h,'comeca');await ate(p1,()=>__bingo.S().bolas.length>=1);
  await h.reload();await ate(h,()=>__bingo.S()&&__bingo.S().host===__bingo.id&&document.querySelector('.globo'));await foto(p1,'jogo90');const b0=(await st(h)).bolas.length;await ate(p1,n=>__bingo.S().bolas.length>n,b0);console.log('recarregar ok');
  /* anfitrião cai: outro assume; ele volta: o comando volta */
  const idh=await h.evaluate(()=>{window.__offline=1;return __bingo.id});
  await ate(p1,i=>__bingo.S().host!==i,idh,30000);const b1=(await st(p1)).bolas.length;await ate(p1,n=>__bingo.S().bolas.length>n,b1);
  await p2.waitForTimeout(600);assert.strictEqual((await st(p1)).host,(await st(p2)).host);
  await h.evaluate(()=>{window.__offline=0});await ate(p1,i=>__bingo.S().host===i,idh,15000);await ate(h,()=>__bingo.S().host===__bingo.id);console.log('troca de anfitrião ok');
  /* sair passa o comando de vez */
  await A(h,'sair');await A(h,'sair');await ate(p1,i=>__bingo.S().host!==i&&__bingo.S().dono!==i,idh);
  /* estado malicioso não vira HTML */
  await p1.evaluate(()=>{const s=JSON.parse(JSON.stringify(__bingo.S()));s.ep+=5;s.venc=[{k:'linha',id:'"><b>',nome:'<b id=xx>oi',b:1,c:0}];s.cfg.cart='<b>';s.bolas=['<i>',3];__bingo.recebe('st',s)});assert(!await p1.$('#xx'));
  assert.deepStrictEqual(erros,[]);console.log('tudo ok');await br.close();
})().catch(e=>{console.error(e);process.exit(1)});
