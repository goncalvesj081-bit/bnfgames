/* Robô do Diretoria: elege-se, joga N temporadas decidindo pautas, pagando prazos e respondendo avisos.
   Uso: node tests/diretoria-jogar.js [temporadas] [semente] [pasta-de-screenshots] [modo: bom|ruim] [clube] */
const {chromium}=require('playwright');
const N=+(process.argv[2]||6),SEED=process.argv[3]||'7',OUT=process.argv[4]||'',MODO=process.argv[5]||'bom',CLUBE=process.argv[6]||'Sport',DES=process.argv[7]||'';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|net::|Failed to load resource/.test(m.text()))errs.push('CONSOLE '+m.text())});
await p.goto('file://'+require('path').resolve(__dirname,'../diretoria.html')+'#dev&seed='+SEED);
const shot=async n=>{if(OUT)await p.screenshot({path:OUT+'/'+n+'.png'})};
const A=(a,v)=>p.evaluate(([a,v])=>__dir.act(a,v),[a,v]);
const st=()=>p.evaluate(()=>{const S=__dir.S;if(!S)return {};const G=S.g;return {ph:S.phase,pop:G&&G.pop[0]&&G.pop[0].k,ch:G&&G.pop[0]&&G.pop[0].ch}});
await shot('capa');
await A('new');await p.fill('[data-in=nome]','Teste Robô');if(DES)await A('sdes',DES);const cid=await p.evaluate(n=>{const c=CLUBES.find(x=>x.n===n);__dir.act('sdiv',c.div);return c.id},CLUBE);await A('clube',String(cid));await shot('setup');await A('start');await A('tut');await A('tut');await A('elei');
for(let i=0;i<6;i++){await p.locator(MODO==='ruim'?'[data-a=ansE]:not([data-ok])':'[data-a=ansE][data-ok]').first().click();if(i===0)await shot('eleicao');await A('nextE')}
let s=await st();if(s.ph!=='eleres')throw new Error('sem apuração');
await shot('apuracao');
if(MODO==='ruim'){await A('elei');for(let i=0;i<6;i++){await p.locator('[data-a=ansE][data-ok]').click();await A('nextE')}}
await A('posse');await shot('painel');
let temps=0,guard=0,shots=0;
while(temps<N&&guard++<4000){s=await st();
  if(s.ph==='fim'){console.log('FIM:',await p.evaluate(()=>{const G=__dir.S.g;return G.fimMot+' · ano '+G.ano+' sem '+G.sem+' · con '+G.ind.con+' · oposição '+(G.opo&&G.opo.f)+' · '+JSON.stringify(G.consH||[])}));break}
  if(s.ph==='temp'){const r=await p.evaluate(()=>{const G=__dir.S.g,r=G.tempRes;return `${r.ano} ${r.div} ${r.pos}º [${r.copa}${r.copaCamp!=null?' · campeão '+G.clubs[r.copaCamp].n:''}] ${r.subiu?'SUBIU':''}${r.caiu?'CAIU':''}${r.campeao?' CAMPEÃO':''} | caixa ${Math.round(G.cx/1e5)/10}mi dívida ${Math.round(__dir.dividaT()/1e5)/10}mi | con ${G.ind.con} tor ${G.ind.tor} ves ${G.ind.ves} cre ${G.ind.cre} | força ${Math.round(__dir.forca())} | conq ${Object.keys(G.conq).join(',')}`});console.log(r);
    if(temps===0)await shot('fim-temporada');
    const ids=await p.$$eval('[data-a=venc]',a=>a.map(x=>x.dataset.v).filter(v=>v.endsWith(':r')));for(const v of ids)await A('venc',v);
    {const cv=await p.evaluate(()=>{const C=__dir.S.g.conv;return C?C.l.map(o=>o.id+':'+__dir.S.g.clubs[o.id].n+':'+o.k).join(' | '):''});if(cv){console.log('CONVITES',cv);if(process.env.CONV&&Math.random()<.6){const id=cv.split(':')[0];await A('convA',id);await A('convA',id);temps++;await p.evaluate(()=>{const x=document.querySelector('.ad-x');if(x)x.click();const g=document.querySelector('.ad-go');if(g)g.click()});console.log('MUDOU para',await p.evaluate(()=>__dir.S.g.clubs[__dir.S.g.clube].n+' '+__dir.S.g.ano+' div '+__dir.S.g.clubs[__dir.S.g.clube].div+' divida '+Math.round(__dir.dividaT()/1e6)+'mi con '+__dir.S.g.ind.con));continue}}}
    temps++;await A('proxTemp');continue}
  if(s.ph==='reel'){const r=await p.evaluate(()=>__dir.S.g.reel);console.log('REELEIÇÃO',r.v,'x',r.c);await A(r.ok?'pReel':'pFim');continue}
  if(s.pop){if(shots<4&&s.ch==null){await shot('aviso-'+s.pop+'-'+shots);shots++}
    if(s.pop==='ev'&&s.ch==null){await A('evC',MODO==='ruim'?'1':'0');continue}
    if(s.pop==='inter'){const v=await p.evaluate(m=>{const b=[...document.querySelectorAll('[data-a=intC]:not([disabled])')];return b[m==='ruim'?0:Math.floor(Math.random()*b.length)].dataset.v},MODO);const i=await p.evaluate(()=>{const I=__dir.S.g.inter;return I.mot+' '+I.a+'x'+I.b});await A('intC',v);console.log('INTERVALO',i,v,await p.evaluate(()=>{const q=(__dir.S.g.pop||[]).find(x=>x.meio);return q?'final '+q.nos+'x'+q.eles+' | '+q.meio.r+' '+q.meio.e:'SEM RESULTADO'}));if(shots<9){await shot('intervalo-'+shots);shots++}continue}
    if(s.pop==='oferta'){await A('ofSim');continue}
    if(s.pop==='ass'&&s.ch==null){if(Math.random()<.6)await A('assI','j');const v=await p.evaluate(m=>{const b=m==='ruim'?null:document.querySelector('[data-a=assC][data-ok]');return b?b.dataset.v:String(Math.floor(Math.random()*5))},MODO);await A('assC',v);console.log('ASS:',await p.evaluate(()=>{const q=__dir.S.g.pop[0];return q.ch+' '+q.r}));continue}
    if(s.pop==='arena'&&s.ch==null){const n=await p.$$eval('[data-a=arC]',a=>a.length);const v=String(Math.floor(Math.random()*n));await A('arC',v);if(await p.evaluate(()=>__dir.S.g.pop[0].ch==null))await A('arC',String(n-1));console.log('ARENA',await p.evaluate(()=>{const q=__dir.S.g.pop[0];return q.t+' '+q.r}));continue}
    if(s.pop==='parado'&&s.ch==null){const v=String(Math.floor(Math.random()*3));await A('parC',v);console.log('PARADO',v);continue}
    if(s.pop==='premio'&&s.ch==null){const v=MODO==='ruim'?'2':String(Math.floor(Math.random()*2));await A('premC',v);if(await p.evaluate(()=>__dir.S.g.pop[0].ch==null))await A('premC','2');console.log('PREMIO',v);continue}
    if(s.pop==='desp'&&s.ch==null){await A('despC',MODO==='ruim'?'2':'0');console.log('DESP');continue}
    if(s.pop==='cons'){if(s.ch==null&&!(await p.evaluate(()=>!!__dir.S.g.pop[0].res))){const v=await p.evaluate(m=>{const b=document.querySelector(m==='ruim'?'[data-a=consC]:not([data-ok])':'[data-a=consC][data-ok]')||document.querySelector('[data-a=consC]');return b.dataset.v},MODO);await A('consC',v)}else await A('consN');continue}
    if(s.pop==='plan'){const vs=await p.evaluate(()=>planVals());await A('planV',String(vs[Math.floor(Math.random()*vs.length)]));await A('planA',Math.random()<.7?'1':'0');await A('planOk');continue}
    if(s.pop==='entrev'){if(s.ch==null)await A('entC',MODO==='ruim'?'1':'0');else await A('entN');continue}
    await A('popOk');continue}
  /* diretor de futebol: o bom pede referências e evita o que cobra por fora; o ruim contrata o de mais faro */
  const dir=await p.evaluate(m=>{const G=__dir.S.g;if(G.dir)return null;return G.cand.map(c=>({id:c.id,faro:c.faro,eti:c.eti,sal:c.sal}))},MODO);
  if(dir&&dir.length){let c;if(MODO==='ruim')c=dir.sort((a,b)=>b.faro-a.faro)[0];else{for(const x of dir)await A('dirRef',x.id);c=dir.filter(x=>x.eti>0).sort((a,b)=>b.faro-a.faro)[0]||dir[0]}await A('dirHire',c.id)}
  /* reforços trazidos pelo diretor */
  const props=await p.evaluate(()=>{const G=__dir.S.g;return (G.props||[]).map(x=>({id:x.id,fee:x.fee,cron:x.cron,ovr:x.ovr,pos:x.pos}))});
  for(const x of props){const ok=await p.evaluate(x=>{const G=__dir.S.g,mp=G.ele.filter(j=>j.pos===x.pos).sort((a,b)=>b.ovr-a.ovr).slice(0,2);const m=mp.length?mp.reduce((s,j)=>s+j.ovr,0)/mp.length:0;return __dir.janela()&&G.cx>=x.fee*1.5&&x.ovr>=m-1},x);
    if(MODO==='ruim'){await A('prAprov',x.id);continue}
    if(!ok){await A('prVeto',x.id);continue}
    await A('prExame',x.id);const cron=await p.evaluate(id=>{const q=__dir.S.g.props.find(y=>y.id===id);return q&&q.exame&&q.cron},x.id);
    await A(cron?'prVeto':'prAprov',x.id)}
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
  /* campanha da reeleição: o bom visita, debate e promete o que consegue cumprir */
  if(await p.evaluate(()=>!!__dir.S.g.camp)){if(MODO==='bom'){await A('campVis');await A('campDeb');await A('campProm','folha')}else if(Math.random()<.5)await A('campDeb')}
  /* vendas trazidas pelo diretor: o bom vende só o que vale a pena; com revenda se for cria */
  for(const v of await p.evaluate(()=>(__dir.S.g.vendP||[]).map(x=>x.id)))await A(MODO==='bom'?(Math.random()<.5?'vendR':'vendN'):'vendS',v);
  /* patrocínio master: o bom investiga e assina o seguro; o ruim assina o maior */
  {const pd=await p.evaluate(()=>{const x=patDef();return x?(x.rq===__dir.S.g.ano?2:1):0});if(pd===1&&MODO==='bom')await A('patReaj');else if(pd===2&&MODO==='bom'){await A('patRompe');await A('patRompe');console.log('ROMPEU master')}}
  if(await p.evaluate(()=>!!__dir.S.g.patOf)){const os=await p.evaluate(()=>__dir.S.g.patOf.os.map(o=>({id:o.id,v:o.v,r:o.risco})));
    if(MODO==='bom'){for(const o of os)await A('patInv',o.id);const ok=os.filter(o=>!o.r).sort((a,b)=>b.v-a.v)[0];if(ok)await A('patAc',ok.id)}else await A('patAc',os.sort((a,b)=>b.v-a.v)[0].id)}
  /* técnico: uma sondagem por temporada; troca se achar um bem melhor e o caixa aguentar */
  if(MODO==='bom'&&Math.random()<.04){await A('tecBusca');const t=await p.evaluate(()=>{const G=__dir.S.g;const c=(G.tecCand||[]).sort((a,b)=>b.q-a.q)[0];return c&&c.q>=G.tec.q+1&&G.cx>G.tec.sal*6*3?c.id:null});if(t)await A('tecHire',t)}
  for(const k of await p.evaluate(()=>__dir.S.g.agenda||[]))if(Math.random()<.5)await A('acao',k);
  /* SAF: investiga e decide pelo botão certo (modo bom) ou ao acaso (modo ruim) */
  if(await p.evaluate(()=>!!__dir.S.g.safOf)){await A('safInv','ref');if(Math.random()<.6)await A('safInv','aud');if(Math.random()<.3)await A('safNeg');
    if(await p.evaluate(()=>!!__dir.S.g.safOf)){await A('tab','painel');const k=await p.evaluate(m=>{const b=m==='ruim'?null:document.querySelector('[data-a=safVoto][data-ok],[data-a=safRec][data-ok]');return b?b.dataset.a:(Math.random()<.5?'safVoto':'safRec')},MODO);await A(k);console.log('SAF:',k)}}
  /* estádio novo */
  {const ar=await p.evaluate(()=>{const G=__dir.S.g,A=G.arena;return A?A.f:(G.cx>arEstC()*8?-1:-2)});
    if(ar===-1&&Math.random()<.05)await A('arEst');else if(ar===1&&Math.random()<.3)await A('arTer',String(Math.floor(Math.random()*3)));
    else if(ar===2){await A('arMet',['cx','fin','bot'][Math.floor(Math.random()*3)]);await A('arNm',String(Math.floor(Math.random()*4)-1));await A('arGo');await A('arGo');console.log('ARENA assinou',await p.evaluate(()=>JSON.stringify((({k,met,custo,dur})=>({k,met,custo,dur}))(__dir.S.g.arena))))}
    const mz=await p.evaluate(()=>__dir.S.g.pz.filter(z=>z.tp==='medicao'&&z.val<=__dir.S.g.cx).map(z=>z.id));for(const id of mz)await A('pagar',id)}
  /* finanças: amortiza a dívida mais cara, aplica a sobra e resgata */
  if(Math.random()<.15){const f=await p.evaluate(()=>{const G=__dir.S.g,d=G.divs.filter(x=>x.saldo>0).sort((a,b)=>b.j-a.j)[0],av=d?amortVals(d):[],ap=aplVals();return {d:d&&d.id,av:av[0],ap:ap[0],apl:!!(G.apl&&G.apl.v)}});
    if(f.av)await A('amort',f.d+':'+f.av);else if(f.ap&&Math.random()<.5)await A('aplicar',String(f.ap));if(f.apl&&Math.random()<.3)await A('resgatar')}
  if(Math.random()<.5)await A('acao','reuniao');
  if(Math.random()<.3)await A('acao','coletiva');
  /* obras: o bom investe quando o caixa cobre a obra e dois meses de folha */
  if(MODO==='bom'){const k=await p.evaluate(()=>{const G=__dir.S.g;if(G.obra)return null;const ks=['ct','med','base','loja','soc','est'].filter(k=>__dir.nivObra(k)<3&&G.cx>__dir.custoObra(k)+__dir.folhaM()*2);return ks[0]||null});if(k)await A('obra',k+':v')}
  /* de vez em quando olha a análise e ordena o elenco por uma coluna */
  if(Math.random()<.1){await A('tab','analise');await A('anJan',String([38,76,160][Math.floor(Math.random()*3)]));await A('tab','elenco');await A('ord',['n','pos','ida','ovr','pot','sal','fim','val'][Math.floor(Math.random()*8)])}
  await A('tab','painel');if((await st()).pop)continue;await A('end')}
