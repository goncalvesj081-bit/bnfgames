'use strict';
/* DIRETORIA · telas: interface, ações e inicialização
   Scripts clássicos compartilham o escopo global (carregados em ordem pelo diretoria.html). */
const bar=(v,cls)=>`<div class="bar ${cls||''}"><div style="width:${clamp(v,0,100)}%"></div></div>`;
const bd=(t,c)=>`<span class="bd ${c||''}">${esc(t)}</span>`;
const toTop=()=>{try{window.scrollTo(0,0)}catch(e){}};
const semTxt=abs=>{const n=abs-S.g.abs;return n<0?'ATRASADO':n===0?'esta semana':n===1?'próxima semana':`em ${n} semanas`};
const semCls=(z)=>{const n=z.ate-S.g.abs;return n<0?'er':n===0?'er pulse':n===1?'wa':'ok'};
const qTxt=q=>q>=1?['Ótima decisão','ok']:q>=.6?['Decisão razoável','wa']:['Decisão ruim','er'];
const LET='ABCDE';

function vCover(){const s=load();
  return `<div class="cover"><div class="pitch"></div><div class="kick">BNF GAMES apresenta</div>
  <h1>DIRETO<i>R</i>IA</h1><div class="tag">O clube é seu. A dívida também.</div>
  <div class="lines">Um clube tradicional, uma torcida apaixonada e uma dívida que ninguém teve coragem de abrir. Vença a eleição no Conselho, pague a folha em dia, investigue antes de assinar e decida o que vender, quem contratar e com quem nunca fazer negócio.<br><br>Cada decisão tem conta, prazo e consequência.</div>
  <div class="btns">${s?`<button class="btn gold" data-a="continue">Continuar mandato</button>`:''}${s||Object.keys(svIdx()).length?`<button class="btn sec" data-a="saves">Jogos salvos</button>`:''}<button class="btn ${s?'sec':'gold'}" data-a="${s?'askNew':'new'}">Nova carreira</button><button class="btn sec" data-a="hall">Galeria de presidentes</button><a class="btn sec" href="./index.html">Voltar ao BNF GAMES</a></div>
  <div class="ver">Versão ${VERSION} · <button data-a="news">Novidades e próximas atualizações</button></div></div>`}
function vSetup(){const st=UI.setup;
  return `<div style="max-width:620px;margin:0 auto;padding:28px 16px 60px">
  <div class="ttl"><h1>Candidatura</h1><span class="sub">Eleição do Conselho Deliberativo</span></div>
  <div class="memo"><div class="mb" style="font-size:15px">
  <label class="lbl">Seu nome</label><input class="input" data-in="nome" maxlength="40" placeholder="Como vai aparecer na cédula" value="${esc(st.nome)}">
  <div style="height:12px"></div><label class="lbl">Tratamento</label><div class="seg"><button class="${st.sx==='m'?'on':''}" data-a="sx" data-v="m">Presidente</button><button class="${st.sx==='f'?'on':''}" data-a="sx" data-v="f">Presidenta</button></div>
  <div style="height:12px"></div><label class="lbl">Formação</label><div class="seg wrapseg">${Object.keys(ORIG).map(k=>`<button class="${st.orig===k?'on':''}" data-a="sorig" data-v="${k}">${esc(ORIG[k].n)}</button>`).join('')}</div><p class="sm mu" style="margin:6px 0 0">${st.orig?esc(ORIG[st.orig].d):'Opcional: dá para escolher depois, na aba Clube.'}</p>
  <div style="height:12px"></div><label class="lbl">Temperamento</label><div class="seg wrapseg">${Object.keys(TEMPR).map(k=>`<button class="${st.temp===k?'on':''}" data-a="stemp" data-v="${k}">${esc(TEMPR[k].n)}</button>`).join('')}</div><p class="sm mu" style="margin:6px 0 0">${st.temp?esc(TEMPR[st.temp].d):'Muda o peso das suas escolhas na coletiva, nos eventos e na agenda.'}</p>
  <div style="height:14px"></div><label class="lbl">Modo</label><div class="seg wrapseg">${[['normal','Normal']].concat(Object.keys(DESAF).map(k=>[k,DESAF[k].n])).map(([k,n])=>`<button class="${(st.des||'normal')===k?'on':''}" data-a="sdes" data-v="${k}">${esc(n)}</button>`).join('')}</div>
  <p class="sm mu" style="margin:6px 0 0">${st.des&&DESAF[st.des]?`<b>Desafio:</b> ${esc(DESAF[st.des].d)} <b>Objetivo:</b> ${esc(DESAF[st.des].obj)}`:'Sem regras extras: o clube como ele é.'}</p>
  <div style="height:14px"></div><label class="lbl">Divisão</label><div class="seg">${DORD.filter(d=>!(st.des&&DESAF[st.des]&&DESAF[st.des].divs)||DESAF[st.des].divs.includes(d)).map(d=>`<button class="${st.div===d?'on':''}" data-a="sdiv" data-v="${d}">${DIVS[d].n}</button>`).join('')}</div>
  <p class="sm mu" style="margin:6px 0 10px">${esc(DIVS[st.div].dica)}</p>
  <label class="lbl">Clube</label><div class="clgrid">${CLUBES.filter(c=>c.div===st.div&&(st.des!=='real'||realOf(c))).sort((a,b)=>st.des==='real'?realOf(b).dv-realOf(a).dv:0).map(c=>`<button class="pick ${st.clube===c.id?'on':''}" data-a="clube" data-v="${c.id}">${escudo(c,26)}<div><b>${esc(c.n)}</b><div class="xs mu">${esc(c.cid)}/${c.uf} · torcida ${PORTE[c.por-1]}</div>${st.des==='real'?`<div class="xs b">${realLinha(realOf(c))}</div>`:''}</div></button>`).join('')}</div>
  <p class="xs mu">Os clubes são reais; escudos genéricos, só com as cores. Dirigentes, jogadores, empresas e valores são fictícios${st.des==='real'?', menos a dívida e a receita de 2025':''}.</p>${st.des==='real'&&st.clube!=null?`<p class="xs mu">${esc(CLUBES[st.clube].n)}: ${realFonte(realOf(CLUBES[st.clube]))} Outros levantamentos usam critérios diferentes.</p>`:''}</div></div>
  <button class="btn full" data-a="start" ${st.clube==null?'disabled':''}>Registrar candidatura${st.clube!=null?' · '+esc(CLUBES[st.clube].n):''}</button>
  <div style="height:8px"></div><button class="btn sec full" data-a="cover">Voltar</button></div>`}
function preBar(sub){return `<div class="side" style="position:sticky;width:100%;height:auto;flex-direction:row;justify-content:space-between;align-items:center;padding:10px 16px"><div class="lg" style="font-size:19px">DIRETO<i>R</i>IA</div><span class="xs" style="color:#A9C6B6">${esc(sub)}</span></div>`}
function vTut(){const c=CLUBES[S.escolha];let h=preBar('Eleição')+'<div class="wrap" style="margin:0 auto;max-width:720px">';
  if(S.tut===0)h+=`<div class="ttl"><h1>Noite de eleição</h1><span class="sub">${esc(c.n)} · ${esc(c.cid)}</span></div><div class="memo"><div class="mb big">
  <p>O salão nobre cheira a café requentado e a madeira velha. Nas paredes, as taças e as fotos de times históricos; no canto, uma pilha de notificações de cobrança que alguém tentou esconder atrás de uma bandeira.</p>
  <p>Seu Abílio, oitenta e um anos, sessenta de sócio, te puxa pelo braço: "Os conselheiros não querem discurso. Vão te fazer perguntas. De conta, de juros, de caráter. Quem errar o básico não leva meu voto."</p>
  <p>Ele te entrega uma pasta gasta: <b>Manual do Dirigente</b>. "Foi do último presidente que prestou. Leia antes de responder. Ler não custa nada; errar custa caro."</p></div></div>
  <div class="row"><button class="btn" data-a="tut">Continuar</button><button class="btn sec" data-a="manTab">📘 Abrir o Manual</button></div>`;
  else h+=`<div class="ttl"><h1>A sabatina</h1><span class="sub">200 conselheiros · maioria simples</span></div><div class="memo"><div class="mb big">
  <p>Seis conselheiros vão te fazer uma pergunta cada. Cada resposta certa vira votos; cada erro, burburinho.</p>
  <p>Para vencer, acerte pelo menos <b>quatro de seis</b>. Se perder, a próxima eleição traz perguntas novas.</p></div></div>
  <div class="row"><button class="btn gold" data-a="elei">Subir ao púlpito</button><button class="btn sec" data-a="manTab">📘 Manual do Dirigente</button></div>`;
  return h+'</div>'}
function vElei(){const E=S.el,q=QE[E.q[E.i]],ord=sord(4,'e'+S.tent+':'+E.i),a=E.ans[E.i];
  let h=preBar('Eleição · pergunta '+(E.i+1)+' de 6')+'<div class="wrap" style="margin:0 auto;max-width:720px">';
  h+=`<div class="ttl"><h1>Conselheir${hashS(E.i+'x')%2?'a':'o'} ${esc(['Abreu','Teixeira','Monteiro','Salgado','Prates','Bastos','Quintela','Lobo'][E.q[E.i]])}</h1><span class="sub">pergunta ${E.i+1} de 6 · ${E.ans.filter((x,i)=>x===QE[E.q[i]].c).length} acerto(s)</span></div>
  <div class="memo"><div class="mb big">${esc(q.p)}</div></div>`;
  h+=ord.map((o,i)=>{const cls=a==null?'':o===q.c?'y':o===a?'n':'';return `<button class="opt ${cls}" data-a="ansE" data-v="${o}" ${a!=null?'disabled':''} ${DEV&&o===q.c?'data-ok="1"':''}><span class="k">${LET[i]}</span><span>${esc(q.o[o])}</span></button>`}).join('');
  if(a!=null)h+=`<div class="alert ${a===q.c?'ok':'er'}"><b>${a===q.c?'Certo.':'Errado.'}</b> ${esc(q.x)} <div>${mlink([q.m])}</div></div><button class="btn" data-a="nextE">${E.i<5?'Próxima pergunta':'Apurar os votos'}</button>`;
  return h+'</div>'}
function vEleRes(){const E=S.el,ok=E.ans.filter((x,i)=>x===QE[E.q[i]].c).length,v=E.votos;
  let h=preBar('Apuração')+'<div class="wrap" style="margin:0 auto;max-width:720px">';
  h+=`<div class="ttl"><h1>${E.win?'Eleit'+(S.sx==='f'?'a':'o')+'!':'Não foi desta vez'}</h1><span class="sub">${ok} de 6 respostas certas</span></div>
  <div class="pn"><div class="vs"><div class="tm">${escudo(CLUBES[S.escolha],40)} Você</div><div class="sc">${v}<span class="mu">–</span>${200-v}</div><div class="tm r">Oposição</div></div></div><div style="height:14px"></div>
  <div class="memo"><div class="mb big">${E.win?`<p>O salão explode. Seu Abílio chora. Alguém já pendura sua foto ao lado das taças.</p><p>Amanhã cedo, o diretor financeiro estará na sua sala com uma pasta grossa. Boa sorte, ${esc(PRES().toLowerCase())}.</p>`:'<p>A oposição levou. Seu Abílio bate no seu ombro: "Estude o Manual. A próxima eleição é logo ali."</p>'}</div></div>
  <button class="btn ${E.win?'gold':''}" data-a="${E.win?'posse':'elei'}">${E.win?'Tomar posse':'Tentar a próxima eleição'}</button>`;
  return h+'</div>'}

/* ---------- casca ---------- */
const TABS=[['painel','Painel'],['pautas','Pautas'],['prazos','Prazos'],['fin','Finanças'],['elenco','Elenco'],['tabela','Tabela'],['analise','Análise'],['clube','Clube'],['manual','Manual']];
function navCount(k){const G=S.g;if(k==='pautas')return G.pautas.filter(c=>!c.res).length;if(k==='elenco')return (G.props||[]).length+(G.vendP||[]).length+(G.dir?0:1);if(k==='fin')return G.patOf||(patDef()&&patDef().rq!==G.ano)?1:0;if(k==='clube')return PF().orig&&PF().temp?0:1;if(k==='prazos')return G.pz.filter(z=>z.tp!=='pauta'&&z.ate<=G.abs+1).length;return 0}
function shell(inner){const G=S.g,c=meu(),last=S.nome.split(' ').slice(-1)[0],dt=dividaT();
  let h=`<div class="side"><div class="brandbox">${escudo(c,34)}<div><div class="lg" style="font-size:20px">DIRETO<i>R</i>IA</div><div class="who"><b>${esc(PRES())} ${esc(last)}</b><br>${esc(c.n)}</div></div></div>
  <div class="mobhd"><div class="lg" style="font-size:18px">DIRETO<i>R</i>IA</div><span>${esc(c.n)}<br>Semana ${Math.min(G.sem,SEMT())}/${SEMT()} · ${G.h}h</span><button class="mobsv" data-a="saves">Salvar</button></div>
  <nav class="nav">${TABS.map(([k,l])=>{const n=navCount(k);return `<button class="${UI.tab===k&&!UI.open?'on':''}" data-a="tab" data-v="${k}"><span>${l}</span>${n?`<i class="${k==='prazos'?'r':''}">${n}</i>`:''}</button>`}).join('')}</nav>
  <div class="sfoot"><button data-a="news">Novidades (v${VERSION})</button><button data-a="mute">${UI.mute?'Som: desligado':'Som: ligado'}</button><button data-a="saves">Salvar ou abrir jogo</button><button data-a="askNew">Nova carreira</button><button data-a="cover">Sair para a capa</button></div></div>`;
  h+=`<div class="main"><div class="ibar">${['con','tor','ves','cre'].map(k=>`<div title="${IND[k]}"><label>${IND[k]}</label><b>${Math.round(G.ind[k])}</b>${bar(G.ind[k],G.ind[k]<25?'lo':'')}</div>`).join('')}<div><label>Caixa</label><b class="${G.cx<0?'er':''}" style="${G.cx<0?'color:#FF8A7A':''}">${mi(G.cx)}</b></div><div><label>Dívida</label><b>${mi(dt)}</b></div></div><div class="wrap">${inner}</div></div>`;
  const due=G.pz.filter(z=>z.ate<=G.abs);
  h+=`<div class="foot"><div><div class="inf"><b>${G.ano} · Semana ${G.sem}/${SEMT()}</b> · ${mesN(G.sem)} · Horas: <b>${G.h}/${HSEM}</b>${due.length?` · <span class="er b">${due.length} vencimento${due.length>1?'s':''} esta semana</span>`:''}</div><button class="btn" data-a="end">Encerrar a semana ▸</button></div></div>`;
  return h}

