'use strict';
/* FANÁTICO · a partida (JOGOS.par) e os dois modos do Início (S.modo):
   rap = Jogo rápido: tocou no time, começa; uma partida atrás da outra até perder. S.cl[n].sq vitórias seguidas, S.cl[n].inv recorde.
   avu = Escolher o jogo: os jogos do time em cartões no próprio Início (vEsc, ação jg; UI.org=1 faz o fim do jogo voltar para cá).
   cam = Campanha: 15 fases em três taças, alternando partidas e desafios curtos. S.cl[n].cam={f:fase de 0 a 14, t:temporada, tit:[taças]}.
   Na partida a bola anda uma casa por resposta: de -2 (gol deles) a 2 (gol meu), saindo do meio (0). */
const PQ=10,TACAS=['Estadual','Copa do Brasil','Brasileirão'],NFASE=15;
const cam=c=>{const p=prog(c.n);return p.cam=p.cam||{f:0,t:1,tit:[0,0,0]}};
/* adversários da campanha: sempre os mesmos na mesma temporada; o rival do estado fica para a final do Estadual */
function camAdv(c,t){const r=seedR(hashS(c.n+'cam'+t)),ri=rival(c),usa=[c.n],tira=(l,n)=>{const o=[];for(const x of mix(l,r)){if(o.length===n)break;if(!usa.includes(x.n)){usa.push(x.n);o.push(x)}}return o};
  const casa=ri.uf===c.uf;if(casa)usa.push(ri.n);const E=tira(CLUBES.filter(x=>x.uf===c.uf),casa?2:3);if(E.length<(casa?2:3))E.push(...tira(CLUBES.filter(x=>regDe(x.uf)===regDe(c.uf)),(casa?2:3)-E.length));if(casa)E.push(ri);
  return[...E,...tira(CLUBES.filter(x=>'BC'.includes(x.d)),1),...tira(CLUBES.filter(x=>x.d==='A'),5)]}
/* desafios que entram na campanha: só os que se explicam sozinhos */
const camDes=c=>COMPLETO[c.n]?['quem','termo','escal','tempo','con','caca']:['termo','tempo','caca','termo','tempo','caca'];
/* fase f: {k:'par',adv} ou {k:jogo}; toda taça tem partida, desafio, partida, desafio e final */
function camFase(c,f,t){const b=Math.floor(f/5),i=f%5;return i%2?{b,i,k:camDes(c)[b*2+(i>>1)]}:{b,i,k:'par',adv:camAdv(c,t)[b*3+(i>>1)],fin:i===4}}
const camNome=x=>x.k==='par'?`${x.fin?'Final':x.i?'Semifinal':'Estreia'} x ${x.adv.n}`:JOGOS[x.k].n;
const camNiv=(f,t)=>Math.min(5,Math.floor(f/5)+(f%5===4?1:0)+t-1);

/* só perguntas sobre o time de quem joga, nunca sobre o adversário. As já feitas ficam no save, para não repetir de uma partida para a outra */
function pPerg(j){const p=prog(j.c.n),vis=p.vq=p.vq||[],q=cPerg(j.c,j.niv*CPF,vis);p.vq=vis.slice(COMPLETO[j.c.n]?-170:-24);salva();return q}
const pNova=(c,adv,niv,o)=>{const j={k:'par',c,adv,niv,g:[0,0],pos:0,de:0,i:0,ac:0,r:null,dono:1,...o};j.q=pPerg(j);return j};
const pMin=j=>j.i<PQ?Math.round(j.i*90/PQ)+"'":'Gol de ouro';
const campoH=j=>{const X=p=>50+p*21.5,g=j.r&&j.r.gol;
  return `<div class="pc ${g?(g>0?'gm':'gd'):''}"><svg viewBox="0 0 360 150" preserveAspectRatio="none" aria-hidden="true">${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${i*45} 0h45v150h-45z" fill="${i%2?'#1E8A48':'#23994F'}"/>`).join('')}<g fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2"><path d="M14 10H346V140H14zM180 10V140M14 38H62V112H14M346 38H298V112H346"/><ellipse cx="180" cy="75" rx="26" ry="26"/></g><path d="M2 52h12v46H2zM346 52h12v46h-12z" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="2.500"/></svg>
  <div class="bcam" style="--de:${X(j.de)}%;--pa:${X(j.pos)}%"><span>${camisa(j.dono?j.c:j.adv,50)}</span><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff" stroke="#111" stroke-width="1.500"/><path d="M12 7l4.700 3.400-1.800 5.600H9.100L7.300 10.400z" fill="#111"/><path d="M12 7V1.500M16.700 10.400l5-1.800M14.900 16l3.200 4.300M9.100 16l-3.200 4.300M7.300 10.400l-5-1.800" stroke="#111" stroke-width="1.500"/></svg></div>${g?`<strong class="gool">${g>0?'GOOOL!':`Gol ${doC(j.adv)}`}</strong>`:''}</div>`};
