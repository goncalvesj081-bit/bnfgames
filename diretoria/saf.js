'use strict';
/* DIRETORIA · proposta de SAF (sociedade anônima do futebol). Conceito geral, sem citar lei; regras e valores são do jogo.
   G.safOf: proposta aberta {id, inv, pct, ap (aporte total), parc (parcelas anuais), ass (dívida assumida), sol (fato escondido:
     0 sem lastro, 1 paga mas atrasa, 2 sólido), ate, inv1/inv2 (investigações feitas), neg (0 não negociou, 1 aceitou, -1 recusou)}
   G.saf: SAF aprovada {inv, pct, ap, pago, parc, sol, ano, meta, falhas, rompida}
   G.safU: ano da última proposta (no máximo uma por temporada). Votação no Conselho pelo pop 'cons' (tipo 'saf'). */
const SAFINV=['Grupo Horizonte Capital','Fundo Atlântico Sports','Meridian Football Partners','Vértice Investimentos Esportivos','Consórcio Serra Azul','Aurora Sports Holding'];
const SAF_DIV=.5;/* parte do lucro da temporada que vira dividendo do investidor, multiplicada pela participação dele (regra do jogo) */
function safNova(){const G=S.g;const dv=dividaT(),rec=recM(),sol=chance(.3)?0:chance(.55)?1:2;
  const ap=Math.round(rec*R(8,18)*(sol===0?1.3:1)/1e5)*1e5,ass=Math.round(dv*R(.4,.9)/1e4)*1e4,pct=Math.round(R(.51,.85)*20)/20;
  G.safOf={id:'saf'+(G.nid++),inv:pick(SAFINV),pct,ap,parc:3,ass,sol,ate:G.abs+6,inv1:0,inv2:0,neg:0};G.safU=G.ano;
  msg('Secretaria da presidência',`O ${G.safOf.inv} quer comprar ${Math.round(pct*100)}% do futebol do ${meu().n}: ${mi(ap)} de investimento em ${G.safOf.parc} parcelas anuais${ass?' e '+mi(ass)+' da dívida assumidos':''}. A proposta está no Painel e vale por 6 semanas.`);
  notic(9,`${G.safOf.inv} quer comprar o futebol do ${meu().n}`,'Proposta de SAF')}
function semanaSaf(){const G=S.g;
  if(G.safOf&&G.safOf.ate<G.abs){notic(6,`Proposta de SAF expira sem resposta`,G.safOf.inv);msg('Secretaria da presidência',`A proposta do ${G.safOf.inv} expirou sem resposta.`);G.safOf=null}
  if(!G.saf&&!G.safOf&&G.safU!==G.ano&&G.sem>=4&&G.sem<=SEMT()-10){const p=.04+(dividaT()>recM()*12?.05:0)+(G.ano>=2028?.02:0);if(chance(p))safNova()}}
/* investigações: auditoria revela o fato; referências dão uma pista */
const SAF_AUD=()=>Math.max(5e4,Math.round(recM()*.15/1e4)*1e4);
function safInv(k){const G=S.g,O=G.safOf;if(!O)return;if(k==='aud'){if(O.inv1)return;const c=SAF_AUD();if(G.h<3){toast('Sem horas nesta semana.');return}if(G.cx<c){toast('Caixa insuficiente para a auditoria.');return}G.h-=3;G.cx-=c;G.st.desp+=c;G.st.mov.push([G.abs,-c]);O.inv1=1}
  else{if(O.inv2)return;if(G.h<2){toast('Sem horas nesta semana.');return}G.h-=2;O.inv2=1}}
