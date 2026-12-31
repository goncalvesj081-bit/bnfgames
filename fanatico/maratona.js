'use strict';
/* FANÁTICO · Maratona: todos os jogos misturados, em versão curta e com relógio, um emendado no outro.
   M é a corrida em curso (também em S.cl[clube].mrun, para continuar depois); o recorde fica em S.cl[clube].mar={p,et,f}.
   Quem encerra cada etapa é termina(), que desvia para mFecha() enquanto M existir. Não vale para o álbum; conta acertos no ranking.
   CURTO é ligado durante o ini() e depois mCorta() encurta o jogo recém-criado (J.cu). */
let M=null,CURTO=false,mRel=null;
const MET=4,mFase=e=>Math.min(CFASE.length-1,Math.floor(e/MET)),mFinal=e=>e%MET===MET-1;
/* s: segundos na primeira fase; d: a regra da versão curta; r: o que muda nas regras Raiz */
const MC={
  raj:{s:0,d:'Quatro perguntas em sequência. Com duas certas você passa.'},
  pen:{s:0,d:'Três cobranças para cada lado. Só a vitória passa.',r:'Perguntas mais difíceis e 10 segundos por lance.'},
  quem:{s:60,d:'Um ídolo só. Com até duas pistas é golaço.',r:'Um palpite só.'},
  escal:{s:95,d:'Metade do time já está em campo. Complete o resto. Você confere duas vezes.',r:'Mais nomes errados no banco.'},
  con:{s:120,d:'Um grupo já está aberto. Ache os outros três.',r:'O segundo erro derruba.'},
  termo:{s:150,d:'Ache a palavra escondida.',r:'Cinco tentativas, com a dica só depois do terceiro erro.'},
  tempo:{s:75,d:'Quatro fatos para encaixar. Três erros derrubam.',r:'Fatos bem mais próximos.'},
  caca:{s:90,d:'Três palavras escondidas.',r:'Só as pistas, em qualquer direção.'},
  mos:{s:160,d:'Parte do mosaico já subiu. Termine o desenho com no máximo dois erros.',r:'O segundo erro derruba.'},
  mist:{s:170,d:'Oito palpites para achar o clube.'},
  mapa:{s:60,d:'Cinco clubes. Aponte o estado de cada um.'},
  duelo:{s:60,d:'Com seis acertos é golaço. Dois erros encerram.'}
};
const MFAT=[1.15,1,.9,.8,.7,.6];
const mJogos=c=>c===BR?['raj','mist','mapa','con','duelo','pen']:['raj'].concat(jogosDe(c));
/* rajada: quatro perguntas do Caldeirão, na dificuldade da fase */
JOGOS.raj={n:'Rajada',d:'Quatro perguntas, uma atrás da outra.',como:'',
  ini(c){const n=mFase(M.et)*CPF;return{n,l:Array.from({length:4},()=>cPerg(c,n,M.vis)),i:0,ac:0,r:null}},
  tm(){return cTempo(J.n)},resta(){if(J.ateI!==J.i){J.ateI=J.i;J.ate=Date.now()+this.tm()}return Math.max(0,J.ate-Date.now())},
  tela(){const q=J.l[J.i],r=J.r;return `<div class="cartao perg ${r?(r.ok?'boa':'ruim'):''}">${r?'<div class="tempo"></div>':barraT(this.tm(),this.resta())}<p class="vez" role="status">${r?(r.ok?'Certo.':r.v<0?'O tempo acabou.':'Errou.'):`Pergunta ${J.i+1} de 4`} · ${J.ac} ${J.ac===1?'certa':'certas'}</p><h2>${esc(q.t)}</h2>
    <div class="ops ${q.o.length===2&&q.o[0]==='Verdade'?'dois':''}">${q.o.map((o,k)=>`<button data-a="resp" data-v="${k}" ${r?'disabled':''} ${DEV&&k===q.c?'data-ok':''} class="${r?(k===q.c?'certa':r.v===k?'errada':'apaga'):''}">${esc(o)}</button>`).join('')}</div>${r&&!r.ok?`<p class="porque">${esc(q.w)}</p><button class="bt" data-a="segue" data-foco>${J.i<3?'Próxima pergunta':'Ver o resultado'}</button>`:''}</div>`},
  depois(){paraRelogio();const j=J;if(!J.r)relogio=setTimeout(()=>{if(J===j&&!J.r)act('resp','-1')},this.resta());else if(J.r.ok)relogio=setTimeout(()=>{if(J===j&&J.r&&J.r.ok)act('segue')},Math.max(0,J.r.t+750-Date.now()))},
  a:{resp(v){if(J.r)return;v=+v;const ok=v===J.l[J.i].c;paraRelogio();J.r={ok,v,t:Date.now()};if(ok){J.ac++;SOM.sobe(J.ac)}else SOM.no()},
    segue(){if(!J.r)return;if(J.i<3){J.i++;J.r=null}else termina(Math.max(0,J.ac-1),J.ac===4?'Rajada perfeita':J.ac>1?'Rajada vencida':'Faltou resposta',`${J.ac} de 4 certas.`)}}};
