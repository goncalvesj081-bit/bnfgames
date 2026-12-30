'use strict';
/* FANÁTICO · Caldeirão: perguntas sem fim, três vidas, relógio que encurta e sequência que multiplica os pontos.
   Não vale nota: o recorde fica em S.cl[clube].cal={p:pontos, ac:acertos, f:fase}. Conta acertos no ranking como os outros jogos */
const CFASE=['Estadual','Copa do Brasil','Brasileirão','Libertadores','Mundial','Eternidade'],CPF=6;
const cMult=n=>n>=10?5:n>=6?3:n>=3?2:1,cFase=ac=>Math.min(CFASE.length-1,Math.floor(ac/CPF));
const cTempo=ac=>Math.max(7,15-cFase(ac)*1.6)*1000;
/* geradores do álbum completo; n é a dificuldade de 0 a 5 */
const CQ={
  perg(X,c){const q=pick(X.perg);return{t:q[0],...alt(q[1],q[2]),w:q[3]}},
  dif(X){const q=pick((X.raiz||X).perg);return{t:q[0],...alt(q[1],q[2]),w:q[3]}},
  vf(X,c,n){const q=pick((n>1&&X.raiz||X).vf);return{t:q[0],o:['Verdade','Mentira'],c:q[1]?0:1,w:q[2]}},
  ordem(X,c,n){const l=X.ev.concat(X.raiz?X.raiz.ev:[]),a=pick(l),max=[40,25,15,10,7,5][n],b=pick(l.filter(x=>x[0]!==a[0]&&Math.abs(x[0]-a[0])<=max));if(!b)return;return{t:'O que aconteceu primeiro?',...alt(a[0]<b[0]?a[1]:b[1],[a[0]<b[0]?b[1]:a[1]]),w:`${a[1]}: ${a[0]}. ${b[1]}: ${b[0]}.`}},
  ano(X,c,n){const a=pick(X.ev.concat(X.raiz?X.raiz.ev:[])),o=[];while(o.length<3){const y=a[0]+pick(n>2?[-3,-2,-1,1,2,3]:[-9,-6,-4,4,6,9]);if(y<=2026&&y>=1908&&!o.includes(String(y)))o.push(String(y))}return{t:`Em que ano? ${a[1]}.`,...alt(String(a[0]),o),w:`Foi em ${a[0]}.`}},
  onze(X){const e=pick(X.escal),f=pick(e.f);return{t:`Quem não começou o jogo? ${e.t}: ${e.s2}.`,...alt(f,mix(e.s.map(s=>s[1])).slice(0,3)),w:`${f} não estava entre os onze.`}},
  fora(X){const g=pick(X.con),a=pick(g),b=pick(g.filter(x=>x!==a)),i=pick(b[1]);return{t:`Quem fica de fora? Grupo: ${a[0].toLowerCase()}.`,...alt(i,mix(a[1]).slice(0,3)),w:`${i} entra em outro grupo: ${b[0].toLowerCase()}.`}},
  quem(X,c,n){const q=pick(X.quem),k=Math.max(0,3-n);return{t:`Quem sou eu? “${q.p[k]}”`,...alt(q.n,mix(X.quem.filter(x=>x!==q&&!x.p.includes(q.p[k])).map(x=>x.n)).slice(0,3)),w:`${q.n}. ${q.p[4]}`,uma:q.n}}
};
/* pistas que servem a mais de um ídolo não entram sozinhas */
const CPIST=/Copa de 1982|título de 1971|Joguei no Japão|duas passagens|camisa 1\b|Joguei a Copa de 2014|Corinthians, Flamengo|Copa dos Campeões|Conmebol de 1997|camisa 7|Copa do Brasil de 2014 como|Fiz gol na Seleção|também no Cruzeiro|joguei no Cruzeiro|1,92|revelado na base|ponta-esquerda|Voltei em 2013|duas finais de 1980|semifinal de 1977/;
function cPerg(c,ac,vis){const X=COMPLETO[c.n],n=cFase(ac);for(let g=0;g<300;g++){let q;
  if(X){const k=pick(n===0?['perg','perg','vf','ordem']:n===1?['perg','dif','vf','ordem','fora','quem']:n===2?['perg','dif','dif','onze','fora','quem','ordem']:['dif','dif','dif','vf','ano','onze','fora','quem','ordem']);q=CQ[k](X,c,n);if(q&&k==='quem'&&CPIST.test(q.t))continue}
  else{const viz=CLUBES.filter(x=>x!==c&&x.uf===c.uf),alvo=c===BR?pick(CLUBES.filter(x=>(n>2?'ABC':'AB').includes(x.d))):g<120||!viz.length?c:pick(viz); /* o próprio clube; o vizinho de estado só quando acabam as dele */
   
    if(RND()<.2){const v=geraVF(alvo,1)[0];q=v&&(alvo!==c||c===BR||v.t.includes(c.n))&&{t:v.t,o:['Verdade','Mentira'],c:v.ok?0:1,w:v.w}}else q=PG[pick(Object.keys(PG).filter(k=>c!==BR||k!=='serie'))](alvo,n>1)}
  if(!q||q.o.length<2||new Set(q.o).size!==q.o.length)continue;const id=hashS(q.t+(/primeiro\?$/.test(q.t)?q.w:/^Qual dest/.test(q.t)&&!X?q.w:''));if(vis.includes(id)&&g<250)continue;vis.push(id);return q}}