function pzRow(z){const G=S.g,pay=z.tp!=='pauta';return `<div class="li"><div class="t"><b>${esc(z.lbl)}</b><span>${pay?mi(z.val):'decisão pendente'}${z.atr?` · atrasado há ${z.atr} semana${z.atr>1?'s':''}`:''}</span></div>${bd(semTxt(z.ate),semCls(z))}${pay?`<button class="btn sm" data-a="pagar" data-v="${z.id}" ${G.cx<z.val?'disabled':''}>Pagar</button>`:`<button class="btn sm sec" data-a="open" data-v="${z.ref}">Abrir</button>`}</div>`}
function advPos(id){const G=S.g,d=meu().div,M=mmDe(d),Q=qdDe(d);if(M&&M.f>=0)return '';if(Q&&Q.f>=0){const g=qdGrupo(Q,id);return g>=0?` (${qdOrdem(Q,Q.grp[g]).indexOf(id)+1}º no grupo)`:''}const g=grupoDe(d,id),o=g>=0?ordemIds(d,G.grp[d][g]):ordem(d);return ` (${o.indexOf(id)+1}º${g>=0?' no grupo':''})`}
function metaTxtAgora(m){const G=S.g;if(m.k==='tit'){const x=titTemp();return x.length?'conquistada: '+x.join(', '):'nenhuma taça ainda'}if(m.k==='pos')return 'hoje: '+situ().txt;if(m.k==='folha')return (G.st.atrF||0)?`${G.st.atrF} folha${G.st.atrF>1?'s':''} atrasada${G.st.atrF>1?'s':''}`:'nenhum atraso até agora';return `dívida ${mi(dividaT())} · no início ${mi(G.st.divIni)}`}
/* valores de empréstimo na escala do clube: 1-2-5 × potência de 10, até o teto de referência */
function valsEmp(){const ref=Math.max(1e5,Math.round(recM()*4/1e5)*1e5),e=Math.pow(10,Math.floor(Math.log10(ref))),c=[1,2,5,10,20,50].map(k=>k*e/10).filter(v=>v>=5e4&&v<=ref);return c.slice(-3)}
function vMetas(){const G=S.g;if(!G.metas||!G.metas.length)return '';const M=mmDe(meu().div);
  return `<div class="pn" style="margin-bottom:14px"><h3>Metas do Conselho <span>temporada ${G.ano}</span></h3>${G.metas.map(m=>{const ok=metaOk(m),cedo=(m.k==='pos'&&(M?M.f<0&&m.max<=8:!G.tab[meu().div][G.clube].j))||(m.k==='tit'&&!ok);return `<div class="li"><div class="t"><b>${esc(m.txt)}</b><span>${esc(metaTxtAgora(m))}</span></div>${bd(cedo?'em andamento':ok?'no caminho':'em risco',cedo?'':ok?'ok':'er')}</div>`}).join('')}<div class="pb xs mu" style="padding-top:6px">Cada meta cumprida vale Conselho +4 no fim da temporada; meta perdida custa Conselho. Pesam também na reeleição.</div>${vExig()}</div>`}
/* Conselho, oposição e campanha */
function vPol(){const G=S.g,O=G.opo;if(!O)return '';const C=G.camp,sa=semAssemb(),H=(G.consH||[]).slice(0,3);
  let h=`<div class="pn" style="margin-bottom:14px"><h3>Conselho e oposição <span>${mlink(['conselho'])}</span></h3>
  <div class="li"><div class="av">${face(O.n)}</div><div class="t"><b>Oposição · ${esc(O.n)}</b><span>Força ${O.f} de 100 · ${O.f>=60?'ameaça pedir o seu afastamento se o Conselho cair abaixo de 23':O.f>=40?'organizada, atenta a cada tropeço':'enfraquecida'}</span>${bar(O.f,O.f>=60?'lo':'')}</div></div>
  <div class="li"><div class="t"><b>Assembleia de prestação de contas</b><span>${G.assemb===G.ano?'Já aconteceu nesta temporada.':G.sem<=sa?'Semana '+sa+' desta temporada: três perguntas e a votação das contas.':'Na próxima temporada.'}${H.length?' · Últimas: '+H.map(x=>`${x.ano}: ${x.t.toLowerCase()} (${x.fav} a ${200-x.fav})`).join('; '):''}</span></div></div>`;
  if(C){const pq=intencao(),w=pq>100;
    h+=`<h3 style="border-top:1px solid var(--ln2)">Campanha da reeleição <span>contra ${esc(C.cand)} · eleição no fim da temporada</span></h3>
    <div class="pb"><div class="vs" style="padding:4px 0"><div class="tm">Você</div><div class="sc" style="font-size:26px">${clamp(pq,0,200)}<span class="mu">–</span>${clamp(200-pq,0,200)}</div><div class="tm r">${esc(C.cand)}</div></div>
    <p class="xs mu c" style="margin:0">Pesquisa entre os 200 conselheiros, margem de 12 votos para cada lado. ${w?(pq>112?'Vantagem fora da margem.':'Na frente, mas dentro da margem.'):(pq<88?'Atrás, fora da margem.':'Atrás, dentro da margem.')} Campanha até aqui: ${C.b>=0?'+':''}${C.b} votos.</p></div>
    <button class="li" data-a="campVis" ${G.acts.visita||G.h<3?'disabled':''}><div class="t"><b>Visitar conselheiros</b><span>Uma vez por semana. Cada rodada de visitas rende um pouco menos que a anterior.</span></div>${bd(G.acts.visita?'feito':'3 h',G.acts.visita?'ok':'')}</button>
    <button class="li" data-a="campDeb" ${C.deb?'disabled':''}><div class="t"><b>Debate com ${esc(C.cand)}</b><span>Três perguntas, uma vez só. Bem respondido, vale muitos votos; mal, tira.</span></div>${bd(C.deb?'feito':'aceitar',C.deb?'ok':'go')}</button>
    <div class="li" style="display:block"><div class="t"><b>Promessa de campanha</b><span>${C.prom?'Prometido: '+esc(promT(PROMC.find(x=>x.k===C.prom),C.promZ))+'. Será cobrada no fim da próxima temporada.':'Vale +6 votos agora. Se você vencer, ela é cobrada no fim da próxima temporada: cumprida, Conselho +5; quebrada, Conselho −10.'}</span></div>
    ${C.prom?'':`<div class="row" style="margin-top:8px">${PROMC.map(x=>{const z=dividaT()===0;return `<button class="btn sm sec" data-a="campProm" data-v="${x.k}" title="${esc(promD(x,z))}">${esc(promT(x,z))}</button>`}).join('')}</div>`}</div>`}
  else if(G.promC)h+=`<div class="li"><div class="t"><b>Promessa de campanha em andamento</b><span>${esc(promT(PROMC.find(x=>x.k===G.promC.k),G.promC.zero))} · cobrada no fim de ${G.promC.ano}.</span></div>${bd('cobrança','wa')}</div>`;
  else if(G.temp===3)h+=`<div class="li"><div class="t"><b>Eleição no fim desta temporada</b><span>A campanha começa na semana ${SEMT()-9}.</span></div></div>`;
  return h+'</div>'}
function vPainel(){const G=S.g,p=prox(),open=G.pautas.filter(c=>!c.res),pz=G.pz.slice().sort((a,b)=>a.ate-b.ate);
  let h=`<div class="ttl"><h1>Bom dia, ${esc(PRES().toLowerCase())}</h1><span class="sub">${mesN(G.sem)} de ${G.ano} · ${DIVS[meu().div].n} · ${esc(situ().txt)}</span></div>`;
  if(!G.dir)h+=`<div class="alert wa"><b>Sem diretor de futebol.</b> Sem ele, ninguém traz reforço. <button class="lnk" data-a="tab" data-v="elenco">Escolher na aba Elenco</button></div>`;
  if(G.cx<0)h+=`<div class="alert er"><b>Caixa negativo.</b> O banco cobra 4% ao mês de cheque especial. Veja a aba Finanças.</div>`;
  if(G.dia&&G.dia.length)h+=`<div class="pn" style="margin-bottom:14px"><h3>Desde a última vez</h3><div class="pb sm"><ul style="margin:0;padding-left:18px">${G.dia.slice(0,9).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>`;
  h+=`<div class="grid2"><div class="pn"><h3>Sua mesa <span>${open.length} pauta${open.length===1?'':'s'}</span></h3>${open.length?open.map(c=>`<button class="li" data-a="open" data-v="${c.id}"><div class="t"><b>${esc(nomePt(c))}</b><span>${esc(PAUTA[c.k].quem)}</span></div>${bd('decidir '+semTxt(c.ate),c.ate<=G.abs?'er pulse':'wa')}</button>`).join(''):'<div class="empty">Nenhuma pauta. Encerre a semana ou cuide das finanças.</div>'}</div>
  <div class="pn"><h3>Vencimentos <span>${pz.filter(z=>z.tp!=='pauta').length}</span></h3>${pz.filter(z=>z.tp!=='pauta').slice(0,5).map(pzRow).join('')||'<div class="empty">Nada vencendo.</div>'}</div></div><div style="height:14px"></div>`;
  h+=vJornal()+vSafOf()+vDesaf()+vMetas()+vPol();
  h+=`<div class="grid2"><div class="pn"><h3>Próximo jogo <span>${p&&classico(p.adv)?bd('clássico','go')+' ':''}${esc(rotRod())}</span></h3>${p?`<div class="vs"><div class="tm">${escudo(p.casa?meu():cl(p.adv),30)} ${esc(p.casa?meu().n:cl(p.adv).n)}</div><div class="sc" style="font-size:20px">x</div><div class="tm r">${esc(p.casa?cl(p.adv).n:meu().n)} ${escudo(p.casa?cl(p.adv):meu(),30)}</div></div><div class="pb sm mu" style="padding-top:0">${p.casa?`Em casa. Ingresso a R$ ${G.jogoEsp?G.jogoEsp.p:G.preco}.`:'Fora de casa.'} Força do time: <b>${Math.round(forca())}</b> · adversário: <b>${cl(p.adv).f}</b>${advPos(p.adv)}.</div>`:`<div class="empty">${semJogos()?`A ${DIVS[meu().div].n} já terminou para o clube: sem jogo da série até o fim da temporada (semana ${SEMT()}).`:'Sem jogo nesta semana.'}</div>`}
  ${(()=>{const c=contProx();return G.cont?`<div class="pb sm" style="border-top:1px solid var(--ln2)">🌎 <b>${CONT[G.cont.c].n}</b> · ${esc(contSitu())}${c?` · ${c.fase}: ${c.w===G.sem?'nesta semana':'semana '+c.w} contra ${esc(c.n)}${c.casa==null?', em campo neutro':c.casa?', em casa':', fora'}`:''}</div>`:''})()}
  ${mundLinha()}${G.copa?`<div style="height:10px"></div><div class="pb sm" style="border-top:1px solid var(--ln2)">🏆 <b>Copa do Brasil</b> · ${esc(copaSitu())}${(()=>{const c=copaProx();return c?` · ${esc(c.fase)}: ${c.w===G.sem?'nesta semana':'semana '+c.w} contra ${esc(cl(c.adv).n)}${c.casa==null?', em campo neutro':c.casa?', em casa':', fora'}`:''})()}</div>`:''}</div>
  <div class="pn"><h3>Agenda da semana <span>${G.h} h livres</span></h3>${ACOES.concat((G.agenda||[]).map(k=>AGP.find(x=>x.k===k)).filter(Boolean)).map((a,i)=>{const c=a.custo?a.custo(G):0;return `${i===ACOES.length?'<div class="pb xs mu" style="padding:8px 14px 2px;border-top:1px solid var(--ln2)">Compromissos desta semana (mudam toda semana)</div>':''}<button class="li" data-a="acao" data-v="${a.k}" ${G.acts[a.k]||G.h<a.h||G.cx<c?'disabled':''}><div class="t"><b>${esc(tx(a.t,G))}</b><span>${esc(tx(a.d,G))}${c?' · custa '+mi(c):''}</span></div>${bd(G.acts[a.k]?'feito':a.h+' h',G.acts[a.k]?'ok':'')}</button>`}).join('')}</div></div><div style="height:14px"></div>`;
  h+=`<div class="pn"><h3>Recados</h3>${G.msgs.slice(0,5).map(m=>`<div class="msg"><div class="h"><b>${esc(m.from)}</b><span>semana ${((m.abs-1)%SEMT())+1}</span></div><p>${esc(m.txt)}</p></div>`).join('')||'<div class="empty">Sem recados.</div>'}</div>`;
  return h}