const safAudTxt=O=>['A auditoria não achou a origem do dinheiro: o fundo tem endereço, mas não tem caixa. As garantias oferecidas são de outras empresas do mesmo grupo.','O dinheiro existe, mas o fluxo é apertado: o grupo paga, porém costuma atrasar parcelas e renegociar no meio do caminho.','Balanços auditados, dinheiro em conta e garantias reais. O investidor tem fôlego para cumprir o que promete.'][O.sol];
const safRefTxt=O=>['"Em outro clube, prometeram muito e sumiram no segundo ano", diz um dirigente que já negociou com eles.','"Pagam, mas tem de cobrar. Sempre tem uma parcela que chega atrasada", conta um ex-executivo do grupo.','"Gente séria. Fizeram o que prometeram no clube onde entraram", diz um empresário do meio.'][O.sol];
function safNeg(){const G=S.g,O=G.safOf;if(!O||O.neg)return;if(G.h<2){toast('Sem horas nesta semana.');return}G.h-=2;
  if(chance(O.sol===0?.65:.45)){O.ap=Math.round(O.ap*1.15/1e5)*1e5;O.neg=1;toast(`O ${O.inv} aceitou: investimento sobe para ${mi(O.ap)}.`)}
  else if(chance(.35)){G.safOf=null;msg('Secretaria da presidência',`O ${O.inv} não gostou da contraproposta e retirou a oferta.`);toast('O investidor retirou a proposta.')}
  else{O.neg=-1;toast('O investidor manteve a proposta original.')}}
function safRecusa(){const G=S.g,O=G.safOf;if(!O)return;G.safOf=null;ef(O.sol===0?{con:2}:{});notic(6,`${meu().n} recusa a proposta do ${O.inv}`,'SAF');toast('Proposta recusada.')}
function safVoto(){const G=S.g;if(!G.safOf)return;if(!UI.safConf){UI.safConf=1;toast('Toque de novo para confirmar: o Conselho vai votar a venda.');return}UI.safConf=0;consAbre('saf')}
/* retirar da pauta durante a sabatina: a proposta é recusada, com um pequeno custo no Conselho */
function safRetira(){const G=S.g,i=G.pop.findIndex(p=>p.k==='cons'&&p.tipo==='saf'&&!p.res);if(i<0)return;G.pop.splice(i,1);const O=G.safOf;
  G.safOf=null;ef({con:-2});if(O)notic(6,`${meu().n} retira da pauta a proposta do ${O.inv}`,'SAF');msg('Secretaria do Conselho','A proposta de SAF foi retirada da pauta antes da votação. O investidor foi avisado de que o clube não vai vender.');toast('SAF retirada da pauta. Conselho −2.')}
/* qualidade da decisão de aceitar, conforme o fato escondido e o aperto do clube (para o feedback e o modo #dev) */
function safQ(O){const aperto=dividaT()>recM()*10;return O.sol===0?-1:O.sol===2?1:aperto?1:0}
/* resultado da votação: chamado pelo consNext */
function safVotacao(p){const G=S.g,O=G.safOf,opo=G.opo?G.opo.f:35,aperto=dividaT()>recM()*10;
  const fav=clamp(Math.round(70+G.ind.con*.7-opo*.3+p.pts*12+(aperto?18:-8)-(O.pct>.7?10:0)+R(-10,10)),15,190),ok=fav>100;
  if(ok)safAprova();else{notic(8,`Conselho rejeita a venda do futebol ao ${O.inv}`,`${fav} a ${200-fav}`);G.safOf=null}
  return {fav,con:200-fav,ok,txt:ok?`SAF aprovada. O ${O.inv} fica com ${Math.round(O.pct*100)}% do futebol.`:'O Conselho rejeitou a SAF. A proposta morre aqui.',e:''}}
