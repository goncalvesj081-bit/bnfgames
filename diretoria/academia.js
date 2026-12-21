/* Categorias de base: os garotos ficam em G.bas, fora do elenco profissional, até o presidente subir.
   Cada garoto: id, n, pos, ida (15 a 19), ovr, xf (força com casas decimais), pot (teto escondido), o0 (força no início da
   temporada), obs (observado: faixa mais estreita), pr (já avisado que está pronto).
   Turma nova a cada temporada (basTurma), evolução a cada 4 semanas (basEvolui), aos 20 anos sobe ou é dispensado (basIdade),
   torneio sub-20 na semana basTorSem() (G.basTor). Carregado depois do vida.js. */
const BAS_MAX=18,BAS_IDA=20;
const basL=()=>S.g.bas||(S.g.bas=[]);
const basCat=j=>j.ida<=16?'Sub-17':'Sub-20';
const basMed=()=>{const t=S.g.ele.map(j=>j.ovr).sort((a,b)=>b-a).slice(0,16);return t.length?avg(t):nivelDiv()};
const basPronto=j=>j.ovr>=basMed()-6;
const basJoia=j=>{const f=potFaixa(j);return !!f&&f[0]>=basMed()+3};
function basCoord(){const G=S.g;if(!G.basC)G.basC=nomeP();return G.basC}
/* garoto novo: o teto vem do nível da divisão e da estrutura da base; a força de hoje fica bem abaixo dele */
function basNovo(ida,pos,bonus){const G=S.g,lv=G.baseLvl||0,j=mkJog(40,ida,pos||pick(POSL),true);
  j.pot=Math.round(clamp(nivelDiv()+R(-10,8)+lv*2.5+(bonus||0)+(chance(.08+.03*lv)?RI(5,10):0),45,92));
  j.ovr=Math.round(clamp(j.pot-(23-ida)*R(2.2,3.4)-R(0,4),35,j.pot));j.xf=j.ovr;j.o0=j.ovr;j.ev=[[G.ano,j.ovr]];j.sal=Math.max(2000,Math.round(salOf(j.ovr)*.12/1000)*1000);return j}
/* entra na base (turma, peneira, olheiro): se a base estiver cheia, sai o de menor teto provável */
function basEntra(j){const G=S.g,L=basL();if(j.ida>19)j.ida=19;if(j.xf==null)j.xf=j.ovr;if(j.o0==null)j.o0=j.ovr;j.sal=Math.max(2000,Math.round(salOf(j.ovr)*.12/1000)*1000);L.push(j);
  if(L.length>BAS_MAX){const w=L.slice().sort((a,b)=>potSort(a)-potSort(b))[0];if(w!==j){G.bas=L.filter(x=>x!==w);dia(`${w.n} foi dispensado da base para abrir vaga.`)}}}
function basTurma(n){const G=S.g,lv=G.baseLvl||0,k=n||3+lv,ns=[];for(let i=0;i<k;i++){const j=basNovo(RI(15,16));basEntra(j);ns.push(`${j.n} (${j.pos})`)}
  msg(`${basCoord()} · coordenador da base`,`Chegou a turma nova da base: ${ns.join(', ')}. Estão na aba Elenco, parte Base.`);return k}
function basIni(){const G=S.g;if(!G||G.bas)return;G.bas=[];const lv=G.baseLvl||0;for(let i=0;i<5+lv;i++)basEntra(basNovo(RI(15,19)));basCoord()}
/* evolução: um passo a cada 4 semanas, mais rápido com a base melhor e com o técnico formador */
function basEvolui(){const G=S.g,lv=G.baseLvl||0,fx=1+lv*.18+(typeof estT==='function'&&estT()===ESTT.base?.25:0)+((G.obras||{}).base||0)*.08,me=basMed(),pr=[];
  basL().forEach(j=>{const gap=Math.max(0,j.pot-j.xf);j.xf=Math.min(j.pot,j.xf+gap*R(.025,.055)*fx+R(-.3,.5));j.ovr=Math.round(j.xf);
    if(!j.pr&&j.ovr>=me-6){j.pr=1;pr.push(j)}});
  pr.forEach(j=>msg(`${basCoord()} · coordenador da base`,`${j.n} (${j.pos}, ${j.ida} anos, força ${j.ovr}) está pronto para subir ao profissional. A decisão é sua.`))}
