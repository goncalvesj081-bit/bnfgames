/* Teste de save antigo do Boleiro.
   Uso: node tests/boleiro-migracao.js <ref-git-da-versão-antiga> [semanas-na-antiga] [temporadas-na-atual] [semente]
   (ex.: node tests/boleiro-migracao.js 76f41d7 60 2)
   Cria a carreira na versão antiga e joga algumas semanas. Depois abre a versão atual com o mesmo save,
   continua a carreira e joga mais temporadas, abrindo todas as abas.
   Acusa erro de JavaScript, texto quebrado na tela e dado perdido na troca de versão (jogos, gols, títulos,
   clube, conta, passagens). */
const {chromium}=require('playwright');const {execSync}=require('child_process');const path=require('path'),os=require('os'),fs=require('fs');
const REF=process.argv[2]||'HEAD~1',WK=+(process.argv[3]||90),NT=+(process.argv[4]||2),SEED=process.argv[5]||'9';
const ROOT=path.resolve(__dirname,'..'),OLD=fs.mkdtempSync(path.join(os.tmpdir(),'boleiro-old-'));
execSync(`git archive ${REF} boleiro.html boleiro $(git ls-tree --name-only ${REF} | grep '^bnf-') | tar -x -C ${OLD}`,{cwd:ROOT,shell:'/bin/bash'});
const RUIM=/undefined|NaN|\[object|=>|\$\{|function\s*\(/;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900}});
const errs=[],bad=new Set();let p;
const abre=async url=>{p=await ctx.newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|net::|Failed to load resource/.test(m.text()))errs.push('CONSOLE '+m.text())});await p.goto(url)};
const A=(a,v)=>p.evaluate(([a,v])=>__bol.act(a,v==null?undefined:String(v)),[a,v]);
const txt=async onde=>{const t=await p.evaluate(()=>document.body.innerText);t.split('\n').filter(l=>RUIM.test(l)).forEach(l=>bad.add(onde+': '+l.trim().slice(0,160)))};
const st=()=>p.evaluate(()=>{const S=__bol.S;if(!S||!S.g)return {};const G=S.g,q=G.pop[0];return {ph:S.phase,pop:q&&q.k,ch:q&&q.ch}});
const foto=()=>p.evaluate(()=>{const S=__bol.S,G=S.g;return {ano:G.ano,sem:G.sem,clube:G.clube,j:G.car.j,g:G.car.g,a:G.car.a,tits:G.tits.length,pass:G.pass.length,din:Math.round(S.p.din),xf:S.p.xf,conq:Object.keys(S.conq).length}});
/* joga: responde avisos com a melhor opção do #dev, recusa propostas, aceita renovação */
async function joga(semanas,temporadas,abas){let w=0,t=0,g=0;
  while(w<semanas&&t<temporadas&&g++<20000){const s=await st();
    if(s.ph==='fim')return 'fim';
    if(s.ph==='temp'&&!s.pop){await txt('fim-temporada');t++;const fim=await p.evaluate(()=>{const G=__bol.S.g;return !!(G.tempRes.obrig||G.apo)});await A(fim?'apoJa':'proxTemp');continue}
    if(s.pop){if(s.pop==='ev'&&s.ch==null){const v=await p.evaluate(()=>{const b=document.querySelector('[data-a=evC][data-ok]')||document.querySelector('[data-a=evC]');return b&&b.dataset.v});await A('evC',v||0);continue}
      if(s.pop==='lance'){await A('lanC',0);continue}
      if(s.pop==='entrev'){if(s.ch==null)await A('entC',0);else await A('entN');continue}
      await txt('aviso-'+s.pop);await A('popOk');continue}
    w++;await A('treino','tec');
    for(let k=0;k<2;k++){const ac=await p.$$eval('[data-a=acao]:not([disabled])',a=>a.map(x=>x.dataset.v));if(!ac.length)break;await A('acao',ac[0]);if((await st()).pop)break}
    if((await st()).pop)continue;
    const G=await p.evaluate(()=>{const G=__bol.S.g;return {props:G.props.map(x=>x.id),ren:G.ren&&G.ren.sal&&!G.ren.ok&&!G.ren.rec&&!G.ren.no,emp:G.empCand&&G.empCand.map(e=>e.id)}});
    if(G.emp)await A('empHire',G.emp[0]);if(G.ren)await A('renS');
    for(const id of G.props){const ok=await p.evaluate(id=>!temClube(),id);await A(ok?'prSim':'prNao',id);if(ok)break}
    if(abas&&w%10===1){for(const tb of ['painel','jogos','carreira','fin','clube','analise']){await A('tab',tb);await txt('aba '+tb)}
      for(const c of ['ctr','hist','conq','dia','mom']){await A('tab','carreira');await A('cSub',c);await txt('carreira '+c)}await A('tab','painel')}
    await A('end')}
  return 'ok'}
/* 1. versão antiga */
await abre('file://'+OLD+'/boleiro.html#dev&seed='+SEED);
const vOld=await p.evaluate(()=>VERSION);
await A('new');await A('spn','Teste');await A('ssn','Migração');await A('scam','Teste');await A('spos','ATA');await A('sest','tec');await A('suf','PE');
await A('sclube',await p.evaluate(()=>CLUBES.find(c=>c.uf==='PE'&&c.div==='B'||c.uf==='PE').id));await A('start');await A('tut');
for(let i=0;i<3;i++){await p.locator('[data-a=penA][data-ok]').first().click();await A('penN')}
await A('penGo',await p.getAttribute('[data-a=penGo]','data-v'));
await joga(WK,99,false);await p.evaluate(()=>save());
const antes=await foto();console.log(`Antiga (${vOld}):`,JSON.stringify(antes));
await p.close();
/* 2. versão atual, mesmo save */
await abre('file://'+ROOT+'/boleiro.html#dev&seed='+SEED);
const vNew=await p.evaluate(()=>VERSION);await A('continue');await txt('novidades');await A('newsClose');
const depois=await foto();console.log(`Atual (${vNew}):`,JSON.stringify(depois));
const perdeu=Object.keys(antes).filter(k=>antes[k]!==depois[k]);if(perdeu.length)errs.push('DADO MUDOU NA TROCA DE VERSÃO: '+perdeu.map(k=>`${k} ${antes[k]}→${depois[k]}`).join(', '));
const r=await joga(99999,NT,true);
console.log('Depois de jogar:',JSON.stringify(await foto()),r==='fim'?'(carreira terminou)':'');
if(bad.size){console.log('TEXTO QUEBRADO ('+bad.size+'):');[...bad].slice(0,30).forEach(x=>console.log('  '+x))}
if(errs.length){console.log('ERROS ('+errs.length+'):');[...new Set(errs)].slice(0,20).forEach(x=>console.log('  '+x))}else console.log('Sem erros de JavaScript.');
fs.rmSync(OLD,{recursive:true,force:true});await b.close();process.exit(errs.length||bad.size?1:0)})().catch(e=>{console.error(e);process.exit(2)});