JOGOS.par={n:'Partida',d:'Acertou, a bola avança. Errou, o rival avança.',como:'',
  tm(){return cTempo(J.niv*CPF)+2000},resta(){if(J.ateI!==J.i){J.ateI=J.i;J.ate=Date.now()+this.tm()}return Math.max(0,J.ate-Date.now())},
  fala(){const j=J,r=j.r;if(r)return r.gol>0?'Bola na rede!':r.gol<0?(r.v<0?'O tempo acabou e eles marcaram.':'Errou, e eles marcaram.'):r.ok?(j.pos>0?'Boa! Mais uma certa e é gol.':'Boa! A bola é sua.'):r.v<0?'O tempo acabou.':'Errou. O rival avança.';
    return j.pos>0?'Acerte e é gol!':j.pos<0?'Perigo! Se errar, é gol deles.':j.i>=PQ?'Empate. Quem marcar primeiro ganha.':'Acertou, a bola avança. Errou, o rival avança.'},
  tela(){const j=J,q=j.q,r=j.r;return `<div class="plac"><div>${camisa(j.c,46)}<b>${esc(j.c.n)}</b></div><strong><span>${j.g[0]}</span><i>x</i><span>${j.g[1]}</span><small>${pMin(j)}</small></strong><div>${camisa(j.adv,46)}<b>${esc(j.adv.n)}</b></div></div>
    ${campoH(j)}<p class="fala ${r?(r.ok?'boa':'ruim'):j.pos>0?'boa':j.pos<0?'ruim':''}" role="status">${this.fala()}</p>
    <div class="pq">${r?'<div class="tempo"></div>':barraT(this.tm(),this.resta())}<h2>${esc(q.t)}</h2><div class="ops ${q.o.length===2&&q.o[0]==='Verdade'?'dois':''}">${q.o.map((o,k)=>`<button data-a="resp" data-v="${k}" ${r?'disabled':''} ${DEV&&k===q.c?'data-ok':''} class="${r?(k===q.c?'certa':r.v===k?'errada':'apaga'):''}">${esc(o)}</button>`).join('')}</div>
    ${r&&!r.ok?`<div class="exp"><p><b>Era: ${esc(q.o[q.c])}.</b> ${esc(q.w)}</p><button class="bt" data-a="segue" data-foco>Continuar</button></div>`:''}</div>`},
  depois(){paraRelogio();const j=J;if(!j.r)relogio=setTimeout(()=>{if(J===j&&!j.r)act('resp','-1')},this.resta());else if(j.r.ok)relogio=setTimeout(()=>{if(J===j&&j.r&&j.r.ok)act('segue')},Math.max(0,j.r.t+(j.r.gol?2000:1000)-Date.now()))},
  a:{resp(v){const j=J;if(j.r)return;v=+v;const ok=v===j.q.c;paraRelogio();j.de=j.pos;j.pos+=ok?1:-1;j.dono=ok?1:0;const gol=j.pos===2?1:j.pos===-2?-1:0;if(gol)j.g[gol>0?0:1]++;if(ok)j.ac++;j.r={ok,v,gol,t:Date.now()};
      if(gol>0){SOM.gol();SOM.torcida(1)}else if(ok)SOM.ok();else SOM.no()},
    segue(){const j=J;if(!j.r)return;if(j.r.gol)j.pos=0;j.i++;if(j.i>=PQ&&j.g[0]!==j.g[1]){pFim();return}j.de=j.pos;j.r=null;j.q=pPerg(j)}}};