/* subir ao profissional: primeiro contrato de três temporadas */
function basSobe(id,auto){const G=S.g,j=basL().find(x=>x.id===id);if(!j)return;G.bas=basL().filter(x=>x!==j);
  Object.assign(j,{base:true,cria:1,les:false,venda:false,fim:G.ano+3,sal:Math.max(4000,Math.round(salOf(j.ovr)*.5/1000)*1000)});delete j.xf;delete j.o0;delete j.pr;
  if(j.ida>23)delete j.pot;G.ele.push(j);evMarca(j,G.ano);dia(`${j.n} subiu da base para o profissional.`);
  if(!auto){notic(4,`${j.n}, da base, sobe ao profissional`,`${j.pos}, ${j.ida} anos`);ef({ves:1});snd('ok');toast(`${j.n} subiu ao profissional.`)}return j}
function basDispensa(id){const G=S.g,j=basL().find(x=>x.id===id);if(!j)return;G.bas=basL().filter(x=>x!==j);dia(`${j.n} foi dispensado da base.`);toast(`${j.n} dispensado.`)}
function basObserva(id){const G=S.g,j=basL().find(x=>x.id===id);if(!j||j.obs)return;if(G.h<1){toast('Sem horas nesta semana.');return}G.h--;j.obs=1;snd();const f=potFaixa(j);toast(f?`${j.n}: potencial provável ${f[0]}–${f[1]}.`:'Observado.')}
/* aos 20 anos acaba a base: quem tem nível sobe, o resto é dispensado */
function basIdade(){const G=S.g,me=basMed(),s=[],d=[];basL().slice().forEach(j=>{j.ida++;if(j.ida>=BAS_IDA){if(j.ovr>=me-10){basSobe(j.id,1);s.push(j.n)}else{G.bas=basL().filter(x=>x!==j);d.push(j.n)}}});
  if(s.length||d.length)msg(`${basCoord()} · coordenador da base`,`Fim da idade de base.${s.length?` Subiram ao profissional: ${s.join(', ')}.`:''}${d.length?` Foram dispensados: ${d.join(', ')}.`:''}`)}
/* torneio sub-20 da temporada */
const basTorSem=()=>Math.round(SEMT()*.55);
const BTF=['fase de grupos','oitavas','quartas','semifinal','vice','campeão'];
function basTorneio(){const G=S.g,L=basL();if(!L.length){G.basTor={ano:G.ano,lv:-1};return}
  const top=L.map(j=>j.ovr).sort((a,b)=>b-a).slice(0,11),f=avg(top)+((G.obras||{}).base||0)+(G.baseLvl||0),alvo=nivelDiv()-14;
  let lv=0;for(let i=1;i<=5;i++){if(chance(clamp(.55+(f-alvo)*.035,.15,.9)))lv=i;else break}
  const art=L.slice().sort((a,b)=>b.ovr-a.ovr||String(a.id).localeCompare(String(b.id)))[hashS(G.ano+'bt')%Math.min(3,L.length)];
  G.basTor={ano:G.ano,lv,art:art.n};if(lv>=3&&art){art.xf=Math.min(art.pot,art.xf+1.5);art.ovr=Math.round(art.xf)}
  if(lv===5){notic(6,`Sub-20 do ${meu().n} é campeão nacional`,`${art.n} foi o destaque`);ef({tor:3,ves:1});(G.basTit=G.basTit||[]).push(G.ano)}
  else if(lv>=3)notic(3,`Sub-20 do ${meu().n} chega à ${BTF[lv]==='vice'?'final':BTF[lv]}`,`Destaque: ${art.n}`);
  msg(`${basCoord()} · coordenador da base`,`Torneio Nacional Sub-20: ${lv===5?'fomos campeões!':lv===4?'perdemos a final.':'paramos na '+BTF[lv]+'.'} O destaque foi ${art.n}.`)}
/* elenco abaixo do mínimo: primeiro sobem os garotos da base (os mais prontos, na posição mais carente) */
{const _ec=elencoCompleta;elencoCompleta=function(){const G=S.g;if(!G||!G.ele)return 0;const ns=[];
  while(G.ele.length<ELE_MIN&&basL().length){const cp=carRank()[0],L=basL().slice().sort((a,b)=>(b.pos===cp)-(a.pos===cp)||b.ovr-a.ovr);const j=basSobe(L[0].id,1);ns.push(`${j.n} (${j.pos})`)}
  if(ns.length)msg(`${basCoord()} · coordenador da base`,`O elenco estava curto demais. Subimos ${ns.length} garoto${ns.length>1?'s':''} da base: ${ns.join(', ')}.`);
  return ns.length+_ec.apply(this,arguments)}}
