/* ---------- Tamanho da torcida (estimativa do jogo, não pesquisa real) ----------
   G.torc = torcedores; G.torcH = [{ano, t, g (variação), m (motivos)}] por temporada.
   O porte do clube (porMeu, em motor.js) sai do tamanho da torcida (TORL): torcida maior → mais público,
   sócios, TV e patrocínio. A capacidade do estádio continua no porte original (meu().por) até obra ou estádio novo.
   Cresce no fim da temporada com títulos, acessos, ídolos e estádio novo; cai com rebaixamento.
   Todo mês varia um pouco com o humor da torcida (G.ind.tor). Saves antigos: torcIni refaz a conta pelas temporadas já jogadas. */
const TORB=[8e4,3e5,1e6,3.5e6,1.2e7];
const torcTxt=t=>t>=1e6?(t/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1})+(t>=2e6?' milhões':' milhão'):Math.round(t/1e3).toLocaleString('pt-BR')+' mil';
const torcC=v=>!v?'0':v>=1e6?(v/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi':Math.round(v/1e3)+' mil';
/* variação de uma temporada e os motivos */
function torcVar(r,p){const G=S.g,m=[];let g=0;const add=(v,t)=>{g+=v;m.push(t)};
  if(r.campeao)add(r.div==='A'?.09:.03,r.div==='A'?'título brasileiro':'título da '+DIVS[r.div].n);
  if(r.subiu)add(.035,'acesso');if(r.caiu)add(-.05,'rebaixamento');
  if(r.copaCamp===G.clube)add(.035,'Copa do Brasil');if(r.contCamp)add(.06,CONT[r.contCamp]?CONT[r.contCamp].n:'título continental');if(r.mund)add(.05,'Mundial');
  if(r.div==='A'&&!r.campeao&&r.pos<=4)add(.01,'G4 na Série A');
  const id=(G.idolos||[]).filter(i=>i.ano===r.ano).length;if(id)add(.005*id,id>1?id+' ídolos novos':'ídolo novo');
  if(G.arena&&G.arena.f===4&&G.arena.ano===r.ano)add(.025,'estádio novo');
  if(r.cla&&r.cla.j){if(r.cla.v===r.cla.j)add(.01,'ganhou todos os clássicos');else if(!r.cla.v&&r.cla.d)add(-.01,'nenhum clássico vencido')}
  if(!m.length)add(-.004,'temporada sem conquistas');
  if(g>0)g*=p<=2?1.6:p===3?1.25:p===4?1:.7;return {g,m}}
function torcIni(){const G=S.g;if(!G||G.torc||!G.clubs)return;const p0=meu().por||2,lo=p0>1?TORL[p0-2]:3e4,hi=p0<5?TORL[p0-1]*.95:3e7;
  let t=clamp(Math.round(TORB[p0-1]*(.85+.3*(hashS(meu().n)%100)/100)/1e3)*1e3,lo,hi);const H=[{ano:(G.hist[0]?G.hist[0].ano:G.ano),t,g:0,m:['início'],ini:1}];
  (G.hist||[]).forEach(r=>{const v=torcVar(r,porteDe(t));t=Math.round(t*(1+v.g)/1e3)*1e3;H.push({ano:r.ano,t,g:v.g,m:v.m})});G.torc=t;G.torcH=H}
{const _sm=startMandato;window.startMandato=function(){_sm();legVolta();torcIni()}}
/* voltar a um clube que você deixou: torcida, estádio, obras, base, sócios e o caixa que sobrou são dele */
function legVolta(){const G=S.g,c=meu(),L=c&&c.leg;if(!L)return;delete c.leg;
  if(L.torc){G.torc=L.torc;G.torcH=[{ano:G.ano,t:L.torc,g:0,m:['legado'],ini:1}]}
  if(L.arena){const A=L.arena;if(A.pr>G.ano)fut(Math.max(1,(A.pr-G.ano)*40-G.sem),'legArena',{});else G.arena=A;if(A.pr>G.ano)G.arenaLeg=A}
  G.obras=Object.assign({},G.obras,L.obras||{});G.baseLvl=Math.max(G.baseLvl||0,L.base||0);G.soc=Math.max(G.soc,Math.round((L.soc||0)*.9));
  if(L.cx>0){G.cx+=L.cx;if(G.st)G.st.rec+=L.cx}
  msg('Conselho Deliberativo',`De volta ao ${c.n}: o clube guarda o que você deixou${L.cx>0?', inclusive '+mi(L.cx)+' em caixa':''}${L.arena?' e o '+L.arena.nome:''}.`)}
FUT.legArena=()=>{const G=S.g;if(G.arenaLeg){G.arena=G.arenaLeg;delete G.arenaLeg}return {t:'Estádio pronto',txt:`O ${G.arena?G.arena.nome:'estádio novo'} ficou pronto.`}};
/* todo mês: o humor da torcida mexe um pouco no tamanho */
{const _im=inicioMes;window.inicioMes=function(){_im();const G=S.g;torcIni();if(G.torc)G.torc=Math.round(G.torc*(1+(G.ind.tor-50)/50*.0015))}}
/* fim da temporada: a pesquisa anual */
{const _ft=fimTemporada;window.fimTemporada=function(){_ft();const G=S.g,r=G.tempRes;if(!r||S.phase!=='temp')return;if(!G.torc){torcIni();return}
  const p0=porMeu(),v=torcVar(r,p0),t0=G.torc;G.torc=Math.round(t0*(1+v.g)/1e3)*1e3;const p1=porMeu(),pc=Math.round(v.g*1000)/10;
  (G.torcH=G.torcH||[]).push({ano:r.ano,t:G.torc,g:v.g,m:v.m});r.torc=G.torc;r.torcG=v.g;
  notic(pc>=3?8:4,`Pesquisa: torcida do ${meu().n} ${pc>=0?'cresce':'encolhe'} ${Math.abs(pc).toLocaleString('pt-BR')}% e chega a ${torcTxt(G.torc)}`,'Arquibancada');
  if(p1!==p0){const sobe=p1>p0;fato(`A torcida ${sobe?'cresceu':'encolheu'}: o clube agora tem torcida ${PORTE[p1-1]}.`);notic(9,`${meu().n} agora tem torcida ${PORTE[p1-1]}`,'Arquibancada');
    msg('Departamento de marketing',sobe?`A pesquisa anual mostra ${torcTxt(G.torc)} de torcedores: passamos a ter torcida ${PORTE[p1-1]}. Mais público, mais sócios, cota de TV e patrocínios melhores. O estádio, porém, continua do mesmo tamanho.`:`A torcida encolheu para ${torcTxt(G.torc)}: voltamos a ter torcida ${PORTE[p1-1]}. Público, sócios e patrocínios caem junto.`)}}}

/* aba Clube: linha da torcida */
function torcLinha(){const G=S.g;if(!G.torc)return 'torcida '+PORTE[porMeu()-1];const H=G.torcH||[],u=H.length>1?H[H.length-1]:null;
  return `torcida ${PORTE[porMeu()-1]}: ${torcTxt(G.torc)} de torcedores${u&&!u.ini?` (${u.g>=0?'+':'−'}${Math.abs(Math.round(u.g*1000)/10).toLocaleString('pt-BR')}% em ${u.ano})`:''}, estimativa do jogo`}
/* aba Análise */
function vTorcGr(pts,cht){const G=S.g;if(!G.torc)return '';const H=G.torcH||[],p=porMeu(),nx=p<5?TORL[p-1]:null;
  const sub=`hoje ${torcTxt(G.torc)} · torcida ${PORTE[p-1]}${nx?` · ${PORTE[p]} a partir de ${torcTxt(nx)}`:''}`;
  const tp=pts.filter(x=>x.tc);
  const s=[{n:'Torcedores',c:CC[0],v:x=>x.tc||null,f:torcTxt,fs:torcC}];
  const body=tp.length>=2?grLinha(pts,s,{zero:1,fy:torcC,lab:false,aria:'Torcedores por semana'}):`<div class="empty">A linha semanal começa a ser desenhada a partir de agora. A tabela abaixo traz a pesquisa de cada temporada.</div>`;
  const bars=H.length>=2?grBarras(H.filter(h=>!h.ini).slice(-12).map(h=>({l:String(h.ano).slice(2),t:`${h.ano} · ${h.m.join(', ')}`,vals:[Math.round(h.g*1000)/10]})),[{n:'Variação na temporada (%)',c:CC[0]}],{fy:v=>v+'%',ft:v=>(v>0?'+':'')+v.toLocaleString('pt-BR')+'%',aria:'Variação da torcida por temporada'}):'';
  return cht('Torcida',sub,body+(bars?`<div class="xs mu" style="margin:10px 0 4px">Variação em cada temporada (%)</div>${bars}`:''),'',tabView(['Temporada','Torcedores','Variação','Por quê'],H.slice().reverse().map(h=>[h.ini?h.ano+' (início)':h.ano,torcTxt(h.t),h.ini?'—':(h.g>=0?'+':'−')+Math.abs(Math.round(h.g*1000)/10).toLocaleString('pt-BR')+'%',h.m.join(', ')])))}