function vPautas(){const G=S.g,open=G.pautas.filter(c=>!c.res),done=G.pautas.filter(c=>c.res);
  const row=c=>`<button class="li" data-a="open" data-v="${c.id}"><div class="t"><b>${esc(nomePt(c))}</b><span>${esc(PAUTA[c.k].quem)}${c.res?' · '+esc(c.res.txt).slice(0,90):''}</span></div>${c.res?bd(c.res.perdeu?'sem decisão':qTxt(c.res.q)[0],c.res.perdeu?'er':qTxt(c.res.q)[1]):bd('decidir '+semTxt(c.ate),'wa')}</button>`;
  return `<div class="ttl"><h1>Pautas</h1><span class="sub">investigue antes de decidir: cada pergunta custa horas da semana</span></div>
  <div class="pn"><h3>Abertas</h3>${open.map(row).join('')||'<div class="empty">Nenhuma pauta aberta.</div>'}</div><div style="height:14px"></div>
  <div class="pn"><h3>Decididas <span>${done.length}</span></h3>${done.slice(0,30).map(row).join('')||'<div class="empty">Nada decidido ainda.</div>'}</div>`}
function vPauta(c){const G=S.g,T=PAUTA[c.k],ops=T.ops(c),ord=sord(ops.length,c.id);
  let h=`<button class="lnk sm" data-a="close">← Voltar</button><div style="height:8px"></div><div class="ttl"><h1>${esc(nomePt(c))}</h1><span class="sub">${esc(T.quem)} · ${c.res?'decidida':'decidir '+semTxt(c.ate)}</span></div>
  <div class="memo"><div class="mb big">${T.intro(c)}</div></div>`;
  h+=`<div class="pn" style="margin-bottom:14px"><h3>Investigar <span>${G.h} h livres nesta semana</span></h3>${T.inv.map(I=>{const r=c.inv[I.k];return `<div class="inv"><div class="q"><b>${esc(I.q)}</b> <span class="xs mu">· ${esc(I.quem)}</span>${r?`<div class="a">${esc(I.a(c))}</div>`:c.res?`<div class="a" style="border-color:var(--er);opacity:.85"><span class="xs er b">Você não perguntou. A resposta seria:</span><br>${esc(I.a(c))}</div>`:''}</div>${!r&&!c.res?`<button class="btn sm sec" data-a="inv" data-v="${I.k}" ${G.h<I.h?'disabled':''}>${I.h} h</button>`:''}</div>`}).join('')}</div>`;
  if(!c.res){h+=`<div class="pn"><h3>Decisão</h3><div class="pb">${ord.map((i,n)=>{const o=ops[i],dis=o.dis&&o.dis(c);return `<button class="opt" data-a="dec" data-v="${o.k}" ${dis?'disabled':''} ${DEV&&T.q(c,o.k)>=1?'data-ok="1"':''}><span class="k">${LET[n]}</span><span><b>${esc(o.t)}</b><span class="d">${esc(o.d||'')}${dis?' · caixa insuficiente':''}</span></span></button>`}).join('')}</div></div>`}
  else{const q=qTxt(c.res.q),ch=c.res.op&&ops.find(o=>o.k===c.res.op),best=ops.find(o=>o.k===c.res.best);
    h+=`<div class="pn"><h3>Resultado ${c.res.perdeu?bd('prazo perdido','er'):bd(q[0],q[1])}</h3><div class="pb">${ch?`<p class="sm mu" style="margin:0 0 6px">Você escolheu: <b>${esc(ch.t)}</b></p>`:''}<p style="margin:0 0 8px">${esc(c.res.txt)}</p>${c.res.e?`<p class="sm b" style="margin:0 0 8px">${esc(c.res.e)}</p>`:''}
    <ul class="fb"><li class="${c.res.q>=1?'y':'n'}"><i>${c.res.q>=1?'✓':'!'}</i><div><b>O que estava em jogo</b><br><span class="sm">${T.why(c)}</span>${best&&c.res.op!==c.res.best?`<br><span class="sm">Melhor escolha: <b>${esc(best.t)}</b>.</span>`:''}<div>${mlink(T.m)}</div></div></li></ul></div></div>`}
  return h}
function vPrazos(){const G=S.g,pz=G.pz.slice().sort((a,b)=>a.ate-b.ate);
  return `<div class="ttl"><h1>Prazos</h1><span class="sub">a folha vence na 4ª semana de cada mês; atrasar custa vestiário, crédito e Conselho</span></div>
  <div class="pn">${pz.map(pzRow).join('')||'<div class="empty">Nenhum prazo aberto.</div>'}</div>
  <p class="xs mu">Caixa disponível: <b>${mi(G.cx)}</b>. O que não for pago até a semana do vencimento fica atrasado, e a conta continua aqui.</p>`}
function vFin(){const G=S.g,rec=recM(),fol=folhaM(),parc=G.divs.filter(d=>d.saldo>0).reduce((s,d)=>s+Math.min(d.parc,d.saldo),0),lim=limiteCred()-G.divs.filter(d=>d.tp==='emp').reduce((s,d)=>s+d.saldo,0),tx=taxaCred();
  let h=`<div class="ttl"><h1>Finanças</h1><span class="sub">valores mensais</span></div>
  <div class="grid3"><div class="pn stat"><label>Receita recorrente</label><b>${mi(rec)}</b><span class="xs mu">TV, patrocínios e sócios, sem bilheteria</span></div>
  <div class="pn stat"><label>Folha (com técnico)</label><b class="${fol/rec>.7?'er':''}">${mi(fol)}</b><span class="xs mu">${Math.round(fol/Math.max(1,rec)*100)}% da receita recorrente ${mlink(['folha'])}</span></div>
  <div class="pn stat"><label>Parcelas de dívida</label><b>${mi(parc)}</b><span class="xs mu">dívida total ${mi(dividaT())} (herdada: ${mi(G.divIni)})</span></div></div><div style="height:14px"></div>`;
  h+=`<div class="pn"><h3>Dívidas <span>juros compostos todo mês ${mlink(['juros'])}</span></h3><table class="tb"><tr><th>Credor</th><th class="n">Saldo</th><th class="n">Juros</th><th class="n hm">Parcela</th><th></th></tr>${G.divs.filter(d=>d.saldo>0).map(d=>`<tr><td>${esc(d.n)}</td><td class="n">${mi(d.saldo)}</td><td class="n">${f1(d.j*100)}% a.m.</td><td class="n hm">${mi(d.parc)}</td><td class="r"><button class="btn sm sec" data-a="reneg" data-v="${d.id}" ${d.reneg>=G.hist.length+1||G.h<3||d.j===0?'disabled':''} title="3 horas, uma vez por temporada">Renegociar · 3 h</button> ${amortVals(d).map(v=>`<button class="btn sm sec" data-a="amort" data-v="${d.id}:${v}">Amortizar ${mi(v)}</button> `).join('')}<button class="btn sm sec" data-a="quitar" data-v="${d.id}" ${G.cx<d.saldo?'disabled':''}>Quitar</button></td></tr>`).join('')||'<tr><td colspan="5" class="mu">Nenhuma dívida. Que fase!</td></tr>'}</table></div><div style="height:14px"></div>`;
  {const A=G.apl,cedo=A&&G.abs<A.car,cara=G.divs.filter(d=>d.saldo>0).sort((a,b)=>b.j-a.j)[0];
  h+=`<div class="pn" style="margin-bottom:14px"><h3>Aplicação financeira <span>${f1(APL_TX*100)}% ao mês · carência de ${APL_CAR} semanas ${mlink(['amort'])}</span></h3><div class="pb">
  ${A&&A.v>0?`<div class="kv"><span>Saldo aplicado (já com o rendimento)</span><b>${mi(A.v)}</b></div><div class="kv"><span>Quanto você aplicou</span><b>${mi(aplPr(A))}</b></div><div class="kv"><span>Rendimento até agora</span><b class="ok">+${mi(A.v-aplPr(A))}${A.um?` <span class="xs mu">(+${mi(A.um)} no último mês)</span>`:''}</b></div><div class="kv"><span>Resgate sem perda</span><b>${cedo&&A.rl?semTxt(A.car):'liberado'}</b></div>`:'<p class="sm" style="margin:0">Nada aplicado. O rendimento entra no início de cada mês.</p>'}
  <div class="row" style="margin-top:10px">${aplVals().map(v=>`<button class="btn sm sec" data-a="aplicar" data-v="${v}">Aplicar ${mi(v)}</button>`).join('')}</div>
  ${A&&A.v>0?`<div class="row" style="margin-top:8px">${rsgVals().map(v=>`<button class="btn sm sec" data-a="resgatar" data-v="${v}">Resgatar ${mi(v)}${aplPerda(A,v)?' (perde '+mi(aplPerda(A,v))+')':''}</button>`).join('')}<button class="btn sm ${aplPerda(A,A.v)?'sec':''}" data-a="resgatar" data-v="0">Resgatar tudo · ${mi(A.v)}${aplPerda(A,A.v)?' (perde '+mi(aplPerda(A,A.v))+')':''}</button></div>`:''}
  ${A&&A.v>0?`<p class="xs mu" style="margin:8px 0 0">Antes da carência, o resgate perde só o rendimento ganho desde o último aporte.</p>`:''}
  <p class="xs mu" style="margin:8px 0 0">${cara&&cara.j>APL_TX?`A dívida mais cara (${esc(cara.n)}) cobra ${f1(cara.j*100)}% ao mês: amortizá-la rende mais do que aplicar. `:''}Dinheiro aplicado não paga a folha. Taxa e carência são valores do jogo.</p></div></div>`}
  h+=`<div class="grid2"><div class="pn"><h3>Crédito no banco <span>${mlink(['credito'])}</span></h3><div class="pb"><div class="kv"><span>Limite disponível</span><b>${mi(Math.max(0,lim))}</b></div><div class="kv"><span>Taxa oferecida</span><b>${f1(tx*100)}% ao mês, 12 parcelas</b></div>
  <div class="row" style="margin-top:10px">${valsEmp().map(v=>`<button class="btn sm sec" data-a="emp" data-v="${v}" ${v>lim?'disabled':''}>Pegar ${mi(v)}</button>`).join('')}</div><p class="xs mu" style="margin:8px 0 0">Quanto melhor o seu crédito, maior o limite e menor a taxa.</p></div></div>
  <div class="pn"><h3>Ingresso padrão <span>${mlink(['elastic'])}</span></h3><div class="pb"><div class="seg" style="flex-wrap:wrap">${PRECOS.map(p=>`<button class="${G.preco===p?'on':''}" data-a="preco" data-v="${p}">R$ ${p}</button>`).join('')}</div>
  <p class="sm" style="margin:10px 0 0">Público estimado: <b>${publico(G.preco).toLocaleString('pt-BR')}</b> · renda de <b>${mi(publico(G.preco)*G.preco)}</b> por jogo em casa.${lotado(G.preco)?' <b>Estádio lotado:</b> há gente sobrando na fila, dá para cobrar mais.':''}</p></div></div></div><div style="height:14px"></div>`;
  h+=vPatOf()+vPatDef()+vSaf();
  h+=`<div class="grid2"><div class="pn"><h3>Patrocínios</h3><div class="pb">${G.pats.map(p=>`<div class="kv"><span>${esc(p.n)}${p.parado?' '+bd('sem pagar','er'):''}${p.bon?` <span class="xs mu">bônus de ${mi(p.bon)} por acesso ou título</span>`:''}</span><b>${mi(p.v)}/mês</b></div>`).join('')||'<span class="mu sm">Nenhum.</span>'}<div class="kv"><span>Sócios-torcedores (${G.soc.toLocaleString('pt-BR')} × R$ 45)</span><b>${mi(G.soc*45)}/mês</b></div><div class="kv"><span>Cota de TV · ${DIVS[meu().div].n}${G.antecip>0?` (antecipada: ${G.antecip} mês/meses sem receber)`:''}</span><b>${mi(G.antecip>0?0:tvM())}/mês</b></div></div></div>
  <div class="pn"><h3>Temporada ${G.ano}</h3><div class="pb"><div class="kv"><span>Entradas</span><b class="ok">${mi(G.st.rec)}</b></div><div class="kv"><span>Saídas pagas</span><b class="er">${mi(G.st.desp)}</b></div><div class="kv"><span>Vendas de jogadores</span><b>${mi(G.st.vendas)}</b></div><div class="kv"><span>Custo operacional</span><b>${mi(opex())}/semana</b></div></div></div></div>`;
  return h}
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
function vDir(){const G=S.g,D=G.dir,jan=janela();let h='';
  if(D){const E=ESTILOS[D.est];h+=`<div class="pn" style="margin-bottom:14px"><h3>Diretor de futebol <span>${mlink(['delega'])}</span></h3><div class="li"><div class="av">${face(D.n)}</div><div class="t"><b>${esc(D.n)}</b><span>Faro ${stars(D.faro)} · ${E.n}: ${E.d.toLowerCase()} · ${D.aprov} reforço${D.aprov===1?'':'s'} aprovado${D.aprov===1?'':'s'}</span></div><b>${mi(D.sal)}/mês</b></div>
    ${G.plan&&G.plan.jid===janId()&&jan?`<div class="pb" style="padding-bottom:0"><div class="kv"><span>Verba desta janela (reunião de planejamento)</span><b>${mi(G.plan.gasto)} gastos de ${mi(G.plan.verba)}</b></div><div class="kv"><span>Quem fecha</span><b>${G.plan.auto?'o diretor, sozinho':'você aprova cada nome'}</b></div></div>`:''}
    <div class="pb"><div class="sm" style="margin-bottom:6px">Orçamento que você dá a ele na janela</div><div class="seg">${Object.keys(ORC).map(k=>`<button class="${(G.dirOrc||'eq')===k?'on':''}" data-a="dirOrc" data-v="${k}">${ORC[k].n}</button>`).join('')}</div>
    <p class="xs mu" style="margin:8px 0 0">${jan?'Janela aberta: ele traz até 4 nomes por janela, um ou dois por semana. Cada proposta vale por duas semanas.':'Janela fechada. Janelas: semanas 1 a 6 e 18 a 22.'} Economia traz mais jogadores livres e mais baratos; Investir traz jogadores melhores e mais caros.</p>
    <button class="btn sm sec" style="margin-top:10px" data-a="dirTroca">${UI.dirTroca?'Manter o diretor':'Trocar de diretor · multa de '+mi(multaDir())}</button></div></div>`}
  if(!D||UI.dirTroca)h+=`<div class="pn" style="margin-bottom:14px"><h3>${D?'Candidatos para o lugar dele':'Contratar um diretor de futebol'} <span>${mlink(['delega'])}</span></h3>${D?'':'<div class="pb sm">Sem diretor, ninguém traz reforço. Ele busca os nomes; a decisão de contratar é sua. O faro e o estilo estão no currículo; o caráter, só nas referências.</div>'}
    ${(G.cand||[]).map(c=>{const E=ESTILOS[c.est];return `<div class="li"><div class="av">${face(c.n)}</div><div class="t"><b>${esc(c.n)}</b><span>Faro ${stars(c.faro)} · ${E.n}: ${E.d.toLowerCase()} · ${c.car} anos de carreira · ${mi(c.sal)}/mês</span>${c.ref?`<span class="refq">${esc(REF[c.eti])}</span>`:''}</div><div class="row">${c.ref?'':`<button class="btn sm sec" data-a="dirRef" data-v="${c.id}" ${G.h<2?'disabled':''}>Referências · 2 h</button>`}<button class="btn sm" data-a="dirHire" data-v="${c.id}" ${G.cx<multaDir()?'disabled':''} ${DEV&&c.eti>0?'data-ok':''}>Contratar</button></div></div>`}).join('')}
    ${D?`<div class="pb"><button class="btn sm sec" data-a="dirDem" ${G.cx<multaDir()?'disabled':''}>Só demitir · multa de ${mi(multaDir())}</button></div>`:''}</div>`;
  const ps=G.props||[];
  h+=`<div class="pn"><h3>Reforços trazidos pelo diretor ${jan?bd('janela aberta','ok'):bd('janela fechada','er')} <span>${ps.length} esperando</span></h3>${ps.length?ps.map(p=>{const mp=mediaPos(p.pos),c=custoExame();return `<div class="prop"><div class="li" style="border:0"><div class="av">${face(p.n)}</div><div class="t"><b>${esc(p.n)} · ${p.pos} · força ${p.ovr}</b><span>${p.ida} anos${p.pot?` · potencial provável ${potTxt(p)}`:''} · titulares da posição: força ${mp||'nenhum'} · salário ${mi(p.sal)}/mês · ${p.fee?'custo '+mi(p.fee):'livre'} · ${semTxt(p.ate)}</span><span class="refq">"${esc(p.txt)}"</span></div>${p.exame?bd(p.cron?'lesão crônica':'exame limpo',p.cron?'er':'ok'):''}</div>
    <div class="row" style="padding:0 14px 12px;justify-content:flex-end">${p.exame?'':`<button class="btn sm sec" data-a="prExame" data-v="${p.id}" ${G.cx<c?'disabled':''}>Exame independente · ${mi(c)}</button>`}<button class="btn sm sec" data-a="prVeto" data-v="${p.id}">Vetar</button><button class="btn sm" data-a="prAprov" data-v="${p.id}" ${!jan||G.cx<p.fee?'disabled':''} ${DEV&&!p.cron&&!p.com?'data-ok':''}>Aprovar</button></div></div>`}).join(''):`<div class="empty">${D?(jan?'Ele está procurando. Os nomes chegam ao longo da janela.':'Nada por enquanto. Na próxima janela ele traz nomes.'):'Contrate um diretor para receber nomes.'}</div>`}</div>`;
  return h}
