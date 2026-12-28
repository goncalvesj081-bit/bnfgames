/* Robô do Mandato: cria a carreira e joga N eleições clicando na tela de verdade; varre as abas e acusa texto quebrado.
   Uso: node tests/mandato-jogar.js [ciclos] [semente] [pasta] [bom|meio|ruim] [carreira|prefeitura|deputado|governo] [fem] */
/* FICA=1 no ambiente: o robô nunca larga o mandato no meio */
const {chromium}=require('playwright');
const N=+(process.argv[2]||4),SEED=process.argv[3]||'7',OUT=process.argv[4]||'',PERF=process.argv[5]||'bom',BOM=PERF!=='ruim',MODO=process.argv[6]||'carreira',FEM=process.argv[7]?1:0;
const RUIM=/undefined|NaN|\[object|=>|\$\{|\{\w+\}|Infinity/;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:900}});const errs=[],bad=new Set();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(m.text())});
await p.goto('file://'+require('path').resolve(__dirname,'../mandato.html')+'#dev&seed='+SEED);
let rs=+SEED;const R=()=>{rs=(rs*1103515245+12345)%2147483648;return rs/2147483648};
const vistos={};const shot=async n=>{if(OUT&&!vistos[n]){vistos[n]=1;await p.screenshot({path:OUT+'/'+n+'.png'})}};
/* clica no botão real; devolve false se ele não existe ou está desligado */
const clk=(a,v)=>p.evaluate(([a,v])=>{const L=[...document.querySelectorAll(`[data-a="${a}"]`)].filter(e=>!e.disabled&&(v==null||e.dataset.v===String(v)));if(!L.length)return false;L[0].click();return true},[a,v]);
const esc=(a)=>p.evaluate(([a,bom,r])=>{const L=[...document.querySelectorAll(`[data-a="${a}"]`)].filter(e=>!e.disabled);if(!L.length)return false;const g=L.filter(e=>!!e.dataset.ok===bom);const x=(g.length?g:L);x[Math.floor(r*x.length)].click();return true},[a,PERF==='meio'?R()<.6:BOM,R()]);
const ler=async o=>{const t=await p.evaluate(()=>document.getElementById('app').innerText);t.split('\n').filter(l=>RUIM.test(l)).forEach(l=>bad.add(o+': '+l.slice(0,150)))};
const st=()=>p.evaluate(()=>{const S=__man.S,G=S.g;return {ph:S.phase,m:G&&G.m,k:G&&G.k,h:G&&G.h,en:S.p.en,pop:G&&G.pop[0]&&G.pop[0].k,cp:S.camp&&S.camp.pop&&S.camp.pop.k,ac:S.camp&&S.camp.ac,sem:S.camp&&S.camp.sem,cx:S.c.cx,ob:G&&G.obras.filter(o=>!o.fim).length,sal:G&&isP()?contaMes().sal:0,ex:isP(),nb:S.c.bai.length,ped:G&&G.ped?G.ped.length:0,em:G&&G.em||0,din:S.p.din}});
await shot('capa');await clk('new');for(const v of ['modo:'+MODO,'fem:'+FEM,'orig:'+(BOM?'lider':'herd'),'part:praca','uf:MG','cid:3'])await clk('set',v);await p.evaluate(()=>['pn','sn'].forEach(k=>document.querySelector(`[data-v^="${k}:"]`).click()));await shot('criacao');await ler('criacao');if(!await clk('start'))throw Error('não começou');
let el=0,g=0,parado=0,ult='';
while(g++<30000){const s=await st(),sig=JSON.stringify(s);parado=sig===ult?parado+1:0;ult=sig;if(parado>60){errs.push('travou em '+sig);break}
  if(s.ph==='camp'){await ler('campanha');if(s.cp){await shot('camp-'+s.cp);if(!(await esc(s.cp==='ali'?'ali':s.cp))){await ler('camp-'+s.cp);await clk('debN')||await clk('cPopOk')}continue}
    if(s.sem===1&&s.ac===3)for(const k of BOM?['trans','obras','leis','rua','g_trans','g_obras','d_leis','d_em']:['sau','edu','contas','fisc','g_sau','g_contas','d_fisc'])await clk('prom',k);await shot('campanha-'+(el?'b':'a'));
    if(s.ac>0){let ok=false;if(s.en<20)ok=await clk('cA','desc');else if(s.din<4000)ok=await clk('cA','vaq');else{const r=R();if(BOM){if(r<.5){await clk('cB','rua');ok=await clk('cA','rua:'+Math.floor(R()*s.nb))}else ok=await clk('cA',r<.57&&await clk('cB','prefs')?'prefs:'+Math.floor(R()*s.nb):r<.65?'radio':r<.8?'redes':r<.93?'comicio':'alianca')}else ok=await clk('cA',r<.5?'redes':r<.8?'alianca':'desc')}
      if(ok)continue}
    await clk('cSem');continue}
  if(s.ph==='apura'){el++;await ler('apura');await shot('apura-'+el);console.log(await p.evaluate(()=>{const r=__man.S.apu;return `ELEIÇÃO ${r.ano} ${r.k} ${r.ok?'VENCEU':'perdeu'} ${r.pos}º ${r.pct?r.pct.toFixed(0)+'%':'de '+r.N}`}));await clk('apuOk');continue}
  if(s.ph==='bal'){await ler('balanco');await shot('balanco-'+s.k);console.log(await p.evaluate(()=>{const S=__man.S,r=S.g.bal;return `  ${r.k} ${r.ini}: ${r.saiu?'SAIU ':''}aprov ${r.ap} nota ${r.nota} boas ${r.boas}/${r.dec} obras ${r.ent} leis ${r.leis} prom ${r.pr.map(x=>x.k+(x.ok?'+':'-'))} cx ${r.cx.toFixed(2)} div ${r.div.toFixed(2)} fol ${r.fol.toFixed(1)} | img ${S.p.img|0} con ${S.p.con|0} art ${S.p.art|0} cam ${Math.round(avg(S.c.cam.map(v=>v.rel)))} sv ${SVK.map(k=>S.c.sv[k]|0)} fav ${S.fav.length}${r.cas?' CASSADO':''}`}));await clk('balOk');continue}
  if(s.ph==='cand'){await ler('cand');await shot('cand');if(el>=N||!((R()<.25&&await clk('cand','dois'))||await clk('cand','gov')||await clk('cand','pref')||await clk('cand','dep')||await clk('cand','ver')||await clk('cand','fora'))){await clk('apoQ');await clk('apoS')}continue}
  if(s.ph==='fora'){await ler('fora');await shot('fora');if(await clk('foraN'))continue;if(await esc('foraC'))continue;const L=['radio','secr','prof','assoc'];await clk('foraP',L[Math.floor(R()*4)]);continue}
  if(s.ph==='fim'){await ler('fim');await shot('fim');console.log('FIM',await p.evaluate(()=>{const L=__man.S.leg;return JSON.stringify({n:L.n,an:L.an,pts:L.pts,tit:L.tit,conq:Object.keys(__man.S.conq)})}));await p.evaluate(()=>__man.act('adeus'));await p.waitForTimeout(900);if(OUT)await p.screenshot({path:OUT+'/despedida.png'});await p.evaluate(()=>document.querySelector('.ad-x').click());await p.waitForTimeout(600);await clk('hall');await ler('galeria');break}
  if(s.pop){await ler('aviso');await shot('aviso-'+s.pop);if(s.pop==='meio'){console.log('  meio do mandato de '+s.k);if(process.env.FICA||el>=N||R()<.35||!(await clk('meio','gov')||await clk('meio','pref')||await clk('meio','dep')||await clk('meio','ver')))await clk('meioN')}else if(s.pop==='ev'){if(!(await clk('fecha')))await esc('dec');}else if(s.pop==='ent'&&await esc('ent')){}else await clk('popOk');continue}
  if(s.m%12===0&&s.h>5)for(const t of ['painel','pautas','cidade','obras','camara','vida'])if(await clk('tab',t)){await ler(t);await shot(s.k+'-'+t)}
  /* rodada */
  await clk('tab','painel');const ps=await p.$$eval('[data-a=abre]',a=>[...new Set(a.map(x=>x.dataset.v))]);
  for(const id of ps){await clk('tab','painel');await clk('abre',id);if(BOM)await clk('inv');await shot('pauta');await esc('dec');await ler('pauta');await shot('pauta-res');await clk('fecha')}
  if(s.k==='dep'){for(const c of ['orc','etica','sau'])if(await clk('com',c))break;await clk('tab','obras');for(let i=0;i<4&&await clk('emB',Math.floor(R()*s.nb));i++){await shot('emenda');if(BOM)for(let j=0;j<3;j++)await clk('emR',j);await ler('emenda');await esc('emF')}}
  if(s.k==='gov'){await clk('tab','obras');for(let i=0;i<s.ped;i++){if(BOM)await clk('pedR');if(!(BOM&&s.cx<.1)&&await esc('pedS')){await ler('pedido');await shot('pedido')}else await clk('pedN')}}
  if(s.ex){await clk('tab','cidade');for(let i=0;i<8;i++)if(!(await p.evaluate(()=>!!document.querySelector('[data-a=secH]')))||!(await esc('secH')))break;
    if(BOM&&s.cx<-.3&&s.sal<0)for(const k of ['lim','obr',s.k==='gov'?'edu':'soc'])await clk('nv',k+':0');else if(BOM&&s.cx>1)await clk('nv','sau:2');
    await clk('tab','obras');if(s.ob<2&&(BOM?s.cx>(s.k==='gov'?.05:.15)&&s.sal>-.01:true)){const L=s.k==='gov'?['e_estr','e_deleg','e_tec','e_agua','e_hosp']:['tapa','luz','praca','creche','ubs'];await clk('obQ',L[Math.floor(R()*(BOM&&s.cx<.8?3:5))]);await clk('obN');await shot('licitacao');await ler('lic');await esc('licF')}}
  await clk('tab','camara');const ok=await p.evaluate(()=>{const x=[...document.querySelectorAll('[data-a=vota]:not(.sec)')].filter(e=>!e.disabled&&!/empr/.test(e.dataset.v));return x.length?x[0].dataset.v:null});if(ok){await clk('vota',ok);await ler('voto');continue}
  await clk('tab','painel');for(let i=0;i<5;i++){const e=(await st());if(e.pop||e.ph!=='game')break;if(!BOM){await clk('ag',['redes','radio'][Math.floor(R()*2)]);break}
    if(e.en<35){if(!(await clk('ag','casa')))break;continue}const k=['atende','cafe','radio','atende','fisc','capital'][Math.floor(R()*6)];if(k==='atende'){await clk('agB','atende');await clk('ag','atende:'+Math.floor(R()*s.nb))}else if(k==='fisc')await clk('fisc');else await clk('ag',k)}
  if(!(await st()).pop)await clk('passa')}
/* recarregar e continuar */
await b.close();console.log('erros:',errs.length?errs.slice(0,8):'nenhum');console.log('textos quebrados:',bad.size?[...bad].slice(0,10):'nenhum');process.exit(errs.length||bad.size?1:0)})();