function safAprova(){const G=S.g,O=G.safOf;G.safOf=null;
  let resta=O.ass;G.divs.filter(d=>d.saldo>0).sort((a,b)=>b.j-a.j).forEach(d=>{if(resta<=0)return;const v=Math.min(resta,d.saldo);d.saldo-=v;resta-=v;if(d.saldo<=1000){d.saldo=0;G.pz=G.pz.filter(z=>!(z.tp==='parc'&&z.ref===d.id))}else G.pz.forEach(z=>{if(z.tp==='parc'&&z.ref===d.id&&z.val>d.saldo)z.val=d.saldo})});
  const p1=Math.round(O.ap/O.parc);G.cx+=p1;G.st.rec+=p1;G.st.mov.push([G.abs,p1]);
  G.saf={inv:O.inv,pct:O.pct,ap:O.ap,pago:p1,parc:O.parc,pagas:1,sol:O.sol,ano:G.ano,ass:O.ass-Math.max(0,resta),falhas:0,rompida:false,meta:null};
  ef({tor:-6,cre:6});conq('saf');notic(10,`${meu().n} vira SAF: ${O.inv} compra ${Math.round(O.pct*100)}% do futebol`,`${mi(O.ap)} de investimento`);
  dia(`SAF aprovada: ${mi(G.saf.ass)} da dívida assumidos pelo investidor e ${mi(p1)} da primeira parcela no caixa.`);
  safMeta();if(O.sol===0)fut(RI(14,30),'safCalote',{});}
/* meta do investidor para a temporada (pede um degrau acima das metas do Conselho) */
function safMeta(){const G=S.g,F=G.saf;if(!F||F.rompida)return;const d=meu().div,i=DORD.indexOf(d),n=G.clubs.filter(c=>c.div===d).length;
  F.meta=i>0?{max:DIVS[d].sobe||4,txt:`Subir para a ${DIVS[DORD[i-1]].n}`}:{max:Math.min(4,n),txt:'Terminar entre os 4 primeiros da Série A'}}
/* virada de temporada: dividendos, cobrança da meta e próxima parcela */
function safFimTemp(res){const G=S.g,F=G.saf;if(!F||F.rompida)return;
  const lucro=Math.max(0,G.st.rec-G.st.desp),dv=Math.round(lucro*F.pct*SAF_DIV/1e4)*1e4;if(dv>0){G.cx-=dv;G.st.mov.push([G.abs,-dv])}
  const ok=F.meta?res.pos<=F.meta.max:true;if(F.meta&&!ok){F.falhas++;ef({con:-4})}
  res.saf={inv:F.inv,dv,meta:F.meta?F.meta.txt:null,ok,falhas:F.falhas}}
function safNovaTemp(){const G=S.g,F=G.saf;if(!F||F.rompida)return;
  if(F.pagas<F.parc){let v=Math.round(F.ap/F.parc);if(F.falhas&&F.sol<2){v=Math.round(v*.5);msg(F.inv,'Meta da temporada não cumprida: o investidor liberou só metade da parcela.')}
    if(F.sol===1&&chance(.4)){fut(RI(4,10),'safParc',{v});msg(F.inv,`A parcela anual de ${mi(v)} vai atrasar algumas semanas.`)}else{G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);dia(`SAF: parcela anual de ${mi(v)} do ${F.inv}.`)}
    F.pagas++;F.pago+=v}
  safMeta()}
Object.assign(FUT,{
  safParc(d){const G=S.g;if(!G.saf||G.saf.rompida)return null;G.cx+=d.v;G.st.rec+=d.v;G.st.mov.push([G.abs,d.v]);return {t:'Parcela da SAF',txt:`Com atraso, o ${G.saf.inv} pagou a parcela de ${mi(d.v)}.`,e:'+'+mi(d.v)}},
  safCalote(){const G=S.g,F=G.saf;if(!F||F.rompida)return null;F.rompida=true;const volta=Math.round(F.ass*.6/1e4)*1e4;
    if(volta>0)addDiv('Dívida devolvida pela SAF',volta,.015,Math.round(volta/24/1e3)*1e3,'banco');
    notic(10,`Calote: ${F.inv} abandona a SAF do ${meu().n}`,'SAF');
    return {t:'O investidor sumiu',txt:`O ${F.inv} parou de pagar e abandonou a SAF. As parcelas que faltavam não vêm mais, o futebol volta para o clube e ${mi(volta)} da dívida que ele tinha assumido voltaram para a conta do clube, com juros.`,e:ef({con:-12,tor:-8,cre:-10})}}});