function pFim(){const j=J,c=j.c,p=prog(c.n),w=j.g[0]>j.g[1];paraRelogio();rkSoma(c,j.ac);const F={w,c,adv:j.adv,g:j.g,ac:j.ac,i:j.i};
  if(j.fase!==undefined)camPassa(F,w,j.fase);else{F.rap=1;p.sq=w?(p.sq||0)+1:0;F.sq=w?p.sq:j.sq;F.rec=F.sq>(p.inv||0);if(F.rec)p.inv=F.sq;F.inv=p.inv||0;p.adv=null;if(w)F.prox=pSorteia(c)}
  salva();UI.v='fimp';UI.f=F;J=null;SOM[w?'festa':'no']()}
function camPassa(F,w,f){const m=cam(F.c),x=camFase(F.c,f,m.t);F.fase=f;F.x=x;if(!w)return;if(x.fin){m.tit[x.b]++;F.taca=TACAS[x.b]}m.f=f+1;if(m.f>=NFASE){m.f=0;m.t++;F.tudo=1}}
/* desafio da campanha: quem encerra é termina(), que cai aqui quando J.fase existe */
function camFecha(e,tit,txt,extra){paraRelogio();const F={w:e>0,c:J.c,des:J.k,tit,txt,extra:extra||''};rkSoma(J.c,acertosDe(J,e));camPassa(F,e>0,J.fase);salva();UI.v='fimp';UI.f=F;J=null;SOM[e?'festa':'no']()}
/* jogo rápido: a cada quatro vitórias vem o clássico; o adversário sorteado fica no save */
function pSorteia(c){const p=prog(c.n),sq=p.sq||0,a=sq%4===3?rival(c):pick(CLUBES.filter(x=>x!==c&&(x.d==='A'||x.d===c.d)&&x.n!==p.advA));p.adv=a.n;return a}
function pRapido(c){const p=prog(c.n),a=p.adv&&clube(p.adv)||pSorteia(c),sq=p.sq||0;p.advA=a.n;UI.c=c;J=pNova(c,a,Math.min(5,sq),{sq});UI.v='jogo';UI.como=null;salva()}
function camJoga(c){const m=cam(c),f=m.f,x=camFase(c,f,m.t);UI.c=c;UI.como=null;if(x.k==='par')J=pNova(c,x.adv,camNiv(f,m.t),{fase:f,x});else{RZ=m.t>1;CURTO=true;J=Object.assign(JOGOS[x.k].ini(c),{k:x.k,c,rz:RZ,fase:f,x});RZ=CURTO=false;mCorta()}UI.v='jogo'}

/* o que fazer em cada desafio, dito em uma linha */
const REGRA={quem:'Quem é o ídolo? Leia a pista e toque no nome.',termo:'Descubra a palavra da dica. Verde: letra no lugar certo. Amarelo: a letra existe, mas em outro lugar.',escal:'Complete o time: toque no nome certo para a posição marcada.',tempo:'Veio antes ou depois? Toque no lugar onde o fato entra.',con:'Toque em quatro que têm algo em comum. Faltam três grupos.',caca:'Ache as três palavras: arraste ou toque na primeira e na última letra.'};
/* fundo colorido: verde no Jogo rápido e no Estadual, azul na Copa, roxo no Brasileirão, vinho na derrota */
const FUNDO=['#0A4527','#1B3390','#4A1C84','#5A1420'];
function temaF(c,b){tema(c);const g=FUNDO[b],v={bg:g,p1:mist2(g,'#ffffff',.09),p2:mist2(g,'#ffffff',.17),li:mist2(g,'#ffffff',.27),ci:mist2(g,'#ffffff',.76),ac:'#FFFFFF',ta:'#111111'};for(const k in v)document.documentElement.style.setProperty('--'+k,v[k]);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=g}

