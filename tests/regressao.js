/* Robô que joga para GANHAR, com semente fixa.
   Uso: node tests/regressao.js [semente] [casos]
   - Joga a carreira duas vezes com a mesma semente e confere que o resultado é idêntico
     (se mudar, alguma coisa ficou não determinística ou uma refatoração mudou o jogo).
   - Mostra a taxa de vitória jogando certo: se cair muito, o jogo ficou injusto.
   Usa as marcações data-ok e window.__suits.solveMont, que só existem com #dev na URL. */
const {chromium}=require('playwright');const path=require('path');
const SEED=process.argv[2]||'42',META=+(process.argv[3]||6);
const URL='file://'+path.resolve(__dirname,'../suits.html')+'#dev&seed='+SEED;

async function partida(b){
  const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('about:blank');await p.goto(URL);await p.evaluate(()=>{try{localStorage.clear()}catch(e){}});await p.reload();
  const tryc=async s=>{const e=await p.$(s);if(!e)return false;try{await p.locator(s).first().click({timeout:1500});return true}catch(x){return false}};
  // carreira até a posse, respondendo a OAB certo
  await p.evaluate(()=>{const A=__suits.act;A('new');A('start');A('tut');A('tut');A('tutPick',addUteis('2027-04-16',5));A('tut');A('oab1');
    for(let i=0;i<20;i++){const E=S.ex,qi=E.q[E.i],k=E.perm[E.i].indexOf(QB[qi].c);A('ans1',String(k));A('next1')}
    A('oab2');__suits.solveMont();A('mExam');for(let i=0;i<4;i++){const D=S.p2.disc,q=D2[D.q[D.i]],k=(D.perm[D.i]||[0,1,2,3]).indexOf(q.c);A('ans2',String(k));A('next2')}
    A('posse');A('prometo')});
  let lastSig='',same=0;
  for(let it=0;it<2500;it++){
    const st=await p.evaluate(()=>({ph:S.phase,pop:S.g.pop[0]&&S.g.pop[0].k,closed:S.g.stats.closed}));
    if(st.ph!=='car'||st.closed>=META)break;
    if(st.pop){if(await tryc('[data-a=evC][data-ok]:not([disabled])'))continue;if(await tryc('[data-a=evC]:not([disabled])'))continue;if(await tryc('[data-a=popOk]'))continue;await p.evaluate(()=>S.g.pop.shift());continue}
    const sig=await p.evaluate(()=>S.g.date+S.g.h+JSON.stringify(S.g.cases.map(c=>c.fase+(c.m?c.m.i:'')+(c.fb?1:0)+c.asked.length+(c.ai?c.ai.i+''+c.ai.pk.length+c.ai.shown:'')+(c.algR?1:0))));
    if(sig===lastSig){if(++same>3){await p.evaluate(()=>__suits.act('end'));same=0;continue}}else same=0;lastSig=sig;
    const cid=await p.evaluate(()=>{const c=S.g.cases.find(c=>!c.done&&(c.fb||c.ai||c.jc||['atend','aceite','estrat','inicial','contest','emenda','replica','saneamento','agravo','pos','cumpr','alg','contrarraz'].includes(c.fase)||(c.aud&&c.aud.d===S.g.date&&!c.aud.ok)));return c?c.id:null});
    if(cid){await p.evaluate(id=>__suits.act('open',id),cid);
      if(await tryc('[data-a=fbOk]'))continue;
      const nAsk=await p.evaluate(id=>S.g.cases.find(c=>c.id===id).asked.length,cid);
      if(nAsk<4&&await tryc('[data-a=ask][data-ok]'))continue;
      if(await tryc('[data-a=endAt]'))continue;
      if(await tryc('[data-a=aceitar]'))continue;
      if(await p.$('[data-a=fSel]')){const g={};for(let r=0;r<6;r++){const vs=await p.$$eval('[data-a=fSel]',a=>a.map(x=>({v:x.dataset.v,ok:!!x.dataset.ok})));const nx=vs.find(x=>!g[x.v.split(':')[0]]&&x.ok)||vs.find(x=>!g[x.v.split(':')[0]]);if(!nx)break;g[nx.v.split(':')[0]]=1;await tryc(`[data-a=fSel][data-v="${nx.v}"]`)}await tryc('[data-a=fGo]');continue}
      if(await tryc('[data-a=mStart]'))continue;
      if(await p.$('[data-a=mProt],[data-a=mNext],[data-a=mEmenda]')){await p.evaluate(()=>__suits.solveMont());if(await tryc('[data-a=mProt]')||await tryc('[data-a=mEmenda]'))continue;await tryc('[data-a=mNext]');continue}
      if(await tryc('[data-a=emendar]'))continue;
      if(await tryc('[data-a=conc][data-v=recusa]'))continue;
      if(await tryc('[data-a=aijGo]'))continue;
      if(await tryc('[data-a=aijC][data-ok]:not([disabled])'))continue;
      if(await tryc('[data-a=aijQ][data-ok]:not([disabled])'))continue;
      if(await tryc('[data-a=aijN]'))continue;
      if(await p.$('[data-in=txt]')){const t=await p.evaluate(id=>{const c=S.g.cases.find(c=>c.id===id),A=TPL[c.t].alg(c);return 'Excelência, os fatos do caso mostram '+A.kw.slice(0,7).map(k=>k.replace('*','')).join(', ')+'. A prova produzida confirma essa versão. Requer, por isso, '+(c.lado==='autor'?'a procedência dos pedidos.':'a improcedência dos pedidos.')},cid);await p.fill('[data-in=txt]',t);await tryc('[data-a=alg]');continue}
      if(await p.$('[data-in=txt2]')){const t=await p.evaluate(id=>{const c=S.g.cases.find(c=>c.id===id),Q=TPL[c.t].alg(c).q;return 'Excelência, reconheço o ponto: '+Q.kw.slice(0,4).map(k=>k.replace('*','')).join(', ')+' resolvem a questão.'},cid);await p.fill('[data-in=txt2]',t);await tryc('[data-a=alg]');continue}
      if(await tryc('[data-a=algEnd]'))continue;
    }
    await p.evaluate(()=>__suits.act('ff'));
  }
  const r=await p.evaluate(()=>({date:S.g.date,stats:S.g.stats,ind:Object.fromEntries(Object.entries(S.g.ind).map(([k,v])=>[k,Math.round(v)])),cx:S.g.cx,casos:S.g.cases.map(c=>[c.t,c.fase,c.how||'',c.win==null?'':c.win,c.fee||0])}));
  await p.close();return {r,errs};
}
(async()=>{const b=await chromium.launch();
  const a=await partida(b),c=await partida(b);await b.close();
  const ja=JSON.stringify(a.r),jc=JSON.stringify(c.r);
  console.log('Semente',SEED,'·',a.r.date,'·',JSON.stringify(a.r.stats));
  const fim=a.r.casos.filter(x=>x[1]==='fim'),win=fim.filter(x=>x[3]>=1).length;
  console.log(`Vitórias jogando certo: ${win}/${fim.length} (parciais: ${fim.filter(x=>x[3]>0&&x[3]<1).length})`);
  if(a.errs.length||c.errs.length){console.log('ERROS:',a.errs.concat(c.errs).slice(0,5));process.exit(1)}
  if(ja!==jc){console.log('NÃO DETERMINÍSTICO:\n',ja,'\n',jc);process.exit(1)}
  console.log('Determinístico: as duas partidas deram o mesmo resultado.');
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