for(const t of ['fin','elenco','tabela','analise','clube','prazos','manual']){await A('tab',t);await shot('aba-'+t)}
const final=await p.evaluate(()=>{const S=__dir.S,G=S.g;return {fase:S.phase,mand:G.mand,hist:G.hist.length,pautas:G.pautas.length,certas:G.certas}});
console.log('final',JSON.stringify(final));
console.log('saf',JSON.stringify(await p.evaluate(()=>{const G=__dir.S.g;return G&&G.saf?{inv:G.saf.inv,sol:G.saf.sol,pago:G.saf.pago,falhas:G.saf.falhas,rompida:G.saf.rompida}:null})));
console.log('historia',JSON.stringify(await p.evaluate(()=>{const G=__dir.S.g;if(!G)return null;const D=G.diario||[];return {diario:D.length,dec:D.filter(e=>e.t==='d').length,cons:D.filter(e=>e.t==='c').length,ligadas:D.filter(e=>e.t==='c'&&e.orig).length,idolos:G.idolos||[],ex:D.filter(e=>e.t==='c'&&e.orig).slice(0,2).map(c=>c.txt.slice(0,60)+' <= '+(D.find(x=>x.id===c.orig)||{}).txt)}})));
console.log('legado',JSON.stringify(await p.evaluate(()=>{const G=__dir.S.g;return G?{desaf:G.desaf,amb:G.amb,rec:G.rec&&{venda:G.rec.venda&&G.rec.venda.v,seq:G.rec.seq,gol:G.rec.gol,crias:G.rec.crias.length},jorn:G.jorn,mund:G.mund&&{camp:G.mund.camp,out:G.mund.out}}:null})));
console.log(errs.length?'ERROS:\n'+[...new Set(errs)].join('\n'):'sem erros');
await b.close();process.exit(errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
