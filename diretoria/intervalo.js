'use strict';
/* DIRETORIA · intervalo do jogo grande.
   Clássico, mata-mata decisivo, última rodada que vale vaga: ao encerrar a semana, o primeiro tempo já aconteceu (G.inter guarda o
   placar parcial) e o presidente decide o que fazer no intervalo. A escolha muda as chances de gol do segundo tempo.
   G.inter: ano, sem, comp ('liga'|'copa'|'cont'), adv (id) ou ext (nome), casa, a/b (gols meus/deles no 1º tempo), mot, op, v (bicho).
   O placar final sai em placarF (motor.js), que chama interPlacar; os minutos dos gols, em lances (vida.js), por meioDe(p). */
const INTOPS={
  papo:{t:'Descer ao vestiário e falar com o grupo',d:G=>'Com o vestiário em 50 ou mais, o time cresce. Abaixo disso, piora.'},
  bicho:{t:'Prometer prêmio pela vitória',d:G=>`${mi(interBicho())}, pagos só se vencer. Ataque melhora.`,dis:G=>G.cx<interBicho()},
  cima:{t:'Pedir ao técnico para ir para cima',d:G=>'Mais gols dos dois lados. O técnico não gosta de interferência.'},
  seg:{t:'Pedir ao técnico para fechar o time',d:G=>'Menos gols dos dois lados. A torcida reclama.'},
  conf:{t:'Ficar na tribuna e confiar no técnico',d:G=>'Vale mais com um técnico bom.'}};
const interBicho=()=>r5(custoP(.02));
let INTC=null; /* competição em andamento durante o endWeek: só ela usa o primeiro tempo guardado */
/* placar do jogo de ida [meus, deles], se já houve */
const interIda=t=>{const x=t&&t.j&&t.j[0];return x?(x[0]===S.g.clube?[x[2],x[3]]:[x[3],x[2]]):null};
/* a próxima partida é um jogo grande? devolve {comp,adv|ext,casa,f,mot} ou null (sem sorteio) */
function interJogo(){const G=S.g;
  const x=contProx();if(x&&x.w===G.sem&&G.cont.fase>=1)return {comp:'cont',ext:x.n,casa:x.casa,f:G.cont.ko.f,ida:G.cont.ko.j[0]||null,mot:`${CONT[G.cont.c].n} · ${x.fase}`};
  const c=copaProx();if(c&&c.w===G.sem&&/quartas|semi|final/i.test(c.fase)&&!/oitavas/i.test(c.fase))return {comp:'copa',adv:c.adv,casa:c.casa,f:cl(c.adv).f,ida:interIda(G.copa.ties.find(t=>t.a===G.clube||t.b===G.clube)),mot:'Copa do Brasil · '+c.fase};
  const p=prox();if(!p)return null;const o={comp:'liga',adv:p.adv,casa:p.casa,f:cl(p.adv).f},d=meu().div,M=mmDe(d),Q=qdDe(d),P=pfDe(d);
  if(P&&P.f===0&&pfTie(P,G.clube))return Object.assign(o,{ida:interIda(pfTie(P,G.clube)),mot:'Playoff do acesso'});
  if(Q&&Q.f===1)return Object.assign(o,{mot:'Final'});
  if(M&&M.f>=2)return Object.assign(o,{ida:interIda(M.ties.concat(M.po).find(t=>t.a===G.clube||t.b===G.clube)),mot:'Mata-mata decisivo'});
  if(classico(p.adv))return Object.assign(o,{mot:'Clássico'});
  if(!M&&!Q&&!P&&G.sem===ultRod()){const s=posMeu(),n=G.clubs.filter(k=>k.div===d).length,su=DIVS[d].sobe||1,ca=n-caiDe(d);if(Math.abs(s-su)<=2)return Object.assign(o,{mot:'Última rodada, brigando lá em cima'});if(d!=='D'&&Math.abs(s-ca)<=2)return Object.assign(o,{mot:'Última rodada, contra o rebaixamento'})}
  return null}
/* chances de gol [minhas, deles] da partida */
function interLam(g){const fm=forca()+(g.casa===true?2.5:0),fo=g.f+(g.casa===false?2.5:0),h=g.casa!==false,l=lambF(h?fm:fo,h?fo:fm,g.casa==null,h?'h':'w');return h?l:[l[1],l[0]]}
function interOferta(){const G=S.g;if(!G||S.phase!=='car'||G.pop.length)return false;if(G.inter&&G.inter.ano===G.ano&&G.inter.sem===G.sem)return false;G.inter=null;const g=interJogo();if(!g)return false;
  const l=interLam(g);G.inter=Object.assign(g,{ano:G.ano,sem:G.sem,a:poisson(l[0]*.47),b:poisson(l[1]*.47),op:null});G.pop.push({k:'inter'});return true}
