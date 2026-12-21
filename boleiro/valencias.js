'use strict';
/* BOLEIRO · valências do jogador: técnica, físico, tático e finalização (no goleiro, reflexos).
   Cada uma é guardada como desvio da força geral (P.va, de −12 a +12): valor mostrado = força + desvio.
   O foco do treino puxa a valência treinada para cima e as outras descem um pouco; academia ajuda o
   físico, treino extra ajuda o foco e o estilo do jogador acelera o treino que combina com ele.
   Efeito no jogo (vaO): finalização → chance de gol; técnica → assistências; físico → lesões e forma;
   tático → confiança do técnico; e a valência principal da posição (VA_POS) entra na nota.
   P.va0 e P.vaO0 são a foto do início da temporada (valor e desvio), para mostrar quanto o treino rendeu. */
const VAK=['tec','fis','tat','fin'];
const VA_POS={GOL:'fin',ZAG:'tat',LAT:'fis',VOL:'tat',MEI:'tec',ATA:'fin'};
const VA_INI={GOL:{tec:-4,fis:0,tat:1,fin:4},ZAG:{tec:-2,fis:3,tat:3,fin:-5},LAT:{tec:1,fis:3,tat:0,fin:-3},
  VOL:{tec:0,fis:2,tat:3,fin:-4},MEI:{tec:4,fis:-2,tat:1,fin:0},ATA:{tec:0,fis:-1,tat:-2,fin:4}};
const vaO=k=>{const P=S.p;return P&&P.va&&P.va[k]||0};
const vaVal=k=>Math.round(clamp(S.p.xf+vaO(k),20,99));
const vaN=k=>k==='fin'&&S.p.pos==='GOL'?'Reflexos':TREINO[k].n;
function vaIni(P){if(P.va)return;const b=Object.assign({},VA_INI[P.pos]||VA_INI.MEI),t=ESTJ[P.est]&&ESTJ[P.est].tr;if(b[t]!=null)b[t]+=2;
  P.va=b;vaFoto(P)}
function vaFoto(P){P.va0={};P.vaO0={};VAK.forEach(k=>{P.va0[k]=Math.round((P.xf+P.va[k])*10)/10;P.vaO0[k]=P.va[k]})}
function vaSemana(){const G=S.g,P=S.p,A=G.acts,k=G.treino;if(!P.va)vaIni(P);const V=P.va,w0={};VAK.forEach(x=>w0[x]=P.xf+V[x]);
  if(k&&k!=='leve'&&V[k]!=null){let g=.12+(ESTJ[P.est].tr===k?.04:0)+(A.extra?.05:0)+(k==='fis'&&A.academia?.03:0);if(P.en<25)g*=.5;if(P.ida>30)g*=.7;
    V[k]+=g;VAK.forEach(x=>{if(x!==k)V[x]-=.03})}
  if(A.academia&&k!=='fis')V.fis+=.03;if(P.ida>30&&k!=='fis')V.fis-=.03;
  VAK.forEach(x=>V[x]=clamp(V[x],-12,12));return w0}
/* ganho de cada valência na temporada (força + desvio de agora menos a foto do início) */
const vaGanho=k=>S.p.va0?Math.round((S.p.xf+vaO(k)-S.p.va0[k])*10)/10:0;
/* parte do ganho que veio do treino (desvio de agora menos o do início da temporada) */
const vaTreino=k=>S.p.vaO0?Math.round((vaO(k)-S.p.vaO0[k])*10)/10:0;
function vVal(){const P=S.p,G=S.g,pk=VA_POS[P.pos];if(!P.va)return '';
  return `<div class="vals">${VAK.map(k=>{const v=vaVal(k),d=vaGanho(k),t=vaTreino(k),on=G.treino===k;
    return `<div class="val${on?' on':''}"><div class="vt"><b>${vaN(k)}</b><span class="vn">${v}</span></div>${k===pk?'<div class="vp">principal da posição</div>':''}<div class="bar"><i style="width:${v}%"></i></div><div class="vd ${d>0?'up':d<0?'dn':''}">${d>0?'+':''}${f1(d)} na temporada</div><div class="vd2">${Math.abs(t)>=.1?`${t>0?'+':''}${f1(t)} do treino`:'treino: sem efeito'}${on?' · <b>em treino</b>':''}</div></div>`}).join('')}</div>`}
(function(){const c=cresce;cresce=function(){vaSemana();return c.apply(this,arguments)};
  const sc=startCarreira;startCarreira=function(){const r=sc.apply(this,arguments);if(S.p.va)vaFoto(S.p);return r};
  const nt=novaTemporada;novaTemporada=function(){const r=nt.apply(this,arguments);if(S.p.va)vaFoto(S.p);return r};
  const ng=newGame;newGame=function(){const r=ng.apply(this,arguments);if(S&&S.p)vaIni(S.p);return r}})();
