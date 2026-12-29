/* Confere as pautas da Diretoria em vários clubes: toda pauta tem uma opção de nota 1 para cada fato escondido, toda opção roda sem erro
   nem código vazando, e as consequências (FUT) também. Confere ainda o intervalo do jogo grande. Uso: node tests/diretoria-situacoes.js */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));let ruim=0;
for(const [clube,des] of [['Flamengo',''],['Tombense',''],['Atlético-MG','real']]){
  await p.goto('about:blank');await p.goto('file://'+require('path').resolve(__dirname,'../diretoria.html')+'#dev&seed=11');await p.waitForTimeout(300);
  const A=(a,v)=>p.evaluate(([a,v])=>__dir.act(a,v),[a,v]);
  await A('new');await p.fill('[data-in=nome]','Teste');if(des)await A('sdes',des);await p.evaluate(n=>{const c=CLUBES.find(x=>x.n===n);__dir.act('sdiv',c.div);__dir.act('clube',String(c.id))},clube);
  await A('start');await A('tut');await A('tut');await A('elei');for(let k=0;k<6;k++){await p.locator('[data-a=ansE][data-ok]').first().click();await A('nextE')}await A('posse');
  const r=await p.evaluate(()=>{const bad=[],base=JSON.stringify(__dir.S),vaz=h=>/=>|\$\{|undefined|NaN|\[object/.test(h),lim=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
    let n=0;const vol=()=>{const o=JSON.parse(base);Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,o)};
    const prep=cx=>{vol();const G=S.g;G.pop=[];G.cx=cx;G.sem=6;G.abs=6;G.st.vendas=recM()*3;G.pautas=[];const g=basNovo(16);g.pot=92;basEntra(g);if(!G.ele.some(j=>j.base))G.ele[5].base=true};
    const novas=['show','mando','bloqueio','mutirao','joia16','hacker','suspeito','calote','documentario','material','denuncia'];
    novas.forEach(k=>{[1e4,1].forEach(m=>{for(let t=0;t<14;t++){prep(recM()*(m>1?20:.4));const T=PAUTA[k];if((k==='bloqueio'||k==='mutirao')&&!sitDiv())return;if(k==='mutirao'&&m===1)return;
      addPauta(k);const c=S.g.pautas[0],ops=T.ops(c);const qs=ops.map(o=>T.q(c,o.k));if(qs.some(q=>typeof q!=='number'||isNaN(q)))bad.push(k+' q inválida');if(!qs.includes(1))bad.push(k+' sem nota 1 '+JSON.stringify(c.hid));
      if(m>1)ops.forEach((o,i)=>{prep(recM()*20);S.g.pautas=[JSON.parse(JSON.stringify(c))];const cc=S.g.pautas[0];if(k==='joia16')cc.v.j=(basL().find(basJoia)||{}).id;UI.open=cc.id;UI.tab='pautas';T.inv.forEach(I=>{cc.inv[I.k]=1});__dir.render();let h=document.body.innerText;if(vaz(h))bad.push(k+' tela '+lim(h).slice(0,200));
        try{decidir(cc,o.k)}catch(e){bad.push(k+'/'+o.k+' ERR '+e.message);return}n++;if(!cc.res)bad.push(k+'/'+o.k+' não decidiu');__dir.render();h=document.body.innerText;if(vaz(h))bad.push(k+'/'+o.k+' res '+lim(h).slice(0,200));
        S.g.fut.slice().forEach(f=>{try{futDispara(f)}catch(e){bad.push('FUT '+f.k+' ERR '+e.message)}});UI.open=null;__dir.render();if(vaz(document.body.innerText))bad.push(k+'/'+o.k+' fut');if(isNaN(S.g.cx)||S.g.divs.some(d=>isNaN(d.saldo)||d.saldo<0))bad.push(k+'/'+o.k+' número ruim')});
      prep(recM());addPauta(k);try{perderPauta(S.g.pautas[0])}catch(e){bad.push(k+' perder ERR '+e.message)}}})});
    /* intervalo: cada opção, em clássico simulado */
    let it=0;const st={};for(const op of Object.keys(INTOPS))for(let i=0;i<150;i++){prep(recM()*20);const G=S.g,q=prox();if(!q)break;const g={comp:'liga',adv:q.adv,casa:q.casa,f:cl(q.adv).f,mot:'Clássico',ano:G.ano,sem:G.sem,a:i%3,b:(i>>1)%2,op:null};G.inter=g;G.pop=[{k:'inter'}];if(i===0){__dir.render();if(vaz(document.body.innerText))bad.push('intervalo tela')}
      const a=g.a,b=g.b;interDecide(op);const J=S.g.pop.find(x=>x.meio);if(!J){bad.push('intervalo sem resultado '+op);break}if(J.nos<a||J.eles<b)bad.push('placar encolheu');const g1=J.lc.ev.filter(e=>e.t==='g'&&e.m<=45).length,g2=J.lc.ev.filter(e=>e.t==='gc'&&e.m<=45).length;if(g1!==a||g2!==b)bad.push('minutos '+a+b+' '+g1+g2);const z=st[op]=st[op]||[0,0];z[0]+=J.nos-a;z[1]+=J.eles-b;it++;if(i===0){__dir.render();if(vaz(document.body.innerText))bad.push('intervalo res '+op)}}
    /* convocação */
    prep(recM()*5);const js=S.g.ele.slice(0,2);const f0=forca();S.g.selC={ids:js.map(j=>j.id),ns:js.map(j=>j.n)};S.g.pop=[{k:'ev',id:'sel_conv'}];__dir.render();if(vaz(document.body.innerText))bad.push('seleção');evChoose(0);if(!foraJ(jg(js[0].id)))bad.push('convocado não saiu');
    vol();return {bad:[...new Set(bad)],n,it,seg:Object.fromEntries(Object.entries(st).map(([k,v])=>[k,v.map(x=>(x/150).toFixed(2)).join(' x ')]))}});
  if(r.bad.length)ruim=1;console.log(clube,des,r.bad.length?r.bad.slice(0,15):'ok','· decisões',r.n,'· intervalos',r.it,'· média de gols no 2º tempo',JSON.stringify(r.seg))}
console.log('errs',errs);await b.close();process.exit(ruim||errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