JOGOS.mar={n:'Maratona',d:'Todos os jogos misturados, um emendado no outro.',como:''};

function mCorta(){const j=J;j.cu=1;switch(j.k){
  case'pen':j.cob=3;break;
  case'quem':j.l=j.l.slice(0,1);break;
  case'escal':{const s=j.e.s;for(const i of mix(s.map((_,i)=>i)).slice(0,5)){j.m[i]=s[i][1];j.ok[i]=true}j.t=2;j.dado=5;j.sel=j.ok.indexOf(false);break}
  case'con':j.ach=[Math.floor(RND()*4)];j.dado=1;break;
  case'tempo':j.mao=j.mao.slice(0,4);j.tot=4;break;
  case'caca':{const fica=j.pos.slice(0,3),usa=new Set();for(const p of fica)for(let i=0;i<p.w.length;i++)usa.add([p.x+Math.sign(p.ex-p.x)*i,p.y+Math.sign(p.ey-p.y)*i].join());j.pos=fica;j.g=j.g.map((r,y)=>r.map((q,x)=>usa.has(x+','+y)?q:pick([...'AEIOURSTLNMCDPBGV'])));break}
  case'mos':{const f=[];j.G.forEach((r,y)=>r.forEach((v,x)=>{if(!j.e[y][x])f.push([x,y,v])}));let sobra=14;for(const[x,y,v]of mix(f))if(v&&sobra)sobra--;else if(v||RND()<.6)j.e[y][x]=v?1:2;break}
  case'mapa':j.l=j.l.slice(0,5);break;
  case'duelo':j.meta=6;j.mxe=2}}

function mSorteia(){if(!M.saco.length){M.saco=mix(mJogos(M.c));if(M.saco[0]===M.ant)M.saco.push(M.saco.shift())}const k=M.saco.shift(),f=mFase(M.et);M.ant=k;M.prox={k,rz:M.c!==BR&&k!=='raj'&&(f>0&&mFinal(M.et)||f>3||f>1&&RND()<.35)}}
const mGrava=()=>{const p=prog(M.c.n),{c,ate,par,lim,...r}=M;p.mrun=r;salva()};
function mAbre(c,zera){const p=prog(c.n);J=null;UI.c=c;UI.v='passa';UI.como=null;if(p.mrun&&!zera&&MC[p.mrun.prox&&p.mrun.prox.k])M={...p.mrun,c,volta:1};else{M={c,et:0,vid:3,pts:0,seq:0,vis:[],saco:[],est:[],ult:null};mSorteia();mGrava()}}
function mJoga(){const{k,rz}=M.prox;M.volta=0;RZ=rz;CURTO=true;J=Object.assign(JOGOS[k].ini(M.c),{k,c:M.c,rz});RZ=CURTO=false;mCorta();M.lim=MC[k].s*1000*MFAT[mFase(M.et)];M.ate=M.lim?Date.now()+M.lim:0;M.par=0;UI.v='jogo';UI.como=null}
/* o relógio da etapa para enquanto a resposta está na tela */
const mParou=()=>J.r&&['quem','mapa','duelo'].includes(J.k);
const mResta=()=>Math.max(0,M.ate-(M.par||Date.now()));
function mLiga(){clearTimeout(mRel);if(!M||!M.lim||UI.v!=='jogo')return;if(mParou()){M.par=M.par||Date.now();return}if(M.par){M.ate+=Date.now()-M.par;M.par=0;const b=document.getElementById('mbar');if(b)b.innerHTML=barraT(M.lim,mResta())}
  const j=J;mRel=setTimeout(()=>{if(M&&J===j&&UI.v==='jogo'){termina(0,'O tempo acabou',mResp(),mGab());render()}},mResta())}
const mResp=()=>({termo:()=>`A palavra era ${J.p}.`,quem:()=>`Era ${J.l[0].n}.`,mist:()=>`Era ${oC(J.alvo)}.`,caca:()=>`Faltou achar: ${J.pos.filter(p=>!J.ach.includes(p.w)).map(p=>p.w).join(', ')}.`,mos:()=>`O desenho era: ${MOSN[J.d]}.`}[J.k]||(()=>'O relógio zerou antes do fim.'))();
const mGab=()=>J.k==='escal'?`<div class="onze">${J.e.s.map(x=>`<span><b>${x[0]}</b>${esc(x[1])}</span>`).join('')}</div>`:J.k==='con'?J.g.map((x,j)=>`<div class="grupo g${j}"><b>${esc(x[0])}</b><span>${x[1].map(esc).join(', ')}</span></div>`).join(''):'';
function mFecha(e,tit,txt,extra){paraRelogio();clearTimeout(mRel);const c=M.c,p=prog(c.n),ac=acertosDe(J,e),fin=mFinal(M.et),f=mFase(M.et);rkSoma(c,ac);
  M.seq=e===3?M.seq+1:0;const mu=(e===3?Math.min(3,M.seq):1)*(fin?2:1),sobra=e&&M.lim?Math.round(mResta()/1000):0,v=(e*100+sobra)*mu;M.pts+=v;let vida=0;if(!e){M.vid--;vida=-1}else if(e===3&&fin&&M.vid<3){M.vid++;vida=1}
  M.ac=(M.ac||0)+ac;M.est.push(e);M.et++;M.ult={k:J.k,e,tit,txt,extra:extra||'',v,mu,sobra,vida,sobe:e&&fin&&f<CFASE.length-1};
  const ant=(p.mar||{p:0}).p,rec=M.pts>ant;if(M.vid){if(e)(fin?SOM.festa:SOM.gol)();else SOM.no();mSorteia();mGrava();UI.v='passa';J=null;return}
  if(rec)p.mar={p:M.pts,et:M.et,f};p.mrun=null;salva();SOM[rec?'festa':'no']();
  UI.v='fim';UI.f={k:'mar',c,e:0,ac:M.ac,novas:[],cal:{pts:M.pts,ant,rec},tit:rec&&ant?'Novo recorde':'Fim da maratona',txt:`Você caiu na etapa ${M.et}, ${CFASE[f]}, em ${JOGOS[M.ult.k].n.toLowerCase()}. ${txt}`,extra:extra?`<details class="mver"><summary>Ver a resposta</summary>${extra}</details>`:'',parte:`Fanático · Maratona · ${c.n}\n${M.pts} pontos, etapa ${M.et}, ${CFASE[f]}\nDuvido você passar.`};M=null}

