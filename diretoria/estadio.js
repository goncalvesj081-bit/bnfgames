/* ---------- Estádio novo (arena): projeto de várias temporadas ----------
   G.arena = {f, ...}: f 0 estudo de viabilidade (pronto em A.estF), 1 escolha do terreno (A.ts: k, lic escondida 0 ok / 1 atrasa /
   2 embargo; A.cons[i] = consultou a prefeitura), 2 financiamento (A.nms ofertas de naming rights, A.nm escolhida, A.met 'cx'|'fin'|'bot'),
   3 obra (A.ini, A.dur, A.fim, A.custo total, A.custoP parte paga pelo clube em medições, A.med já cobrado, A.par parada, A.ev eventos),
   4 pronta (A.cap multiplicador da capacidade, A.dem da demanda, A.nome, A.ano, A.bot repasse à construtora até o ano).
   Medições: prazos tp 'medicao' (aba Prazos); medição atrasada para a obra. Valores e regras são do jogo. */
const ART={ref:{n:'Reformar e ampliar o estádio atual',d:'Mais barato e no lugar de sempre, mas o time manda os jogos em estádio alugado durante a obra.',cap:1.5,max:70000,k:.8,dur:45,lic:[.8,.15,.05]},
  pref:{n:'Terreno cedido pela prefeitura',d:'O terreno sai de graça, mas depende de licenças da prefeitura e do meio ambiente.',cap:2,max:78000,k:1.2,dur:65,lic:[.4,.35,.25]},
  comp:{n:'Terreno comprado na região metropolitana',d:'O mais caro, com o maior estádio e licença mais simples.',cap:2.2,max:86000,k:1.7,dur:55,lic:[.7,.25,.05]}};
const ARLIC=['Na prefeitura, ninguém vê problema: a licença deve sair no prazo.','Um técnico da prefeitura avisa: a licença ambiental costuma demorar nessa região.','Há uma ação de moradores e um parecer contrário na secretaria de meio ambiente.'];
const ARMET={cx:{n:'Com o caixa do clube',d:'Medições mensais na aba Prazos até a entrega. Sem dívida nova.'},
  fin:{n:'Financiamento do banco de fomento',d:'O clube paga 20% em medições e o banco empresta 80% a 0,6% ao mês, em parcelas.'},
  bot:{n:'Construtora parceira',d:'A construtora paga a obra e fica com 35% da bilheteria estimada por 10 temporadas. Aditivos ficam com ela.'}};
const ARNM=['Banco Meridiano','Grupo Vértice','Seguradora Alvorada','Pampa Energia','Nuvem Azul Tecnologia','Rede Bom Preço'];
CONQ.push({id:'arena',n:'Casa nova',d:'Inaugurou um estádio novo.'});

const arCustoBase=()=>Math.max(5e6,recM()*12);
const arEstC=()=>Math.max(2e5,Math.round(recM()*.25/1e4)*1e4);
const arCusto=k=>Math.round(arCustoBase()*ART[k].k/1e5)*1e5;
arBase=()=>CAPS[porEst()-1]*(1+.15*(((S.g&&S.g.obras)||{}).est||0)),arCapM=k=>Math.max(1.15,Math.min(ART[k].cap,ART[k].max/arBase()));
function arenaCapX(){const A=S.g&&S.g.arena;if(!A)return 1;if(A.f===4)return arCapM(A.k);if(A.f===3&&A.k==='ref')return .6;return 1}
function arenaDem(){const A=S.g&&S.g.arena;if(!A)return 1;if(A.f===4)return A.ano>=S.g.ano-1?1.35:1.2;if(A.f===3&&A.k==='ref')return .85;return 1}
const arProg=A=>clamp(1-(A.fim-S.g.abs)/A.dur,0,1);
const arenaM=()=>{const A=S.g.arena;return A&&A.f===4?Math.round((tvM()+patM())*(A.k==='ref'?.03:.06)/1e3)*1e3:0};
const arRep=()=>{const A=S.g.arena;return A&&A.f===4&&A.bot&&S.g.ano<=A.bot?Math.round(.35*publico(S.g.preco)*S.g.preco*2/1e3)*1e3:0};