/* ---------- telas ---------- */
const COURO='#F6C445';
const taca=(z,on)=>`<svg class="taca" width="${z}" height="${z}" viewBox="0 0 48 48" aria-hidden="true"><g fill="${on===0?'#ffffff55':COURO}"><path d="M13 5h22v13c0 7-4.500 12-11 12s-11-5-11-12z"/><path d="M21.500 29h5v7h-5zM15 36h18v7H15z"/></g><path d="M13 9H6c0 8 3 12 8 13M35 9h7c0 8-3 12-8 13" fill="none" stroke="${on===0?'#ffffff55':COURO}" stroke-width="3.500"/><path d="M17.500 8v10c0 3 1 5.500 2.500 7" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.500" stroke-linecap="round"/></svg>`;
const papel=c=>`<div class="papel" aria-hidden="true">${Array.from({length:34},(_,i)=>`<i style="left:${(i*37)%100}%;--d:${(i*173)%1400}ms;background:${[c.c1,c.c2,'#fff'][i%3]}"></i>`).join('')}</div>`;
const cartela=(c,gr)=>{const p=S.cl[c.n]||{},cm=S.modo==='cam',m=p.cam,t=cm?(m&&(m.f||m.t>1)?`Fase ${m.f+1} de ${NFASE}`:gr?'Comece a campanha':''):p.inv?`Recorde: ${p.inv} ${p.inv===1?'vitória':'vitórias'}`:gr?'Comece a sequência':'';
  return `<button class="ct ${gr?'gr':''}" data-a="time" data-v="${esc(c.n)}" style="--ch:${corCapa(c)}">${camisa(c,gr?170:88)}<span><b>${esc(c.n)}</b>${t?`<small>${t}</small>`:''}${gr?'<em>Jogar</em>':''}</span></button>`};
const homeC=()=>{const u=clube(S.ult);return!u||u===BR?clube('Atlético-MG'):u};
/* cartões dos jogos: a cor é fixa por jogo */
const CORJ={mar:'#0F7A43',cald:'#B4380F',pen:'#1F6FB8',quem:'#6B35B8',escal:'#13766B',con:'#B02A66',termo:'#8A5A00',tempo:'#3547C4',caca:'#A32B2B',mos:'#4A5568'};
function vEsc(c){const p=S.cl[c.n]||{j:{}},rz=nivRz(c),P=rz?p.r||{}:p.j,X=(k,t)=>`<button class="jt" data-a="jg" data-v="${k}" style="--cj:${CORJ[k]}">${icone(k==='mar'?'taca':k==='cald'?'fogo':k)}<b>${JOGOS[k].n}</b><span>${k==='mar'?'Todos os jogos, um atrás do outro.':k==='cald'?'Só perguntas, cada vez mais difíceis.':JOGOS[k].d}</span>${t?`<em>${t}</em>`:''}</button>`;
  return `<div class="tm" style="--ch:${corCapa(c)}">${camisa(c,64)}<b>${esc(c.n)}</b><div class="nivs" role="group" aria-label="Dificuldade"><button data-a="nivel" data-v="0" aria-pressed="${!rz}">Normal</button><button class="rz" data-a="nivel" data-v="1" aria-pressed="${rz}">Raiz</button></div></div>
  <div class="jts">${jogosDe(c).map(k=>X(k,P[k]?NOTA[P[k].e]:'')).join('')}${X('mar',p.mrun?'Continuar':p.mar?`Recorde: ${p.mar.p}`:'')}${X('cald',p.cal?`Recorde: ${p.cal.p}`:'')}</div>`}
function listaHome(){const f=letras(UI.q);if(f){const l=CLUBES.filter(c=>letras(c.n).includes(f)||letras(c.cid).includes(f)||letras(c.ap).includes(f));return l.length?`<div class="cts">${l.map(c=>cartela(c)).join('')}</div>`:'<p class="nota">Nenhum clube com esse nome. Tem os 160 das quatro séries de 2027.</p>'}
  const h=homeC();return `${S.modo==='avu'?vEsc(h):cartela(h,1)}${'ABCD'.split('').map(d=>`<h2 class="lt">Série ${d}</h2><div class="cts">${CLUBES.filter(c=>c.d===d&&c!==h).map(c=>cartela(c)).join('')}</div>`).join('')}`}