function vSafOf(){const G=S.g,O=G.safOf;if(!O)return '';const aud=SAF_AUD();
  return `<div class="pn" style="margin-bottom:14px"><h3>Proposta de SAF · ${esc(O.inv)} <span>${semTxt(O.ate)} · ${mlink(['saf'])}</span></h3><div class="pb">
  <div class="kv"><span>Participação pedida</span><b>${Math.round(O.pct*100)}% do futebol</b></div><div class="kv"><span>Investimento</span><b>${mi(O.ap)} em ${O.parc} parcelas anuais</b></div>
  <div class="kv"><span>Dívida assumida pelo investidor</span><b>${dividaT()>0?mi(O.ass)+' de '+mi(dividaT()):'nenhuma: o clube não deve nada'}</b></div><div class="kv"><span>Em troca</span><b style="text-align:right">metas por temporada e ${Math.round(SAF_DIV*O.pct*100)}% do lucro anual como dividendo</b></div>
  ${O.inv1?`<div class="alert ${O.sol===0?'er':O.sol===1?'wa':'ok'}" style="margin:8px 0 0"><b>Auditoria:</b> ${esc(safAudTxt(O))}</div>`:''}${O.inv2?`<div class="alert" style="margin:8px 0 0"><b>Referências:</b> ${esc(safRefTxt(O))}</div>`:''}
  <div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px">${O.inv1?'':`<button class="btn sm sec" data-a="safInv" data-v="aud" ${G.h<3||G.cx<aud?'disabled':''}>Auditoria independente · 3 h · ${mi(aud)}</button>`}${O.inv2?'':`<button class="btn sm sec" data-a="safInv" data-v="ref" ${G.h<2?'disabled':''}>Pedir referências no mercado · 2 h</button>`}${O.neg?'':`<button class="btn sm sec" data-a="safNeg" ${G.h<2?'disabled':''}>Pedir 15% a mais · 2 h</button>`}
  <button class="btn sm sec" data-a="safRec" ${DEV&&safQ(O)<1?'data-ok':''}>Recusar</button><button class="btn sm" data-a="safVoto" ${DEV&&safQ(O)===1?'data-ok':''}>${UI.safConf?'Confirmar: levar ao Conselho':'Levar ao Conselho'}</button></div>
  <p class="xs mu" style="margin:8px 0 0">Se o Conselho aprovar (maioria dos 200 votos, regra do jogo), o investidor assume a dívida e paga a primeira parcela na hora. A torcida costuma desconfiar. Valores e regras são do jogo.</p></div></div>`}
function vSaf(){const G=S.g,F=G.saf;if(!F)return '';
  return `<div class="pn" style="margin-bottom:14px"><h3>SAF · ${esc(F.inv)} <span>${F.rompida?'rompida':Math.round(F.pct*100)+'% do futebol desde '+F.ano}</span></h3><div class="pb">
  ${F.rompida?'<div class="alert er" style="margin:0 0 8px">O investidor abandonou a SAF. O futebol voltou para o clube.</div>':''}
  <div class="kv"><span>Investimento recebido</span><b>${mi(F.pago)} de ${mi(F.ap)} (${F.pagas} de ${F.parc} parcelas)</b></div><div class="kv"><span>Dívida assumida</span><b>${mi(F.ass)}</b></div>
  ${F.rompida?'':`<div class="kv"><span>Meta do investidor nesta temporada</span><b>${F.meta?esc(F.meta.txt):'definida na próxima temporada'}</b></div><div class="kv"><span>Metas perdidas</span><b class="${F.falhas?'er':''}">${F.falhas}</b></div><p class="xs mu" style="margin:8px 0 0">No fim de cada temporada, o investidor retira ${Math.round(SAF_DIV*F.pct*100)}% do lucro como dividendo. Meta perdida corta a próxima parcela pela metade.</p>`}</div></div>`}
