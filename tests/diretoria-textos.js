/* Varre os textos da Diretoria: executa cada compromisso da agenda, evento e pergunta da coletiva
   em três perfis e três clubes, e acusa código vazando na tela (=>, ${, undefined, NaN). */
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['Pixel 7']})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../diretoria.html')+'#dev&seed=5');await p.waitForTimeout(500);
const A=(a,v)=>p.evaluate(([a,v])=>__dir.act(a,v),[a,v]);
for(const [orig,clube] of [['exj','Tombense'],['emp','Flamengo'],['tor','Coritiba']]){
await A('new');await p.fill('[data-in=nome]','João');await A('sorig',orig);await A('stemp','exp');
await p.evaluate(n=>{const c=CLUBES.find(x=>x.n===n);__dir.UI.setup.div=c.div;__dir.act('clube',String(c.id))},clube);await A('start');await A('tut');await A('tut');await A('elei');
for(let k=0;k<6;k++){await p.evaluate(()=>{const b=document.querySelector('[data-a=ansE][data-ok]');__dir.act('ansE',b.dataset.v)});await A('nextE');}
await A('posse');
const r=await p.evaluate(()=>{const G=__dir.S.g,bad=[],chk=(k,h)=>{if(/=>|\$\{|undefined|NaN|\[object/.test(h))bad.push(k+': '+h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,160))};
  const html=()=>document.querySelector('#app')?document.querySelector('#app').innerHTML:document.body.innerHTML;
  AGP.forEach(a=>{G.agenda=[a.k];G.acts={};G.h=99;G.cx=1e9;G.pop=[];G.agU={};__dir.render();chk('agenda '+a.k,html());try{acao(a.k)}catch(e){bad.push(a.k+' ERR '+e.message)}__dir.render();chk('agenda-pop '+a.k,html());
    if(G.pop[0]&&G.pop[0].k==='ev'){try{evChoose(0)}catch(e){bad.push(a.k+' ev ERR '+e.message)}__dir.render();chk('agenda-ev '+a.k,html())}});
  EVT.forEach(e=>{if(e.cond&&!e.cond(G))return;G.pop=[{k:'ev',id:e.id}];__dir.render();chk('ev '+e.id,html());e.o&&tx(e.o,G).forEach((o,i)=>{G.pop=[{k:'ev',id:e.id}];try{evChoose(i)}catch(x){bad.push(e.id+' ERR '+x.message)}__dir.render();chk('ev-r '+e.id+i,html())})});
  ENTREV.forEach(q=>{if(!q.cond(G))return;G.pop=[{k:'entrev',qs:[{id:q.id,rep:'R'}],i:0,ch:null,r:'',e:'',f:1}];try{__dir.render();chk('ent '+q.id,html());for(let i=0;i<3;i++){G.pop[0].ch=null;entChoose(i);__dir.render();chk('ent-r '+q.id+i,html())}}catch(x){bad.push(q.id+' ERR '+x.message)}});
  G.pop=[];return bad});
console.log(orig,clube,r.length?r:'ok');}
console.log('errs',errs);await b.close()})();
