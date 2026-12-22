'use strict';
/* BOLEIRO · momentos marcantes da carreira.
   G.mom: [{ano,sem,cl,k,t,d,pr}] (pr 1-10: importância). momAdd grava; momJogo (embrulha meuJogo) reconhece estreia,
   primeiro gol, hat-trick, gol em final, gol da classificação, pênalti decisivo, defesas, final sem sofrer gol, gol
   em clássico, nota de gala e a seleção; momTits (endWeek e fimTemporada) grava cada título novo de G.tits; os
   recordes de G.recB, prêmios grandes e o Troféu Estrela também entram. Até 2 momentos menores (pr ≤ 5) do mesmo tipo
   por temporada; a lista guarda até 90. Saves antigos recebem os títulos já ganhos (momIni). Tela: Carreira › Momentos
   (vMom); a despedida mostra os 5 maiores (L.mom). */
const MOMI={est:'👟',gol:'⚽',tit:'🏆',def:'🧤',sel:'🟡',casa:'🏠',riv:'⚡',fiel:'❤️',rec:'📜',pen:'🎯',nota:'⭐',cls:'🔥',pro:'📝',ext:'✈️',prem:'🏅'};
function momIni(){const G=S.g;if(G.mom)return;G.mom=[];G.momT=0;momTits(true)}
function momAdd(pr,k,t,d){const G=S.g;if(!G)return;momIni();if(pr<=5&&G.mom.filter(m=>m.ano===G.ano&&m.k===k&&m.pr<=5).length>=2)return;
  G.mom.push({ano:G.ano,sem:G.sem,cl:temClube()?meu().n:'',k,t,d:d||'',pr});
  if(G.mom.length>90){let i=0;G.mom.forEach((m,j)=>{if(m.pr<G.mom[i].pr)i=j});G.mom.splice(i,1)}}
function momTits(antigo){const G=S.g;if(!G.mom)return momIni();for(;G.momT<G.tits.length;G.momT++){const t=G.tits[G.momT],y=+((t.match(/(\d{4})$/)||[])[1]||G.ano);
  const pr=/Copa do Mundo/.test(t)?10:/Mundial de Clubes|Champions|Libertadores|Intercontinental/.test(t)?9:/brasileiro|Copa do Brasil|Liga d|Sul-Americana/.test(t)?8:/sub-20|Sub-20|Promessas|Revelação/.test(t)?4:6;
  G.mom.push({ano:y,sem:antigo?40:G.sem,cl:'',k:'tit',t:(/^Campeão/.test(t)?'':'Campeão: ')+t.replace(/ \d{4}$/,''),d:antigo?'':`${S.p.cam} levanta a taça.`,pr})}}
function momJogo(cmp,pop,r,b){const G=S.g,P=S.p;if(!pop||!pop.on)return;const me=cmp.tipo==='sel'?'BRA':G.clube,adv=pop.casa?cmp.a:cmp.h,an=cl(adv).n,pl0=`${pop.casa?pop.gh:pop.gh2} a ${pop.casa?pop.gh2:pop.gh}`,g=pop.g,rot=cmp.rot||'';
  if(cmp.tipo==='sel'){if(G.sel.convT!==3)return;if(b.sj===0&&G.sel.j===1)momAdd(7,'sel','Estreia pela seleção principal',`Contra ${an}.`);if(g&&b.sg===0)momAdd(8,'sel','Primeiro gol pela seleção',`Contra ${an}, ${pl0}.`);return}
  if(cmp.tipo==='sub20')return;
  const C=G.car,imp=lanceImp({rot,adv}),fin=imp===2,venc=r&&r.w===me;
  if(b.j===0&&C.j>=1)momAdd(4,'est','Estreia como profissional',`Contra o ${an}, pelo ${meu().n}.`);
  if(g&&b.g===0)momAdd(5,'gol','Primeiro gol como profissional',`Contra o ${an}.`);
  if(g>=3)momAdd(g>=4?8:7,'gol',`${g===3?'Hat-trick':g+' gols'} contra o ${an}`,`${rot}, ${pl0}, nota ${f1(pop.nota)}.`);
  else if(fin&&g)momAdd(9,'gol',`Gol na final contra o ${an}`,`${rot}, ${pl0}.${venc?' Taça na mão.':''}`);
  else if(cmp.ko&&venc&&g&&imp>=1.5)momAdd(6,'gol',`Gol da classificação contra o ${an}`,`${rot}, ${pl0}.`);
  else if(g&&rivaisDe(G.clube).includes(adv))momAdd(5,'cls',`Gol no clássico contra o ${an}`,`${rot}, ${pl0}.`);
  if(r&&r.pen&&r.pen.pas&&imp>=1.5&&r.pen.t&&/defende uma|com categoria/.test(r.pen.t))momAdd(fin?8:6,'pen',P.pos==='GOL'?`Pegou pênalti na decisão contra o ${an}`:`Pênalti convertido na decisão contra o ${an}`,`${rot}. Classificado nos pênaltis.`);
  if(P.pos==='GOL'&&pop.def>=6)momAdd(5,'def',`${pop.def} defesas contra o ${an}`,`${rot}, nota ${f1(pop.nota)}.`);
  if(P.pos==='GOL'&&pop.lc.some(l=>/e você defende!/.test(l.t)))momAdd(5,'def',`Defendeu um pênalti contra o ${an}`,`${rot}.`);
  if(fin&&DEFP.includes(P.pos)&&(pop.casa?pop.gh2:pop.gh)===0)momAdd(7,'def',`Final sem sofrer gol contra o ${an}`,`${rot}, ${pl0}.`);
  if(pop.nota>=9.5&&g<3)momAdd(5,'nota',`Atuação de gala contra o ${an}`,`Nota ${f1(pop.nota)}.`)}