function arEstudo(){const G=S.g;if(G.arena)return;const c=arEstC();if(G.cx<c){toast('Caixa insuficiente.');return}
  decisao(`Encomendou o estudo de viabilidade do estádio novo (${mi(c)})`);G.cx-=c;G.st.desp+=c;G.st.mov.push([G.abs,-c]);G.arena={f:0,estF:G.abs+4};DEC=null;
  notic(6,`${meu().n} estuda construir estádio novo`,'Bastidores');toast('Estudo encomendado: fica pronto em 4 semanas.')}
function arPick(p){const x=Math.random();return x<p[0]?0:x<p[0]+p[1]?1:2}
function arConsulta(i){const G=S.g,A=G.arena;i=+i;if(!A||A.f!==1||A.cons[i])return;if(G.h<2){toast('Sem horas nesta semana.');return}G.h-=2;A.cons[i]=1;snd()}
function arTerreno(i){const G=S.g,A=G.arena;i=+i;if(!A||A.f!==1||!A.ts[i])return;const t=A.ts[i];
  decisao(`Estádio novo: escolheu ${ART[t.k].n.toLowerCase()}${A.cons[i]?'':' (sem consultar a prefeitura)'}`);DEC=null;
  A.k=t.k;A.lic=t.lic;A.f=2;A.met='cx';A.nm=-1;const pm=Math.max(2e4,patM());
  A.nms=shuffle(ARNM.filter(n=>!G.pats.some(p=>p.n.includes(n)))).slice(0,3).map(n=>({n,v:Math.round(pm*R(.15,.4)/1e4)*1e4}));snd()}
function arAssina(){const G=S.g,A=G.arena;if(!A||A.f!==2)return;if(UI.arConf!==1){UI.arConf=1;return}UI.arConf=0;
  const T=ART[A.k],c=arCusto(A.k),nm=A.nms[A.nm];
  decisao(`Estádio novo: assinou a obra (${T.n.toLowerCase()}, ${mi(c)}, ${ARMET[A.met].n.toLowerCase()}${nm?', naming rights com '+nm.n:''})`);DEC=null;
  Object.assign(A,{f:3,custo:c,ini:G.abs,dur:T.dur,fim:G.abs+T.dur,med:0,par:0,ev:0,licE:0,nome:nm?nm.n+' Arena':'Arena '+meu().n,nmv:nm?nm.v:0});
  A.custoP=A.met==='cx'?c:A.met==='fin'?Math.round(c*.2/1e4)*1e4:0;
  if(A.met==='fin'){const v=c-A.custoP;addDiv('Financiamento da arena',v,.006,Math.round(v/72/1e4)*1e4,'banco')}
  if(nm){const lu=nm.v*6;G.cx+=lu;G.st.rec+=lu;G.st.mov.push([G.abs,lu]);msg('Comercial',`${nm.n} assinou os naming rights: ${mi(nm.v)}/mês por 10 temporadas a partir da inauguração, e ${mi(lu)} de luvas já no caixa.`)}
  if(A.k==='ref')msg('Diretoria de futebol','Enquanto durar a reforma, os jogos em casa vão para um estádio alugado, com menos público.');
  notic(8,`Começa a obra do estádio novo do ${meu().n}`,'Bastidores');G.obraH=G.abs;snd('apito')}
function arMedicao(){const G=S.g,A=G.arena,res=A.custoP-A.med;if(res<=0)return;const ms=Math.max(1,Math.ceil((A.fim-G.abs)/4)),v=Math.round(Math.min(res,res/ms)/1e3)*1e3;if(v<=0)return;
  A.med+=v;addPz('Medição da obra do estádio',v,G.abs+3,'medicao')}