const ORDK={n:j=>j.n,pos:j=>['GOL','ZAG','LAT','VOL','MEI','ATA'].indexOf(j.pos),ida:j=>j.ida,ovr:j=>j.ovr,pot:potSort,sal:j=>j.sal,fim:j=>j.fim,val:j=>valOf(j.ovr,j.ida)};
function ordEle(){const o=UI.ord||{k:'ovr',d:-1},f=ORDK[o.k]||ORDK.ovr;return S.g.ele.slice().sort((a,b)=>{const x=f(a),y=f(b);const c=typeof x==='string'?x.localeCompare(y,'pt-BR'):x-y;return c*o.d||b.ovr-a.ovr||String(a.id).localeCompare(String(b.id))})}
const potTxt=j=>{const f=potFaixa(j);return f?(f[0]===f[1]?''+f[0]:f[0]+'–'+f[1]):''};
function thO(k,l,cls){const o=UI.ord||{k:'ovr',d:-1},on=o.k===k;return `<th class="${cls||''}"><button class="srt ${on?'on':''}" data-a="ord" data-v="${k}" aria-sort="${on?(o.d>0?'ascending':'descending'):'none'}">${l}${on?(o.d>0?' ▲':' ▼'):''}</button></th>`}
const estrelas=q=>'★'.repeat(Math.round(q))+'☆'.repeat(5-Math.round(q));
function vTec(){const G=S.g,T=estT(),m=multaTec();
  let h=`<div class="pn" style="margin-bottom:14px"><h3>Técnico <span>perfil: ${esc(T.n)}</span></h3><div class="li"><div class="av">${face(G.tec.n)}</div><div class="t"><b>${esc(G.tec.n)}</b><span>Qualidade ${estrelas(G.tec.q)} · ${esc(T.n)}: ${esc(T.d)} · contrato até ${G.tec.fim} · multa rescisória ${mi(m)}</span></div><b>${mi(G.tec.sal)}/mês</b></div>`;
  if(G.tecCand&&G.tecCand.length)h+=`<h3 style="border-top:1px solid var(--ln2)">Técnicos disponíveis <span>trocar custa a multa de ${mi(m)} e Vestiário −2</span></h3>`+G.tecCand.map(c=>`<div class="li"><div class="av">${face(c.n)}</div><div class="t"><b>${esc(c.n)}</b><span>Qualidade ${estrelas(c.q)} · ${esc(ESTT[c.est].n)}: ${esc(ESTT[c.est].d)} · ${mi(c.sal)}/mês até ${c.fim}</span></div><button class="btn sm" data-a="tecHire" data-v="${c.id}" ${G.cx<m?'disabled':''}>Contratar</button></div>`).join('');
  else h+=`<div class="row" style="padding:0 14px 12px;justify-content:flex-end"><button class="btn sm sec" data-a="tecBusca" ${G.h<2?'disabled':''}>Sondar técnicos no mercado · 2 h</button></div>`;
  return h+'</div>'}
function vVendas(){const G=S.g,vs=G.vendP||[];
  return `<div class="pn" style="margin-bottom:14px"><h3>Propostas de venda trazidas pelo diretor <span>${vs.length} esperando</span></h3>${vs.length?vs.map(p=>{const j=G.ele.find(x=>x.id===p.j);if(!j)return '';const vr=Math.round(p.v*REV_DESC/1e4)*1e4,pf=potFaixa(j);
    return `<div class="prop"><div class="li" style="border:0"><div class="av">${face(j.n)}</div><div class="t"><b>${esc(j.n)} · ${j.pos} · força ${j.ovr}${pf?' · potencial provável '+pf[0]+'–'+pf[1]:''}</b><span>${j.ida} anos · ${esc(compradorN(p.cl))} oferece ${mi(p.v)} · valor de referência ${mi(valOf(j.ovr,j.ida))} · ${semTxt(p.ate)}</span>${p.rev?`<span class="refq">Cria da base: dá para vender por ${mi(vr)} agora e ficar com ${Math.round(REV_PCT*100)}% de uma revenda futura.</span>`:''}</div></div>
    <div class="row" style="padding:0 14px 12px;justify-content:flex-end"><button class="btn sm sec" data-a="vendN" data-v="${p.id}">Recusar</button>${p.rev?`<button class="btn sm sec" data-a="vendR" data-v="${p.id}">Vender com revenda · ${mi(vr)}</button>`:''}<button class="btn sm" data-a="vendS" data-v="${p.id}">Vender · ${mi(p.v)}</button></div></div>`}).join(''):`<div class="empty">${G.dir?(janela()?'Nenhuma proposta agora. Elas chegam ao longo da janela.':'As propostas chegam na janela de transferências.'):'Sem diretor, ninguém negocia as vendas.'} Você ainda pode pôr um jogador à venda na tabela abaixo.</div>`}${(()=>{const rv=(G.fut||[]).filter(f=>f.k==='revenda');return rv.length?`<div class="pb xs mu">Cláusulas de revenda em aberto (${Math.round(REV_PCT*100)}% da próxima venda): ${rv.map(f=>esc(f.d.n)).join(', ')}.</div>`:''})()}</div>`}
function vPatOf(){const G=S.g,P=G.patOf;if(!P||!P.os.length)return '';
  return `<div class="pn" style="margin-bottom:14px"><h3>Patrocínio master: propostas <span>${semTxt(P.ate)}</span></h3>${P.os.map(o=>`<div class="prop"><div class="li" style="border:0"><div class="t"><b>${esc(o.n)} · ${mi(o.v)}/mês</b><span>${Math.round(o.dur/38)} temporada${o.dur>38?'s':''}${o.bon?` · bônus de ${mi(o.bon)} por acesso ou título`:''}</span>${o.inv?`<span class="refq">${esc(patInvTxt(o))}</span>`:''}</div></div>
    <div class="row" style="padding:0 14px 12px;justify-content:flex-end">${o.inv?'':`<button class="btn sm sec" data-a="patInv" data-v="${o.id}" ${G.h<2?'disabled':''}>Investigar a empresa · 2 h</button>`}${o.neg?'':`<button class="btn sm sec" data-a="patNeg" data-v="${o.id}">Pedir 10% a mais</button>`}<button class="btn sm" data-a="patAc" data-v="${o.id}" ${DEV&&!o.risco?'data-ok':''}>Assinar</button></div></div>`).join('')}<div class="pb xs mu">A contraproposta pode dar certo ou fazer a empresa desistir. Assinar substitui o master atual.</div></div>`}
function vElenco(){const G=S.g,e=ordEle(),jan=janela(),es=UI.eSub||'pro',bp=basL().some(basPronto);
  let h=`<div class="ttl"><h1>Elenco</h1><span class="sub">força do time: ${Math.round(forca())} · folha ${mi(folhaM())}/mês</span></div>
  <div class="seg subtab">${[['pro','Profissional'],['base','Base']].map(([k,n])=>`<button class="${es===k?'on':''}" data-a="eSub" data-v="${k}">${n}${k==='base'?` (${basL().length})${bp?' •':''}`:''}</button>`).join('')}</div><div style="height:12px"></div>`;
  if(es==='base')return h+vBase();
  h+=`${vTec()}${vVest()}
`;
  h+=vDir()+`<div style="height:14px"></div>`+vVendas()+`
  <div class="pn" style="margin-bottom:14px"><h3>Jogadores <span>${e.length}${e.length<=ELE_MIN?` (mínimo ${ELE_MIN}: abaixo disso a base sobe garotos, e não dá para vender)`:e.length<ELE_OK?' · elenco curto: o diretor vai trazer mais nomes na janela':''} · potencial é a força provável que um jovem (até 23 anos) pode atingir · toque no título da coluna para ordenar</span></h3><table class="tb"><tr>${thO('n','Jogador')}${thO('pos','Pos')}${thO('ida','<span class="hm">Idade</span><span class="so">Id.</span>','n')}${thO('ovr','Força','n')}${thO('pot','<span class="hm">Potencial</span><span class="so">Pot.</span>','n')}${thO('sal','Salário','n')}${thO('fim','Até','n')}${thO('val','Valor','n hm')}<th></th></tr>
  ${e.map(j=>`<tr><td><b>${esc(j.n)}</b> ${j.base?bd('base','go'):''}${j.idolo?bd('ídolo','ok'):''} ${j.les?bd(j.cron?'lesão crônica':'lesionado','er'):''} ${foraJ(j)?bd(j.fora.m,'wa'):''} ${j.venda?bd('à venda','wa'):''}</td><td>${j.pos}</td><td class="n">${j.ida}</td><td class="n"><b>${j.ovr}</b></td><td class="n pot">${potTxt(j)||'<span class="mu">—</span>'}</td><td class="n sal"><span class="hm">R$ </span>${mi(j.sal).replace('R$ ','')}</td><td class="n">${j.fim}</td><td class="n hm">${mi(valOf(j.ovr,j.ida))}</td><td class="r"><button class="btn sm sec" data-a="venda" data-v="${j.id}" ${!jan&&!j.venda?'disabled':''}>${j.venda?'Tirar da venda':'<span class="hm">Pôr à venda</span><span class="so">Vender</span>'}</button></td></tr>`).join('')}</table></div>
`;
  return h}