/* ganchos */
{const _sm=startMandato;startMandato=function(){const r=_sm.apply(this,arguments);basIni();return r}}
{const _pl=postLoad;postLoad=function(){const r=_pl.apply(this,arguments);if(S&&S.g&&S.g.ele&&S.g.clubs)basIni();return r}}
{const _e=endWeek;endWeek=function(){const G=S.g;if(S.phase!=='car'||!G)return _e.apply(this,arguments);_e.apply(this,arguments);const H=S.g;if(!H||H!==G||!G.bas)return;
  if(G.sem%4===0)basEvolui();if(G.sem===basTorSem()&&(!G.basTor||G.basTor.ano!==G.ano))basTorneio()}}
{const _ft=fimTemporada;window.fimTemporada=function(){_ft.apply(this,arguments);const G=S.g;if(!G||!G.bas)return;basIdade()}}
{const _nt=novaTemporada;window.novaTemporada=function(){const G=S.g;if(G&&G.bas){basL().forEach(j=>{j.o0=j.ovr;evMarca(j,G.ano+1)});_nt.apply(this,arguments);if(S.g===G)basTurma()}else _nt.apply(this,arguments)}}
/* eventos */
const basAlvo=()=>{const L=basL().filter(j=>j.pot);return L.sort((a,b)=>b.pot-a.pot||String(a.id).localeCompare(String(b.id)))[0]};
const basAV=()=>{const j=basAlvo(),G=S.g;if(j&&G.basAN!==j.n+G.ano){G.basAN=j.n+G.ano;G.basAVv=Math.round(valOf(Math.round((j.ovr+j.pot)/2),j.ida)*1.1/1e5)*1e5}return G.basAVv||0};
/* texto dos eventos: guarda o garoto da vez, para o texto continuar certo depois que ele sobe ou sai */
const basAT=()=>{const j=basAlvo(),G=S.g;if(j)G.basAT={n:j.n,pos:j.pos,ida:j.ida};return G.basAT||{n:'o garoto',pos:'',ida:''}};
const basPJ=()=>basL().filter(x=>x.ida>=17).sort((a,b)=>b.ovr-a.ovr||String(a.id).localeCompare(String(b.id)))[0];
const basPN=()=>{const j=basPJ(),G=S.g;if(j)G.basPN=j.n;return G.basPN||'o garoto'};
EVT.push(
  {id:'bs_prop',cond:G=>{const j=basAlvo();return !!j&&j.ida>=16&&j.pot>=basMed()+3},t:()=>`Proposta pela joia da base`,
    txt:()=>{const j=basAT();return `Um clube europeu quer levar ${j.n} (${j.pos}, ${j.ida} anos), da base, por ${mi(basAV())}. O empresário dele diz que, sem contrato profissional, o garoto pode sair de graça daqui a pouco.`},o:[
    {t:'Vender agora',run:G=>{const j=basAlvo(),v=basAV();if(!j)return {txt:'O garoto já não estava na base.'};G.bas=basL().filter(x=>x!==j);G.cx+=v;G.st.rec+=v;G.st.vendas+=v;G.st.mov.push([G.abs,v]);G.st.vendCria=1;dia(`${j.n} vendido da base por ${mi(v)}.`);return {txt:`${j.n} foi embora. O dinheiro entrou, e a torcida reclamou nas redes.`,e:ef({tor:-2,ves:-1})}},r:''},
    {t:'Subir ao profissional e dar o primeiro contrato',run:G=>{const j=basAlvo();if(!j)return {txt:'O garoto já não estava na base.'};basSobe(j.id,1);j.sal=Math.round(j.sal*1.4/1000)*1000;return {txt:`${j.n} assinou o primeiro contrato profissional, com salário de gente grande para a idade.`,e:ef({tor:2,ves:1})}},r:''},
    {t:'Recusar e mantê-lo na base',run:G=>{const j=basAlvo();if(!j)return {txt:'O garoto ficou.'};if(chance(.25)){G.bas=basL().filter(x=>x!==j);dia(`${j.n} saiu da base sem contrato.`);return {txt:`O empresário cumpriu a ameaça: ${j.n} foi embora sem deixar um centavo.`,e:ef({tor:-3})}}return {txt:'O garoto ficou. "Quero jogar aqui primeiro", disse ele.',e:ef({ves:1})}},r:''}]},
  {id:'bs_alim',cond:G=>basL().length>=6,t:'Alojamento da base',txt:()=>`${basCoord()}, coordenador da base, pede reforma no alojamento: os garotos dormem em beliches velhos e a comida é pouca.`,o:[
    {t:'Reformar e contratar nutricionista',run:G=>{const v=Math.max(30000,Math.round(recM()*.02/1e4)*1e4);G.cx-=v;G.st.desp+=v;G.st.mov.push([G.abs,-v]);basL().forEach(j=>{j.xf=Math.min(j.pot,j.xf+.8);j.ovr=Math.round(j.xf)});return {txt:`Obra feita (${mi(v)}). Os garotos ganharam peso e rendimento.`,e:ef({ves:1})}},r:''},
    {t:'Só o básico: colchões e comida',run:G=>{const v=Math.max(10000,Math.round(recM()*.006/1e4)*1e4);G.cx-=v;G.st.desp+=v;G.st.mov.push([G.abs,-v]);return {txt:`Gasto pequeno (${mi(v)}). Resolveu o mais urgente.`}},r:''},
    {t:'Agora não',ef:{ves:-1},r:'O coordenador saiu calado da sala.'}]},
  {id:'bs_pai',cond:G=>basL().some(j=>j.ida>=17),t:()=>`O pai de ${basPN()}`,
    txt:()=>`O pai de ${basPN()} pediu uma reunião: quer saber quando o filho vai ter chance no profissional, senão vai procurar outro clube.`,o:[
    {t:'Prometer que ele treina com o profissional',ef:{ves:1},r:'O pai saiu satisfeito. O garoto passou a treinar com o grupo principal.'},
    {t:'Dizer que a base decide no tempo dela',ef:{ves:0},r:'"Entendi", disse o pai, sem cara de quem entendeu.'},
    {t:'Subir o garoto agora',run:G=>{const j=basPJ();if(!j)return {txt:'O garoto já não estava na base.'};basSobe(j.id,1);return {txt:`${j.n} subiu ao profissional.`,e:ef({ves:1})}},r:''}]}
);
/* tela: Elenco, parte Base */
function vBase(){const G=S.g,L=basL().slice().sort((a,b)=>b.ida-a.ida||b.ovr-a.ovr||String(a.id).localeCompare(String(b.id))),lv=G.baseLvl||0,T=G.basTor;
  const row=j=>{const pt=potTxt(j),d=j.ovr-(j.o0==null?j.ovr:j.o0),cf=UI.basDc===j.id;
    return `<div class="li bas"><div class="t"><b>${esc(j.n)}</b><span>${basPronto(j)?bd('pronto','ok')+' ':''}${basJoia(j)?bd('joia','go')+' ':''}${j.ida>=BAS_IDA-1?bd('último ano','wa')+' ':''}${j.pos} · ${j.ida} anos · força <strong>${j.ovr}</strong>${d?` <span style="color:var(${d>0?'--ok':'--er'})">(${d>0?'+':''}${d} na temporada)</span>`:''} · potencial ${pt||'—'}${j.obs?' (observado)':''}</span></div>
      <div class="row"><button class="btn sm" data-a="basSub" data-v="${j.id}">Subir</button>${j.obs?'':`<button class="btn sm sec" data-a="basObs" data-v="${j.id}">Observar · 1 h</button>`}<button class="btn sm sec" data-a="basDisp" data-v="${j.id}">${cf?'Confirmar':'Dispensar'}</button></div></div>`};
  const sub=L.filter(j=>j.ida>=17),s17=L.filter(j=>j.ida<=16);
  let h=`<div class="pn" style="margin-bottom:14px"><h3>Categorias de base <span>${L.length} garotos · estrutura nível ${lv} · coordenador ${esc(basCoord())}</span></h3>
  <div class="pb xs mu">Os garotos evoluem a cada mês em direção ao potencial (mais rápido com a base melhor e com técnico formador). Subir dá o primeiro contrato profissional, de três temporadas. Aos ${BAS_IDA} anos acaba a base: quem tem nível sobe sozinho, o resto é dispensado. Uma turma nova chega a cada temporada.${T&&T.ano===G.ano&&T.lv>=0?`<br>Torneio Nacional Sub-20 de ${T.ano}: <b>${BTF[T.lv]}</b> · destaque ${esc(T.art)}.`:` Torneio Nacional Sub-20 na semana ${basTorSem()}.`}${(G.basTit||[]).length?` Títulos sub-20: ${G.basTit.join(', ')}.`:''}</div>`;
  if(sub.length)h+=`<h3>Sub-20</h3>${sub.map(row).join('')}`;
  if(s17.length)h+=`<h3>Sub-17</h3>${s17.map(row).join('')}`;
  if(!L.length)h+=`<div class="pb mu">A base está vazia. A turma nova chega no início da próxima temporada; a peneira e o olheiro da agenda também trazem garotos.</div>`;
  return h+`</div>`}