function semanaArena(){const G=S.g,A=G.arena;if(!A)return;
  if(A.f===0&&G.abs>=A.estF){A.f=1;A.ts=Object.keys(ART).map(k=>({k,lic:arPick(ART[k].lic)}));A.cons=[0,0,0];msg('Consultoria de engenharia','O estudo de viabilidade ficou pronto: há três caminhos para o estádio novo. Veja na aba Clube.');G.pop.push({k:'info',t:'Estudo do estádio pronto',txt:'A consultoria apresentou três terrenos, com custo, prazo e capacidade. Antes de escolher, dá para consultar a prefeitura sobre cada um. Está na aba Clube.'});return}
  if(A.f!==3)return;
  const atr=G.pz.some(z=>z.tp==='medicao'&&z.atr>0);if(atr||A.emb){A.fim++;if(!A.par){A.par=1;msg('Construtora',atr?'Sem o pagamento da medição, a obra parou. Cada semana parada atrasa a entrega.':'Obra parada pelo embargo.')}return}A.par=0;
  if(G.sem%4===1)arMedicao();
  const p=arProg(A);if(G.pop.some(x=>x.k==='arena'))return;
  if(!A.licE&&p>=.3){A.licE=1;if(A.lic===1){A.fim+=10;fato('A licença ambiental do estádio atrasou: a entrega ficou 10 semanas mais longe.');G.pop.push({k:'info',t:'Licença atrasada',txt:`A licença ambiental demorou mais do que o previsto. A obra do ${A.nome} vai atrasar 10 semanas.`});return}
    if(A.lic===2){A.emb=1;G.pop.push({k:'arena',t:'lic',ch:null,r:'',e:''});return}}
  if(A.ev<3&&p>.1&&p<.9&&chance(.05)){A.ev++;G.pop.push({k:'arena',t:chance(.55)?'adit':'greve',v:Math.round(A.custo*(.08+Math.random()*.07)/1e5)*1e5,ch:null,r:'',e:''});return}
  if(G.abs>=A.fim&&!G.pz.some(z=>z.tp==='medicao')){const res=A.custoP-A.med;if(res>0){A.med+=res;addPz('Medição final da obra do estádio',res,G.abs+3,'medicao');return}
    A.f=4;A.cap=ART[A.k].cap;A.ano=G.ano;G.pop.push({k:'arena',t:'inaug',ch:null,r:'',e:''})}}
/* imprevistos e inauguração: opções por tipo */
function arOps(p){const G=S.g,A=G.arena,bot=A.met==='bot';
  if(p.t==='adit')return [{t:bot?'Deixar com a construtora (o contrato cobre)':`Pagar o aditivo de ${mi(p.v)} e manter o prazo`,run(){if(bot)return ['A construtora absorveu o aditivo, como previa o contrato.',{}];A.custo+=p.v;A.custoP+=p.v;return ['Aditivo aprovado: a medição dos próximos meses sobe.',{con:-1}]}},
      {t:'Negociar: pagar metade',run(){if(bot||chance(.5)){if(!bot){const h=Math.round(p.v/2/1e5)*1e5;A.custo+=h;A.custoP+=h}return ['A construtora aceitou metade.',{}]}A.fim+=8;return ['A construtora não aceitou e reduziu o ritmo: 8 semanas de atraso.',{tor:-1}]}},
      {t:'Recusar o aditivo',run(){A.fim+=12;return ['A construtora desmobilizou parte das equipes: 12 semanas de atraso.',{tor:-2,con:1}]}}];
  if(p.t==='greve')return [{t:`Adiantar ${mi(Math.round(p.v*.25/1e5)*1e5)} à terceirizada para pagar os operários`,run(){const v=Math.round(p.v*.25/1e5)*1e5;if(G.cx<v)return null;G.cx-=v;G.st.desp+=v;G.st.mov.push([G.abs,-v]);return ['Os operários voltaram no dia seguinte.',{}]}},
      {t:'Esperar a terceirizada resolver',run(){A.fim+=5;return ['A greve durou cinco semanas.',{tor:-1}]}}];
  if(p.t==='lic')return [{t:`Pagar a compensação ambiental: ${mi(Math.round(A.custo*.08/1e5)*1e5)}`,run(){const v=Math.round(A.custo*.08/1e5)*1e5;if(G.cx<v)return null;G.cx-=v;G.st.desp+=v;G.st.mov.push([G.abs,-v]);A.emb=0;A.fim+=3;return ['Acordo fechado com o Ministério Público e os moradores. A obra volta em 3 semanas.',{con:1}]}},
      {t:'Recorrer na Justiça',run(){A.emb=0;if(chance(.5)){A.fim+=6;return ['O clube ganhou o recurso. A obra volta, com 6 semanas de atraso.',{}]}A.fim+=22;return ['O clube perdeu o recurso: 22 semanas de atraso até o acordo.',{tor:-3,con:-3}]}}];
  const id=(G.idolos||[]).length,cap=capOf();
  return [{t:'Amistoso contra um clube europeu, casa cheia',run(){const v=Math.round(cap*G.preco*1.5);G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);return [`${cap.toLocaleString('pt-BR')} pessoas na estreia. Renda de ${mi(v)}.`,{tor:6,con:2}]}},
    {t:id?'Festa com os ídolos do clube em campo':'Festa com a torcida e show no gramado',run(){const v=Math.round(recM()*.05/1e4)*1e4;G.cx-=v;G.st.desp+=v;G.st.mov.push([G.abs,-v]);return [id?'Os ídolos deram a volta olímpica na casa nova. A cidade parou.':'Festa bonita, arquibancada lotada.',{tor:id?10:7,con:3}]}},
    {t:'Cerimônia simples, sem gastar',run(){return ['Fita cortada, discurso rápido. A torcida esperava mais.',{tor:2}]}}]}