(function(){
  const mj=meuJogo;meuJogo=function(cmp,pops){const G=S.g,b={j:G.car.j,g:G.car.g,sj:G.sel.j,sg:G.sel.g},n=pops.length;const r=mj.apply(this,arguments);
    try{const pop=pops.slice(n).find(x=>x.k==='jogo');momIni();momJogo(cmp,pop,r,b)}catch(e){console.warn('momentos',e)}return r};
  const recK=()=>Object.keys(S.g.recB||{});
  const ew=endWeek;endWeek=function(){const G=S.g;if(G)momIni();const r0=G?recK():[];const r=ew.apply(this,arguments);if(S.g&&S.g.mom){momTits();
    recK().filter(k=>!r0.includes(k)).forEach(k=>momAdd(8,'rec',k==='selg'?'Maior artilheiro da história da seleção':k[0]==='g'?`Maior artilheiro da história do ${cl(+k.slice(1)).n}`:k[0]==='j'?`Recordista de jogos do ${cl(+k.slice(1)).n}`:`Recordista de jogos sem sofrer gol do ${cl(+k.slice(2)).n}`,''))}return r};
  const ft=fimTemporada;fimTemporada=function(){const G=S.g;if(G)momIni();const r=ft.apply(this,arguments);if(S.g&&S.g.mom){momTits();const R=S.g.tempRes;
    if(R&&R.prem)R.prem.forEach(t=>{if(/^(Artilheiro|Craque da|Melhor goleiro|Melhor defensor)/.test(t))momAdd(7,'prem',t,'Prêmio da temporada.')});
    if(R&&R.est&&R.est.pos===1)momAdd(10,'prem','Troféu Estrela Mundial','O melhor jogador do mundo na temporada.');else if(R&&R.est&&R.est.pos>1&&R.est.pos<=3)momAdd(7,'prem',`${R.est.pos}º no Troféu Estrela Mundial`,'Entre os três melhores do mundo.')}return r};
  const vp=virarPro;virarPro=function(){const r=vp.apply(this,arguments);momAdd(4,'pro','Primeiro contrato profissional',`Assinou com o ${meu().n}.`);return r};
  const tf=transferir;transferir=function(pr){const ja=S.g.pass.some(p=>p.id>=1000);const r=tf.apply(this,arguments);const c=meu();if(c&&c.ext&&!ja)momAdd(6,'ext',`Chegou ao ${c.n}`,'A primeira vez jogando no exterior.');return r};
  const ld=legadoDados;legadoDados=function(){const L=ld.apply(this,arguments);L.mom=momTop(5);return L}})();
const momTop=n=>(S.g.mom||[]).map((m,i)=>[m,i]).sort((a,b)=>b[0].pr-a[0].pr||a[1]-b[1]).slice(0,n).map(x=>x[0]).sort((a,b)=>a.ano-b.ano||a.sem-b.sem);
function vMom(){const G=S.g;momIni();const M=G.mom;if(!M.length)return '<div class="pn"><div class="empty">Ainda nenhum momento marcante. Eles aparecem aqui: estreia, primeiro gol, finais, títulos, recordes.</div></div>';
  const top=momTop(5),ic=m=>MOMI[m.k]||'•',st=m=>m.pr>=9?'★★★':m.pr>=7?'★★':'★';const anos=[...new Set(M.map(m=>m.ano))].sort((a,b)=>b-a);
  return `<div class="pn"><h3>Os maiores momentos <span>da carreira</span></h3>${top.map(m=>`<div class="li"><div class="t"><b>${ic(m)} ${esc(m.t)}</b><span>${m.ano}${m.cl?' · '+esc(m.cl):''}${m.d?' · '+esc(m.d):''}</span></div><span class="xs" style="color:var(--go)">${st(m)}</span></div>`).join('')}</div>
  <div class="pn"><h3>Linha do tempo <span>${pl(M.length,'momento')}</span></h3><div class="pb">${anos.map(y=>`<div class="sub2">${y}</div>${M.filter(m=>m.ano===y).sort((a,b)=>b.sem-a.sem).map(m=>`<div class="kv"><span>${ic(m)} ${esc(m.t)}${m.d?` <span class="xs mu">${esc(m.d)}</span>`:''}</span><span class="xs" style="color:var(--go)">${st(m)}</span></div>`).join('')}`).join('')}</div></div>`}
