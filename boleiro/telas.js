'use strict';
/* BOLEIRO · telas: interface, ações e inicialização.
   Nada de sorteio aqui: o que a tela mostra sai do save ou de hashS. */
const bar=(v,cls)=>`<div class="bar ${cls||''}"><div style="width:${clamp(v,0,100)}%"></div></div>`;
const bd=(t,c)=>`<span class="bd ${c||''}">${esc(t)}</span>`;
const toTop=()=>{try{window.scrollTo(0,0)}catch(e){}};
const LET='ABCDE';
const notaCls=n=>n==null?'':n>=7.5?'ok':n>=6?'':'er';
const brand=sz=>`<div class="lg" style="font-size:${sz}px">BOLE<i>I</i>RO</div>`;
const trN=k=>k==='fin'&&S.p.pos==='GOL'?TREINO.fin.ng:TREINO[k].n;

/* ---------- capa, criação e peneira ---------- */
function vCover(){const s=load();
  return `<div class="cover"><div class="pitch"></div><div class="kick">BNF GAMES apresenta</div>
  <h1>BOLE<i>I</i>RO</h1><div class="tag">Da peneira à despedida.</div>
  <div class="lines">Um garoto de 16 anos, uma chuteira gasta e um sonho. Passe na peneira de um clube real, convença o técnico, escolha bem o empresário, fuja das roubadas e decida cada semana: treino, festa, família ou imprensa. O corpo tem prazo.<br><br>Cada escolha cobra a conta, às vezes meses depois.</div>
  <div class="btns">${s?`<button class="btn gold" data-a="continue">Continuar carreira</button>`:''}<button class="btn ${s?'sec':'gold'}" data-a="${s?'askNew':'new'}">Nova carreira</button><button class="btn sec" data-a="hall">Galeria de carreiras</button><a class="btn sec" href="./index.html">Voltar ao BNF GAMES</a></div>
  <div class="ver">Versão ${VERSION} · <button data-a="news">Novidades e próximas atualizações</button></div></div>`}