function tabela(d,lim){const G=S.g,o=ordem(d),T=G.tab[d],at=divsAtivas(),ia=at.indexOf(d),Q=qdDe(d),P=pfDe(d),ku=P?DIVS[d].pf.diretos:Q?DIVS[d].qd.passam:ia>0?Math.min(DIVS[d].sobe||SOBE,Math.floor(o.length/4)):0,kd=ia>=0&&ia<at.length-1?Math.min(caiDe(d),Math.floor(o.length/4)):0;
  return `<table class="tb"><tr><th>#</th><th>Clube</th><th class="n">P</th><th class="n">J</th><th class="n">V</th><th class="n hm">E</th><th class="n hm">D</th><th class="n">SG</th></tr>${o.slice(0,lim||999).map((id,i)=>{const t=T[id],c=cl(id);return `<tr class="${id===G.clube?'me':''} ${i<ku?'up':P&&i<ku+DIVS[d].pf.cruz.length*2?'po':''} ${i>=o.length-kd?'dn':''}"><td>${i+1}</td><td>${escudo(c,18)} ${esc(c.n)}</td><td class="n"><b>${t.p}</b></td><td class="n">${t.j}</td><td class="n">${t.v}</td><td class="n hm">${t.e}</td><td class="n hm">${t.d}</td><td class="n">${t.gp-t.gc}</td></tr>`}).join('')}</table>`}
function tabGrupo(d,i){const G=S.g,T=G.tab[d],o=ordemIds(d,G.grp[d][i]),F=DIVS[d].grp;
  return `<div class="pn"><h3>Grupo ${nomeG(i)}</h3><table class="tb"><tr><th>#</th><th>Clube</th><th class="n">P</th><th class="n">J</th><th class="n">SG</th></tr>${o.map((id,k)=>{const t=T[id],c=cl(id);return `<tr class="${id===G.clube?'me':''} ${k<F.passam?'up':''}"><td>${k+1}</td><td>${escudo(c,16)} ${esc(c.n)} <span class="xs mu">${esc(c.uf||'')}</span></td><td class="n"><b>${t.p}</b></td><td class="n">${t.j}</td><td class="n">${t.gp-t.gc}</td></tr>`}).join('')}</table></div>`}
function tieRow(t){const G=S.g,me=t.a===G.clube||t.b===G.clube;let ga=0,gb=0;t.j.forEach(([h,w,x,y])=>{if(h===t.a){ga+=x;gb+=y}else{ga+=y;gb+=x}});
  const A=cl(t.a),B=cl(t.b),sc=t.j.length?`${ga} x ${gb}`:'x';
  return `<div class="tie ${me?'me':''}"><span class="${t.w===t.a?'b':''}">${escudo(A,16)} ${esc(A.n)}</span><span class="sc">${sc}${t.pen?' <span class="xs mu">pên.</span>':''}${t.camp?' <span class="xs mu">campanha</span>':''}</span><span class="r ${t.w===t.b?'b':''}">${esc(B.n)} ${escudo(B,16)}</span></div>`}
function vTabelaG(d){const G=S.g,M=mmDe(d),gs=G.grp[d],mg=grupoDe(d,G.clube);let h='';
  const fase=(nome,ties,po)=>`<div class="pn" style="margin-bottom:14px"><h3>${nome}</h3><div class="ties">${ties.map(tieRow).join('')}</div>${po&&po.length?`<h3>Playoff de acesso <span>eliminados nas quartas</span></h3><div class="ties">${po.map(tieRow).join('')}</div>`:''}</div>`;
  if(M.f>=0){if(M.f<FASES.length)h+=fase(FASES[M.f]+' <span>em andamento</span>',M.ties,M.po);M.hist.slice().reverse().forEach(x=>{h+=fase(FASES[x.f],x.ties,x.po)})}
  const ord=gs.map((g,i)=>i);if(mg>=0){ord.splice(mg,1);ord.unshift(mg)}
  h+=`<h2 class="gtit">Fase de grupos</h2><div class="ggrid">${ord.map(i=>tabGrupo(d,i)).join('')}</div>`;
  return h}
function tabQd(Q,i){const G=S.g;return `<div class="pn"><h3>Grupo ${'BC'[i]} <span>sobem os 2 primeiros</span></h3><table class="tb"><tr><th>#</th><th>Clube</th><th class="n">P</th><th class="n">J</th><th class="n">V</th><th class="n">SG</th></tr>${qdOrdem(Q,Q.grp[i]).map((id,k)=>{const t=Q.qt[id],c=cl(id);return `<tr class="${id===G.clube?'me':''} ${k<2?'up':''}"><td>${k+1}</td><td>${escudo(c,16)} ${esc(c.n)} <span class="xs mu">${Q.seed[id]+1}º na 1ª fase</span></td><td class="n"><b>${t.p}</b></td><td class="n">${t.j}</td><td class="n">${t.v}</td><td class="n">${t.gp-t.gc}</td></tr>`}).join('')}</table></div>`}
function vTabelaQ(d){const Q=qdDe(d);let h='';
  if(Q.fin)h+=`<div class="pn" style="margin-bottom:14px"><h3>Final <span>${Q.f>1?'encerrada':'ida e volta'}</span></h3><div class="ties">${tieRow(Q.fin)}</div></div>`;
  if(Q.f>=0)h+=`<h2 class="gtit">Quadrangular</h2><div class="ggrid">${Q.grp.map((g,i)=>tabQd(Q,i)).join('')}</div>`;
  return h+`<h2 class="gtit">Primeira fase <span class="xs mu">os 8 primeiros vão ao quadrangular</span></h2><div class="pn">${tabela(d)}</div>`}
function classifTabQ(d,lim){const G=S.g,Q=qdDe(d),o=classif(d).slice(0,lim),fo=ordem(d);const txt=id=>{const lv=Q.lv[id]||0;return lv===4?'Campeão':lv===3?'Vice · acesso':lv===2?'Acesso no quadrangular':lv===1?'Quadrangular':(fo.indexOf(id)+1)+'º na 1ª fase'};
  return `<table class="tb"><tr><th>#</th><th>Clube</th><th>Campanha</th></tr>${o.map((id,i)=>`<tr class="${id===G.clube?'me':''} ${(Q.lv[id]||0)>=2?'up':''}"><td>${i+1}</td><td>${escudo(cl(id),18)} ${esc(cl(id).n)}</td><td>${txt(id)}</td></tr>`).join('')}</table>`}
function pfPainel(d){const P=pfDe(d);if(!P||P.f<0)return '';return `<div class="pn" style="margin-bottom:14px"><h3>Playoff de acesso <span>${P.f>0?'encerrado':'ida e volta, a volta na casa do mais bem colocado'}</span></h3><div class="ties">${P.ties.map(t=>tieRow(t)).join('')}</div><div class="pb xs mu">${P.ties.map(t=>`${t.sa}º x ${t.sb}º`).join(' · ')}. Os vencedores sobem com os 2 primeiros.</div></div>`}
function classifTabP(d,lim){const G=S.g,P=pfDe(d),o=classif(d).slice(0,lim),fo=ordem(d);const txt=id=>{const lv=P.lv[id]||0,p=fo.indexOf(id)+1;return p===1?'Campeão · acesso':lv===3?'Acesso direto':lv===2?`Acesso no playoff (${p}º)`:lv===1?`Eliminado no playoff (${p}º)`:p+'º'};
  return `<table class="tb"><tr><th>#</th><th>Clube</th><th>Campanha</th></tr>${o.map((id,i)=>`<tr class="${id===G.clube?'me':''} ${(P.lv[id]||0)>=2?'up':''}"><td>${i+1}</td><td>${escudo(cl(id),18)} ${esc(cl(id).n)}</td><td>${txt(id)}</td></tr>`).join('')}</table>`}
function classifTab(d,lim){const G=S.g,o=classif(d).slice(0,lim),M=mmDe(d);const camp=lv=>lv>=7?'Campeão':lv>=6?'Vice':lv>=5?'Semifinal':lv===4.5?'Playoff (acesso)':lv===4?'Quartas':lv>=1?FASES[lv-1]:'Grupos';
  return `<table class="tb"><tr><th>#</th><th>Clube</th><th>Campanha</th></tr>${o.map((id,i)=>`<tr class="${id===G.clube?'me':''} ${(M.lv[id]||0)>=4.5?'up':''}"><td>${i+1}</td><td>${escudo(cl(id),18)} ${esc(cl(id).n)}</td><td>${camp(M.lv[id]||0)}</td></tr>`).join('')}</table>`}
function vCopa(){const G=S.g,C=G.copa,me=G.clube;const ord=ts=>ts.slice().sort((x,y)=>((y.a===me||y.b===me)?1:0)-((x.a===me||x.b===me)?1:0));
  const fase=(n,ts)=>`<div class="pn" style="margin-bottom:14px"><h3>${n}</h3><div class="ties">${ord(ts).map(tieRow).join('')}</div></div>`;
  let h=`<div class="alert ${C.camp===me?'ok':''}" style="margin-bottom:14px"><b>${esc(copaSitu())}</b>${C.camp!=null?` · campeão de ${C.ano}: ${esc(cl(C.camp).n)}`:''}</div>`;
  if(C.fase<COPA.length){const F=COPA[C.fase];h+=fase(`${F.n} <span>${F.w.length>1?'ida e volta, semanas '+F.w.join(' e '):'jogo único, semana '+F.w[0]}${F.neutro?', campo neutro':''}</span>`,C.ties)}
  C.hist.slice().reverse().forEach(x=>{h+=fase(COPA[x.f].n,x.ties)});
  return h+`<p class="xs mu">Formato da Copa do Brasil de 2027: 128 clubes. Da 1ª à 4ª fase, jogo único (empate vai para os pênaltis); da 5ª fase às semifinais, ida e volta; final em jogo único. A Série A entra na 5ª fase. No jogo, quem não é da Série A entra pelo ranking do jogo (série e força), os campeões da Série C e da Série D entram na 3ª fase, os sorteios são simplificados e as cotas por fase são valores do jogo.</p>`}
function vCont(){const G=S.g,C=G.cont,K=CONT[C.c],o=contGrpOrd(),esc2=t=>t.me?escudo(meu(),16):escudo({n:t.n,c1:t.c1,c2:t.c2},16);
  let h=`<div class="alert ${C.camp===1?'ok':''}" style="margin-bottom:14px"><b>${esc(contSitu())}</b></div>`;
  if(C.ko||C.hko){const ks=[C.hko,C.ko].filter(Boolean);h+=`<div class="pn" style="margin-bottom:14px"><h3>Mata-mata</h3>${ks.map(k=>`<div class="li"><div class="t"><b>${escudo({n:k.n,c1:k.c1,c2:k.c2},16)} ${esc(k.n)} <span class="xs mu">(${esc(k.pais)})</span></b><span>${k.j.length?k.j.map(x=>`${esc(meu().n)} ${x[0]} x ${x[1]}`).join(' · '):'a jogar'}</span></div></div>`).join('')}</div>`}
  h+=`<div class="pn" style="margin-bottom:14px"><h3>Fase de grupos <span>passam os 2 primeiros</span></h3><table class="tb"><tr><th>#</th><th>Clube</th><th class="n">P</th><th class="n">J</th><th class="n">SG</th></tr>${o.map((t,i)=>`<tr class="${t.me?'me':''} ${i<2?'up':''}"><td>${i+1}</td><td>${esc2(t)} ${esc(t.n)} ${t.pais?`<span class="xs mu">${esc(t.pais)}</span>`:''}</td><td class="n"><b>${t.p}</b></td><td class="n">${t.j}</td><td class="n">${t.gp-t.gc}</td></tr>`).join('')}</table></div>`;
  return h+`<p class="xs mu">Formato simplificado do jogo: grupo de 4 em turno e returno (semanas ${CGW.join(', ')}), oitavas, quartas e semifinal em ida e volta e final em campo neutro. Só o caminho do seu clube é jogado. Os adversários estrangeiros são fictícios; cotas e prêmios são valores do jogo. Semana com jogo continental tem mais risco de lesão.</p>`}