function interDecide(k){const G=S.g,I=G.inter,o=INTOPS[k];if(!I||!o||I.op||o.dis&&o.dis(G))return;I.op=k;if(k==='bicho')I.v=interBicho();I.vb=G.ind.ves>=50;I.tb=G.tec.q>=3;G.pop=G.pop.filter(p=>p.k!=='inter');endWeek()}
const interMult=I=>I.op==='papo'?(I.vb?[1.15,.95]:[.85,1.1]):I.op==='bicho'?[1.22,1]:I.op==='cima'?[1.45,1.4]:I.op==='seg'?[.55,.6]:I.tb?[1.1,.9]:[1,1];
/* chamado por placarF quando a partida é a minha: soma o primeiro tempo guardado ao segundo tempo sorteado */
function interPlacar(lh,lw,lado){const I=S.g.inter;if(!I||!I.op||I.fim||INTC!==I.comp||I.sem!==S.g.sem)return null;I.fim=1;const m=interMult(I),eu=I.a+poisson((lado==='h'?lh:lw)*.53*m[0]),el=I.b+poisson((lado==='h'?lw:lh)*.53*m[1]);return lado==='h'?[eu,el]:[el,eu]}
const meioDe=p=>{const I=S.g&&S.g.inter;return I&&I.fim&&I.sem===p.rod&&(I.comp==='cont'?!!p.ext&&p.ext.n===I.ext:p.adv===I.adv&&I.comp===(p.comp?'copa':'liga'))?I:null};
function interFecha(){const G=S.g,I=G&&G.inter;if(!I||!I.op)return;const p=G.pop.find(x=>x.k==='jogo'&&!x.meio&&meioDe(x));G.inter=null;if(!p)return;
  const ga=p.nos-I.a,sb=p.eles-I.b,v=p.r==='v';let t='',e='';
  if(I.op==='papo'){t=I.vb?(ga>sb?'O grupo ouviu você em silêncio e voltou outro.':ga===sb?'O grupo ouviu, voltou ligado, mas o placar não andou a favor.':'O grupo ouviu com atenção, mas o adversário foi melhor.'):'O vestiário não quis ouvir. A conversa pesou o ambiente.';e=ef({ves:I.vb?2:-3})}
  else if(I.op==='bicho'){if(v){t='Prêmio prometido, vitória entregue.';e=sitE(sitPaga(I.v),ef({ves:3}))}else t='A vitória não veio, e o prêmio ficou no cofre.'}
  else if(I.op==='cima'){t=ga>sb?'Você pediu ataque, e deu certo.':ga<sb?'O time se abriu e pagou por isso.':'O jogo ficou aberto, mas ninguém levou vantagem.';e=ef({ves:-1,tor:1})}
  else if(I.op==='seg'){t=sb===0?'O time se fechou e não sofreu mais gol.':'Mesmo fechado, o time sofreu.';e=ef({tor:-1})}
  else{t=I.tb?(ga>=sb?'O técnico mexeu bem no intervalo.':'O técnico mexeu, mas não resolveu.'):'O técnico não mudou nada no intervalo.';e=ef({ves:1})}
  p.meio={a:I.a,b:I.b,t:INTOPS[I.op].t,r:t,e};if(v&&I.a<I.b)conq('virada');dia(`Intervalo (${I.mot}): ${I.a} x ${I.b}. ${INTOPS[I.op].t}.`)}
/* cada função de competição avisa quem está jogando */
['rodada:liga','copaSemana:copa','contSemana:cont'].forEach(x=>{const [n,c]=x.split(':'),f=window[n];window[n]=function(){INTC=c;try{return f.apply(this,arguments)}finally{INTC=null}}});
{const _e=endWeek;endWeek=function(){_e.apply(this,arguments);interFecha()}}
function interPop(){const G=S.g,I=G.inter,m=meu(),a=I.ext?null:cl(I.adv),an=I.ext||a.n,x=EXT.find(k=>k[0]===I.ext),A=a||{n:an,c1:x?x[2]:'#445',c2:x?x[3]:'#fff'},eu=I.casa!==false,L=eu?m:A,Rr=eu?A:m,d=I.a-I.b;
  const cli=G.ind.ves>=65?'O vestiário está fechado com o clube.':G.ind.ves>=50?'O vestiário está concentrado.':'O vestiário está rachado: há gente sem se falar.';
  return {t:`Intervalo · ${I.mot}`,b:`<div class="vs"><div class="tm">${escudo(L,32)} ${esc(L.n)}</div><div class="sc">${eu?I.a:I.b}<span class="mu">–</span>${eu?I.b:I.a}</div><div class="tm r">${esc(Rr.n)} ${escudo(Rr,32)}</div></div>
  <p class="sm">${d>0?'Seu time vence. Faltam 45 minutos.':d<0?'Seu time perde. Faltam 45 minutos.':'Tudo igual. Faltam 45 minutos.'}${I.ida?` No jogo de ida, ${I.ida[0]===I.ida[1]?'empate por '+I.ida[0]+' a '+I.ida[1]:(I.ida[0]>I.ida[1]?'vitória sua por ':'derrota por ')+Math.max(...I.ida)+' a '+Math.min(...I.ida)}.`:''} ${cli} ${esc(G.tec.n)}, o técnico, ${G.tec.q>=3?'já desenha as mudanças no quadro.':'parece sem resposta.'} O que você faz?</p>`+
  Object.keys(INTOPS).map((k,i)=>{const o=INTOPS[k],z=o.dis&&o.dis(G);return `<button class="opt" data-a="intC" data-v="${k}" ${z?'disabled':''}><span class="k">${LET[i]}</span><span><b>${esc(o.t)}</b><span class="d">${esc(o.d(G))}${z?' · caixa insuficiente':''}</span></span></button>`}).join('')}}
const meioLinha=p=>p.meio?`<div class="alert ${p.r==='v'?'ok':''}"><b>Intervalo: ${p.casa===false?p.meio.b+' x '+p.meio.a:p.meio.a+' x '+p.meio.b}</b> · ${esc(p.meio.t)}. ${esc(p.meio.r)}${p.meio.e?`<br><b>${esc(p.meio.e)}</b>`:''}</div>`:'';