function nomesPg(L,pg){const n=Math.ceil(L.length/12),i=((pg%n)+n)%n;return L.slice(i*12,i*12+12)}
/* nome digitado: só letras, espaço, hífen, apóstrofo e ponto; cada palavra com maiúscula (menos da, de, do, das, dos, e) */
function limpaNome(v){v=String(v||'').replace(/[^A-Za-zÀ-ÖØ-öø-ÿ '’.-]/g,'').replace(/\s+/g,' ').trim();return v.split(' ').map((w,i)=>i&&/^(da|de|do|das|dos|e)$/i.test(w)?w.toLowerCase():w.charAt(0).toUpperCase()+w.slice(1)).join(' ')}
function camOpsDe(st){if(!st.pn)return [];const p1=st.pn.split(' ')[0],o=[p1,diminut(p1)];if(st.sn){const s1=st.sn.split(' ').pop();o.splice(1,0,s1);o.push(p1+' '+s1.charAt(0)+'.')}return o.filter((x,i)=>x&&o.indexOf(x)===i)}
const setupOk=st=>!!(st.pn&&st.sn&&st.pos&&st.uf&&st.est&&st.clube!=null);
function camBox(st){const L=camOpsDe(st);return L.length?`<div class="chips" style="margin-top:8px">${L.map(n=>`<button class="chip ${st.cam===n?'on':''}" data-a="scam" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>${!st.cam?`<p class="xs mu" style="margin:6px 0 0">Sem escolha, a camisa leva "${esc(L[0])}".</p>`:''}`:''}
function startBtn(st){const ok=setupOk(st);return `<button class="btn full gold" data-a="start" ${ok?'':'disabled'}>${ok?'Ir para a peneira do '+esc(CLUBES[st.clube].n):'Complete os cinco passos'}</button>`}
function vSetup(){const st=UI.setup;
  const ufs=Object.keys(UFN).sort((a,b)=>UFN[a].localeCompare(UFN[b],'pt-BR'));
  const cls=st.uf?(st.outros?CLUBES.filter(c=>c.div===(st.dv||'A')):CLUBES.filter(c=>c.uf===st.uf).sort((a,b)=>DORD.indexOf(a.div)-DORD.indexOf(b.div)||b.f-a.f)):[];
    const step=(n,t,body,done)=>`<div class="memo"><div class="mh"><b>${n}. ${t}</b>${done?bd('ok','ok'):''}</div><div class="mb">${body}</div></div>`;
  return `<div style="max-width:680px;margin:0 auto;padding:24px 14px 60px">
  <div class="ttl"><h1>Novo jogador</h1><span class="sub">Clubes reais com escudo genérico. Pessoas, jornais e empresas do jogo são fictícios.</span></div>
  ${step(1,'Nome e número',`<label class="lbl">Primeiro nome</label><input class="input" data-in="pn" maxlength="16" value="${esc(st.pn||'')}" placeholder="Digite o seu nome ou escolha abaixo" autocomplete="off" autocapitalize="words" spellcheck="false">
    <div class="chips" style="margin-top:8px">${nomesPg(NOMES,st.pg).map(n=>`<button class="chip ${st.pn===n?'on':''}" data-a="spn" data-v="${esc(n)}">${esc(n)}</button>`).join('')}<button class="chip mais" data-a="spg">Outros ↻</button></div>
    <label class="lbl" style="margin-top:14px">Sobrenome</label><input class="input" data-in="sn" maxlength="18" value="${esc(st.sn||'')}" placeholder="Digite o sobrenome ou escolha abaixo" autocomplete="off" autocapitalize="words" spellcheck="false">
    <div class="chips" style="margin-top:8px">${nomesPg(SOBRE,st.sg).map(n=>`<button class="chip ${st.sn===n?'on':''}" data-a="ssn" data-v="${esc(n)}">${esc(n)}</button>`).join('')}<button class="chip mais" data-a="ssg">Outros ↻</button></div>
    <label class="lbl" style="margin-top:14px">Nome na camisa</label><input class="input" data-in="cam" maxlength="18" value="${esc(st.camT?st.cam:'')}" placeholder="Digite um apelido ou escolha abaixo" autocomplete="off" autocapitalize="words" spellcheck="false">
    <div id="camBox">${camBox(st)}</div>
    <label class="lbl" style="margin-top:14px">Número que você quer</label><p class="xs mu" style="margin:0 0 6px">Quem dá o número é o clube: se ele tiver dono mais forte, você recebe outro e pode conquistar o seu depois.</p>
    <div class="nums">${(()=>{const sel=st.num||(st.pos?POS[st.pos].num:0),mx=UI.numAll||sel>30?99:30;return Array.from({length:mx},(_,i)=>i+1)})().map(n=>`<button class="${(st.num||(st.pos?POS[st.pos].num:0))===n?'on':''}" data-a="snum" data-v="${n}">${n}</button>`).join('')}</div>${UI.numAll||(st.num||0)>30?'':'<button class="lnk xs" data-a="numAll" style="margin-top:6px">Ver números de 31 a 99</button>'}`,st.pn&&st.sn)}
  ${step(2,'Posição',`<div class="g3">${POSK.map(k=>`<button class="pick ${st.pos===k?'on':''}" data-a="spos" data-v="${k}"><div><b>${POS[k].n}</b><div class="xs mu">${esc(POS[k].d)}</div></div></button>`).join('')}</div>`,st.pos)}
  ${step(3,'Estilo',`<div class="g3">${Object.keys(ESTJ).map(k=>`<button class="pick ${st.est===k?'on':''}" data-a="sest" data-v="${k}"><div><b>${ESTJ[k].n}</b><div class="xs mu">${esc(ESTJ[k].d)}</div></div></button>`).join('')}</div>`,st.est)}
  ${step(4,'Estado de origem',`<div class="chips">${ufs.map(u=>`<button class="chip ${st.uf===u?'on':''}" data-a="suf" data-v="${u}" title="${esc(UFN[u])}">${u}</button>`).join('')}</div>${st.uf?`<p class="sm mu" style="margin:8px 0 0">${esc(UFN[st.uf])}</p>`:''}`,st.uf)}
  ${step(5,'Peneira',st.uf?`<p class="sm" style="margin:0 0 8px">Em que clube você vai tentar a peneira? Clube grande tem estrutura melhor e mais concorrência; clube pequeno dá mais espaço.</p>
    <div class="seg" style="margin-bottom:8px"><button class="${!st.outros?'on':''}" data-a="sout" data-v="0">${esc(UFN[st.uf])}</button><button class="${st.outros?'on':''}" data-a="sout" data-v="1">Outro estado</button></div>
    ${st.outros?`<div class="seg" style="margin:0 0 8px 6px">${DORD.map(d=>`<button class="${(st.dv||'A')===d?'on':''}" data-a="sdv" data-v="${d}">${DIVS[d].n}</button>`).join('')}</div>`:''}
    ${cls.length?`<div class="clgrid">${cls.map(c=>`<button class="pick ${st.clube===c.id?'on':''}" data-a="sclube" data-v="${c.id}">${escudo(c,26)}<div><b>${esc(c.n)}</b><div class="xs mu">${esc(c.cid)}/${c.uf} · ${DIVS[c.div].n} · torcida ${PORTE[c.por-1]}</div></div></button>`).join('')}</div>`:`<p class="sm mu">Nenhum clube de ${esc(UFN[st.uf])} nas quatro séries de 2027. Escolha "Outro estado".</p>`}
    <p class="xs mu">Clubes reais; escudos genéricos, só com as cores.</p>`:'<p class="sm mu">Escolha o estado primeiro.</p>',st.clube!=null)}
  <div id="stBox">${startBtn(st)}</div>
  <div style="height:8px"></div><button class="btn sec full" data-a="cover">Voltar</button></div>`}
function preBar(sub){return `<div class="side pre"><div>${brand(19)}</div><span class="xs" style="color:#AFC3DA">${esc(sub)}</span></div>`}
function vPen(){const P=S.p,E=S.pen,c=CLUBES[E.cl];let h=preBar('Peneira')+'<div class="wrap" style="margin:0 auto;max-width:720px">';
  if(S.tut===0)return h+`<div class="ttl"><h1>A peneira</h1><span class="sub">${esc(c.n)} · ${esc(c.cid)}</span></div><div class="memo"><div class="mb big">
    <p>Seis da manhã. Trezentos garotos de chuteira emprestada na fila do portão, pais encostados na grade, mães com garrafa de café.</p>
    <p>Você chegou de ônibus de ${esc(UFN[P.uf])}${P.uf===c.uf?'':', dez horas de viagem'}. O olheiro, um senhor de boné desbotado, avisa: "Coletivo de vinte minutos. Eu não olho quem faz gol. Olho quem toma decisão."</p>
    <p>Três lances vão decidir se você fica. Acerte pelo menos dois.</p></div></div><button class="btn" data-a="tut">Entrar em campo</button></div>`;
  if(E.i<3){const q=QP[E.q[E.i]],a=E.ans[E.i],ord=sord(3,'pen'+E.q[E.i]);
    return h+`<div class="ttl"><h1>Lance ${E.i+1} de 3</h1><span class="sub">${esc(POS[P.pos].n)} · ${esc(c.n)}</span></div><div class="memo"><div class="mb big"><p>${esc(q.t)}</p></div></div>
    ${ord.map((i,k)=>`<button class="opt ${a!=null?(i===q.c?'y':i===a?'n':''):''}" data-a="penA" data-v="${i}" ${a!=null?'disabled':''} ${DEV&&i===q.c?'data-ok':''}><span class="k">${LET[k]}</span><span>${esc(q.o[i])}</span></button>`).join('')}
    ${a!=null?`<div class="alert ${a===q.c?'ok':'er'}">${esc(q.r[a])}</div><button class="btn" data-a="penN">${E.i<2?'Próximo lance':'Ver o resultado'}</button>`:''}</div>`}
  const r=peneiraFim(),nc=CLUBES[r.id];
  return h+`<div class="ttl"><h1>${r.ok?'Aprovado!':'Não foi dessa vez'}</h1><span class="sub">${r.n} de 3 lances certos</span></div><div class="memo"><div class="mb big">
    ${r.ok?`<p>O olheiro chama você no canto do campo: "Segunda-feira, alojamento do ${esc(nc.n)}. Traz a carteirinha da escola."</p><p>Sua mãe chora no portão. Você também, mas escondido.</p>`
    :`<p>O olheiro do ${esc(c.n)} agradece e risca o seu nome. Mas, encostado na grade, um treinador do ${esc(nc.n)} viu tudo: "Garoto, tem vaga no nosso sub-20. Começa por baixo e mostra serviço."</p>`}
    <p class="sm mu">${escudo(nc,22)} ${esc(nc.n)} · ${DIVS[nc.div].n} · ${esc(nc.cid)}/${nc.uf}</p></div></div><button class="btn gold" data-a="penGo" data-v="${r.id}">Começar a carreira</button></div>`}

/* ---------- casca ---------- */
const TABS=[['painel','Painel'],['jogos','Jogos'],['carreira','Carreira'],['fin','Finanças'],['clube','Clube'],['analise','Análise']];
function navCount(k){const G=S.g;if(k==='carreira')return G.props.length+(G.ren&&G.ren.sal&&!G.ren.ok?1:0)+(G.empCand?1:0);return 0}
function shell(inner){const G=S.g,P=S.p,c=meu();
  let h=`<div class="side"><div class="brandbox">${camisa(c,P.num,40)}<div>${brand(20)}<div class="who"><b>${esc(P.cam)}</b><br>${esc(POS[P.pos].n)} · ${P.ida} anos<br>${c?esc(c.n)+(G.base?' (base)':''):'Sem clube'}</div></div></div>
  <div class="mobhd">${brand(18)}<span>${esc(P.cam)} · ${c?esc(c.n):'Sem clube'}<br>${G.ano} · Semana ${G.sem}/${SEMS}</span></div>
  <nav class="nav">${TABS.map(([k,l])=>{const n=navCount(k);return `<button class="${UI.tab===k&&!UI.open?'on':''}" data-a="tab" data-v="${k}"><span>${l}</span>${n?`<i>${n}</i>`:''}</button>`}).join('')}</nav>
  <div class="sfoot"><button data-a="news">Novidades (v${VERSION})</button><button data-a="mute">${UI.mute?'Som: desligado':'Som: ligado'}</button><button data-a="askNew">Nova carreira</button><button data-a="cover">Sair para a capa</button></div></div>`;
  const f=potFaixa();
  h+=`<div class="main"><div class="ibar"><div><label>Força</label><b>${ovr()}</b>${f?`<span class="potb">pot. ${f[0]}–${f[1]}</span>`:''}${bar(ovr())}</div>${Object.keys(IND).map(k=>`<div><label>${IND[k]}</label><b>${Math.round(P[k])}</b>${bar(P[k],P[k]<25?'lo':'')}</div>`).join('')}<div><label>Conta</label><b style="${P.din<0?'color:#FF8A7A':''}">${mi(P.din)}</b></div></div><div class="wrap">${inner}</div></div>`;
  h+=`<div class="foot"><div><div class="inf"><b>${G.ano} · Semana ${G.sem}/${SEMS}</b> · Horas <b>${G.h}/${HSEM}</b> · Energia <b class="${P.en<25?'er':''}">${Math.round(P.en)}</b>${janela()?' · '+bd('janela aberta','go'):''}</div>${UI.auto?`<span class="xs mu">mais ${pl(UI.auto,'semana')} depois dos avisos</span>`:''}<div class="row" style="gap:8px;flex-wrap:nowrap"><button class="btn sec" data-a="end2" title="Joga duas semanas seguidas; os avisos aparecem entre uma e outra">2 semanas ▸▸</button><button class="btn" data-a="end">Jogar a semana ▸</button></div></div></div>`;
  return h}

/* ---------- painel ---------- */
/* próximos jogos, sem sorteio: sai do calendário salvo */
function proxJogos(){const G=S.g,me=G.clube,out=[];if(!temClube())return out;
  if(G.base){const tp=tcProx();if(tp){out.push(tp);if(tp.sem===G.sem)return out}if(G.sem>=3&&G.sem%2===1)out.push({rot:'Sub-20 · jogo da base',sem:G.sem});else out.push({rot:'Sub-20 · próximo jogo da base',sem:G.sem+(G.sem<3?3-G.sem:1)});return out.sort((a,b)=>a.sem-b.sem)}
  const L=ligaMe();if(L){for(let r=L.r;r<L.rd.length;r++){if(L.grp&&r>=10){if(L.ko&&L.ko.vivos.includes(me)&&r===L.r){const i=L.ko.vivos.indexOf(me),o=L.ko.vivos[i^1];out.push({rot:rotLiga({k:L.k,grp:1,r}),sem:L.wk[r],adv:o,casa:i%2===0})}else if(!L.ko&&r===10)out.push({rot:compN(L.k)+' · mata-mata (se classificar)',sem:L.wk[r]});break}
    const m=L.rd[r].find(x=>x[0]===me||x[1]===me);if(m){out.push({rot:rotLiga({k:L.k,grp:L.grp,r}),sem:L.wk[r],adv:m[0]===me?m[1]:m[0],casa:m[0]===me});break}}}
  const C=G.copa;if(C&&copaViva(me)){const i=C.vivos.indexOf(me),o=C.vivos[i^1];if(o!=null)out.push({rot:'Copa do Brasil · '+COPA_F[C.f],sem:COPA_W[C.f],adv:o,casa:null})}
  CK.forEach(k=>{const lp=contProx(k);if(lp)out.push(lp)});out.push(...mundProx());{const u=uclProx();if(u)out.push(u)}
  if(G.sel.conv)out.push({rot:'Seleção · data FIFA (2 jogos)',sem:G.sem+(SEL_W.includes(G.sem)?0:1)});
  return out.sort((a,b)=>a.sem-b.sem)}
/* próximo jogo do torneio de base (sem sorteio: lê o estado salvo) */
function tcProx(){const G=S.g,me=G.clube,T=G.tc&&G.tc.ano===G.ano&&G.tc.camp==null?G.tc:null;
  if(T){const i=G.sem-T.w0;if(i>=0&&i<=2){const g=T.grp.find(x=>x.includes(me)),u=g.indexOf(me),pr=TCR[i].find(p=>p.includes(u)),o=g[pr[0]===u?pr[1]:pr[0]];return {rot:`${T.n} · grupo, ${i+1}ª rodada`,sem:G.sem,adv:o,casa:pr[0]===u}}
    if(i>=3&&i<=5&&T.ko&&T.ko.vivos.includes(me)){const v=T.ko.vivos,k=v.indexOf(me),o=v[k^1];return {rot:`${T.n} · ${TC_F[i-3]}`,sem:G.sem,adv:o,casa:k%2===0}}return null}
  const t=TC.find(x=>x.w0>=G.sem&&!(G.tc&&G.tc.ano===G.ano&&G.tc.k===x.k));return t?{rot:`${t.n} · estreia (grupos sorteados na semana)`,sem:t.w0}:null}
function vTc(T){const me=S.g.clube;let h=`<div class="pn"><h3>${esc(T.n)} ${T.ano} <span>tiro curto sub-20 · 16 clubes · grupos de 4 e mata-mata${T.camp!=null?' · campeão: '+esc(cl(T.camp).n):''}</span></h3>`;
  if(T.ko&&T.ko.hist.length)h+=T.ko.hist.slice().reverse().map(r=>`<div class="sub2">${TC_F[r.f]}</div><div class="ties">${r.ties.map(tieRow).join('')}</div>`).join('');
  h+=`<div class="tcg">${T.grp.map((g,gi)=>`<div><div class="sub2">Grupo ${'ABCD'[gi]}</div>${tabRows(T,tcOrd(T,g),T.r>=3?2:0,0)}</div>`).join('')}</div></div>`;return h}
function vJogoCard(){const G=S.g,P=S.p,js=proxJogos(),ex=expectEsc();if(!temClube())return `<div class="pn"><h3>Sem clube</h3><div class="pb sm">Você está livre no mercado. As propostas chegam toda semana na aba Carreira, e dá para treinar sozinho, estudar e cuidar da família enquanto isso.${P.ida>=33?' Aos '+P.ida+' anos, dá também para pendurar as chuteiras na aba Carreira.':''}</div></div>`;
  return `<div class="pn"><h3>Próximos jogos <span>${G.base?'na base':'expectativa: '+(ex?ex.t:'')}</span></h3>${js.length?js.slice(0,3).map(j=>{const a=j.adv!=null?cl(j.adv):null;return `<div class="li">${a?escudo(a,26):camisa(meu(),P.num,26)}<div class="t"><b>${a?esc(a.n)+(j.casa===true?' · em casa':j.casa===false?' · fora de casa':j.casa===null&&/neutro/.test(j.rot)?'':''):esc(j.rot)}</b><span>${a?esc(j.rot)+' · ':''}${j.sem===G.sem?'esta semana':'semana '+j.sem}${a?' · força '+Math.round(a.f):''}</span></div>${j.sem===G.sem?bd('esta semana','go'):''}</div>`}).join(''):'<div class="empty">Sem jogos marcados nesta temporada.</div>'}
  ${!G.base&&ex?`<div class="pb sm">${bd(ex.t,ex.c)} ${vConc()}${contVagaTxt()||uclVagaTxt()?`<div class="mu" style="margin-top:6px">🌎 ${esc(contVagaTxt()||uclVagaTxt())}</div>`:''}${recLinha()?`<div class="mu" style="margin-top:6px">📜 ${esc(recLinha())}</div>`:''}</div>`:''}</div>`}
function vConc(){const G=S.g,P=S.p,rv=rivaisPos().slice().sort((a,b)=>b.o-a.o);if(!rv.length)return '';return `Na sua posição (${VAGAS[P.pos]===1?'1 vaga':VAGAS[P.pos]+' vagas'}): ${rv.slice(0,3).map(t=>`${esc(t.n)} (${t.o}, ${t.ida} anos)`).join(', ')}.`}
/* teto em construção: quanto subiu na temporada e quanto cada escolha da semana vale (em pontos por temporada) */
function vTeto(){const G=S.g,P=S.p,T=G.temp,E=potEsf('tit'),sg=v=>(v>=0?'+':'−')+String(Math.abs(Math.round(v*10)/10)).replace('.',','),pt=v=>sg(v*SEMS);
  return `<div class="teto"><div class="kv"><span><b>Seu teto nesta temporada</b></span><b class="${(T.dpot||0)>=0?'ok':'er'}">${sg(T.dpot||0)}</b></div><div class="xs mu">esforço ${sg(T.dpE||0)} · atuações ${sg(T.dpA||0)}${P.ida>21?' · depois dos 21 o esforço vale 60%':''}</div>
  <div class="xs" style="margin-top:6px">No ritmo desta semana (jogando de titular): <b>${pt(E.t)} por temporada</b>${E.L.length?' = '+E.L.map(([k,v])=>`${esc(k)} ${pt(v)}`).join(' · '):''}</div>
  <div class="xs mu" style="margin-top:4px">Atuações também sobem o teto: cada jogo com nota 8,5+ vale +0,25, e a média da temporada (7,2 / 7,6 / 8,0) vale +1 / +2 / +3 no fim do ano.</div></div>`}
function vTreino(){const G=S.g;return `<div class="pn"><h3>Treino da semana <span>foco e valências</span></h3><div class="pb"><div class="seg wrapseg">${Object.keys(TREINO).map(k=>`<button class="${G.treino===k?'on':''}" data-a="treino" data-v="${k}">${esc(trN(k))}</button>`).join('')}</div><p class="sm mu" style="margin:8px 0 0">${esc(TREINO[G.treino].d)}${ESTJ[S.p.est].tr===G.treino?' Combina com o seu estilo: evolui mais.':''}</p>${vVal()}<p class="xs mu" style="margin:6px 0 0">${G.treino==='leve'?'Treino leve: nenhuma valência avança, mas o corpo descansa.':`O foco puxa ${esc(vaN(G.treino)).toLowerCase()} para cima; as outras recuam um pouco. Finalização pesa nos gols, técnica nas assistências, físico em lesões e forma, tático na confiança do técnico.`}</p>${S.p.ida<=23?vTeto():''}</div></div>`}
/* agenda em blocos: cada compromisso (fixo ou convite da semana) entra no seu grupo */
const AGG=[['Treino e corpo','evolução, forma e energia',['academia','fisio','extra','excraque','nutri','psico','video','base','olheiro']],
  ['Vida pessoal','família, amigos e diversão',['familia','festa','churras','live','balada','pescaria','visita']],
  ['Carreira e imagem','fama, imprensa e futuro',['imprensa','redes','estudo','curso','tecConv','garoto','hospital','escolinha','leilao','comercial','ensaio','podcast']]];
function vAgenda(){const G=S.g,P=S.p,row=(a,cv)=>{const done=G.acts[a.k],r=G.agR&&G.agR[a.k],can=!done&&G.h>=a.h&&(a.en<=0||P.en>=a.en)&&(!a.cond||a.cond(G,P));
  return `<div class="li"><div class="t"><b>${esc(tx(a.t,G))}${cv?' <span class="bd go">convite</span>':''}</b><span>${esc(tx(a.d,G))} · ${a.h} h · ${a.en>0?'−'+a.en:'+'+(-a.en)} energia</span>${r?`<span class="agr">${esc(r)}</span>`:''}</div>${done?bd('feito','ok'):`<button class="btn sm" data-a="acao" data-v="${a.k}" ${can?'':'disabled'}>Fazer</button>`}</div>`};
  const fix=ACOES.filter(a=>!a.cond||a.cond(G,P)||G.acts[a.k]).map(a=>[a,0]),conv=(G.agenda||[]).map(k=>AGP.find(a=>a.k===k)).filter(Boolean).map(a=>[a,1]),todos=fix.concat(conv);
  const grupo=k=>{const g=AGG.findIndex(x=>x[2].includes(k));return g<0?2:g};
  return `<div class="pn"><h3>Agenda <span>${G.h} de ${HSEM} horas livres · energia ${Math.round(P.en)}</span></h3>${AGG.map(([n,d],gi)=>{const L=todos.filter(([a])=>grupo(a.k)===gi);return L.length?`<div class="sub2 agg">${n} <i>${d}</i></div>${L.map(([a,cv])=>row(a,cv)).join('')}`:''}).join('')}</div>`}
function vJornal(){const G=S.g;return `<div class="pn jornal"><h3>${esc(GAZETA)} <span>manchetes da semana</span></h3><div class="pb">${(G.jorn||[]).map((n,i)=>`<div class="${i?'mch2':'mch1'}">${esc(n.tit)}</div><div class="sm mu">${esc(n.lin)}</div>`).join('')}</div></div>`}
function vSit(){const G=S.g,P=S.p,c=meu(),T=G.temp;if(!c)return '';const L=G.base?null:ligaMe();let pos='';
  if(L&&L.r>0){if(L.grp&&!L.ko){const g=grupoDe(L,G.clube);pos=(ordem(L,L.grp[g]).indexOf(G.clube)+1)+'º no grupo '+(g+1)}else if(!L.grp)pos=(ordem(L).indexOf(G.clube)+1)+'º de '+L.ids.length;else pos=L.ko.vivos.includes(G.clube)?'vivo no mata-mata':'eliminado'}
  return `<div class="pn"><h3>Temporada ${G.ano} <span>${esc(c.n)}${G.base?' · base':' · '+esc(compN(c.div))}</span></h3><div class="pb">
    ${G.base?`<div class="kv"><span>Sub-20</span><b>${pl(T.jb,'jogo')} · ${pl(T.gb,'gol')} · ${T.ab} assist.</b></div><div class="kv"><span>Para subir ao profissional</span><b>força ${promoThr()} (você: ${ovr()})</b></div><p class="xs mu" style="margin:4px 0 0">A comissão avalia a base nas semanas 8 e 20, a partir dos 17 anos.</p>`:
    `<div class="kv"><span>Jogos</span><b>${T.j} (${T.tit} como titular)</b></div><div class="kv"><span>Gols · assistências</span><b>${T.g} · ${T.a}</b></div>${DEFP.includes(S.p.pos)?`<div class="kv"><span>Jogos sem sofrer gol</span><b>${T.cs||0}</b></div>`:''}<div class="kv"><span>Nota média</span><b class="${notaCls(T.nn?T.ns/T.nn:null)}">${T.nn?f1(T.ns/T.nn):'—'}</b></div>${pos?`<div class="kv"><span>Clube na tabela</span><b>${pos}</b></div>`:''}`}
    ${G.ctr?`<div class="kv"><span>Contrato</span><b>${mi(G.ctr.sal)}/mês até ${G.ctr.fim}</b></div>`:''}</div></div>`}
function vAlertas(){const G=S.g,P=S.p,a=[];if(P.les>0)a.push(`<div class="alert er">Lesionado: ${esc(P.lesN)}. Faltam ${pl(P.les,'semana')}. Fisioterapia acelera.</div>`);if(P.susp>0)a.push(`<div class="alert wa">Suspenso no próximo jogo.</div>`);if(G.pun>0)a.push(`<div class="alert er">Afastado pelo técnico por mais ${pl(G.pun,'semana')}.</div>`);
  if(P.en<25)a.push(`<div class="alert wa">Energia baixa: risco de lesão e forma caindo. Treino leve, família ou fisioterapia.</div>`);if(G.props.length)a.push(`<div class="alert ok">${pl(G.props.length,'proposta')} na mesa. <button class="lnk" data-a="tab" data-v="carreira">Ver na aba Carreira</button></div>`);
  if(G.empCand)a.push(`<div class="alert ok">Empresários querem te representar. <button class="lnk" data-a="tab" data-v="carreira">Escolher</button></div>`);if(G.ren&&G.ren.sal&&!G.ren.ok)a.push(`<div class="alert ok">Proposta de renovação do clube. <button class="lnk" data-a="tab" data-v="carreira">Responder</button></div>`);if(G.apo)a.push(`<div class="alert wa">Aposentadoria anunciada: esta é a última temporada.</div>`);return a.join('')}
function vUlt(){const js=(S.g.base?(S.g.jogosB||[]):S.g.jogos).slice(-4).reverse();if(!js.length)return '';return `<div class="pn"><h3>Últimos jogos</h3>${js.map(jRow).join('')}</div>`}
function jRow(j){const a=cl(j.adv);return `<div class="li">${escudo(a,22)}<div class="t"><b>${j.casa?'':'@ '}${esc(a.n)} ${j.nos}–${j.eles}${j.pen!=null?' (pên.)':''}</b><span>${esc(j.rot)} · ${j.on?(j.es==='tit'?'titular':'entrou')+(j.g?' · '+pl(j.g,'gol'):'')+(j.a?' · '+pl(j.a,'assistência'):''):j.es==='res'?'no banco':'não relacionado'}</span></div>${j.nota!=null?`<b class="nota ${notaCls(j.nota)}">${f1(j.nota)}</b>`:''}${bd(j.nos>j.eles?'V':j.nos<j.eles?'D':'E',j.nos>j.eles?'ok':j.nos<j.eles?'er':'')}</div>`}
function vPainel(){const P=S.p;return `<div class="ttl"><h1>${esc(P.cam)}</h1><span class="sub">${esc(POS[P.pos].n)} · ${esc(ESTJ[P.est].n.toLowerCase())} · ${P.ida} anos · ${esc(UFN[P.uf])}</span></div>${vAlertas()}
  <div class="grid2"><div class="col">${vJogoCard()}${vRot()}${vTreino()}${vAgenda()}</div><div class="col">${vJornal()}${vSit()}${vUlt()}</div></div>`}

/* ---------- jogos e tabela ---------- */
function tabRows(L,ids,sob,cai,zf){const G=S.g,T=L.tab;return `<table class="tb"><tr><th>#</th><th>Clube</th><th class="n">P</th><th class="n">J</th><th class="n">V</th><th class="n hm">E</th><th class="n hm">D</th><th class="n">SG</th></tr>${ids.map((id,k)=>{const t=T[id],c=cl(id);return `<tr class="${id===G.clube?'me':''} ${zf?zf(k):k<sob?'up':''} ${k>=ids.length-cai?'dn':''}"><td>${k+1}</td><td>${escudo(c,16)} ${esc(c.n)}</td><td class="n"><b>${t.p}</b></td><td class="n">${t.j}</td><td class="n">${t.v}</td><td class="n hm">${t.e}</td><td class="n hm">${t.d}</td><td class="n">${t.gp-t.gc}</td></tr>`}).join('')}</table>`}
function tieRow(t){const G=S.g,me=t[0]===G.clube||t[1]===G.clube;return `<div class="tie ${me?'me':''}"><span class="r ${t[5]===t[0]?'b':''}">${esc(cl(t[0]).n)}</span><span class="sc">${t[2]}–${t[3]}${t[4]?' (p)':''}</span><span class="${t[5]===t[1]?'b':''}">${esc(cl(t[1]).n)}</span></div>`}
function vArt(L){const ar=artRank(L);if(!ar.length)return '';return `<div class="pn"><h3>Artilharia <span>${esc(compN(L.k))}</span></h3><table class="tb">${ar.map((r,i)=>`<tr class="${r.me?'me':''}"><td>${i+1}</td><td>${esc(r.n)}</td><td>${escudo(cl(r.cl),14)} <span class="sm">${esc(cl(r.cl).n)}</span></td><td class="n"><b>${r.g}</b></td></tr>`).join('')}</table></div>`}
function vJogos(){const G=S.g,me=G.clube,k0=G.base&&G.tc&&G.tc.ano===G.ano?'tc':temClube()?compDe(me):'A',k=(UI.jk==='tc'&&!(G.tc&&G.tc.ano===G.ano))?k0:(UI.jk||k0);const opts=(G.tc&&G.tc.ano===G.ano?[['tc','Sub-20']]:[]).concat(DORD.map(d=>[d,DIVS[d].n])).concat([['copa','Copa do Brasil']]).concat(G.lib?[['lib','Libertadores']]:[]).concat(G.sula?[['sula','Sul-Americana']]:[]).concat(G.ucl?[['ucl','Champions']]:[]).concat([['mund','Mundial'],['wc','Copa do Mundo']]).concat(LORD.map(l=>[l,LIGAS[l].p]));
  const grpJ=[['Brasil',v=>v==='tc'||DORD.includes(v)||v==='copa'],['Internacional',v=>['lib','sula','ucl','mund','wc'].includes(v)],['Ligas do exterior',v=>LORD.includes(v)]];
  let h=`<div class="ttl"><h1>Jogos</h1><span class="sub">${G.ano}</span></div><div class="jsel">${grpJ.map(([g,f])=>`<div class="jgr"><span>${g}</span><div class="seg wrapseg">${opts.filter(([v])=>f(v)).map(([v,l])=>`<button class="${k===v?'on':''}" data-a="jk" data-v="${v}">${esc(l)}${v===k0&&temClube()?' •':''}</button>`).join('')}</div></div>`).join('')}</div>`;
  if(k==='tc'&&G.tc)h+=vTc(G.tc);
  else if(k==='lib'||k==='sula')h+=vCont(k);
  else if(k==='mund')h+=vMund();
  else if(k==='ucl')h+=vUcl();
  else if(k==='wc')h+=vWc();
  else if(k==='copa'){const C=G.copa;h+=`<div class="pn"><h3>Copa do Brasil ${G.ano} <span>64 clubes das Séries A, B e C, jogo único (formato simplificado do jogo)</span></h3>${C.hist.length?C.hist.slice().reverse().map(r=>`<div class="sub2">${COPA_F[r.f]}</div><div class="ties">${r.ties.slice().sort((a,b)=>((b[0]===me||b[1]===me)?1:0)-((a[0]===me||a[1]===me)?1:0)).map(tieRow).join('')}</div>`).join(''):`<div class="empty">A primeira fase é na semana ${COPA_W[0]}.</div>`}${C.camp!=null?`<div class="pb"><b>Campeão: ${esc(cl(C.camp).n)}</b></div>`:''}</div>`}
  else{const L=G.lgs[k],D=DIVS[k];
    if(L.grp){const g=Math.max(0,grupoDe(L,me));h+=L.ko?`<div class="pn"><h3>Mata-mata <span>${esc(KO_F[Math.min(4,L.ko.f)])}</span></h3>${L.ko.hist.slice().reverse().map(r=>`<div class="sub2">${KO_F[r.f]}</div><div class="ties">${r.ties.map(tieRow).join('')}</div>`).join('')}<div class="pb xs mu">Sobem os quatro semifinalistas (formato simplificado do jogo).</div></div>`:'';
      h+=`<div class="pn"><h3>Grupo ${g+1} <span>16 grupos regionais de 6 · passam 2</span></h3>${tabRows(L,ordem(L,L.grp[g]),2,0)}</div>`}
    else h+=`<div class="pn"><h3>${esc(compN(k))} <span>${L.r} de ${L.rd.length} rodadas${D?` · ${D.sobe?'sobem '+D.sobe:''}${D.sobe&&D.cai?', ':''}${D.cai?'caem '+D.cai:''} (formato simplificado)`:' · turno e returno'}</span></h3>${tabRows(L,ordem(L),D?D.sobe||(k==='A'?1:0):1,D?D.cai:0,k==='A'?zonaA:null)}${k==='A'?`<div class="zleg"><span class="zl">Libertadores: 1º ao 6º, mais o campeão da Copa do Brasil (se ele já estiver entre os seis, o 7º entra)</span><span class="zs">Sul-Americana: os seis seguintes (em geral, 7º ao 12º)</span><span class="dn">Rebaixamento: 17º ao 20º</span></div>`:D&&D.sobe?`<div class="zleg"><span class="up">Acesso: ${D.sobe} primeiros</span>${D.cai?`<span class="dn">Rebaixamento: ${D.cai} últimos</span>`:''}</div>`:''}</div>`;
    h+=vArt(L)}
  const jb=(G.jogosB||[]).slice().reverse();if(jb.length)h+=`<div class="pn"><h3>Seus jogos na base <span>sub-20 · ${G.ano} · ${pl(jb.length,'jogo')}</span></h3>${jb.map(jRow).join('')}</div>`;
  /* seus jogos: só os da competição aberta; na competição do seu clube, todos (os 10 últimos, com "ver todos") */
  const RX={copa:/^Copa do Brasil/,lib:/^Copa Libertadores/,sula:/^Copa Sul-Americana/,ucl:/^Champions/,mund:/^(Mundial de Clubes|Copa Intercontinental)/};
  const rx=RX[k]||(DORD.includes(k)?new RegExp('^'+DIVS[k].n):LORD.includes(k)?new RegExp('^'+LIGAS[k].n):null),todos=k===k0;
  const js=G.jogos.filter(j=>todos||(rx&&rx.test(j.rot))).reverse(),lim=todos&&!UI.jAll?10:999;
  if(js.length||(todos&&!G.base))h+=`<div class="pn"><h3>${todos?'Seus jogos':'Seus jogos nesta competição'} <span>${G.ano} · ${pl(js.length,'jogo')}</span></h3>${js.length?js.slice(0,lim).map(jRow).join(''):'<div class="empty">Nenhum jogo como profissional nesta temporada.</div>'}${js.length>lim?`<div class="pb"><button class="btn sm sec" data-a="jAll">Ver todos os ${js.length}</button></div>`:''}</div>`;
  return h}

/* ---------- carreira ---------- */
function vProp(pr){const G=S.g,P=S.p,c=cl(pr.cl),inv=[['ex','Conversar com um ex-jogador do clube'],['el','Analisar o elenco do clube']].concat(G.emp?[['emp','Ouvir o empresário ('+G.emp.n+')']]:[]),boa=propBoa(pr);
  return `<button class="lnk sm" data-a="close">← Voltar</button><div class="ttl" style="margin-top:8px">${escudo(c,40)}<h1>${esc(c.n)}</h1><span class="sub">${esc(compN(c.div))} · ${esc(c.cid)}${c.uf?'/'+c.uf:''} · força ${Math.round(c.f)}</span></div>
  <div class="grid2"><div class="pn"><h3>A proposta</h3><div class="pb"><div class="kv"><span>Salário</span><b>${mi(pr.sal)} por mês</b></div><div class="kv"><span>Luvas na assinatura</span><b>${mi(pr.luv)}</b></div><div class="kv"><span>Duração</span><b>${pl(pr.anos,'temporada')}</b></div><div class="kv"><span>Papel prometido</span><b>${esc(PAPEL[pr.papel])}</b></div>${pr.fee?`<div class="kv"><span>Pagam ao seu clube</span><b>${mi(pr.fee)}</b></div>`:''}${G.ctr?`<div class="kv"><span>Hoje você ganha</span><b>${mi(G.ctr.sal)}</b></div>`:''}${G.emp?`<div class="kv"><span>Comissão do empresário</span><b>${G.emp.com}% do salário e das luvas</b></div>`:''}
    ${c.ext?`<p class="sm mu">Exterior: língua e clima novos. Seu inglês: ${Math.round(P.ing)} de 100.</p>`:''}${pr.cpR?`<div class="alert ok">${esc(pr.cpR)}</div>`:''}<p class="xs mu">A oferta vale até a semana ${Math.min(SEMS,G.sem+pr.exp-G.abs)}.</p></div></div>
  <div class="pn"><h3>Antes de assinar <span>1 hora cada</span></h3>${inv.map(([k,t])=>`<div class="inv"><div class="q"><b>${esc(t)}</b>${pr.inv[k]?`<div class="a">${esc(pr.inv[k])}</div>`:''}</div>${pr.inv[k]?'':`<button class="btn sm sec" data-a="prInv" data-v="${pr.id}:${k}" ${G.h<1?'disabled':''}>Perguntar</button>`}</div>`).join('')}</div></div>
  ${vNeg(pr)}<div class="row" style="margin-top:14px"><button class="btn gold" data-a="prSim" data-v="${pr.id}" ${DEV&&boa?'data-ok':''}>Aceitar e assinar</button>${pr.cp?'':`<button class="btn sec" data-a="prCp" data-v="${pr.id}">Pedir 15% a mais</button>`}<button class="btn sec" data-a="prNao" data-v="${pr.id}" ${DEV&&!boa?'data-ok':''}>Recusar</button></div>`}
function vCtr(){const G=S.g,P=S.p,c=meu();let h='';
  if(G.props.length)h+=`<div class="pn"><h3>Propostas <span>${G.props.length}</span></h3>${G.props.map(pr=>{const x=cl(pr.cl);return `<button class="li" data-a="open" data-v="${pr.id}">${escudo(x,28)}<div class="t"><b>${esc(x.n)}</b><span>${esc(compN(x.div))} · ${mi(pr.sal)}/mês · ${pl(pr.anos,'temporada')} · ${esc(PAPEL[pr.papel])}</span></div>${bd('abrir','go')}</button>`}).join('')}</div>`;
  if(G.ren&&!G.ren.ok){const R0=G.ren;h+=`<div class="pn"><h3>Renovação <span>${c?esc(c.n):''}</span></h3><div class="pb">${R0.no?'<p class="sm">O clube não vai renovar. No fim da temporada você fica livre.</p>':R0.rec?'<p class="sm">Você recusou a renovação. No fim da temporada você fica livre.</p>':`<div class="kv"><span>Salário oferecido</span><b>${mi(R0.sal)}/mês</b></div><div class="kv"><span>Duração</span><b>${pl(R0.anos,'temporada')}</b></div>${R0.r?`<div class="alert ok">${esc(R0.r)}</div>`:''}<div class="row"><button class="btn" data-a="renS">Renovar</button>${R0.ped?'':'<button class="btn sec" data-a="renP">Pedir 20% a mais</button>'}<button class="btn sec" data-a="renN">Recusar</button></div>`}</div></div>`}
  h+=`<div class="pn"><h3>Contrato</h3><div class="pb">${G.base&&c?`<p class="sm">Base do ${esc(c.n)}: ajuda de custo de ${mi(1200)} por mês, alojamento e escola. Força ${promoThr()} para o profissional.</p>`:G.ctr?`<div class="kv"><span>Clube</span><b>${esc(c.n)}${G.empr?' (empréstimo)':''}</b></div><div class="kv"><span>Salário</span><b>${mi(G.ctr.sal)} por mês</b></div><div class="kv"><span>Até</span><b>fim de ${G.ctr.fim}</b></div>${G.ctr.multa?`<div class="kv"><span>Multa rescisória${G.ctr.cla&&G.ctr.cla!=='pad'?' ('+CLA[G.ctr.cla].n.toLowerCase()+')':''}</span><b>${mi(G.ctr.multa)}</b></div>`:''}<div class="kv"><span>Valor de mercado (estimativa)</span><b>${mi(valM())}</b></div>${G.dev?`<div class="kv"><span>Salário atrasado</span><b class="er">${mi(G.dev)}</b></div>`:''}`:'<p class="sm">Sem contrato. As propostas chegam toda semana.</p>'}</div></div>`;
  if(G.empCand)h+=`<div class="pn"><h3>Escolha o empresário <span>referências custam 1 hora</span></h3>${G.empCand.map(e=>`<div class="inv"><div class="q"><b>${esc(e.n)}</b><div class="sm mu">Comissão ${e.com}% · contatos ${'★'.repeat(e.rede)}${'☆'.repeat(5-e.rede)}${e.ext?' · trabalha com o exterior':''}</div>${e.ref?`<div class="a">${esc(ETI[e.eti])}</div>`:''}</div><div class="row">${e.ref?'':`<button class="btn sm sec" data-a="empRef" data-v="${e.id}" ${G.h<1?'disabled':''}>Referências</button>`}<button class="btn sm" data-a="empHire" data-v="${e.id}" ${DEV&&e.eti===2?'data-ok':''}>Contratar</button></div></div>`).join('')}<div class="pb xs mu">Sem empresário, chegam menos propostas. A ética só aparece nas referências.</div></div>`;
  else if(G.emp)h+=`<div class="pn"><h3>Empresário</h3><div class="pb"><div class="kv"><span>${esc(G.emp.n)}</span><b>${G.emp.com}% · ${'★'.repeat(G.emp.rede)}${G.emp.ext?' · exterior':''}</b></div>${G.emp.ref?`<p class="sm mu">${esc(ETI[G.emp.eti])}</p>`:''}<button class="btn sm sec" data-a="${UI.empD?'empDem':'empDemQ'}">${UI.empD?'Confirmar: demitir e pagar '+mi(multaEmp()):'Demitir'}</button></div></div>`;
  if(P.ida>=33&&!G.apo)h+=`<div class="pn"><h3>Aposentadoria</h3><div class="pb sm">Aos ${P.ida} anos, você pode anunciar que esta é a última temporada. A despedida acontece no fim do ano.${P.ida>=39?' Aos 40, a aposentadoria é obrigatória.':''}<div style="height:8px"></div><button class="btn sm sec" data-a="${UI.apoC?'apoAnuncia':'apoQ'}">${UI.apoC?'Confirmar: última temporada':'Anunciar a aposentadoria'}</button>${!temClube()?` <button class="btn sm" data-a="${UI.apoJ?'apoJa':'apoJQ'}">${UI.apoJ?'Confirmar: pendurar agora':'Pendurar as chuteiras agora'}</button>`:''}</div></div>`;
  return h}
function vHist(){const G=S.g,L=legadoDados();let h=`<div class="pn"><h3>Clubes</h3>${L.pass.map(p=>`<div class="li">${escudo(p,26)}<div class="t"><b>${esc(p.n)}</b><span>${p.ini}${p.fim>p.ini?'–'+p.fim:''}${p.base?' · base':''}${p.empr?' · empréstimo':''} · ${p.j} jogos · ${p.g} gols · ${p.a} assist.${p.tit.length?' · '+pl(p.tit.length,'título'):''}</span></div>${p.idolo?bd('ídolo','go'):''}${p.cap?bd('capitão','pr'):''}</div>`).join('')}</div>`;
  h+=`<div class="pn"><h3>Temporadas</h3>${G.hist.length?`<table class="tb"><tr><th>Ano</th><th>Clube</th><th class="n">J</th><th class="n">G</th><th class="n">A</th><th class="n">Nota</th><th class="hm">Clube terminou</th></tr>${G.hist.slice().reverse().map(r=>`<tr><td>${r.ano}</td><td>${esc(r.clN)}${r.base?' (base)':''}</td><td class="n">${r.j}</td><td class="n">${r.g}</td><td class="n">${r.a}</td><td class="n ${notaCls(r.nota)}">${r.nota?f1(r.nota):'—'}</td><td class="hm sm">${r.pos?r.pos+'º'+(r.sit?' · '+r.sit:''):''}</td></tr>`).join('')}</table>`:'<div class="empty">A primeira temporada ainda está em andamento.</div>'}</div>`;
  h+=`<div class="grid2"><div class="pn"><h3>Títulos <span>${G.tits.length}</span></h3>${G.tits.length?`<div class="pb">${G.tits.map(t=>`<div class="kv"><span>🏆 ${esc(t)}</span></div>`).join('')}</div>`:'<div class="empty">Nenhum ainda.</div>'}</div>
  <div class="pn"><h3>Prêmios <span>${esc(GAZETA)}</span></h3>${G.prem.length?`<div class="pb">${G.prem.map(t=>`<div class="kv"><span>⭐ ${esc(t)}</span></div>`).join('')}</div>`:'<div class="empty">Nenhum ainda. Prêmios de fim de temporada: artilheiro, craque, seleção do campeonato, revelação e Craque da Galera.</div>'}</div></div>`;
  if(G.tcH&&G.tcH.length)h+=`<div class="pn"><h3>Torneios da base <span>tiro curto sub-20</span></h3>${G.tcH.filter(r=>r.cl).slice().reverse().map(r=>`<div class="li"><div class="t"><b>${esc(r.n)} ${r.ano}</b><span>${esc(r.cl)} · ${esc(r.lv)} · ${pl(r.j,'jogo')} · ${pl(r.g,'gol')}${r.lv!=='campeão'?' · campeão: '+esc(r.camp):''}</span></div>${r.lv==='campeão'?bd('campeão','go'):''}</div>`).join('')}</div>`;
  h+=`<div class="pn"><h3>Seleção</h3><div class="pb">${G.sel.n?`<div class="kv"><span>Principal</span><b>${G.sel.j} jogos · ${G.sel.g} gols</b></div><div class="kv"><span>Base</span><b>${G.sel.jb} jogos · ${G.sel.gb} gols</b></div>${G.sel.cps.map(c=>`<div class="kv"><span>${esc(c.n)}</span><b>${esc(c.f)}</b></div>`).join('')}`:'<p class="sm mu">Ainda não convocado. A lista sai na semana anterior às datas FIFA (semanas 12, 24 e 36): conta a força, a fama e ser titular. Copa do Mundo em 2030, 2034, 2038… e Mundial sub-20 nos anos ímpares.</p>'}</div></div>`;
  if(G.estH&&G.estH.length)h+=`<div class="pn"><h3>Troféu Estrela Mundial <span>vencedores · prêmio fictício</span></h3><div class="pb sm">${G.estH.slice().reverse().map(x=>`${x.ano}: <b>${esc(x.n)}</b> (${esc(x.pais)}, ${esc(x.cl)})${x.eu?` · você: ${x.eu}º`:''}`).join('<br>')}</div></div>`;
  if(G.ctrH.length)h+=`<div class="pn"><h3>Contratos assinados</h3>${G.ctrH.slice().reverse().map(x=>`<div class="li"><div class="t"><b>${esc(x.cl)} · ${esc(x.tp)}</b><span>${x.ano} · ${mi(x.sal)}/mês até ${x.fim}</span></div></div>`).join('')}</div>`;
  return h}
function vConq(){const ks=Object.keys(CONQ),n=ks.filter(k=>S.conq[k]).length;return `<div class="pn"><h3>Conquistas <span>${n} de ${ks.length}</span></h3><div class="pb"><div class="cq">${ks.map(k=>`<div class="${S.conq[k]?'on':''}"><b>${esc(CONQ[k][0])}</b><br>${esc(CONQ[k][1])}${S.conq[k]?`<br><span class="xs mu">${S.conq[k].ano}, aos ${S.conq[k].ida} anos</span>`:''}</div>`).join('')}</div></div></div>`}
function vDiario(){const G=S.g,D=G.dia.slice().reverse();return `<div class="pn"><h3>Diário <span>decisões e o que veio delas</span></h3>${D.length?D.slice(0,80).map(e=>{const o=e.orig&&G.dia.find(x=>x.id===e.orig);return `<div class="msg"><div class="h"><b>${e.t==='d'?'Decisão':'Consequência'}</b><span>${e.ano} · semana ${e.sem}</span></div><p>${esc(e.txt)}</p>${o?`<p class="xs mu">Por causa de: ${esc(o.txt)} (semana ${o.sem} de ${o.ano})</p>`:''}</div>`}).join(''):'<div class="empty">Nenhuma decisão registrada ainda.</div>'}</div>`}
function vCarreira(){const G=S.g,pr=UI.open&&G.props.find(p=>p.id===UI.open);if(pr)return vProp(pr);const sub=UI.cSub||'ctr';
  const sb=[['ctr','Contrato'+(navCount('carreira')?' •':'')],['hist','Histórico'],['conq','Conquistas'],['mom','Momentos'],['dia','Diário']];
  return `<div class="ttl"><h1>Carreira</h1><div class="seg">${sb.map(([k,l])=>`<button class="${sub===k?'on':''}" data-a="cSub" data-v="${k}">${l}</button>`).join('')}</div></div>${sub==='ctr'?vCtr():sub==='hist'?vHist():sub==='conq'?vConq():sub==='mom'?vMom():vDiario()}`}

/* ---------- finanças ---------- */
function vFin(){const G=S.g,P=S.p,H=(G.finH||[]).slice(-12).reverse(),av=aplVals();
  return `<div class="ttl"><h1>Finanças</h1><span class="sub">valores do jogo</span></div><div class="kpis">${kpi('Conta',mi(P.din),'')}${kpi('Aplicação',mi(G.apl),'rende 0,7% ao mês')}${kpi('Patrimônio',mi(patrimonio()),'')}${kpi('Salário',G.ctr?mi(G.ctr.sal):G.base&&temClube()?mi(1200):'—',G.emp?'empresário leva '+G.emp.com+'%':'')}</div>
  <div class="grid2"><div class="col"><div class="pn"><h3>Padrão de vida <span>custo por mês</span></h3><div class="pb">${Object.keys(VIDA).map(k=>`<button class="pick ${P.vida===k?'on':''}" data-a="vida" data-v="${k}"><div><b>${VIDA[k].n} · ${mi(VIDA[k].c)}</b><div class="xs mu">${esc(VIDA[k].d)}</div></div></button>`).join('')}<p class="xs mu">${G.base?'Na base, você mora no alojamento: sem custo.':''}</p>
    <div class="kv"><span>Ajudar a família (10% do que entra)</span><button class="btn sm ${P.ajFam?'':'sec'}" data-a="ajFam">${P.ajFam?'Ajudando':'Começar'}</button></div></div></div>
    <div class="pn"><h3>Aplicação</h3><div class="pb"><div class="row">${av.map(v=>`<button class="btn sm sec" data-a="aplicar" data-v="${v}">Aplicar ${mi(v)}</button>`).join('')}${G.apl>0?`<button class="btn sm sec" data-a="resgatar" data-v="${G.apl}">Resgatar tudo</button>`:''}</div>${!av.length&&!G.apl?'<p class="sm mu">Junte pelo menos R$ 10 mil na conta para aplicar.</p>':''}</div></div>
    <div class="pn"><h3>Casa para a família</h3>${CASAS.map((c,i)=>{const pago=P.casa>i,cust=c.v-(P.casa?CASAS[P.casa-1].v*.9:0);return `<div class="li"><div class="t"><b>${esc(c.n)}</b><span>${mi(c.v)}${P.casa&&!pago?' (a casa atual entra com 90%)':''}</span></div>${pago?bd('comprada','ok'):`<button class="btn sm" data-a="casa" data-v="${i}" ${P.din>=cust?'':'disabled'}>Comprar</button>`}</div>`}).join('')}</div></div>
  <div class="col"><div class="pn"><h3>Patrocínios pessoais <span>${G.pat.length}</span></h3>${G.pat.length?G.pat.map(p=>`<div class="li"><div class="t"><b>${esc(p.n)}</b><span>${esc(p.tp)} · até ${p.fim}</span></div><b>${mi(p.v)}/mês</b></div>`).join(''):'<div class="empty">Nenhum. Com fama, as marcas aparecem.</div>'}</div>
  <div class="pn"><h3>Extrato <span>por mês (4 semanas)</span></h3>${H.length?`<table class="tb"><tr><th>Mês</th><th class="n">Salário</th><th class="n hm">Empresário</th><th class="n hm">Patroc.</th><th class="n">Vida</th><th class="n hm">Família</th></tr>${H.map(r=>`<tr><td>${r.y} · ${Math.ceil(r.s/4)}º</td><td class="n">${r.atr?'<span class="er">atrasou</span>':mi(r.sal)}</td><td class="n hm">${r.com?'−'+mi(r.com):'—'}</td><td class="n hm">${r.pat?mi(r.pat):'—'}</td><td class="n">${r.vida?'−'+mi(r.vida):'—'}</td><td class="n hm">${r.fam?'−'+mi(r.fam):'—'}</td></tr>`).join('')}</table>`:'<div class="empty">O primeiro mês fecha na semana 4.</div>'}</div></div></div>`}

/* ---------- clube ---------- */
function vClube(){return vClube0()+vRel()+recPanel()}
function vClube0(){const G=S.g,P=S.p,c=meu();if(!c)return `<div class="ttl"><h1>Clube</h1></div><div class="pn"><div class="empty">Você está sem clube. As propostas aparecem na aba Carreira.</div></div>`;
  const I=idClube(c),T=G.tec,rv=rivaisDe(c.id).map(cl).filter(Boolean),NT=numsTime(),mp=G.time.slice().sort((a,b)=>POSK.indexOf(a.pos)-POSK.indexOf(b.pos)||b.o-a.o);
  return `<div class="ttl">${escudo(c,40)}<h1>${esc(c.n)}</h1><span class="sub">${esc(c.cid)}${c.uf?'/'+c.uf:''} · ${esc(compN(c.div))} · força ${Math.round(c.f)}</span></div>
  <div class="grid2"><div class="col"><div class="pn"><h3>Identidade</h3><div class="pb"><div class="kv"><span>${esc(CULT[I.cul].n)}</span><b></b></div><p class="sm mu" style="margin:0 0 6px">${esc(CULT[I.cul].d)}</p>
    <div class="kv"><span>Torcida</span><b>${c.ext?'—':PORTE[c.por-1]}</b></div><div class="kv"><span>Organizada</span><b>${esc(I.org)}</b></div><div class="kv"><span>Imprensa local</span><b>${esc(I.imp)}</b></div><div class="kv"><span>Jornalista que cobre o clube</span><b>${esc(I.jn)}</b></div><div class="kv"><span>Presidente</span><b>${esc(I.pres)}</b></div>${rv.length?`<div class="kv"><span>Rival</span><b>${rv.map(x=>esc(x.n)).join(', ')}</b></div>`:''}</div></div>
    <div class="pn"><h3>Técnico</h3><div class="pb">${T&&!G.base?`<div class="kv"><span>${esc(T.n)}</span><b>${esc(TECEST[T.est].n)}</b></div><p class="sm mu" style="margin:0 0 6px">${esc(TECEST[T.est].d)}</p><div class="kv"><span>Relação com você</span><b>${Math.round(P.tec)}</b></div>${bar(P.tec)}`:`<p class="sm">Na base, quem manda é o técnico do sub-20. O do profissional observa de longe.</p>`}</div></div>
    <div class="pn"><h3>Você no clube</h3><div class="pb"><div class="kv"><span>Torcida</span><b>${Math.round(P.tor)}</b></div>${bar(P.tor)}<div class="kv"><span>Vestiário</span><b>${Math.round(P.ves)}</b></div>${bar(P.ves)}<div class="kv"><span>Camisa</span><b>${P.num}${P.numP&&P.numP!==P.num?` (você quer a ${P.numP})`:''}</b></div>${G.cap?'<div class="kv"><span>Capitão</span><b>sim</b></div>':''}<div class="kv"><span>Temporadas</span><b>${passAt().temps}</b></div></div></div></div>
  <div class="col"><div class="pn"><h3>Elenco <span>${G.base?'profissional (você está na base)':G.time.length+1+' jogadores'}</span></h3>${G.base?'<div class="empty">Você ainda não faz parte do elenco profissional.</div>':`<table class="tb"><tr><th class="n">Nº</th><th>Pos</th><th>Jogador</th><th class="n">Idade</th><th class="n">Força</th><th class="n">Rel.</th></tr><tr class="me"><td class="n">${P.num}</td><td>${P.pos}</td><td>${esc(P.cam)} (você)</td><td class="n">${P.ida}</td><td class="n">${ovr()}</td><td class="n">—</td></tr>${mp.map(t=>`<tr class="${t.pos===P.pos?'po':''}"><td class="n">${NT[t.id]||''}</td><td>${t.pos}</td><td>${esc(t.n)}${t.cap&&!G.cap?' ©':''}</td><td class="n">${t.ida}</td><td class="n">${t.o}</td><td class="n ${relCls(relOf(t))}"><b>${Math.round(relOf(t))}</b></td></tr>`).join('')}</table><div class="pb xs mu">Destacados: concorrentes na sua posição. © capitão. Rel.: a sua relação com ele (70+ amigo, 30 ou menos desafeto).</div>`}</div></div></div>`}

/* ---------- avisos (pop) ---------- */
function vPop(){const G=S.g,P=S.p,p=G.pop[0];let t='',b='',f=`<button class="btn" data-a="popOk">Continuar</button>`;
  if(p.k==='jogo'){const H=cl(p.h),A=cl(p.a),me=p.tipo==='sel'?'BRA':G.clube;t=`${p.rot} · ${p.res==='v'?'Vitória':p.res==='d'?'Derrota':'Empate'}`;
    const papel=!p.on?(p.es==='fora'?'Fora do jogo: '+p.mot:'No banco, não entrou'):p.on[0]>0?`Entrou aos ${p.on[0]}'`:p.on[1]<90?`Titular, saiu aos ${p.on[1]}'`:'Titular, jogo inteiro';
    b=`<div class="vs"><div class="tm">${escudo(H,32)} ${esc(H.n)}</div><div class="sc">${p.gh}<span class="mu">–</span>${p.gh2}</div><div class="tm r">${esc(A.n)} ${escudo(A,32)}</div></div>
    ${p.pen?`<p class="sm c">Empate: ${p.pen.pas?'<b>classificado nos pênaltis</b>':'<b>eliminado nos pênaltis</b>'}.</p>`:''}
    <div class="eu"><div><span>Você</span><b>${esc(papel)}</b></div>${p.on?`<div><span>Nota</span><b class="nota ${notaCls(p.nota)}">${f1(p.nota)}</b></div><div><span>${P.pos==='GOL'?'Defesas':'Gols'}</span><b>${P.pos==='GOL'?p.def:p.g}</b></div><div><span>Assist.</span><b>${p.as}</b></div>`:''}</div>
    ${p.dec?`<div class="alert ${p.dec.ok?'ok':'er'}"><b>Sua decisão aos ${p.dec.m}': ${esc(p.dec.op)}.</b> ${esc(p.dec.r)}</div>`:''}<ul class="lc">${p.lc.map(l=>`<li class="${l.tp}"><span>${l.m>=120?'pên':l.m>90?'90+'+(l.m-90):l.m}'</span>${esc(l.t)}</li>`).join('')||'<li><span></span>Jogo sem gols e sem lance seu que mereça registro.</li>'}</ul>`}
  else if(p.k==='info'){t=p.t;b=`<p>${esc(p.txt)}</p>${p.e?`<div class="alert ok">${esc(p.e)}</div>`:''}${p.orig?`<p class="xs mu">Por causa de: ${esc(p.orig)}</p>`:''}`}
  else if(p.k==='ev'){const e=EVT.find(x=>x.id===p.id),os=e.o(p.d),ord=sord(os.length,p.id+':'+G.abs),okI=e.ok?e.ok(p.d):null;t=tx(e.t,p.d);
    b=`<p class="big">${esc(e.txt(p.d))}</p>${(e.inv||[]).map(q=>`<div class="inv"><div class="q"><b>${esc(q.t)}</b>${p.inv[q.k]?`<div class="a">${esc(p.inv[q.k])}</div>`:''}</div>${p.inv[q.k]||p.ch!=null?'':`<button class="btn sm sec" data-a="evInv" data-v="${q.k}" ${G.h<q.h?'disabled':''}>${q.h} h</button>`}</div>`).join('')}`;
    if(p.ch==null){b+=ord.map((i,k)=>`<button class="opt" data-a="evC" data-v="${i}" ${DEV&&okI===i?'data-ok':''}><span class="k">${LET[k]}</span><span>${esc(os[i].t)}</span></button>`).join('');f=''}
    else b+=`<p class="sm">Você: ${esc(os[p.ch].t)}</p><div class="alert ok">${esc(p.r)}${p.e?`<br><b>${esc(p.e)}</b>`:''}</div>`}
  else if(p.k==='entrev'){const qd=p.qs[p.i],q=ENTREV.find(x=>x.id===qd.id);t=`Imprensa · pergunta ${p.i+1} de ${p.qs.length}`;
    b=`<p class="sm mu">${esc(qd.rep)} pergunta:</p><p><b>"${esc(q.t())}"</b></p>`+(p.ch==null?sord(q.o.length,'en'+G.abs+qd.id).map((i,k)=>`<button class="opt" data-a="entC" data-v="${i}" ${DEV&&i===0?'data-ok':''}><span class="k">${LET[k]}</span><span>${esc(q.o[i].t)}</span></button>`).join(''):`<p class="sm">Você: "${esc(q.o[p.ch].t)}"</p><div class="alert ok">${esc(p.r)}</div>`);
    f=p.ch==null?'':`<button class="btn" data-a="entN">${p.i<p.qs.length-1?'Próxima pergunta':'Encerrar'}</button>`}
  else if(p.k==='lance'){const v=vLance();t=v.t;b=v.b;f=''}
  else if(p.k==='adeusCl'){const ps=p.ps;t=`Adeus, ${ps.n}`;const r=p.tor>=80?'A torcida fez fila no aeroporto para se despedir. Faixa: "Obrigado por tudo".':p.tor>=55?'Aplausos no último treino e mensagens carinhosas nas redes.':p.tor>=35?'Despedida discreta: um comunicado oficial e algumas curtidas.':'Sem saudade: parte da torcida comemorou a saída.';
    b=`<div class="row">${escudo(ps,44)}<div><b>${esc(ps.n)}</b><div class="sm mu">${ps.ini}${ps.fim>ps.ini?'–'+ps.fim:''}${ps.empr?' · empréstimo':''}</div></div></div><div class="eu" style="margin-top:12px"><div><span>Jogos</span><b>${ps.j}</b></div><div><span>Gols</span><b>${ps.g}</b></div><div><span>Assist.</span><b>${ps.a}</b></div><div><span>Títulos</span><b>${ps.tit.length}</b></div></div><p>${esc(r)}</p>${p.pr?`<p class="sm mu">O clube recebeu ${mi(p.pr)} pela venda.</p>`:''}`}
  return `<div class="ov"><div class="modal"><div class="mh">${esc(t)}</div><div class="mb">${b}</div>${f?`<div class="mf">${f}</div>`:''}</div></div>`}

/* ---------- fim de temporada, fim de carreira e galeria ---------- */
function vTemp(){const G=S.g,P=S.p,r=G.tempRes;const c=r.cl!=null?cl(r.cl):null;
  let h=preBar('Fim de temporada')+`<div class="wrap" style="margin:0 auto;max-width:760px"><div class="ttl"><h1>Temporada ${r.ano}</h1><span class="sub">${c?esc(c.n)+(r.base?' (base)':' · '+esc(compN(r.div))):'Sem clube'} · ${r.ida} anos</span></div>`;
  h+=`<div class="kpis">${r.base?kpi('Sub-20',r.jb+' jogos',r.gb+' gols'):kpi('Jogos',r.j,DEFP.includes(P.pos)?pl(r.cs||0,'jogo')+' sem sofrer gol':r.g+' gols · '+r.a+' assist.')}${kpi('Nota média',r.nota?f1(r.nota):'—','')}${kpi('Força',r.o,(r.o-r.o0>=0?'+':'')+Math.round((r.o-r.o0)*10)/10+' na temporada')}${kpi('Clube',r.pos?r.pos+'º':'—',r.sit||(r.copa?'Copa: '+r.copa:''))}${r.lib?kpi('Libertadores',r.lib,''):''}${r.sula?kpi('Sul-Americana',r.sula,''):''}${r.ucl?kpi('Champions',r.ucl,''):''}</div>`;
  if(r.tit.length)h+=`<div class="pn"><h3>Títulos</h3><div class="pb trof">${r.tit.map(t=>`<div class="tr1"><span>🏆</span><b>${esc(t)}</b></div>`).join('')}</div></div>`;
  if(r.prem.length)h+=`<div class="pn"><h3>Prêmios <span>${esc(GAZETA)}</span></h3><div class="pb">${r.prem.map(t=>`<div class="kv"><span>⭐ ${esc(t)}</span></div>`).join('')}</div></div>`;
  if(r.cps)h+=`<div class="alert ok">🌎 ${esc(r.cps)}</div>`;
  h+=vEst(r.est);
  if(r.mund)h+=`<div class="alert ok">🌍 ${esc(r.mund)}</div>`;
  if(r.sit==='Acesso')h+=`<div class="alert ok">Acesso! O ${esc(c.n)} sobe de divisão.</div>`;if(r.sit==='Rebaixado')h+=`<div class="alert er">Rebaixamento. O ${esc(c.n)} cai de divisão.</div>`;
  if(r.pot)h+=`<div class="alert ${/subiu/.test(r.pot)?'ok':/custou/.test(r.pot)?'er':'wa'}">📈 ${esc(r.pot)}</div>`;
  (r.msgs||[]).forEach(m=>h+=`<div class="alert wa">${esc(m)}</div>`);
  if(r.obrig)h+=`<div class="memo"><div class="mb big">Quarenta anos. O corpo avisou antes do calendário: chegou a hora de pendurar as chuteiras.</div></div><button class="btn gold full" data-a="apoJa">Pendurar as chuteiras</button>`;
  else if(G.apo)h+=`<div class="memo"><div class="mb big">Foi a última temporada. O estádio inteiro de pé no último jogo, a família na arquibancada.</div></div><button class="btn gold full" data-a="apoJa">Pendurar as chuteiras</button>`;
  else{h+=`<button class="btn gold full" data-a="proxTemp">Começar a temporada ${r.ano+1}</button>`;if(P.ida>=33)h+=`<div style="height:8px"></div><button class="btn sec full" data-a="${UI.apoJ?'apoJa':'apoJQ'}">${UI.apoJ?'Confirmar: pendurar as chuteiras':'Pendurar as chuteiras'}</button>`}
  return h+'</div>'}
function vFim(){const G=S.g,L=G.leg;if(!L)return vCover();
  return `<div class="wrap" style="margin:0 auto;max-width:820px;padding-top:28px"><div class="ttl">${camisa({c1:L.c1,c2:L.c2},L.num,48)}<h1 style="color:#fff">${esc(L.cam)}</h1><span class="sub" style="color:#AFC3DA">${esc(L.nv)} · ${L.ini}–${L.fim}</span></div>
  <div class="kpis">${kpi('Jogos',L.j,'nota média '+(L.nota?f1(L.nota):'—'))}${kpi('Gols',L.g,L.a+' assistências')}${kpi('Títulos',L.tit.length,pl(L.prem.length,'prêmio'))}${kpi('Seleção',L.sel.j+' jogos',L.sel.g+' gols'+(L.sel.titM?' · campeão do mundo':''))}</div>
  <div class="grid2"><div class="pn"><h3>Clubes</h3>${L.pass.map(p=>`<div class="li">${escudo(p,24)}<div class="t"><b>${esc(p.n)}</b><span>${p.ini}${p.fim>p.ini?'–'+p.fim:''} · ${p.j} jogos · ${p.g} gols</span></div>${p.idolo?bd('ídolo','go'):''}</div>`).join('')}</div>
  <div class="pn"><h3>Taças e prêmios</h3><div class="pb">${L.tit.concat(L.prem).map(t=>`<div class="kv"><span>${esc(t)}</span></div>`).join('')||'<p class="sm mu">Nenhuma taça. O futebol também é feito de quem joga sem ganhar.</p>'}</div></div></div>
  <div class="pn"><h3>A vida fora de campo</h3><div class="pb">${depois(L).map(t=>`<p class="sm">${esc(t)}</p>`).join('')}<p class="xs mu">${pl(L.conq,'conquista')} · patrimônio final de ${mi(L.patr)} · pontuação de legado ${L.pts}</p></div></div>
  <div class="posw">${vPos()}</div>
  <div class="row"><button class="btn gold" data-a="adeusRe">Rever a despedida</button><button class="btn sec" data-a="hall">Galeria de carreiras</button><button class="btn sec" data-a="new">Nova carreira</button><button class="btn sec" data-a="cover">Capa</button></div></div>`}
function vHall(){const h=hallGet();return `<div style="max-width:820px;margin:0 auto;padding:24px 14px 60px"><div class="ttl"><h1>Galeria de carreiras</h1><span class="sub">fica neste aparelho</span></div>
  ${h.length?h.map(r=>`<div class="pn hallc"><div class="li">${camisa({c1:r.c1,c2:r.c2},r.num,44)}<div class="t"><b>${esc(r.cam)} · ${esc(r.nv)}</b><span>${esc(POS[r.pos].n)} · ${esc(UFN[r.uf]||'')} · ${r.ini}–${r.fim} · parou aos ${r.ida}</span><span>${r.j} jogos · ${r.g} gols · ${r.a} assist. · ${pl(r.tit,'título')}${r.sel?' · '+r.sel+' jogos pela seleção':''}${r.mund?' · campeão do mundo':''}${r.pc?'</span><span>Depois da bola · '+esc(r.pc):''}</span><span>${r.clubes.map(esc).join(' → ')}</span></div><b class="cond" style="font-size:22px">${r.pts}</b></div></div>`).join(''):'<div class="pn"><div class="empty">Nenhuma carreira terminada ainda. Pendure as chuteiras para entrar aqui.</div></div>'}
  <button class="btn sec" data-a="cover">Voltar</button></div>`}
function vNews(){return `<div class="ov"><div class="modal"><div class="mh">Novidades</div><div class="mb">${CHANGELOG.map(c=>`<p><b>${c.v} · ${esc(c.t)}</b> <span class="xs mu">${c.d}</span></p><ul class="sm">${c.i.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')}<p><b>Próximas atualizações</b></p><ul class="sm">${ROADMAP.map(r=>`<li><b>${esc(r.t)}:</b> ${esc(r.d)}</li>`).join('')}</ul></div><div class="mf"><button class="btn" data-a="newsClose">Fechar</button></div></div></div>`}
function vConfirm(){return `<div class="ov"><div class="modal"><div class="mh">Começar de novo?</div><div class="mb"><p>A carreira atual será apagada. As carreiras terminadas continuam na galeria.</p></div><div class="mf"><button class="btn sec" data-a="confNo">Cancelar</button><button class="btn" data-a="new">Apagar e começar</button></div></div></div>`}

/* ---------- render ---------- */
function render(){let h='';
  if(UI.screen==='cover')h=vCover();else if(UI.screen==='hall')h=vHall();else if(UI.screen==='setup')h=vSetup();
  else if(S){switch(S.phase){case 'pen':h=vPen();break;case 'temp':h=vTemp();if(S.g.pop.length)h+=vPop();break;case 'fim':h=vFim();break;
    default:{const inner=({painel:vPainel,jogos:vJogos,carreira:vCarreira,fin:vFin,clube:vClube,analise:vAnalise}[UI.tab]||vPainel)();h=shell(inner);if(S.g.pop.length)h+=vPop()}}}
  if(UI.modal==='news')h+=vNews();if(UI.modal==='confirm')h+=vConfirm();
  if(UI.toast)h+=`<div class="toast">${esc(UI.toast)}</div>`;
  const hsc=['.nav','.ibar'].map(q=>{const e=$.querySelector(q);return e?[e.scrollLeft,e.scrollTop]:[0,0]});
  $.innerHTML=h;
  ['.nav','.ibar'].forEach((q,i)=>{const e=$.querySelector(q);if(e){e.scrollLeft=hsc[i][0];e.scrollTop=hsc[i][1]}});
  {const nv=$.querySelector('.nav'),on=nv&&nv.querySelector('button.on');if(on&&nv.scrollWidth>nv.clientWidth+2){const a=nv.getBoundingClientRect(),b=on.getBoundingClientRect();if(b.right>a.right)nv.scrollLeft+=b.right-a.right+8;else if(b.left<a.left)nv.scrollLeft-=a.left-b.left+8}}
  document.body.classList.toggle('dark',UI.screen==='cover'||(S&&S.phase==='fim'&&UI.screen==='game'))}

/* ---------- ações ---------- */
function act(a,v){const G=S&&S.g;DEC=null;if(a!=='empDemQ'&&a!=='empDem')UI.empD=0;if(a!=='apoQ'&&a!=='apoAnuncia')UI.apoC=0;if(a!=='apoJQ'&&a!=='apoJa')UI.apoJ=0;
  switch(a){
  case 'new':store.del(KEY);S=null;UI.modal=null;UI.screen='setup';UI.setup={pg:0,sg:0};UI.open=null;UI.tab='painel';break;
  case 'askNew':UI.modal='confirm';break;case 'confNo':UI.modal=null;break;
  case 'cover':UI.screen='cover';UI.open=null;break;
  case 'hall':UI.screen='hall';break;
  case 'continue':S=load();if(S){if(S.g)postLoad();UI.screen='game';UI.tab='painel';UI.open=null;if(S.seenV!==VERSION){S.seenV=VERSION;UI.modal='news';save()}}break;
  case 'news':UI.modal='news';break;case 'newsClose':UI.modal=null;break;
  case 'mute':UI.mute=!UI.mute;store.set('boleiro_mute',UI.mute?'1':'0');break;
  case 'spn':UI.setup.pn=v;if(!UI.setup.camT)UI.setup.cam=null;break;case 'ssn':UI.setup.sn=v;if(!UI.setup.camT)UI.setup.cam=null;break;case 'spg':UI.setup.pg++;break;case 'ssg':UI.setup.sg++;break;
  case 'snum':UI.setup.num=+v;break;case 'scam':UI.setup.cam=v;UI.setup.camT=0;break;case 'spos':UI.setup.pos=v;break;case 'sest':UI.setup.est=v;break;
  case 'suf':UI.setup.uf=v;UI.setup.clube=null;UI.setup.outros=!CLUBES.some(c=>c.uf===v);break;case 'sout':UI.setup.outros=v==='1';UI.setup.clube=null;break;case 'sdv':UI.setup.dv=v;UI.setup.clube=null;break;case 'sclube':UI.setup.clube=+v;break;
  case 'start':{const st=UI.setup;if(!setupOk(st))break;if(!st.cam)st.cam=camOpsDe(st)[0];newGame(st);UI.screen='game';save();toTop();break}
  case 'tut':S.tut++;save();break;
  case 'penA':{const E=S.pen;if(E.ans[E.i]==null){E.ans[E.i]=+v;snd(+v===QP[E.q[E.i]].c?'ok':'ruim');save()}break}
  case 'penN':S.pen.i++;save();toTop();break;
  case 'penGo':startCarreira(+v);UI.tab='painel';snd('apito');save();toTop();break;
  case 'tab':UI.tab=v;UI.open=null;toTop();break;
  case 'open':UI.open=v;toTop();break;case 'close':UI.open=null;break;
  case 'cSub':UI.cSub=v;toTop();break;case 'jk':UI.jk=v;UI.jAll=0;break;case 'jAll':UI.jAll=1;break;case 'numAll':UI.numAll=1;break;case 'anJan':UI.anJan=+v;break;
  case 'treino':if(TREINO[v])G.treino=v;save();break;
  case 'acao':acao(v);save();break;
  case 'end':UI.auto=0;rodaSemana();break;
  case 'end2':if(G.pop.length)break;UI.auto=1;rodaSemana();break;
  case 'rotOn':rotinaLiga(v);save();break;case 'rotSave':rotSalva();save();break;case 'rotDel':rotApaga(v);save();break;
  case 'popOk':G.pop.shift();save();break;
  case 'lanC':lanceChoose(+v);UI.open=null;endWeek();snd('apito');toTop();if(S.g.pop.some(p=>p.k==='jogo'&&p.g))snd('gol');break;
  case 'evInv':evInv(v);save();break;case 'evC':evChoose(+v);save();break;
  case 'entC':entChoose(+v);save();break;case 'entN':entNext();save();break;
  case 'prInv':{const [id,k]=v.split(':');propInv(id,k);save();break}
  case 'prSim':propAceita(v);UI.open=null;UI.tab='painel';snd('ok');save();toTop();break;
  case 'prCp':propContra(v);save();break;
  case 'prLuv':propLuvas(v);save();break;
  case 'prCla':{const [id,k]=v.split(':');propCla(id,k);save();break}
  case 'prNao':propRecusa(v);UI.open=null;save();break;
  case 'renS':renAceita();save();break;case 'renP':renPede();save();break;case 'renN':renRecusa();save();break;
  case 'empRef':empRef(v);save();break;case 'empHire':empContrata(v);save();break;
  case 'empDemQ':UI.empD=1;break;case 'empDem':empDemite();UI.empD=0;save();break;
  case 'vida':if(VIDA[v])S.p.vida=v;save();break;case 'ajFam':S.p.ajFam=S.p.ajFam?0:1;save();break;
  case 'aplicar':aplicar(+v);save();break;case 'resgatar':resgatar(+v);save();break;case 'casa':compraCasa(+v);save();break;
  case 'apoQ':UI.apoC=1;break;case 'apoAnuncia':G.apo=1;decisao('Anunciou a aposentadoria ao fim da temporada');notic(9,`${S.p.cam} anuncia a aposentadoria`,'Esta será a última temporada.');UI.apoC=0;save();break;
  case 'apoJQ':UI.apoJ=1;break;case 'apoJa':UI.apoJ=0;fimJogo(G.tempRes&&G.tempRes.obrig?'obrig':'apo');UI.screen='game';break;
  case 'adeusRe':if(G&&G.leg)adeusShow(G.leg);return;
  case 'posK':if(G&&G.leg&&!G.pos&&POSC[v])posInicia(v);break;
  case 'posO':if(G&&G.pos&&!G.pos.fim){posEscolhe(+v);snd&&snd('apito')}break;
  case 'proxTemp':if(G.pop.length)break;novaTemporada();UI.tab='painel';rotTick();save();toTop();break;
  }
  rotAuto();render()}
/* campos de nome: atualiza o estado sem redesenhar a tela (o teclado do celular não fecha) */
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.in;if(!k||UI.screen!=='setup')return;const st=UI.setup,v=limpaNome(e.target.value);
  if(k==='cam'){st.cam=v||null;st.camT=v?1:0}else{st[k]=v||null;if(!st.camT)st.cam=null;document.querySelectorAll(`[data-a=${k==='pn'?'spn':'ssn'}]`).forEach(b=>b.classList.toggle('on',b.dataset.v===v))}
  const cb=document.getElementById('camBox');if(cb)cb.innerHTML=camBox(st);const sb=document.getElementById('stBox');if(sb)sb.innerHTML=startBtn(st)});
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;if(el.tagName==='A')return;e.preventDefault();try{act(el.dataset.a,el.dataset.v)}catch(err){console.error(err);UI.toast='Algo deu errado: '+err.message;render()}});
if(DEV)window.__bol={get S(){return S},UI,act,render,ovr,potFaixa,expectEsc,propBoa,salMerc,valM,classif,artRank,legadoDados};
render();