function vHome(){tema(HOME);const cm=S.modo==='cam',M2=(k,t,d,i)=>`<button class="md ${k}" data-a="modo" data-v="${k}" aria-pressed="${S.modo===k}">${i}<b>${t}</b><span>${d}</span></button>`;
  return `<header class="barra-t"><h1>Fanático</h1><button class="mais" data-a="mais">Amigos e mais</button>${btSom()}</header><main class="home">
  <div class="mds" role="group" aria-label="Modo de jogo">${M2('rap','Jogo rápido','Uma partida atrás da outra, até perder.',icone('raj'))}${M2('cam','Campanha','15 fases e três taças até o título.',taca(34))}${M2('avu','Escolher o jogo','Escalação, palavra secreta, quem sou eu e mais.',icone('escal'))}</div>
  <h2 class="lt t1">${cm?'Toque no time e abra a campanha':S.modo==='avu'?'Escolha o jogo':'Toque no time e jogue'}</h2><div id="bl">${listaHome().replace('<h2 class="lt">Série A',`<label class="busca"><input id="bq" data-q="home" type="search" autocomplete="off" aria-label="Procurar clube" placeholder="Procurar outro time" value=""></label><h2 class="lt">Série A`)}</div></main>`}
function vMais(){tema(HOME);const hoje=S.dia.d===hojeISO()&&S.dia.ok!==null,h=clube(S.ult)||clube('Atlético-MG');
  return `${topo('Amigos e mais','home')}<main class="home"><button class="cartaz ami" data-a="amigos">${icone('gente')}<b>Jogar com amigos</b><span>Crie uma sala. Cada um responde no próprio celular.</span></button>
  <form class="hsf" id="hsf"><label for="hsc">Entrar numa sala</label><div><input id="hsc" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Código"><button class="bt vazio" type="submit">Entrar</button></div><p id="hsm" class="nota" role="status"></p></form>
  <div class="jogos">${linha('live','','raj','Modo Live','Para streamers: você contra o chat.','','lv0')}${linha('jogar','mist:dia','mist','Desafio do dia',hoje?`${S.dia.ok?'Você acertou o de hoje.':'Hoje não deu.'} Amanhã tem outro.`:'Descubra o clube misterioso em oito palpites.',hoje?0:'','dia')}${linha('rank','','taca','Ranking','Quem acerta mais no país.')}</div>
  <div class="jogos">${linha('clube',esc((h===BR?clube('Atlético-MG'):h).n),'cam','Jogos avulsos e figurinhas',`Escolha um jogo só. Álbum ${doC(h===BR?clube('Atlético-MG'):h)}.`,'','avu')}${linha('clube','Brasil','mapa','Modo Brasil','Jogos sobre os 160 clubes juntos.','','br')}</div></main>${pe()}`}
/* o caminho: sobe da estreia, embaixo, até a taça do Brasileirão, no alto */
const CXP=[50,73,80,62,36],camX=f=>{const b=Math.floor(f/5),x=CXP[f%5];return f%5===4?50:b%2?100-x:x};
function vCam(){const c=UI.c,m=cam(c),at=camFase(c,m.f,m.t),H=112,P=f=>[camX(f),(4-f%5)*H+62];temaF(c,at.b);
  const sec=b=>{const fs=[0,1,2,3,4].map(i=>b*5+i),pt=fs.map(P);let d=`M${pt[0][0]} ${pt[0][1]}`;for(let i=1;i<5;i++){const[a,y]=pt[i-1],[q,z]=pt[i];d+=`C${a} ${y-H*.5} ${q} ${z+H*.5} ${q} ${z}`}
    return `<section class="tr b${b}" aria-label="${TACAS[b]}"><header>${taca(46,m.f>=b*5+5?1:0)}<div><h2>${TACAS[b]}</h2><small>${m.tit[b]?`${m.tit[b]} ${m.tit[b]===1?'título':'títulos'}`:m.f>=b*5?'Em disputa':'Ainda fechado'}</small></div></header>
    <div class="tri" style="height:${H*5}px"><svg viewBox="0 0 100 ${H*5}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>${fs.map(f=>{const x=camFase(c,f,m.t),[l,y]=P(f),e=f<m.f?'ok':f===m.f?'ag':'fe';return `<button class="nd ${e} ${x.fin?'fin':''}" style="left:${l}%;top:${y}px" ${e==='ag'?'data-a="camj" id="noat"':'disabled'} aria-label="Fase ${f+1}: ${esc(camNome(x))}${e==='ok'?', vencida':e==='fe'?', fechada':''}"><i>${x.k==='par'?camisa(x.adv,x.fin?58:46):icone(x.k)}</i><b>${x.k==='par'?esc(x.adv.n):JOGOS[x.k].n}</b></button>`}).join('')}</div></section>`};
  return `<div class="camt">${topo(`${esc(c.n)}${m.t>1?` · temporada ${m.t}`:''}`,'home')}</div><main class="cmap">${[2,1,0].map(sec).join('')}</main><div class="cbx"><div><p><small>Fase ${m.f+1} de ${NFASE} · ${TACAS[at.b]}</small><b>${esc(camNome(at))}</b></p><button class="bt" data-a="camj">Jogar</button></div></div>`}