function arChoose(i){const G=S.g,p=G.pop[0],A=G.arena;i=+i;if(!p||p.k!=='arena'||p.ch!=null||!A)return;const o=arOps(p)[i];if(!o)return;
  decisao(`${p.t==='inaug'?'Inauguração do estádio':p.t==='lic'?'Embargo da obra do estádio':p.t==='adit'?'Aditivo da obra do estádio':'Greve na obra do estádio'}: ${o.t}`);
  const r=o.run();if(!r){DEC=null;toast('Caixa insuficiente.');return}p.ch=i;p.r=r[0];p.e=ef(r[1]);
  if(p.t==='inaug'){G.soc=Math.round(G.soc*1.15);G.opex=Math.round(G.opex+recM()*.02);conq('arena');fato(`Inaugurado o ${A.nome}, para ${capOf().toLocaleString('pt-BR')} pessoas.`);notic(10,`${meu().n} inaugura o ${A.nome}`,'Estádio');
    if(A.nmv)G.pats.push({n:'Naming rights · '+A.nms[A.nm].n,v:A.nmv,fim:G.abs+400});if(A.met==='bot')A.bot=G.ano+9}
  DEC=null;snd(p.t==='inaug'?'gol':'')}
{const _im=inicioMes;window.inicioMes=function(){_im();const G=S.g,m=arenaM(),r=arRep();if(m){G.cx+=m;G.st.rec+=m;G.st.mov.push([G.abs,m]);dia(`Camarotes e cadeiras do ${G.arena.nome}: ${mi(m)} no mês.`)}
  if(r){G.cx-=r;G.st.desp+=r;G.st.mov.push([G.abs,-r]);dia(`Repasse da bilheteria à construtora parceira: ${mi(r)}.`)}}}

function vPopArena(p){const A=S.g.arena,T={adit:'Obra do estádio: a construtora pede aditivo',greve:'Obra do estádio: greve dos operários',lic:'Obra do estádio embargada',inaug:'O estádio novo está pronto!'}[p.t];
  const txt={adit:`A construtora diz que o aço e o concreto subiram e pede um aditivo de ${mi(p.v)} para manter o prazo.`,greve:'A empresa terceirizada atrasou o salário dos operários, e eles cruzaram os braços.',lic:'A Justiça suspendeu a obra a pedido de moradores e do Ministério Público, por causa da licença ambiental. Enquanto não houver solução, a obra fica parada.',inaug:`O ${A.nome} está pronto, para ${capOf().toLocaleString('pt-BR')} pessoas. Como vai ser a inauguração?`}[p.t];
  let b=`<p>${esc(txt)}</p>`;b+=p.ch==null?arOps(p).map((o,i)=>`<button class="opt" data-a="arC" data-v="${i}"><span class="k">${LET[i]}</span><span>${esc(o.t)}</span></button>`).join(''):`<p class="sm">Você: "${esc(arOps(p)[p.ch].t)}"</p><div class="alert ${p.t==='inaug'?'ok':''}">${esc(p.r)}${p.e?`<br><b>${esc(p.e)}</b>`:''}</div>`;
  return {t:T,b,f:p.ch==null?'':`<button class="btn" data-a="popOk">Continuar</button>`}}
