/* Robô do Boleiro: cria o jogador, passa pela peneira e joga a carreira inteira (ou N temporadas),
   respondendo avisos, eventos, propostas, renovações e empresários. A cada 8 semanas abre todas as abas
   e acusa texto quebrado na tela (undefined, NaN, [object, código).
   Uso: node tests/boleiro-jogar.js [temporadas] [semente] [pasta-de-screenshots] [bom|ruim] [posição] */
const {chromium}=require('playwright');
const N=+(process.argv[2]||30),SEED=process.argv[3]||'7',OUT=process.argv[4]||'',MODO=process.argv[5]||'bom',POSI=process.argv[6]||'ATA';
const RUIM=/undefined|NaN|\[object|=>|\$\{|function\s*\(/;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
const errs=[],bad=new Set();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|net::|Failed to load resource/.test(m.text()))errs.push('CONSOLE '+m.text())});
await p.goto('file://'+require('path').resolve(__dirname,'../boleiro.html')+'#dev&seed='+SEED);
let rnd=+SEED||7;const R=()=>{rnd=(rnd*1103515245+12345)%2147483648;return rnd/2147483648};
const shot=async n=>{if(OUT)await p.screenshot({path:OUT+'/'+n+'.png',fullPage:false})};
const A=(a,v)=>p.evaluate(([a,v])=>__bol.act(a,v==null?undefined:String(v)),[a,v]);
const txt=async onde=>{const t=await p.evaluate(()=>document.body.innerText);const m=t.split('\n').filter(l=>RUIM.test(l));m.forEach(l=>bad.add(onde+': '+l.trim().slice(0,160)))};
const st=()=>p.evaluate(()=>{const S=__bol.S;if(!S)return {};const G=S.g,q=G&&G.pop[0];return {ph:S.phase,pop:q&&q.k,ch:q&&q.ch}});
await shot('capa');
await A('new');await A('spn','Lucas');await A('ssn','Ferreira');await A('scam','Lucas Ferreira');await A('spos',POSI);await A('sest',MODO==='ruim'?'fis':'tec');await A('suf','PE');
const cid=await p.evaluate(()=>CLUBES.find(c=>c.uf==='PE'&&c.div==='B'||c.uf==='PE').id);await A('sclube',cid);await shot('setup');await A('start');await txt('peneira');await A('tut');
for(let i=0;i<3;i++){await p.locator(MODO==='ruim'?'[data-a=penA]:not([data-ok])':'[data-a=penA][data-ok]').first().click();if(i===0)await shot('peneira');await A('penN')}
await txt('peneira-fim');await shot('peneira-fim');const pg=await p.getAttribute('[data-a=penGo]','data-v');await A('penGo',pg);
console.log('Começou no',await p.evaluate(()=>{const c=CLUBES[__bol.S.g.clube];return c.n+' ('+c.div+')'}));
await shot('painel');
let temps=0,guard=0,sem=0,shots=0;
while(temps<N&&guard++<20000){let s=await st();
  if(s.ph==='fim'){console.log('FIM:',await p.evaluate(()=>{const L=__bol.S.g.leg;return `${L.cam} · ${L.nv} · ${L.ini}-${L.fim} aos ${L.ida} · ${L.j} jogos ${L.g} gols ${L.a} assist · ${L.tit.length} títulos · ${L.prem.length} prêmios · seleção ${L.sel.j}j ${L.sel.g}g · clubes ${L.pass.map(x=>x.n).join(' > ')} · patrimônio ${Math.round(L.patr/1e6)}mi · ${L.pts} pts`}));
    await p.waitForTimeout(400);await shot('despedida');await txt('despedida');await p.evaluate(()=>{const x=document.querySelector('.ad-x');if(x)x.click()});await p.waitForTimeout(600);await txt('legado');await shot('legado');await A('hall');await txt('galeria');break}
  if(s.ph==='temp'&&!s.pop){const r=await p.evaluate(()=>{const S=__bol.S,G=S.g,r=G.tempRes,P=S.p;return `${r.ano} ${P.ida}a ${r.cl!=null?CLUBES[r.cl]?CLUBES[r.cl].n:r.cl:'-'}${r.base?' base':' '+r.div} ${r.pos||'-'}º ${r.sit||''} | ${r.base?r.jb+'jb '+r.gb+'gb':r.j+'j '+r.g+'g '+r.a+'a nota '+(r.nota||'-')} | força ${r.o} pot ${P.pot} | ${r.tit.join(', ')} ${r.prem.join(', ')} ${r.cps||''} | conta ${Math.round(P.din/1e3)}k fama ${Math.round(P.fama)}`});console.log(r);
    if(temps===0){await shot('fim-temporada');}await txt('fim-temporada');temps++;
    const fim=await p.evaluate(()=>{const G=__bol.S.g;return !!(G.tempRes.obrig||G.apo)});if(fim){await A('apoJa');continue}
    await A('proxTemp');continue}
  if(s.pop){if(shots<6&&s.ch==null){await shot('aviso-'+s.pop+'-'+shots);shots++}
    if(s.pop==='ev'&&s.ch==null){await txt('evento');const iv=await p.$$eval('[data-a=evInv]:not([disabled])',a=>a.map(x=>x.dataset.v));if(iv.length&&R()<.6)await A('evInv',iv[0]);
      const v=await p.evaluate(m=>{const b=m==='ruim'?document.querySelector('[data-a=evC]:not([data-ok])'):document.querySelector('[data-a=evC][data-ok]');const all=[...document.querySelectorAll('[data-a=evC]')];return (b||all[0]).dataset.v},MODO);await A('evC',v);await txt('evento-res');continue}
    if(s.pop==='lance'){await txt('lance');const n=await p.$$eval('[data-a=lanC]',a=>a.length);await A('lanC',String(Math.floor(R()*n)));continue}
    if(s.pop==='entrev'){if(s.ch==null){await txt('coletiva');await A('entC',MODO==='ruim'?1:0)}else await A('entN');continue}
    await txt('aviso-'+s.pop);await A('popOk');continue}
  /* semana: treino, agenda, propostas, renovação, empresário */
  sem++;const tr=['tec','fis','tat','fin','leve'];await A('treino',MODO==='ruim'?'leve':tr[Math.floor(R()*4)]);
  for(let k=0;k<3;k++){const ac=await p.$$eval('[data-a=acao]:not([disabled])',a=>a.map(x=>x.dataset.v));if(!ac.length)break;const pref=MODO==='ruim'?['festa','redes','balada']:['academia','fisio','extra','familia','estudo','psico','nutri'];const v=ac.find(x=>pref.includes(x)&&R()<.7)||ac[Math.floor(R()*ac.length)];await A('acao',v);if((await st()).pop)break}
  if((await st()).pop)continue;
  const G=await p.evaluate(()=>{const G=__bol.S.g;return {props:G.props.map(x=>x.id),ren:G.ren&&G.ren.sal&&!G.ren.ok&&!G.ren.rec&&!G.ren.no,emp:G.empCand&&G.empCand.map(e=>e.id),ida:__bol.S.p.ida,apo:G.apo}});
  if(G.emp){await A('empRef',G.emp[0]);await A('tab','carreira');await txt('empresario');const v=await p.evaluate(()=>{const b=document.querySelector('[data-a=empHire][data-ok]')||document.querySelector('[data-a=empHire]');return b&&b.dataset.v});if(v)await A('empHire',v);await A('tab','painel')}
  if(G.ren){await A('tab','carreira');await txt('renovacao');if(R()<.4)await A('renP');await A('renS');await A('tab','painel')}
  for(const id of G.props){await A('tab','carreira');await A('open',id);await txt('proposta');await A('prInv',id+':ex');await A('prInv',id+':el');
    const ok=await p.evaluate(()=>{const b=document.querySelector('[data-a=prSim][data-ok]');return !!b});
    if(MODO==='ruim'?R()<.3:ok){await A('prSim',id);console.log('  Transferência:',await p.evaluate(()=>{const S=__bol.S,G=S.g,c=G.clube>=1000?null:CLUBES[G.clube];return G.ano+' sem '+G.sem+' → '+(c?c.n+' ('+c.div+')':'exterior '+G.clube)+' '+(G.ctr?Math.round(G.ctr.sal/1e3)+'k':'')}));break}else await A('prNao',id);await A('tab','painel')}
  if(G.ida>=36&&!G.apo&&R()<.08){await A('tab','carreira');await A('apoQ');await A('apoAnuncia');await A('tab','painel')}
  if(sem%8===1){for(const t of ['painel','jogos','carreira','fin','clube','analise']){await A('tab',t);await txt('aba '+t)}
    for(const c of ['hist','conq','dia','ctr']){await A('cSub',c);await txt('carreira '+c)}
    for(const k of ['tc','A','D','copa','lib','sula','mund','ucl','wc','ING']){await A('tab','jogos');await A('jk',k);await txt('jogos '+k)}await A('jk',await p.evaluate(()=>temClube()?compDe(__bol.S.g.clube):'A'));
    if(sem<40&&OUT&&sem%16===1){for(const t of ['painel','jogos','carreira','fin','clube','analise']){await A('tab',t);await shot(`aba-${t}-${sem}`)}}
    await A('tab','painel')}
  await A('end')}
console.log('Semanas jogadas:',sem,'· temporadas:',temps);
if(bad.size){console.log('TEXTO QUEBRADO ('+bad.size+'):');[...bad].slice(0,40).forEach(x=>console.log('  '+x))}
if(errs.length){console.log('ERROS ('+errs.length+'):');[...new Set(errs)].slice(0,20).forEach(x=>console.log('  '+x))}
else console.log('Sem erros de JavaScript.');
await b.close();process.exit(errs.length||bad.size?1:0)})().catch(e=>{console.error(e);process.exit(2)});
