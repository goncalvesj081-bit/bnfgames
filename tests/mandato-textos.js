/* Confere o conteúdo do Mandato: toda pauta tem opção boa para cada fato escondido, toda chave de consequência existe,
   e todo texto sai sem marca {x} sobrando, no masculino e no feminino. Uso: node tests/mandato-textos.js */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+require('path').resolve(__dirname,'../mandato.html')+'#dev&seed=3');
const r=await p.evaluate(()=>{const E=[],RU=/undefined|NaN|\[object|[{}]|=>/;let n=0;const chk=(o,t)=>{n++;if(RU.test(String(t))||!String(t).trim())E.push(o+': '+t)};
  for(const fem of [0,1])for(const modo of ['carreira','prefeitura','deputado','governo']){newGame({modo,pn:'Ana',sn:'Lima',fem,orig:'prof',part:'farol',uf:'MG',cid:3,ida:36});
    const vE=(o,e)=>{for(const k in e||{}){if(!['con','img','art','en','din','hum','bai','cam','sau','edu','obr','lim','soc','fav','pago','fut','dem','fis','vota','cx','div','fol','rec','cus','pref'].includes(k))E.push(o+' efeito desconhecido '+k);if(k==='fut'&&!FUT[e.fut[0]])E.push(o+' FUT '+e.fut[0])}};
    for(const [k,T] of Object.entries({...PAUTA,...EVT}).filter(([k,T])=>[].concat(T.c).every(c=>!CARGOS[c])||[].concat(T.c).some(c=>escCargo(c)===S.esc)))for(const h of [0,1]){const c=novoCaso(k,{h,q:'Fulano',sk:'sau'});chk(k,tp(T.t,c));chk(k,tp(T.x,c));(T.inv||[]).forEach(q=>{chk(k,tp(q.q,c));chk(k,tp(q.a[h],c))});if(T.w)chk(k,tp(T.w[h],c));if(!T.o.some(o=>par(o.q,h)===1))E.push(k+' sem opção boa para h='+h);T.o.forEach(o=>{chk(k,tp(o.t,c));chk(k,tp(par(o.r,h),c));vE(k,par(o.e,h))})}
    for(const k in FUT){chk(k,tp(fem&&FUT[k].xf||FUT[k].x,{b:1}));vE(k,FUT[k].e)}
    for(const L of [PROJ,VPROJ,PROJG,PROJD])for(const k in L)vE(k,L[k].e);
    for(const k in OBRAS)if(!SV[OBRAS[k].s])E.push('obra '+k);for(const k in FORA){chk(k,tp(FORA[k].d));vE(k,FORA[k].e);FORA[k].ev.forEach(e=>e.o.forEach(o=>{chk(k,o.t);chk(k,o.r);vE(k,o.e)}))}
    CEV.forEach(e=>{chk('cev',tp(e.x,{n:'X'}));e.o.forEach(o=>{chk('cev',tp(o.t,{}));vE('cev',o.e)})});ENTREV.forEach(e=>{if(e.c.includes('dep')||e.c.includes('gov')||S.esc==='mun')chk('ent',tp(e.t))});ENTREV.forEach(e=>e.o.forEach(o=>vE('ent',o[1])))}
  return {n,E}});
await b.close();console.log(r.n+' textos conferidos');if(r.E.length){console.log([...new Set(r.E)].join('\n'));process.exit(1)}console.log('OK')})();
