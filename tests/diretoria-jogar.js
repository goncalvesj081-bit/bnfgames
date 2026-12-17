/* Robô do Diretoria: elege-se, joga N temporadas decidindo pautas, pagando prazos e respondendo avisos.
   Uso: node tests/diretoria-jogar.js [temporadas] [semente] [pasta-de-screenshots] [modo: bom|ruim] [clube] */
const {chromium}=require('playwright');
const N=+(process.argv[2]||6),SEED=process.argv[3]||'7',OUT=process.argv[4]||'',MODO=process.argv[5]||'bom',CLUBE=process.argv[6]||'Sport';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|net::|Failed to load resource/.test(m.text()))errs.push('CONSOLE '+m.text())});
await p.goto('file://'+require('path').resolve(__dirname,'../diretoria.html')+'#dev&seed='+SEED);
const shot=async n=>{if(OUT)await p.screenshot({path:OUT+'/'+n+'.png'})};
const A=(a,v)=>p.evaluate(([a,v])=>__dir.act(a,v),[a,v]);
const st=()=>p.evaluate(()=>{const S=__dir.S;if(!S)return {};const G=S.g;return {ph:S.phase,pop:G&&G.pop[0]&&G.pop[0].k,ch:G&&G.pop[0]&&G.pop[0].ch}});
await shot('capa');
await A('new');await p.fill('[data-in=nome]','Teste Robô');const cid=await p.evaluate(n=>{const c=CLUBES.find(x=>x.n===n);__dir.act('sdiv',c.div);return c.id},CLUBE);await A('clube',String(cid));await shot('setup');await A('start');await A('tut');await A('tut');await A('elei');
for(let i=0;i<6;i++){await p.locator(MODO==='ruim'?'[data-a=ansE]:not([data-ok])':'[data-a=ansE][data-ok]').first().click();if(i===0)await shot('eleicao');await A('nextE')}
let s=await st();if(s.ph!=='eleres')throw new Error('sem apuração');
await shot('apuracao');
if(MODO==='ruim'){await A('elei');for(let i=0;i<6;i++){await p.locator('[data-a=ansE][data-ok]').click();await A('nextE')}}
await A('posse');await shot('painel');
let temps=0,guard=0,shots=0;
while(temps<N&&guard++<4000){s=await st();
  if(s.ph==='fim'){console.log('FIM:',await p.evaluate(()=>__dir.S.g.fimMot));break}
  if(s.ph==='temp'){const r=await p.evaluate(()=>{const G=__dir.S.g,r=G.tempRes;return `${r.ano} ${r.div} ${r.pos}º ${r.subiu?'SUBIU':''}${r.caiu?'CAIU':''}${r.campeao?' CAMPEÃO':''} | caixa ${Math.round(G.cx/1e5)/10}mi dívida ${Math.round(__dir.dividaT()/1e5)/10}mi | con ${G.ind.con} tor ${G.ind.tor} ves ${G.ind.ves} cre ${G.ind.cre} | força ${Math.round(__dir.forca())} | conq ${Object.keys(G.conq).join(',')}`});console.log(r);
    if(temps===0)await shot('fim-temporada');
    const ids=await p.$$eval('[data-a=venc]',a=>a.map(x=>x.dataset.v).filter(v=>v.endsWith(':r')));for(const v of ids)await A('venc',v);
    temps++;await A('proxTemp');continue}
  if(s.ph==='reel'){const r=await p.evaluate(()=>__dir.S.g.reel);console.log('REELEIÇÃO',r.v,'x',r.c);await A(r.ok?'pReel':'pFim');continue}
  if(s.pop){if(shots<4&&s.ch==null){await shot('aviso-'+s.pop+'-'+shots);shots++}
    if(s.pop==='ev'&&s.ch==null){await A('evC',MODO==='ruim'?'1':'0');continue}
    if(s.pop==='oferta'){await A('ofSim');continue}
    await A('popOk');continue}
  /* pagar o que vence */
  const pz=await p.evaluate(()=>{const G=__dir.S.g;return G.pz.filter(z=>z.tp!=='pauta'&&z.ate<=G.abs+1&&G.cx>=z.val).map(z=>z.id)});
  for(const id of pz)await A('pagar',id);
  /* caixa curto: empréstimo */
  const need=await p.evaluate(()=>{const G=__dir.S.g;return G.pz.some(z=>z.tp!=='pauta'&&z.ate<=G.abs&&G.cx<z.val)});
  if(need&&MODO==='bom'){await A('tab','fin');for(const v of (await p.$$eval('[data-a=emp]',a=>a.map(x=>x.dataset.v))).reverse()){if(await p.$(`[data-a=emp][data-v="${v}"]:not([disabled])`)){await A('emp',v);break}}}
  /* pautas */
  const open=await p.evaluate(()=>__dir.S.g.pautas.filter(c=>!c.res).map(c=>c.id));
  for(const id of open){await A('open',id);
    for(let k=0;k<5;k++){const b=await p.$('[data-a=inv]:not([disabled])');if(!b)break;await b.click()}
    if(shots<6){await shot('pauta-'+shots);shots++}
    const sel=MODO==='ruim'?'[data-a=dec]:not([data-ok]):not([disabled])':'[data-a=dec][data-ok]:not([disabled])';
    let d=await p.$(sel);if(!d)d=await p.$('[data-a=dec]:not([disabled])');
    if(d){await d.click();if(shots<8){await shot('pauta-res-'+shots);shots++}}
    await A('close')}
  if(Math.random()<.5)await A('acao','reuniao');
  await A('tab','painel');await A('end')}
for(const t of ['fin','elenco','tabela','clube','prazos','manual']){await A('tab',t);await shot('aba-'+t)}
const final=await p.evaluate(()=>{const S=__dir.S,G=S.g;return {fase:S.phase,mand:G.mand,hist:G.hist.length,pautas:G.pautas.length,certas:G.certas}});
console.log('final',JSON.stringify(final));
console.log(errs.length?'ERROS:\n'+[...new Set(errs)].join('\n'):'sem erros');
await b.close();process.exit(errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