const mVidas=()=>`<span class="vidas" role="img" aria-label="${M.vid} de 3 vidas">${[0,1,2].map(i=>`<i class="${i<M.vid?'on':''}"></i>`).join('')}</span>`;
/* faixa no alto de cada etapa */
const mTopo=()=>`<div class="mtop">${mVidas()}<span>${CFASE[mFase(M.et)]} · ${M.et%MET+1} de ${MET}${mFinal(M.et)?', 2x':''}</span><b>${M.pts}</b><div id="mbar">${M.lim?(mParou()?'<div class="tempo"></div>':barraT(M.lim,mResta())):''}</div></div>`;
function vPassa(){const c=M.c,u=M.ult&&!M.volta?M.ult:null,x=M.prox,g=JOGOS[x.k],m=MC[x.k],f=mFase(M.et),fin=mFinal(M.et),ini=M.et-M.et%MET,rec=(prog(c.n).mar||{p:0}).p;tema(c);
  return `${topo('Maratona','sai')}<main class="jogo passa"><div class="cal-t"><div><small>Vidas</small>${mVidas()}</div><strong>${M.pts}</strong><div class="cal-m"><small>${rec?(M.pts>rec?'Recorde batido':'Recorde'):'Etapa'}</small><b>${rec||M.et+1}</b></div></div>
  ${u?`<section class="mres ${u.e?'boa':'ruim'}" role="status"><div class="mgol">${golS(u.e)}<h1>${NOTA[u.e]}</h1></div><p><b>${esc(u.tit)}.</b> ${esc(u.txt)}</p>${u.v?`<p class="mpt"><b>+${u.v}</b> ${[u.sobra?`${u.sobra} de tempo`:'',u.mu>1?`pontos x${u.mu}`:''].filter(Boolean).join(', ')}</p>`:''}${u.vida>0?'<p><b>Golaço na etapa que vale 2x: você ganhou uma vida.</b></p>':u.vida<0?`<p><b>Perdeu uma vida.</b> ${M.vid===1?'É a última.':'Restam duas.'}</p>`:''}${u.extra?`<details class="mver"><summary>Ver a resposta</summary>${u.extra}</details>`:''}</section>`
    :M.et?`<section class="mres"><h1>De volta à maratona</h1><p>Você parou na etapa ${M.et+1}, com ${M.pts} pontos.</p><button class="bt vazio" data-a="mZera">Recomeçar do zero</button></section>`:`<section class="mres"><h1>Até onde você chega?</h1><p>A Maratona não tem fim: ela só para quando você perde as três vidas. Cada etapa é um jogo curto, com relógio. A cada quatro etapas você muda de fase e tudo fica mais difícil. A quarta etapa vale o dobro.</p></section>`}
  <section class="mprox"><div class="mfs"><h2>${u&&u.sobe?'Nova fase: ':'Fase: '}${CFASE[f]}</h2><p>${f<CFASE.length-1?`Depois vem: ${CFASE[f+1]}`:'Agora é até cair.'}</p></div><ol class="mtri" aria-label="${CFASE[f]}">${[0,1,2,3].map(i=>{const e=M.est[ini+i];return `<li class="${e===undefined?i===M.et%MET?'ag':'':e?'ok':'no'}">${i===3?'4 <b>2x</b>':i+1}</li>`}).join('')}</ol><div class="mpx">${icone(x.k)}<div><small>Etapa ${M.et%MET+1} de ${MET}${fin?', vale o dobro':''}</small><h2>${g.n}</h2></div></div><p>${m.d}${x.rz?` <b>Regras Raiz.</b> ${m.r||''}`:''}</p><button class="bt" data-a="mVai" data-foco>${M.et||u?'Próximo jogo':'Começar'}</button></section></main>`}