function vTabela(){const G=S.g,d=UI.tabDiv==='cont'&&G.cont?'cont':UI.tabDiv==='copa'&&G.copa?'copa':UI.tabDiv&&G.fix[UI.tabDiv]&&G.fix[UI.tabDiv].length?UI.tabDiv:meu().div,M=d==='copa'||d==='cont'?null:mmDe(d);
  const head=`<div class="ttl"><h1>Tabela</h1><div class="seg">${divsAtivas().map(x=>`<button class="${d===x?'on':''}" data-a="tdiv" data-v="${x}">${DIVS[x].n}</button>`).join('')}${G.copa?`<button class="${d==='copa'?'on':''}" data-a="tdiv" data-v="copa">Copa do Brasil</button>`:''}${G.cont?`<button class="${d==='cont'?'on':''}" data-a="tdiv" data-v="cont">${CONT[G.cont.c].n}</button>`:''}</div></div>`;
  if(d==='copa')return head+vCopa();
  if(d==='cont')return head+vCont();
  if(M)return head+vTabelaG(d)+`<p class="xs mu">Formato da Série D real: 96 clubes em 16 grupos regionais de 6, em turno e returno; os 4 primeiros de cada grupo vão ao mata-mata de ida e volta, e empate no agregado vai para os pênaltis. Sobem os 4 semifinalistas e os 2 vencedores do playoff entre os eliminados nas quartas. No jogo, os grupos são montados por região e os cruzamentos do mata-mata são simplificados. Como a Série C cresce para 28 clubes em 2028, a D do jogo passa a ter 92 clubes, ainda em 16 grupos (a conferir).</p>`;
  if(qdDe(d))return head+vTabelaQ(d)+`<p class="xs mu">Formato da Série C real de 2027: 24 clubes em turno único na primeira fase; os 8 primeiros vão a dois quadrangulares (1º, 4º, 5º e 8º num grupo; 2º, 3º, 6º e 7º no outro), em turno e returno. Sobem os 2 primeiros de cada grupo, e os líderes decidem o título em ida e volta. Caem os 2 últimos da primeira fase, enquanto a Série C cresce para 28 clubes (2028). Daí em diante, o jogo rebaixa 6 por temporada para manter os 28 (a conferir). Empate na final vai para os pênaltis (simplificação do jogo).</p>`;
  if(pfDe(d))return head+pfPainel(d)+`<div class="pn">${tabela(d)}</div><p class="xs mu">Formato da Série B real de 2027: 20 clubes em turno e returno (38 rodadas). Sobem direto os 2 primeiros; 3º x 6º e 4º x 5º jogam o playoff em ida e volta, e os 2 vencedores também sobem. Caem os 4 últimos. Empate no agregado do playoff: no jogo, passa o mais bem colocado (a conferir). A temporada do jogo tem 40 semanas para caber o playoff.</p>`;
  return head+`<div class="pn">${tabela(d)}</div><p class="xs mu">Formato: pontos corridos, em turno e returno (38 rodadas). Caem os 4 últimos.</p>`}
function vObras(){const G=S.g,o=G.obra;
  return `<div class="pn" style="margin-bottom:14px"><h3>Obras e melhorias <span>uma obra por vez · ${mlink(['fluxo'])}</span></h3>${o?`<div class="pb"><div class="alert ok" style="margin:0"><b>Em obra:</b> ${esc(OBRAS[o.k].n)}, nível ${nivObra(o.k)+1}. Entrega ${esc(semTxt(o.fim))}.</div></div>`:''}
  ${Object.keys(OBRAS).map(k=>{const O=OBRAS[k],n=nivObra(k),c=custoObra(k),max=n>=OBRA_MAX;return `<div class="li"><div class="t"><b>${esc(O.n)} · nível ${n} de ${OBRA_MAX}</b><span>${esc(O.d)}${max?'':` Próximo nível: ${mi(c)} à vista ou ${mi(Math.round(c*1.15/1e4)*1e4)} em 10 parcelas, ${O.sem} semanas de obra.`}</span></div>${max?bd('completo','ok'):`<div class="row"><button class="btn sm sec" data-a="obra" data-v="${k}:p" ${o?'disabled':''}>Parcelar</button><button class="btn sm" data-a="obra" data-v="${k}:v" ${o||G.cx<c?'disabled':''}>À vista</button></div>`}</div>`}).join('')}
  <div class="pb xs mu">Cada nível pronto aumenta um pouco o custo operacional (manutenção). Parcelar vira dívida com a construtora, sem juros, mas 15% mais cara.</div></div>`}
function vClube(){const G=S.g,c=meu(),sub=UI.cSub||'clube',pfx=!(PF().orig&&PF().temp);
  const SUB=[['clube','Clube'],['pres','Presidente'],['gal','Galeria'],['dia','Diário']];
  let h=`<div class="ttl"><h1>${esc(c.n)}</h1><span class="sub">${G.mand}º mandato · temporada ${G.temp} de 3</span></div>
  <div class="seg subtab">${SUB.map(([k,n])=>`<button class="${sub===k?'on':''}" data-a="cSub" data-v="${k}">${n}${k==='pres'&&pfx?' •':''}</button>`).join('')}</div><div style="height:12px"></div>`;
  if(sub==='clube')h+=`<div class="memo"><div class="mb">${esc(c.cid)}${c.uf?'/'+c.uf:''} · ${DIVS[c.div].n} · ${esc(torcLinha())} · estádio para ${capOf().toLocaleString('pt-BR')} pessoas. Escudo genérico, só com as cores do clube.</div></div>
  ${vIdent()}${vRival()}${vArena()}${vObras()}
  <div class="pn" style="margin-bottom:14px"><h3>Temporadas</h3><table class="tb"><tr><th>Ano</th><th>Divisão</th><th class="n">Posição</th><th class="n hm">Entradas</th><th class="n hm">Saídas</th><th class="n">Dívida</th><th></th></tr>${G.hist.map(r=>`<tr><td>${r.ano}</td><td>${DIVS[r.div].n}</td><td class="n">${r.posTxt?esc(r.posTxt):r.pos+'º'}</td><td class="n hm">${mi(r.rec)}</td><td class="n hm">${mi(r.desp)}</td><td class="n">${mi(r.div1)}</td><td>${r.campeao?bd('campeão','go'):''}${r.subiu?bd('acesso','ok'):''}${r.caiu?bd('rebaixado','er'):''}</td></tr>`).join('')||'<tr><td colspan="7" class="mu">Primeira temporada em andamento.</td></tr>'}</table></div>
  <button class="btn sec sm" data-a="saves">Salvar ou abrir jogo</button> <button class="btn sec sm" data-a="askRen">Renunciar ao mandato</button>`;
  else if(sub==='pres')h+=`${vPerfil()}${vVida()}${vCarr()}${vConq()}`;
  else if(sub==='gal')h+=`${vGaleria()}${vIdolos()}`;
  else h+=vDiario()||'<div class="empty">Nenhuma decisão registrada ainda.</div>';
  return h}
function vManual(){return `<div class="ttl"><h1>Manual do Dirigente</h1><span class="sub">${Object.keys(S.man).length}/${MTOT} capítulos lidos</span></div><div class="pn">${Object.keys(MAN).map(k=>`<button class="li" data-a="man" data-v="${k}"><div class="t"><b>${esc(MAN[k].n)}</b><span>${esc(MAN[k].t[0])}</span></div>${S.man[k]?bd('lido','ok'):''}</button>`).join('')}</div>`}
function vDrawer(){const M=MAN[UI.man];return `<div class="ov" data-a="manClose" style="background:rgba(8,20,14,.35)"></div><div class="drawer"><button class="lnk sm" data-a="manClose">Fechar ✕</button><h2 style="font-size:26px;margin:10px 0">${esc(M.n)}</h2>${M.t.map(p=>`<p>${esc(p)}</p>`).join('')}<p class="xs mu">Manual do Dirigente · conceito geral, sem valor de norma.</p></div>`}

/* ---------- avisos ---------- */
function vPop(){const G=S.g,p=G.pop[0];let t='',b='',f=`<button class="btn" data-a="popOk">Continuar</button>`;
  if(p.k==='jogo'){const a=p.ext?{n:p.ext.n,c1:p.ext.c1,c2:p.ext.c2}:cl(p.adv),m=meu(),L=p.casa?m:a,Rr=p.casa?a:m,gl=p.casa?p.nos:p.eles,gr=p.casa?p.eles:p.nos;const rt=p.rot||'rodada '+p.rod;t=`${p.cla?'Clássico · ':''}${rt.charAt(0).toUpperCase()+rt.slice(1)} · ${p.r==='v'?'Vitória':p.r==='e'?'Empate':'Derrota'}`;
    b=`<div class="vs"><div class="tm">${escudo(L,32)} ${esc(L.n)}</div><div class="sc">${gl}<span class="mu">–</span>${gr}</div><div class="tm r">${esc(Rr.n)} ${escudo(Rr,32)}</div></div>${p.mv?`<p class="sm mu c">Mando vendido: jogo em ${esc(p.mv)}, com a renda do promotor.</p>`:p.casa?`<p class="sm mu c">Público: ${p.pub.toLocaleString('pt-BR')} · renda ${mi(p.bil)}</p>`:''}${p.agg&&!(p.agg.unico&&!p.agg.pen)?`<p class="sm c">${p.agg.unico?'Empate no tempo normal: decidido nos pênaltis':`Agregado: ${p.agg.nos} x ${p.agg.eles}${p.agg.pen?' · decidido nos pênaltis':''}${p.agg.camp?' · empate: passa o mais bem colocado':''}`}. ${p.agg.pas?'<b>Classificado.</b>':'<b>Eliminado.</b>'}</p>`:''}<p class="sm c">${p.st?esc(p.st):p.pos+'º lugar'}${p.comp?'':' · '+DIVS[p.div].n}.</p>`+meioLinha(p)+jogoLances(p)}
  else if(p.k==='inter'){const r=interPop();t=r.t;b=r.b;f=''}
  else if(p.k==='entrev'){const qd=p.qs[p.i],q=ENTREV.find(x=>x.id===qd.id),os=q.o(G);t=`Entrevista coletiva · pergunta ${p.i+1} de ${p.qs.length}`;
    b=`<p class="sm mu">${esc(qd.rep)} pergunta:</p><p><b>"${esc(q.t(G))}"</b></p>`+(p.ch==null?sord(os.length,'en'+G.abs+':'+p.i+qd.id).map((i,k)=>`<button class="opt" data-a="entC" data-v="${i}" ${DEV&&i===0?'data-ok':''}><span class="k">${LET[k]}</span><span>${esc(os[i].t)}</span></button>`).join(''):`<p class="sm">Você: "${esc(os[p.ch].t)}"</p><div class="alert ok">${esc(p.r)}${p.e?`<br><b>${esc(p.e)}</b>`:''}</div>`);
    f=p.ch==null?'':`<button class="btn" data-a="entN">${p.i<p.qs.length-1?'Próxima pergunta':'Encerrar a entrevista'}</button>`}
  else if(p.k==='cons'){const tit={saf:'Conselho · votação da SAF',contas:'Assembleia do Conselho · prestação de contas',afast:'Pedido de afastamento · defesa em plenário',debate:'Debate da eleição'}[p.tipo];
    if(p.res){t=tit+' · resultado';const r=p.res;b=r.deb?`<div class="alert ${r.ok?'ok':'er'}">${esc(r.txt)}</div>`:`<div class="vs"><div class="tm">${p.tipo==='afast'?'Contra o afastamento':p.tipo==='saf'?'A favor da SAF':'A favor das contas'}</div><div class="sc">${r.fav}<span class="mu">–</span>${r.con}</div><div class="tm r">${p.tipo==='afast'?'Pelo afastamento':'Contra'}</div></div><div class="alert ${r.ok?'ok':'er'}">${esc(r.txt)}${r.e?`<br><b>${esc(r.e)}</b>`:''}</div>`;f=`<button class="btn" data-a="consN">${r.fora?'Deixar o cargo':'Continuar'}</button>`}
    else{const qd=p.qs[p.i],q=CONS[p.tipo].find(x=>x.id===qd.id),os=q.o(G),ord=sord(os.length,p.tipo+G.abs+':'+p.i);t=`${tit} · pergunta ${p.i+1} de ${p.qs.length}`;
      b=`<p class="sm mu">${p.tipo==='debate'?esc(G.camp?G.camp.cand:'O candidato da oposição'):'Conselheir'+(hashS(qd.c+'s')%2?'a ':'o ')+esc(qd.c)} pergunta:</p><p><b>"${esc(q.t(G))}"</b></p>`+(p.ch==null?ord.map((oi,k)=>`<button class="opt" data-a="consC" data-v="${oi}" ${DEV&&os[oi].q===1?'data-ok':''}><span class="k">${LET[k]}</span><span>${esc(os[oi].t)}</span></button>`).join(''):`<p class="sm">Você: "${esc(os[p.ch].t)}"</p><div class="alert ${os[p.ch].q>0?'ok':os[p.ch].q<0?'er':''}">${esc(p.r)}${p.e?`<br><b>${esc(p.e)}</b>`:''}</div>`);
      f=(p.tipo==='saf'?`<button class="btn sec" data-a="safRet">Retirar da pauta</button>`:'')+(p.ch==null?'':`<button class="btn" data-a="consN">${p.i<p.qs.length-1?'Próxima pergunta':p.tipo==='debate'?'Encerrar o debate':'Ir à votação'}</button>`)}}
  else if(p.k==='plan'){const D=G.dir,vs=planVals(),T=planTec();t=`Reunião de planejamento · janela ${p.jid.endsWith('1')?'do início da temporada':'do meio da temporada'}`;
    b=`<div class="li" style="padding:0 0 10px"><div class="av">${face(G.tec.n)}</div><div class="t"><b>${esc(G.tec.n)}, técnico</b><span>"O que eu preciso, presidente, em ordem:"</span></div></div><ol class="sm" style="margin:0 0 12px;padding-left:20px">${T.map(x=>`<li>${esc(x.txt)}</li>`).join('')}</ol>
    ${D?`<div class="li" style="padding:0 0 10px"><div class="av">${face(D.n)}</div><div class="t"><b>${esc(D.n)}, diretor de futebol</b><span>"Me diga quanto posso gastar em transferências. Eu busco os nomes pelas carências do técnico."</span></div></div>`:'<div class="alert wa">O clube está sem diretor de futebol: a verba só será usada depois que você contratar um (aba Elenco).</div>'}
    <p class="sm" style="margin:6px 0">Caixa hoje: <b>${mi(G.cx)}</b> · folha mensal: <b>${mi(folhaM())}</b> · receita recorrente: <b>${mi(recM())}</b> por mês.</p>
    <label class="lbl">Verba para transferências nesta janela</label><div class="seg">${vs.map(v=>`<button class="${p.verba===v?'on':''}" data-a="planV" data-v="${v}">${v?mi(v):'Nada'}</button>`).join('')}</div>
    <p class="xs mu" style="margin:6px 0 10px">${p.verba?'A verba é para os valores de transferência; os salários entram na folha.':'Sem verba, o diretor só traz jogadores livres, que custam só o salário.'}</p>
    <label class="lbl">Quem fecha as contratações</label><div class="seg"><button class="${p.auto?'on':''}" data-a="planA" data-v="1">O diretor, dentro da verba</button><button class="${p.auto?'':'on'}" data-a="planA" data-v="0">Eu aprovo cada nome</button></div>`;
    f=`<button class="btn" data-a="planOk">Encerrar a reunião</button>`}
  else if(p.k==='info'){t=p.t;b=`<p>${esc(p.txt)}</p>${p.e?`<p class="sm b">${esc(p.e)}</p>`:''}${p.orig?`<div class="alert" style="margin-top:8px"><b>Por causa de:</b> ${esc(p.orig)}</div>`:''}`}
  else if(p.k==='desp'||p.k==='ass'){const x=vPopHist(p);if(!x.t)return '';t=x.t;b=x.b;f=x.f}
  else if(p.k==='arena'){const x=vPopArena(p);t=x.t;b=x.b;f=x.f}
  else if(p.k==='parado'||p.k==='premio'){const x=vPopCar(p);t=x.t;b=x.b;f=x.f}
  else if(p.k==='oferta'){const j=G.ele.find(x=>x.id===p.j);if(!j){G.pop.shift();return ''}t='Proposta por '+j.n;b=`<p>O <b>${esc(cl(p.cl).n)}</b> oferece <b>${mi(p.v)}</b> por ${esc(j.n)} (${j.pos}, ${j.ida} anos, força ${j.ovr}). Valor de referência: ${mi(valOf(j.ovr,j.ida))}.</p>`;f=`<button class="btn sec" data-a="ofNo">Recusar</button><button class="btn" data-a="ofSim">Vender</button>`}
  else if(p.k==='ev'){const e=EVT.find(x=>x.id===p.id);t=tx(e.t,G);b=`<p>${esc(tx(e.txt,G))}</p>`+(p.ch==null?tx(e.o,G).map((o,i)=>`<button class="opt" data-a="evC" data-v="${i}"><span class="k">${LET[i]}</span><span>${esc(tx(o.t,G))}</span></button>`).join(''):`<div class="alert ok">${esc(p.r)}${p.e?`<br><b>${esc(p.e)}</b>`:''}</div>`);if(p.ch==null)f=''}
  return `<div class="ov"><div class="modal"><div class="mh">${esc(t)}</div><div class="mb">${b}</div>${f?`<div class="mf">${f}</div>`:''}</div></div>`}
