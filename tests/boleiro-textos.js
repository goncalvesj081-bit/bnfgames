/* Varre os textos do Boleiro: executa cada compromisso da agenda, cada evento (todas as opções e
   investigações), cada pergunta da coletiva e cada consequência futura (FUT), em três fases da carreira
   (garoto da base, profissional famoso, veterano), e acusa código vazando na tela (=>, ${, undefined, NaN). */
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['Pixel 7']})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../boleiro.html')+'#dev&seed=5');await p.waitForTimeout(400);
const A=(a,v)=>p.evaluate(([a,v])=>__bol.act(a,v),[a,v]);
let falhas=0;
for(const fase of ['base','pro','vet']){
  await A('new');await A('spn','Davi');await A('ssn','Moura');await A('scam','Davi');await A('spos','MEI');await A('sest','tec');await A('suf','RS');
  await p.evaluate(()=>{const c=CLUBES.find(x=>x.uf==='RS'&&x.div==='A');__bol.act('sclube',String(c.id))});await A('start');
  await p.evaluate(()=>{startCarreira(S.pen.cl)});
  const r=await p.evaluate(fase=>{const G=S.g,P=S.p,bad=[];
    if(fase!=='base'){virarPro(80000,3);P.fama=fase==='vet'?70:45;P.din=3e6;P.ida=fase==='vet'?34:24;P.xf=fase==='vet'?78:74;P.tor=40;P.ves=80;P.tec=70;G.semJ=8;G.emp={id:'e1',n:'Rui Teles',com:10,rede:4,eti:2,ext:1,ref:1};G.jogos=[{nos:0,eles:2},{nos:1,eles:3},{nos:0,eles:1}].map(j=>Object.assign({sem:1,rot:'x',adv:G.clube===0?1:0,casa:1,es:'tit',on:1,g:0,a:0,nota:6,pen:null,cl:G.clube},j))}
    const snap=JSON.stringify(S);const reset=()=>{S=JSON.parse(snap);UI.tab='painel';UI.open=null};
    const chk=(k)=>{let h;try{render();h=document.querySelector('#app').innerText}catch(e){bad.push(k+' RENDER ERR '+e.message);return}const m=h.split('\n').filter(l=>/=>|\$\{|undefined|NaN|\[object|function\s*\(/.test(l));m.forEach(l=>bad.push(k+': '+l.trim().slice(0,160)))};
    const run=(k,f)=>{try{f()}catch(e){bad.push(k+' ERR '+e.message+' '+(e.stack||'').split('\n')[1])}};
    const dEv=id=>id==='lesao'?{sv:3,n:'ruptura do ligamento do joelho',sem:24,ok:0}:id==='atraso'?{v:150000}:id==='emprestimo'?{cl:G.clubs.find(c=>c.id!==G.clube&&c.div==='C').id}:id==='promo'?{sal:9000,anos:3}:evMk(id);
    /* agenda: fixas e convites */
    [...ACOES,...AGP].forEach(a=>{reset();const G=S.g,P=S.p;G.agenda=AGP.map(x=>x.k);G.h=99;P.en=100;chk('agenda '+a.k);run('agenda '+a.k,()=>acao(a.k));chk('agenda-res '+a.k);
      let n=0;while(G.pop.length&&n++<5){const q=G.pop[0];if(q.k==='ev'&&q.ch==null){run('agenda-ev '+a.k,()=>evChoose(0));chk('agenda-ev '+a.k)}else if(q.k==='entrev'){if(q.ch==null)run('ent',()=>entChoose(0));else run('ent',()=>entNext());chk('agenda-ent '+a.k)}else G.pop.shift()}});
    /* eventos: todas as opções e investigações, nos dois valores do fato escondido */
    EVT.forEach(e=>{if(e.peso>0&&e.cond&&!e.cond(S.g,S.p))return;[0,1].forEach(hv=>{reset();const G=S.g;let d;try{d=dEv(e.id)}catch(x){bad.push('mk '+e.id+' ERR '+x.message);return}
      ['ok','risco','grave','paga','golpe','bom','cont','viol','dono'].forEach(k=>{if(k in d)d[k]=hv});if(e.id==='lesao')d.sv=hv?3:2;
      const n=e.o(d).length;for(let i=0;i<n;i++){reset();S.g.h=99;S.g.pop=[{k:'ev',id:e.id,d:JSON.parse(JSON.stringify(d)),inv:{},ch:null}];chk('ev '+e.id);(e.inv||[]).forEach(q=>run('inv '+e.id,()=>evInv(q.k)));chk('ev-inv '+e.id);run('ev '+e.id+i,()=>evChoose(i));chk('ev-res '+e.id+':'+i)}})});
    /* lances decisivos: todas as opções de todos os lances, várias vezes (o resultado é sorteado) */
    if(fase!=='base'){const adv=G.clubs.find(c=>c.id!==G.clube&&c.div==='A').id;LANCES.forEach(D=>D.o.forEach((o,i)=>{for(let r=0;r<6;r++){reset();const G=S.g,P=S.p;P.pos=D.pos('GOL')&&!D.pos('ATA')?'GOL':'ATA';G.acts.video=r%2;
      G.lance={ano:G.ano,sem:G.sem,abs:G.abs,adv,advN:cl(adv).n,rot:'Série A · 5ª rodada',imp:r%3?1:2,k:D.k,cob:'Fulano',rival:'Beltrano',dica:r%2?'direito':null,ch:null};G.pop=[{k:'lance'}];chk('lance '+D.k);
      run('lance '+D.k+i,()=>lanceChoose(i));run('lance-jogo '+D.k+i,()=>{const ps=[];meuJogo({tipo:'liga',k:'A',h:G.clube,a:adv,rot:'Série A · 5ª rodada'},ps);G.pop=ps.concat(G.pop)});
      while(S.g.pop.length){chk('lance-res '+D.k+i);S.g.pop.shift()}}}))}
    /* coletiva */
    ENTREV.forEach(q=>{for(let i=0;i<q.o.length;i++){reset();S.g.pop=[{k:'entrev',qs:[{id:q.id,rep:'Repórter'}],i:0,ch:null,r:''}];chk('ent '+q.id);run('ent '+q.id,()=>entChoose(i));chk('ent-res '+q.id+':'+i)}});
    /* consequências futuras */
    const dF={festaFoto:{g:1},patEscandalo:{m:'Marca X'},amigoPaga:{n:'Beto',v:20000},golpe:{v:100000},investeOk:{v:100000},empDesvio:{v:50000,n:'Rui',cl:'Clube'},empRumor:{n:'Rui'},promVazia:{cl:'Clube'}};
    Object.keys(FUT).forEach(k=>{reset();run('fut '+k,()=>{fut(0,k,dF[k]||{});futDispara()});chk('fut '+k)});
    /* abas, propostas e fim de temporada */
    reset();['painel','jogos','carreira','fin','clube','analise'].forEach(t=>{UI.tab=t;chk('aba '+t)});
    run('prop',()=>{for(let i=0;i<3;i++)propNova(i===2)});S.g.props.forEach(pr=>{UI.tab='carreira';UI.open=pr.id;chk('prop '+pr.id);['ex','el','emp'].forEach(k=>run('propInv',()=>propInv(pr.id,k)));chk('prop-inv')});
    UI.open=null;run('ren',()=>{S.g.ren={sal:90000,anos:2};});chk('ren');
    reset();run('fimTemp',()=>{S.g.sem=40;fimTemporada()});chk('fim-temporada');run('popsTemp',()=>{while(S.g.pop.length){chk('pop-temp '+S.g.pop[0].k);S.g.pop.shift()}});run('novaTemp',()=>novaTemporada());chk('nova-temporada');
    reset();run('fimJogo',()=>fimJogo('apo'));chk('legado');const ad=document.querySelector('.adeus');if(ad){const t=ad.innerText.split('\n').filter(l=>/=>|\$\{|undefined|NaN|\[object/.test(l));t.forEach(l=>bad.push('despedida: '+l));ad.remove()}
    UI.screen='hall';chk('galeria');UI.screen='game';
    reset();return bad},fase);
  console.log(fase,r.length?r.slice(0,40):'ok');falhas+=r.length}
console.log(errs.length?'Erros de página: '+errs.join(' | '):'Sem erros de página.');
await b.close();process.exit(falhas||errs.length?1:0)})();