function vArena(){const G=S.g,A=G.arena;let b='';
  if(!A){const c=arEstC();b=`<div class="pb sm">Um estádio novo multiplica a capacidade, atrai mais público, rende camarotes e pode ter o nome vendido para uma empresa. É uma obra de mais de uma temporada, com terreno, licenças e financiamento. O primeiro passo é o estudo de viabilidade: ${mi(c)}, pronto em 4 semanas.</div><div class="pb" style="padding-top:0"><button class="btn sm" data-a="arEst" ${G.cx<c?'disabled':''}>Encomendar o estudo · ${mi(c)}</button></div>`}
  else if(A.f===0)b=`<div class="pb sm">Estudo de viabilidade em andamento: fica pronto ${esc(semTxt(A.estF))}.</div>`;
  else if(A.f===1)b=`<div class="pb sm" style="padding-bottom:0">Três caminhos. Consultar a prefeitura custa 2 horas e diz a verdade sobre a licença.</div>`+A.ts.map((t,i)=>{const T=ART[t.k];return `<div class="li"><div class="t"><b>${esc(T.n)}</b><span>${esc(T.d)} Capacidade para cerca de ${Math.round(arBase()*arCapM(t.k)/1000).toLocaleString('pt-BR')} mil · ${mi(arCusto(t.k))} · ${T.dur} semanas de obra.</span>${A.cons[i]?`<span class="refq">Prefeitura: ${esc(ARLIC[t.lic])}</span>`:''}</div><div class="row">${A.cons[i]?'':`<button class="btn sm sec" data-a="arCons" data-v="${i}">Consultar · 2 h</button>`}<button class="btn sm" data-a="arTer" data-v="${i}">Escolher</button></div></div>`}).join('');
  else if(A.f===2){const c=arCusto(A.k);b=`<div class="pb sm"><b>${esc(ART[A.k].n)}</b> · ${mi(c)} · ${ART[A.k].dur} semanas.</div>
    <div class="pb" style="padding-top:0"><div class="xs mu" style="margin-bottom:4px">Como pagar</div><div class="seg">${Object.keys(ARMET).map(k=>`<button class="${A.met===k?'on':''}" data-a="arMet" data-v="${k}">${esc(ARMET[k].n)}</button>`).join('')}</div><p class="xs mu" style="margin:6px 0 10px">${esc(ARMET[A.met].d)}</p>
    <div class="xs mu" style="margin-bottom:4px">Naming rights (nome do estádio, por 10 temporadas)</div><div class="seg"><button class="${A.nm<0?'on':''}" data-a="arNm" data-v="-1">Sem naming</button>${A.nms.map((n,i)=>`<button class="${A.nm===i?'on':''}" data-a="arNm" data-v="${i}">${esc(n.n)} · ${mi(n.v)}/mês</button>`).join('')}</div>
    <p class="xs mu" style="margin:6px 0 10px">A empresa paga 6 meses de luvas na assinatura e a mensalidade a partir da inauguração. Sem naming, o estádio leva o nome do clube.</p>
    <button class="btn ${UI.arConf?'gold':''}" data-a="arGo">${UI.arConf?'Confirmar: assinar e começar a obra':'Assinar e começar a obra'}</button></div>`}
  else if(A.f===3){const p=arProg(A),pz=G.pz.filter(z=>z.tp==='medicao');b=`<div class="pb sm"><b>${esc(A.nome)}</b> · ${esc(ART[A.k].n)}<div style="margin:8px 0">${bar(p*100)}</div>${Math.round(p*100)}% pronto · entrega prevista ${esc(semTxt(A.fim))}${A.par?' · <b class="er">obra parada</b>':''}<br><span class="xs mu">${ARMET[A.met].n}${A.custoP?` · o clube paga ${mi(A.custoP)}, já cobrado ${mi(A.med)}`:''}${pz.length?` · ${pz.length} medição(ões) na aba Prazos`:''}${A.k==='ref'?' · jogos em casa num estádio alugado até a entrega':''}</span></div>`}
  else b=`<div class="pb sm"><b>${esc(A.nome)}</b>, inaugurado em ${A.ano}: capacidade para ${capOf().toLocaleString('pt-BR')} pessoas${arenaM()?` · camarotes rendem ${mi(arenaM())}/mês`:''}${arRep()?` · repasse à construtora até ${A.bot}`:''}.</div>`;
  return `<div class="pn" style="margin-bottom:14px"><h3>Estádio novo <span>${!A?'projeto':['estudo','terreno','financiamento','em obra','inaugurado'][A.f]}</span></h3>${b}</div>`}
