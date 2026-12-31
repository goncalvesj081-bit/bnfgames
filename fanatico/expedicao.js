'use strict';
/* FANÁTICO · Expedição: doze clubes misteriosos seguidos, com um só estoque de palpites. As pistas somem a cada três clubes.
   S.exp: run (corrida guardada: al alvos, i clube atual, ch palpites nele, pal estoque, ac quantos palpites cada achado custou), rec (mais clubes achados), n (expedições terminadas) */
const EX_N=12,EX_INI=12,EX_BON=4,EXE=[
  ['Séries A e B','Todas as pistas valem.',c=>'AB'.includes(c.d)],
  ['Séries C e D','Clubes menores. Todas as pistas valem.',c=>'CD'.includes(c.d)],
  ['Sem bússola','Qualquer clube. A seta some, só fica a distância.',()=>true],
  ['No escuro','Qualquer clube. Sem seta, sem distância exata e sem dizer se acertou o estado.',()=>true]];
const exEt=i=>Math.min(3,Math.floor(i/3)),exPl=n=>`${n} ${n===1?'palpite':'palpites'}`,exCl=n=>`${n} ${n===1?'clube':'clubes'}`;
function exNova(){const al=[];for(let i=0;i<EX_N;i++)al.push(pick(CLUBES.filter(c=>EXE[exEt(i)][2](c)&&!al.includes(c.n))).n);return{al,i:0,ch:[],pal:EX_INI,ac:[]}}
/* o mapa junta os clubes já achados (caminho) e os palpites do clube atual */
function exMapa(o){const P=c=>mapXY(c.lat,c.lng).map(v=>v.toFixed(0)),a=o.al.slice(0,o.i).map(n=>P(clube(n)));
  return `<svg class="mapa exm" viewBox="0 0 610 602" role="img" aria-label="Mapa com ${exCl(o.i)} no caminho">${Object.values(MAPA).map(d=>`<path d="${d}"/>`).join('')}${a.length>1?`<polyline points="${a.map(p=>p.join()).join(' ')}"/>`:''}${o.ch.map((n,i)=>{const p=P(clube(n));return`<circle class="chu ${i===o.ch.length-1?'ul':''}" cx="${p[0]}" cy="${p[1]}" r="8"/>`}).join('')}${a.map(p=>`<circle class="pino" cx="${p[0]}" cy="${p[1]}" r="10"/>`).join('')}</svg>`}
const exBar=o=>`<ol class="exb" aria-label="${exCl(o.i)} de ${EX_N}">${Array.from({length:EX_N},(_,i)=>`<li class="${i<o.i?'s':i===o.i?'at':''}">${i<o.i?camisa(clube(o.al[i]),24):i+1}</li>`).join('')}</ol>`;
JOGOS.exp={n:'Expedição',d:'Doze clubes misteriosos seguidos.',como:`São doze clubes misteriosos, um atrás do outro, com um só estoque: você sai com ${EX_INI} palpites e ganha mais ${EX_BON} a cada clube que achar. Cada palpite mostra pistas, como no Desafio do dia, mas elas vão sumindo a cada três clubes. Se o estoque zerar, a expedição acaba. Dá para parar e voltar depois.`,
  ini(){const e=S.exp;if(!e.run){e.run=exNova();salva()}return{o:e.run,ch:e.run.ch,f:'',ult:null}},
  tela(){const o=J.o,e=exEt(o.i),a=clube(o.al[o.i]),u=J.ult;return `<div class="ext"><div><b>Clube ${o.i+1} de ${EX_N}</b><h1>${EXE[e][0]}</h1><p>${EXE[e][1]}</p></div><div class="exq ${o.pal<=3?'pou':''}" role="status"><strong>${o.pal}</strong><span>${o.pal===1?'palpite':'palpites'}</span></div></div>${exBar(o)}
    ${u?`<div class="exa" role="status">${camisa(clube(u),46)}<p><b>Achou! Era ${oC(clube(u))}.</b>Em ${exPl(o.ac[o.ac.length-1])}. Mais ${EX_BON} no estoque.</p></div>`:''}
    <div class="exg"><div><label class="busca">Qual é o clube?<input id="bq" data-q="mist" type="search" autocomplete="off" placeholder="Digite o nome ou a cidade" value="${esc(J.f)}" ${DEV?`data-alvo="${esc(a.n)}"`:''}></label><div id="bl" class="sug">${JOGOS.mist.sug()}</div>
    <div class="palp">${o.ch.slice().reverse().map(n=>JOGOS.mist.lin(clube(n),a,e)).join('')}</div></div>${exMapa(o)}</div>`},
  a:{palp(n){const o=J.o;if(o.ch.includes(n))return;o.ch.push(n);o.pal--;J.f='';J.ult=null;
    if(n===o.al[o.i]){o.ac.push(o.ch.length);o.i++;o.ch=J.ch=[];if(o.i<EX_N){o.pal+=EX_BON;J.ult=n;salva();SOM.ok();return}exFim(1)}
    else if(!o.pal)exFim(0);else{salva();SOM.no()}}}};
function exFim(ok){const o=J.o,e=S.exp,ant=e.rec,rec=o.i>ant,a=clube(o.al[Math.min(o.i,EX_N-1)]),qs=['🟦','🟪','🟧','⬛'];e.rec=Math.max(ant,o.i);e.n++;e.run=null;J.ac=o.i*5;
  termina(ok?3:0,ok?'Expedição completa':'Fim da expedição',ok?`Você achou os ${EX_N} clubes e ainda sobraram ${exPl(o.pal)}.`:`Os palpites acabaram. O próximo era ${oC(a)}, de ${a.cid} (${a.uf}).`,`${exBar(o)}${exMapa(o)}`,
    {pts:`${o.i}/${EX_N}`,ant,rec,parte:`Fanático · Expedição: ${o.i} de ${EX_N} clubes misteriosos\n${[0,1,2,3].map(k=>[0,1,2].map(j=>k*3+j<o.i?'🟩':qs[k]).join('')).join('\n')}`})}
