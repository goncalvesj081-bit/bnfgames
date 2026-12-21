/* DIRETORIA · receita que acompanha o clube.
   Patrocínio master defasado (pedido de reajuste ou rompimento com multa), premiação do Brasileiro
   pela colocação final e ingressos mais caros. Valores do jogo, não os reais. */

/* ---------- patrocínio master defasado ---------- */
const patMaster=()=>S.g.pats.find(p=>isMaster(p)&&!p.parado);
const patDef=()=>{const p=patMaster();return p&&p.v<patMerc()*.7?p:null};
const patMulta=p=>Math.round(p.v*3/1e4)*1e4;
function patReaj(){const G=S.g,p=patDef();if(!p||p.rq===G.ano)return;if(G.h<2){toast('Sem horas nesta semana.');return}G.h-=2;p.rq=G.ano;
  const nm=p.n.replace(' (master)','');
  if(chance(.55+G.ind.tor/400)){const nv=Math.round(patMerc()*.85/1e4)*1e4,old=p.v;p.v=nv;p.fim=Math.max(p.fim,G.abs+38);
    msg('Comercial',`${nm} aceitou o reajuste: de ${mi(old)} para ${mi(nv)} por mês, e o contrato vai pelo menos até o fim da próxima temporada.`);ef({cre:1});snd('ok')}
  else{msg('Comercial',`${nm} recusou o reajuste: "Contrato é contrato." Dá para romper e ouvir o mercado, pagando a multa de ${mi(patMulta(p))}.`);snd()}}
function patRompe(){const G=S.g,p=patDef();if(!p||p.rq!==G.ano)return;if(!UI.romConf){UI.romConf=1;return}UI.romConf=0;
  const m=patMulta(p);G.cx-=m;G.st.desp+=m;G.st.mov.push([G.abs,-m]);G.pats=G.pats.filter(x=>x!==p);G.patPausa=0;
  dia(`Rompeu o patrocínio master com ${p.n.replace(' (master)','')}: multa de ${mi(m)}.`);patOfertas();snd()}
function vPatDef(){const G=S.g,p=patDef();if(!p||G.patOf)return '';const nm=esc(p.n.replace(' (master)','')),mk=patMerc(),pd=p.rq===G.ano,cf=UI.romConf;
  return `<div class="pn" style="margin-bottom:14px"><h3>Patrocínio master defasado</h3><div class="pb"><p class="sm" style="margin:0 0 10px">A ${nm} paga <b>${mi(p.v)}/mês</b>. Um clube como o seu hoje vale cerca de <b>${mi(mk)}/mês</b> na camisa: divisão, tamanho da torcida, títulos recentes e vitrine continental.</p>
  ${pd?`<p class="sm" style="margin:0 0 10px">Eles recusaram o reajuste nesta temporada. Romper custa a multa de <b>${mi(patMulta(p))}</b> (três meses) e abre a concorrência na hora.</p><button class="btn sm ${cf?'':'sec'}" data-a="patRompe">${cf?'Confirmar: romper e pagar a multa':'Romper e abrir concorrência'}</button>`
    :`<button class="btn sm" data-a="patReaj" ${G.h<2?'disabled':''}>Pedir reajuste · 2 h</button>`}</div></div>`}

/* ---------- premiação do Brasileiro pela colocação final ---------- */
const PREMB={A:[5e6,48e6],B:[1e6,8e6],C:[3e5,2.5e6],D:[1e5,8e5]};
function premBras(d,pos,n){const P=PREMB[d];if(!P||!pos||n<2)return 0;return Math.round((P[0]+(P[1]-P[0])*Math.pow((n-pos)/(n-1),1.5))/1e4)*1e4}
{const _ft=fimTemporada;window.fimTemporada=function(){const G=S.g,d=meu().div,o=classif(d),pos=o.indexOf(G.clube)+1,v=premBras(d,pos,o.length);
  _ft();if(v>0){G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);dia(`Premiação da ${DIVS[d].n} pelo ${pos}º lugar: ${mi(v)}.`);if(G.tempRes)G.tempRes.prem={v,pos,d}}}}

/* ---------- aviso na virada de temporada ---------- */
{const _nt=novaTemporada;window.novaTemporada=function(){_nt();const p=patDef();if(p)msg('Comercial',`O contrato com ${p.n.replace(' (master)','')} ficou pequeno para o clube: paga ${mi(p.v)}, o mercado pagaria perto de ${mi(patMerc())}. Dá para pedir reajuste na aba Finanças.`)}}

/* ---------- ingresso ---------- */
const PRECOS=[20,30,40,60,80,100,150];
const lotado=pr=>publico(pr)>=capOf();