JOGOS.cald={n:'Caldeirão',d:'Três vidas, relógio curto e pergunta cada vez mais difícil.',como:'Cada acerto vale 10 pontos, mais o tempo que sobrou. Em sequência, os pontos valem o dobro, o triplo e até cinco vezes. A cada seis acertos você muda de fase: o relógio encurta e as perguntas pioram. Três erros e acabou.',
  ini(c){const vis=[];return{vis,q:cPerg(c,0,vis),ac:0,pts:0,seq:0,mseq:0,vid:3,r:null,n:0,rec:(prog(c.n).cal||{p:0}).p}},
  resta(){if(J.ateI!==J.n){J.ateI=J.n;J.ate=Date.now()+cTempo(J.ac)}return Math.max(0,J.ate-Date.now())},
  tela(){const q=J.q,r=J.r,f=cFase(J.ac),m=cMult(J.seq),bat=J.rec&&J.pts>J.rec;
    return `<div class="cal-t"><div><small>${CFASE[f]}</small><span class="vidas" role="img" aria-label="${J.vid} de 3 vidas">${[0,1,2].map(i=>`<i class="${i<J.vid?'on':''}"></i>`).join('')}</span></div><strong>${J.pts}</strong><div class="cal-m ${m>1?'on':''}"><small>Sequência ${J.seq}</small><b>${m}x</b></div></div>
    <div class="cartao perg ${r?(r.ok?'boa':'ruim'):''}">${r?'<div class="tempo"></div>':barraT(cTempo(J.ac),this.resta())}<p class="vez" role="status">${r&&r.sobe?`Nova fase: ${CFASE[f]}. O relógio encurtou.`:r&&r.ok?`+${r.v} pontos`:r?(r.v<0?'O tempo acabou.':'Errou.'):bat?'Você está batendo seu recorde':J.rec?`Recorde: ${J.rec}`:'Valendo'}</p><h2>${esc(q.t)}</h2>
    <div class="ops ${q.o.length===2&&q.o[0]==='Verdade'?'dois':''}">${q.o.map((o,k)=>`<button data-a="resp" data-v="${k}" ${r?'disabled':''} ${DEV&&k===q.c?'data-ok':''} class="${r?(k===q.c?'certa':r.v===k?'errada':'apaga'):''}">${esc(o)}</button>`).join('')}</div>
    ${r&&!r.ok?`<p class="porque">${esc(q.w)}</p><button class="bt" data-a="segue" data-foco>${J.vid?'Continuar':'Ver o resultado'}</button>`:''}</div>`},
  depois(){document.documentElement.style.setProperty('--ferve',Math.min(1,(cFase(J.ac)*.14)+Math.min(J.seq,10)*.04).toFixed(2));paraRelogio();
    if(!J.r)relogio=setTimeout(()=>{if(J&&J.k==='cald'&&!J.r)act('resp','-1')},this.resta());else if(J.r.ok)relogio=setTimeout(()=>{if(J&&J.k==='cald'&&J.r&&J.r.ok)act('segue')},Math.max(0,J.r.t+(J.r.sobe?1700:800)-Date.now()))},
  a:{resp(v){if(J.r)return;v=+v;const sobra=v<0?0:Math.max(0,J.ate-Date.now()),ok=v===J.q.c;paraRelogio();
      if(ok){const f=cFase(J.ac);J.seq++;J.mseq=Math.max(J.mseq,J.seq);J.ac++;const p=(10+Math.round(sobra/1000))*cMult(J.seq);J.pts+=p;J.r={ok,v:p,t:Date.now(),sobe:cFase(J.ac)>f};if(J.r.sobe)SOM.torcida(1);else{SOM.sobe(J.seq);if(J.seq===3||J.seq===6||J.seq===10)SOM.torcida(.6)}}
      else{J.seq=0;J.vid--;J.r={ok:false,v};SOM.no()}},
    segue(){if(!J.r)return;if(J.vid){J.q=cPerg(J.c,J.ac,J.vis);J.n++;J.r=null;return}
      const p=prog(J.c.n),rec=J.pts>J.rec,f=CFASE[cFase(J.ac)];if(rec)p.cal={p:J.pts,ac:J.ac,f:cFase(J.ac)};
      termina(0,rec&&J.rec?'Novo recorde':J.ac?'O caldeirão esfriou':'Nem esquentou',`${J.ac} ${J.ac===1?'acerto':'acertos'}, fase ${f}, melhor sequência de ${J.mseq}.`,'',{pts:J.pts,ant:J.rec,rec,parte:`Fanático · Caldeirão · ${J.c.n}\n${J.pts} pontos, fase ${f}\nDuvido você passar.`})}}};