function vTemp(){const G=S.g,r=G.tempRes,todos=G.venc.every(v=>v.dec);
  let h=preBar('Fim de temporada')+'<div class="wrap" style="margin:0 auto;max-width:860px">';
  h+=`<div class="ttl"><h1>Temporada ${r.ano}</h1><span class="sub">${DIVS[r.div].n} · ${r.posTxt?esc(r.posTxt):r.pos+'º lugar'}</span></div>`;
  h+=r.campeao?`<div class="alert ok"><b>CAMPEÃO!</b> O ${esc(meu().n)} levantou a taça da ${DIVS[r.div].n}.</div>`:'';
  if(r.prem)h+=`<div class="alert ok"><b>Premiação da ${DIVS[r.prem.d].n}:</b> ${mi(r.prem.v)} pelo ${r.prem.pos}º lugar.</div>`;
  h+=r.subiu?`<div class="alert ok"><b>Acesso!</b> Na próxima temporada, ${DIVS[r.novaDiv].n}. A cota de TV muda de patamar.</div>`:r.caiu?`<div class="alert er"><b>Rebaixado.</b> Próxima temporada na ${DIVS[r.novaDiv].n}, com receita menor e a mesma folha.</div>`:'';
  h+=`<div class="grid2"><div class="pn"><h3>Classificação final</h3>${r.copa?`<div class="pb sm">🏆 ${esc(r.copa)}${r.copaCamp!=null&&r.copaCamp!==G.clube?' · campeão: '+esc(cl(r.copaCamp).n):''}</div>`:''}${mmDe(r.div)?classifTab(r.div,10):pfDe(r.div)&&pfDe(r.div).f>0?classifTabP(r.div,10):qdDe(r.div)?classifTabQ(r.div,10):tabela(r.div,10)}</div><div class="pn"><h3>Balanço</h3><div class="pb"><div class="kv"><span>Entradas</span><b class="ok">${mi(r.rec)}</b></div><div class="kv"><span>Saídas pagas</span><b class="er">${mi(r.desp)}</b></div><div class="kv"><span>Dívida no início</span><b>${mi(r.div0)}</b></div><div class="kv"><span>Dívida no fim</span><b>${mi(r.div1)}</b></div><div class="kv"><span>Vencimentos atrasados</span><b>${r.atr}</b></div><div class="kv"><span>Campeões</span><b>${Object.keys(r.camp).map(d=>esc(cl(r.camp[d]).n)+' ('+d+')').join(' · ')}</b></div></div></div></div><div style="height:14px"></div>`;
  if(r.cont||r.vaga||r.cla)h+=`<div class="pn" style="margin-bottom:14px"><div class="pb sm">${r.cont?'🌎 '+esc(r.cont)+'<br>':''}${r.cla?`Clássicos: ${r.cla.v} vitória(s), ${r.cla.j-r.cla.v-r.cla.d} empate(s), ${r.cla.d} derrota(s)${r.cla.v===r.cla.j?' · ganhou todos: Torcida +5, Conselho +3':!r.cla.v&&r.cla.d?' · nenhuma vitória: Torcida −4, Conselho −4':''}<br>`:''}${r.vaga?`<b>Vaga na ${esc(r.vaga)} de ${r.ano+1}.</b>`:''}</div></div>`;
  if(r.mundTxt)h+=`<div class="alert ${r.mund?'ok':''}" style="margin-bottom:14px"><b>🌍 ${esc(r.mundTxt)}</b></div>`;
  h+=vDiarioTemp(r.ano);
  if(r.desaf)h+=`<div class="alert ${r.desaf.ok?'ok':'er'}" style="margin-bottom:14px"><b>Desafio ${esc(r.desaf.n)}: ${r.desaf.ok?'cumprido!':'não cumprido.'}</b> ${esc(r.desaf.obj)}${r.desaf.ok?' Conselho +8, torcida +5.':''}</div>`;
  if(r.saf)h+=`<div class="alert ${r.saf.ok?'ok':'er'}" style="margin-bottom:14px"><b>SAF · ${esc(r.saf.inv)}:</b> ${r.saf.meta?`meta da temporada (${esc(r.saf.meta)}) ${r.saf.ok?'cumprida':'não cumprida: a próxima parcela vem pela metade'}. `:''}${r.saf.dv?`Dividendo do investidor: ${mi(r.saf.dv)}.`:'Sem lucro, sem dividendo.'}</div>`;
  if(r.promC)h+=`<div class="alert ${r.promC.ok?'ok':'er'}" style="margin-bottom:14px"><b>Promessa de campanha ${r.promC.ok?'cumprida':'quebrada'}:</b> ${esc(r.promC.t)}. ${r.promC.ok?'Conselho +5, torcida +2.':'Conselho −10, torcida −3, e a oposição ganha força.'}</div>`;
  if(r.metas&&r.metas.length)h+=`<div class="pn" style="margin-bottom:14px"><h3>Metas do Conselho <span>${r.metas.filter(m=>m.ok).length} de ${r.metas.length}</span></h3>${r.metas.map(m=>`<div class="li"><div class="t"><b>${esc(m.txt)}</b></div>${bd(m.ok?'cumprida':'não cumprida',m.ok?'ok':'er')}</div>`).join('')}</div>`;
  h+=vConv(false)+vCiclo();
  h+=`<div class="pn" style="margin-bottom:14px"><h3>Contratos que vencem <span>renovar ou liberar</span></h3>${G.venc.length?G.venc.map(v=>{const j=G.ele.find(x=>x.id===v.id);return `<div class="li"><div class="t"><b>${esc(j.n)}</b><span>${j.pos} · ${j.ida} anos · força ${j.ovr} · ganha ${mi(j.sal)}, pede ${mi(v.pede)}</span></div><div class="seg"><button class="${v.dec==='r'?'on':''}" data-a="venc" data-v="${v.id}:r">Renovar</button><button class="${v.dec==='s'?'on':''}" data-a="venc" data-v="${v.id}:s">Liberar</button></div></div>`}).join(''):'<div class="empty">Nenhum contrato vencendo.</div>'}</div>`;
  h+=`<button class="btn gold" data-a="proxTemp" ${todos?'':'disabled'}>${G.temp>=3?'Ir para a eleição':'Começar a temporada '+(G.ano+1)}</button>`;
  return h+'</div>'}
function vReel(){const G=S.g,r=G.reel;return preBar('Reeleição')+`<div class="wrap" style="margin:0 auto;max-width:720px"><div class="ttl"><h1>${r.ok?'Reeleit'+(S.sx==='f'?'a':'o')+'!':'Fim do mandato'}</h1><span class="sub">Conselho Deliberativo</span></div>
  <div class="pn"><div class="vs"><div class="tm">Você</div><div class="sc">${r.v}<span class="mu">–</span>${r.c}</div><div class="tm r">${esc(r.cand||'Oposição')}</div></div>${r.pq!=null?`<div class="pb sm mu c" style="padding-top:0">Última pesquisa: ${clamp(r.pq,0,200)} votos · campanha ${r.camp>=0?'+':''}${r.camp} · oposição com força ${r.opo}${r.prom?' · promessa: '+esc(PROMC.find(x=>x.k===r.prom).t.toLowerCase()):''}</div>`:''}</div><div style="height:14px"></div>
  <div class="memo"><div class="mb big">${r.ok?'<p>Mais três temporadas. O Conselho votou olhando a tabela, o caixa e a sua palavra.</p>':'<p>A oposição venceu. Você entrega a chave da sala e a pasta, agora mais fina ou mais grossa do que a que recebeu.</p>'}</div></div>
  <button class="btn gold" data-a="${r.ok?'pReel':'pFim'}">${r.ok?'Começar o novo mandato':'Ver o legado'}</button></div>`}
function vFim(){const G=S.g,mot={afastado:'O Conselho votou o seu afastamento.',derrota:'Você perdeu a reeleição.',renuncia:'Você renunciou ao mandato.',aposentadoria:'Você se aposentou.'}[G.fimMot]||'';
  const tit=G.hist.filter(r=>r.campeao).length,ac=G.hist.filter(r=>r.subiu).length;
  return `<div class="cover"><div class="pitch"></div><div class="kick">${esc(mot)}</div><h1 style="font-size:64px">LEGADO</h1><div class="tag">${esc(PRES())} ${esc(S.nome)} · ${esc(meu().n)}</div>
  <div class="lines">${G.hist.length} temporada(s) · ${tit} título(s) · ${ac} acesso(s)<br>Dívida herdada: <b>${mi(G.divIni)}</b> · dívida deixada: <b>${mi(dividaT())}</b><br>Caixa deixado: <b>${mi(G.cx)}</b> · ${Object.keys(G.conq).length} conquista(s) · ${Object.keys(G.amb||{}).length} ambição(ões)${(()=>{const T=trofeus(G);return T.length?'<br>Taças: '+T.map(x=>esc(x.n)+' '+x.ano).join(' · '):''})()}${G.desaf?`<br>Desafio ${esc(DESAF[G.desaf.k].n)}: <b>${G.desaf.ok?'cumprido':'não cumprido'}</b>`:''}</div>
  ${vEpi()}${G.conv?`<div class="convf" style="width:min(640px,100%);margin:0 0 22px;text-align:left;position:relative;color:var(--tx)">${vConv(true)}</div>`:''}<div class="btns"><button class="btn gold" data-a="new">Nova carreira</button><button class="btn sec" data-a="hall">Galeria de presidentes</button><a class="btn sec" href="./index.html">Voltar ao BNF GAMES</a></div></div>`}
