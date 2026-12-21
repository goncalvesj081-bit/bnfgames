'use strict';
/* BOLEIRO · número da camisa.
   O jogador escolhe o número preferido (P.numP) na criação; quem dá o número é o clube (P.num).
   Os números dos companheiros saem de numsTime(), sem sorteio (hashS), então a tela e a atribuição batem.
   Regras: na base, o número pedido vem se estiver livre; no profissional, se o dono for mais fraco que você
   (3 pontos) ou se você for estrela (fama 60), ele cede; senão o clube dá outro. Toda nova temporada o
   clube revê: se o número ficou vago, ele é seu. */
const NUMC={GOL:[1,12],ZAG:[3,4],LAT:[2,6],VOL:[5,8],MEI:[10,7],ATA:[9,11]};
/* números dos companheiros: o melhor de cada posição fica com o clássico; os outros, número estável pelo id */
function numsTime(semMim){const G=S.g,P=S.p,m={},usa=new Set();if(!semMim&&P.num)usa.add(P.num);
  const L=(G.time||[]).slice().sort((a,b)=>b.o-a.o||String(a.id).localeCompare(String(b.id)));
  POSK.forEach(pos=>{const cs=NUMC[pos].slice();L.filter(t=>t.pos===pos).forEach(t=>{const n=cs.find(x=>!usa.has(x));if(n!=null&&!m[t.id]&&cs.length){m[t.id]=n;usa.add(n);cs.splice(cs.indexOf(n),1)}})});
  L.forEach(t=>{if(m[t.id])return;let n=13+hashS(t.id)%28;while(usa.has(n))n=n>=40?13:n+1;m[t.id]=n;usa.add(n)});return m}
function numDono(n){const G=S.g,m=numsTime(1);const id=Object.keys(m).find(k=>m[k]===n);return id?(G.time||[]).find(t=>String(t.id)===id):null}
/* número livre parecido com o pedido: mesmo final (7 → 17, 27), senão o primeiro livre da faixa 13-40 */
function numLivre(pref,usa,sal){const c=[];for(let d=10;d<=90;d+=10){const n=(pref%10)+d;if(n>=13&&n<=99)c.push(n)}
  for(let i=0;i<28;i++)c.push(13+(sal+i)%28);return c.find(n=>!usa.has(n))||99}
/* atribui o número ao chegar ou ao subir; devolve o texto para mostrar */
function numAtribui(c,quando){const G=S.g,P=S.p,pref=P.numP||POS[P.pos].num;
  if(G.base){const livre=hashS(c.id+':'+pref+':'+G.ano)%100>=35;const n=livre?pref:numLivre(pref,new Set([pref]),hashS(c.id+':'+G.ano));P.num=n;
    return livre?`Na base do ${c.n}, a ${pref} estava livre: é sua.`:`Na base do ${c.n}, a ${pref} já tinha dono. Você ganhou a ${n}.`}
  const m=numsTime(1),usa=new Set(Object.values(m)),dono=numDono(pref);
  if(!dono){P.num=pref;return `${quando} A camisa ${pref} é sua.`}
  if(P.xf>=dono.o+3||P.fama>=60){P.num=pref;return `${quando} A ${pref} era de ${dono.n}, mas ele cedeu o número para você.`}
  const n=numLivre(pref,usa,hashS(c.id+':'+P.id));P.num=n;
  return `${quando} Você pediu a ${pref}, mas ela é de ${dono.n} (${POS[dono.pos].n.toLowerCase()}, força ${dono.o}). O clube te deu a ${n}. Mostre serviço que ela pode vir.`}
function numPop(c,quando){const t=numAtribui(c,quando);S.g.pop.push({k:'info',t:`Camisa ${S.p.num}`,txt:t});return t}
/* revisão na nova temporada: o dono saiu ou você passou ele */
function numRevisa(){const G=S.g,P=S.p,c=meu();if(!c||G.base||!P.numP||P.num===P.numP)return;const dono=numDono(P.numP);
  if(!dono||P.xf>=dono.o+3||P.fama>=60){const v=P.num;P.num=P.numP;G.pop.push({k:'info',t:`Camisa ${P.num}`,txt:dono?`Você deixa a ${v} e assume a ${P.num}: ${dono.n} cedeu o número.`:`A ${P.num} ficou vaga no ${c.n} e agora é sua. Até logo, camisa ${v}.`});notic(4,`${P.cam} assume a camisa ${P.num}`,`No ${c.n}, a partir desta temporada.`)}}
/* ganchos nos pontos em que o jogador chega a um elenco */
(function(){const sc=startCarreira;startCarreira=function(id){const r=sc.apply(this,arguments);numPop(CLUBES[id]||cl(id),'');return r};
  const vp=virarPro;virarPro=function(){const r=vp.apply(this,arguments);numPop(meu(),'No profissional.');return r};
  const tn=timeNovo;timeNovo=function(c){const r=tn.apply(this,arguments);numPop(c,`No ${c.n}.`);return r};
  const nt=novaTemporada;novaTemporada=function(){const r=nt.apply(this,arguments);numRevisa();return r}})();