function vFimP(){const f=UI.f,c=f.c;temaF(c,f.w?f.x?f.x.b:0:3);const n=x=>`${x} ${x===1?'vitória seguida':'vitórias seguidas'}`;
  const tit=f.tudo?'Campeão brasileiro!':f.taca?`Campeão ${f.taca==='Estadual'?'estadual':'da Copa'}!`:f.des?f.w?'Passou de fase!':'Não foi dessa vez':f.w?f.g[0]-f.g[1]>2?'Goleada!':'Vitória!':'Derrota';
  const txt=f.des?f.txt:f.tudo?'Você ganhou as três taças. A próxima temporada é mais difícil.':f.rap?f.w?`${n(f.sq)}.${f.rec&&f.sq>1?' É o seu recorde.':''}`:f.sq?`A sequência parou em ${n(f.sq)}.${f.inv>f.sq?` Seu recorde é ${f.inv}.`:f.rec?' Novo recorde!':''}`:'Bola no meio e vamos de novo.':f.w?(f.taca?'A taça é sua.':'Você passou de fase.'):'Jogue a fase de novo. A campanha continua daqui.';
  return `${topo('',f.rap?'home':'camv')}<main class="fimp ${f.w?'w':'l'}">${f.w?papel(c):''}<div class="fx">${f.taca?taca(150):f.des?`<span class="fic">${icone(f.des)}</span>`:`<div class="fpl">${camisa(c,96)}<strong>${f.g[0]}<i>x</i>${f.g[1]}</strong>${camisa(f.adv,96)}</div>`}<h1>${tit}</h1><p>${esc(txt)}</p>${f.des?f.extra:`<p class="nota">${f.taca?`${f.g[0]} x ${f.g[1]} contra ${oC(f.adv)}. `:''}${f.ac} ${f.ac===1?'resposta certa':'respostas certas'} em ${f.i}.</p>`}</div>
  <div class="fbt">${f.rap?`<button class="bt" data-a="de" data-foco>${f.w?`Próximo: ${esc(f.prox.n)}`:'Jogar de novo'}</button>`:f.w?'<button class="bt" data-a="camv" data-foco>Continuar</button>':'<button class="bt" data-a="camj" data-foco>Tentar de novo</button>'}<div class="dupla"><button class="bt vazio" data-a="parte">Compartilhar</button><button class="bt vazio" data-a="${f.rap?'home':'camv'}">${f.rap?'Trocar de time':'Ver o caminho'}</button></div><p class="aviso" id="av" role="status"></p></div></main>`}
const pParte=f=>f.des?`Fanático · Campanha · ${f.c.n}\nFase ${f.fase+1} de ${NFASE}${f.w?' vencida':''}`:`Fanático · ${f.c.n} ${f.g[0]} x ${f.g[1]} ${f.adv.n}\n${f.taca?`Campeão: ${f.taca}`:f.rap?`${f.sq} ${f.sq===1?'vitória seguida':'vitórias seguidas'}`:`Campanha, fase ${f.fase+1} de ${NFASE}`}\nDuvido você passar.`;