function vNews(){return `<div class="ov"><div class="modal"><div class="mh">Novidades</div><div class="mb">${CHANGELOG.map(c=>`<p><b>${c.v} · ${esc(c.t)}</b> <span class="xs mu">${c.d}</span></p><ul class="sm">${c.i.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')}<p><b>Próximas atualizações</b></p><ul class="sm">${ROADMAP.map(r=>`<li><b>${esc(r.t)}:</b> ${esc(r.d)}</li>`).join('')}</ul></div><div class="mf"><button class="btn" data-a="newsClose">Fechar</button></div></div></div>`}
function vConfirm(){const ren=UI.modal==='ren';return `<div class="ov"><div class="modal"><div class="mh">${ren?'Renunciar?':'Começar de novo?'}</div><div class="mb"><p>${ren?'O mandato termina agora e o jogo mostra o seu legado.':'Quando você registrar a nova candidatura, ela toma o lugar do mandato atual. Para guardar o atual, salve num dos espaços antes.'}</p></div><div class="mf"><button class="btn sec" data-a="confNo">Cancelar</button>${ren?'':'<button class="btn sec" data-a="saves">Salvar antes</button>'}<button class="btn" data-a="${ren?'renuncia':'new'}">${ren?'Renunciar':'Começar sem salvar'}</button></div></div></div>`}

/* ---------- render ---------- */
function render(){let h='';
  if(UI.screen==='cover')h=vCover();else if(UI.screen==='hall')h=vHall();else if(UI.screen==='setup')h=vSetup();else if(UI.screen==='saves')h=vSaves();
  else if(S){switch(S.phase){case 'tut':h=vTut();break;case 'elei':h=vElei();break;case 'eleres':h=vEleRes();break;case 'temp':h=vTemp();{const p=S.g.pop[0];if(p&&(p.k==='jogo'||p.k==='info'))h+=vPop()}break;case 'reel':h=vReel();break;case 'fim':h=vFim();break;
    default:{const c=UI.open&&pauta(UI.open);const inner=c?vPauta(c):({painel:vPainel,pautas:vPautas,prazos:vPrazos,fin:vFin,elenco:vElenco,tabela:vTabela,analise:vAnalise,clube:vClube,manual:vManual}[UI.tab]||vPainel)();h=shell(inner);if(S.g.pop.length)h+=vPop()}}
    if(S.phase!=='car'&&UI.tab==='manual'&&S.phase!=='fim')h=preBar('Manual do Dirigente')+`<div class="wrap" style="margin:0 auto;max-width:760px"><button class="lnk sm" data-a="manBack">← Voltar</button><div style="height:8px"></div>${vManual()}</div>`}
  if(UI.man)h+=vDrawer();if(UI.modal==='news')h+=vNews();if(UI.modal==='confirm'||UI.modal==='ren')h+=vConfirm();
  if(UI.toast)h+=`<div class="toast">${esc(UI.toast)}</div>`;
  const fa=document.activeElement,fid=fa&&fa.dataset?fa.dataset.in:null,pos=fa&&fa.selectionStart;
  /* barras com rolagem lateral (abas e indicadores no celular) mantêm a posição entre renders */
  const hsc=['.nav','.ibar'].map(q=>{const e=$.querySelector(q);return e?[e.scrollLeft,e.scrollTop]:[0,0]});
  $.innerHTML=h;
  ['.nav','.ibar'].forEach((q,i)=>{const e=$.querySelector(q);if(e){e.scrollLeft=hsc[i][0];e.scrollTop=hsc[i][1]}});
  {const nv=$.querySelector('.nav'),on=nv&&nv.querySelector('button.on');if(on&&nv.scrollWidth>nv.clientWidth+2){const a=nv.getBoundingClientRect(),b=on.getBoundingClientRect();if(b.right>a.right)nv.scrollLeft+=b.right-a.right+8;else if(b.left<a.left)nv.scrollLeft-=a.left-b.left+8}}
  document.body.classList.toggle('dark',UI.screen==='cover'||(S&&S.phase==='fim'&&UI.screen==='game'));
  if(fid){const t=$.querySelector(`[data-in="${fid}"]`);if(t){t.focus();try{t.selectionStart=t.selectionEnd=pos}catch(e){}}}}

/* ---------- ações ---------- */
function startElei(){S.tent++;const q=shuffle(QE.map((x,i)=>i)).slice(0,6);S.el={q,i:0,ans:[]};S.phase='elei';save()}
function act(a,v){const G=S&&S.g;DEC=null;if(a!=='safVoto')UI.safConf=0;if(a!=='arGo')UI.arConf=0;if(a!=='patRompe')UI.romConf=0;if(a!=='ciclo')UI.cicloConf=0;if(a!=='apo')UI.apoConf=0;if(a!=='basDisp')UI.basDc=0;if(!/^sv[SLD]$/.test(a))UI.svConf=0;
  switch(a){
  case 'saves':UI.svFrom=UI.screen;UI.screen='saves';UI.modal=null;UI.svConf=null;toTop();break;case 'svS':svSalva(v);break;case 'svL':svAbre(v);break;case 'svD':svApaga(v);break;
  case 'svBack':UI.screen=UI.svFrom==='game'&&S?'game':'cover';UI.svConf=null;break;
  case 'new':S=null;UI.modal=null;UI.screen='setup';UI.setup.nome='';UI.open=null;UI.tab='painel';break;
  case 'askNew':UI.modal='confirm';break;case 'askRen':UI.modal='ren';break;case 'confNo':UI.modal=null;break;
  case 'renuncia':UI.modal=null;fimJogo('renuncia');break;
  case 'cover':UI.screen='cover';UI.open=null;UI.man=null;break;
  case 'continue':S=load();if(S){postLoad();UI.screen='game';UI.tab='painel';UI.open=null;if(S.seenV!==VERSION){S.seenV=VERSION;UI.modal='news';save()}}break;
  case 'sx':UI.setup.sx=v;break;
  case 'sorig':UI.setup.orig=v;break;case 'stemp':UI.setup.temp=v;break;
  case 'pf':perfSet(v);save();break;case 'pfEd':UI.perfEd=!UI.perfEd;break;case 'cqE':UI.cqE=v;break;case 'cSub':UI.cSub=v;toTop();break;case 'eSub':UI.eSub=v;toTop();break;case 'basSub':basSobe(v);save();break;case 'basObs':basObserva(v);save();break;case 'basDisp':if(UI.basDc===v){basDispensa(v);UI.basDc=0;save()}else UI.basDc=v;break;case 'apo':if(UI.apoConf)sucGera();else UI.apoConf=1;break;case 'apoNao':G.suc=null;break;case 'apoSuc':aposenta(v);break;
  case 'sdes':{UI.setup.des=v;const D=DESAF[v];if(D&&D.divs&&!D.divs.includes(UI.setup.div)){UI.setup.div=D.divs[0];UI.setup.clube=null}if(v==='real'&&UI.setup.clube!=null&&!realOf(CLUBES[UI.setup.clube]))UI.setup.clube=null;break}
  case 'desafN':desafNovo(v);save();break;case 'desafX':if(S.g.desaf)S.g.desaf.fechado=1;save();break;
  case 'hall':UI.screen='hall';break;case 'clube':UI.setup.clube=+v;break;case 'sdiv':UI.setup.div=v;UI.setup.clube=null;break;
  case 'start':if(UI.setup.clube==null)break;newGame();UI.screen='game';break;
  case 'news':UI.modal='news';break;case 'newsClose':UI.modal=null;break;
  case 'mute':UI.mute=!UI.mute;store.set('diretoria_mute',UI.mute?'1':'0');break;
  case 'tut':S.tut++;save();break;
  case 'elei':startElei();break;
  case 'ansE':{const E=S.el;if(E.ans[E.i]==null){E.ans[E.i]=+v;snd(+v===QE[E.q[E.i]].c?'ok':'ruim');save()}break}
  case 'nextE':{const E=S.el;if(E.i<5)E.i++;else{const ok=E.ans.filter((x,i)=>x===QE[E.q[i]].c).length;E.win=ok>=4;E.votos=clamp(Math.round(40+ok*22+R(-6,6)),30,170);if(E.win&&E.votos<=100)E.votos=101+RI(0,8);if(!E.win&&E.votos>100)E.votos=100-RI(1,12);S.phase='eleres';snd(E.win?'gol':'ruim')}save();break}
  case 'posse':startMandato();agendaNova();UI.tab='painel';snd('apito');break;
  case 'manTab':UI.tab='manual';break;case 'manBack':UI.tab='painel';break;
  case 'man':UI.man=v;S.man[v]=1;if(Object.keys(S.man).length>=MTOT&&G)conq('manual');save();break;
  case 'manClose':UI.man=null;break;
  case 'tab':UI.tab=v;UI.open=null;toTop();break;
  case 'open':UI.open=v;toTop();break;case 'close':UI.open=null;break;
  case 'inv':investigar(pauta(UI.open),v);save();break;
  case 'dec':decidir(pauta(UI.open),v);save();toTop();break;
  case 'pagar':pagar(v);save();break;
  case 'acao':acao(v);save();break;
  case 'intC':UI.open=null;interDecide(v);save();snd('apito');toTop();break;
  case 'end':UI.open=null;if(interOferta()){save();snd('apito');toTop();break}endWeek();snd('apito');toTop();break;
  case 'popOk':if(G.pop[0]&&G.pop[0].k==='plan')planOk();else G.pop.shift();save();break;
  case 'planV':if(G.pop[0]&&G.pop[0].k==='plan')G.pop[0].verba=+v;break;
  case 'planA':if(G.pop[0]&&G.pop[0].k==='plan')G.pop[0].auto=v==='1';break;
  case 'planOk':planOk();save();break;
  case 'evC':evChoose(+v);save();break;
  case 'assC':assChoose(v);save();break;case 'arEst':arEstudo();save();break;case 'arCons':arConsulta(v);save();break;case 'arTer':arTerreno(v);save();break;case 'arMet':if(G.arena&&ARMET[v])G.arena.met=v;UI.arConf=0;break;case 'arNm':if(G.arena)G.arena.nm=+v;UI.arConf=0;break;case 'arGo':arAssina();save();break;case 'arC':arChoose(v);save();break;case 'parC':paradoChoose(v);save();break;case 'premC':premioChoose(v);save();break;case 'convA':convAceita(v);save();break;case 'ciclo':convCiclo();save();break;case 'adeusRe':adeusRever(v);return;case 'patReaj':patReaj();save();break;case 'patRompe':patRompe();save();break;case 'assI':assInv(v);save();break;case 'despC':despChoose(v);save();break;case 'diaA':UI.diaA=+v;break;case 'diaC':UI.diaC=v==='1';break;
  case 'ofSim':{const p=G.pop.shift();vender(p.j,p.v,p.cl);snd('ok');save();break}
  case 'ofNo':{const p=G.pop.shift();const j=G.ele.find(x=>x.id===p.j);if(j)j.venda=false;save();break}
  case 'emp':emprestimo(+v);save();break;
  case 'reneg':reneg(v);save();break;
  case 'quitar':quitar(v);save();break;
  case 'amort':{const [id,x]=v.split(':');amortizar(id,+x);save();break}
  case 'aplicar':aplicar(+v);save();break;
  case 'resgatar':resgatar(v);save();break;
  case 'preco':G.preco=+v;save();break;
  case 'venda':{const j=G.ele.find(x=>x.id===v);if(j&&!j.venda&&!podeVender()){toast(`O elenco está no mínimo (${G.ele.length} jogadores): não dá para vender agora.`);break}if(j)j.venda=!j.venda;save();break}
  case 'obra':{const [k,m]=v.split(':');iniciarObra(k,m==='p');save();break}
  case 'entC':entChoose(+v);save();break;
  case 'entN':entNext();save();break;
  case 'consC':consChoose(+v);save();break;
  case 'vendS':vendAprov(v,false);save();break;
  case 'vendR':vendAprov(v,true);save();break;
  case 'vendN':vendRecusa(v);save();break;
  case 'patInv':patInv(v);save();break;
  case 'patNeg':patNeg(v);save();break;
  case 'patAc':patAceita(v);save();break;
  case 'safInv':safInv(v);save();break;
  case 'safNeg':safNeg();save();break;
  case 'safRec':safRecusa();save();break;
  case 'safVoto':safVoto();save();break;case 'safRet':safRetira();save();break;
  case 'tecBusca':buscaTec();save();break;
  case 'tecHire':contrataTec(v);save();break;
  case 'consN':consNext();save();break;
  case 'campVis':campVisita();save();break;
  case 'campDeb':campDebate();save();break;
  case 'campProm':campProm(v);save();break;
  case 'dirOrc':G.dirOrc=v;save();break;
  case 'dirTroca':UI.dirTroca=!UI.dirTroca;break;
  case 'dirRef':refDir(v);save();break;
  case 'dirHire':contratarDir(v);UI.dirTroca=false;save();break;
  case 'dirDem':demitirDir();UI.dirTroca=false;save();break;
  case 'prExame':exameProp(v);save();break;
  case 'prVeto':vetarProp(v);save();break;
  case 'prAprov':aprovarProp(v);save();break;
  case 'tdiv':UI.tabDiv=v;break;
  case 'anJan':UI.anJan=+v;break;
  case 'ord':{const o=UI.ord||{k:'ovr',d:-1};UI.ord=o.k===v?{k:v,d:-o.d}:{k:v,d:['n','pos','fim'].includes(v)?1:-1};break}
  case 'venc':{const [id,d]=v.split(':');decidirVenc(id,d==='r');save();break}
  case 'proxTemp':if(G.temp>=3){reeleicao();S.phase='reel';save()}else novaTemporada();UI.tab='painel';toTop();break;
  case 'pReel':novaTemporada();break;
  case 'pFim':fimJogo('derrota');break;
  }
  render()}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;if(el.tagName==='A')return;e.preventDefault();try{act(el.dataset.a,el.dataset.v)}catch(err){console.error(err);UI.toast='Algo deu errado: '+err.message;render()}});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.pf;if(k&&S){perfSet(k+':'+e.target.value);save();render()}});
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.in;if(k){UI.setup[k]=e.target.value}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&UI.man){UI.man=null;render()}});
if(DEV)window.__dir={get S(){return S},UI,act,render,PAUTA,forca,dividaT,situ,potFaixa,intencao,recM,folhaM,classif,metaOk,janela,nivObra,custoObra,copaSitu};
render();
