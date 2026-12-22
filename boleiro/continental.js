'use strict';
/* BOLEIRO · copas continentais (formato simplificado): Copa Libertadores e Copa Sul-Americana, 32 clubes cada,
   com clubes reais (escudo genérico, só com as cores; força do jogo). Oito grupos de quatro em ida e volta,
   oitavas, quartas e semifinal em ida e volta (empate no agregado vai para os pênaltis) e final única em campo neutro.
   Vagas brasileiras (contVagas, no fim da temporada, para a seguinte):
   Libertadores: 1º ao 6º da Série A e o campeão da Copa do Brasil (se já estiver entre os seis, entra o 7º).
   Sul-Americana: os seis seguintes da Série A que não foram para a Libertadores (em geral, 7º ao 12º).
   Na primeira temporada, pela força: os 7 mais fortes da Série A na Libertadores e os 6 seguintes na Sul-Americana.
   Estado em G.lib e G.sula (mesmo formato), vagas em G.libQ e G.sulaQ, campeões em G.libH e G.sulaH.
   Ids estrangeiros: Libertadores a partir de 2000, Sul-Americana a partir de 2100 (cl() lê direto, fora do save). */
const PAISN={ARG:'Argentina',URU:'Uruguai',CHI:'Chile',COL:'Colômbia',PAR:'Paraguai',EQU:'Equador',PER:'Peru',BOL:'Bolívia',VEN:'Venezuela'};
const LIBX=[
  ['River Plate','ARG','#FFFFFF','#E30613',80,'RIV'],['Boca Juniors','ARG','#003B94','#F2C200',78,'BOC'],['Racing','ARG','#6CACE4','#FFFFFF',76,'RAC'],
  ['Estudiantes','ARG','#E30613','#FFFFFF',75,'EST'],['Vélez Sarsfield','ARG','#FFFFFF','#1D3F8F',73,'VEL'],['Talleres','ARG','#1D3F8F','#FFFFFF',73,'TAL'],
  ['Peñarol','URU','#F2C200','#111111',75,'PEN'],['Nacional','URU','#FFFFFF','#1D3F8F',75,'NAC'],
  ['Colo-Colo','CHI','#FFFFFF','#111111',73,'COL'],['Universidad de Chile','CHI','#1D3F8F','#E30613',72,'UCH'],['Universidad Católica','CHI','#FFFFFF','#1D3F8F',71,'UCA'],
  ['Atlético Nacional','COL','#0B6E4F','#FFFFFF',75,'ATN'],['Millonarios','COL','#1D3F8F','#FFFFFF',73,'MIL'],['Junior','COL','#E30613','#FFFFFF',72,'JUN'],
  ['Olimpia','PAR','#FFFFFF','#111111',73,'OLI'],['Cerro Porteño','PAR','#1D3F8F','#E30613',73,'CER'],['Libertad','PAR','#111111','#FFFFFF',72,'LIB'],
  ['LDU Quito','EQU','#FFFFFF','#1D3F8F',75,'LDU'],['Independiente del Valle','EQU','#111111','#1D3F8F',74,'IDV'],['Barcelona SC','EQU','#F2C200','#111111',72,'BSC'],
  ['Universitario','PER','#F3E5C0','#8B1E2E',71,'UNI'],['Alianza Lima','PER','#1D3F8F','#FFFFFF',70,'ALI'],['Sporting Cristal','PER','#6CACE4','#FFFFFF',70,'CRI'],
  ['Bolívar','BOL','#6CACE4','#FFFFFF',70,'BOL'],['The Strongest','BOL','#F2C200','#111111',68,'STR']];
const SULX=[
  ['Independiente','ARG','#E30613','#FFFFFF',72,'IND'],['San Lorenzo','ARG','#1D3F8F','#E30613',71,'SLO'],['Argentinos Juniors','ARG','#E30613','#FFFFFF',71,'ARJ'],
  ['Rosario Central','ARG','#1D3F8F','#F2C200',71,'ROS'],['Lanús','ARG','#7A0026','#FFFFFF',71,'LAN'],['Defensa y Justicia','ARG','#F2C200','#0B6E4F',70,'DYJ'],
  ['Defensor Sporting','URU','#5B2C83','#FFFFFF',67,'DEF'],['Danubio','URU','#FFFFFF','#111111',65,'DAN'],
  ['Palestino','CHI','#0B6E4F','#E30613',65,'PAL'],['Cobresal','CHI','#F28C00','#FFFFFF',63,'CBS'],['Huachipato','CHI','#1D3F8F','#111111',64,'HUA'],
  ['América de Cali','COL','#E30613','#FFFFFF',69,'AME'],['Deportivo Cali','COL','#0B6E4F','#FFFFFF',67,'DCA'],['Independiente Medellín','COL','#E30613','#1D3F8F',68,'DIM'],
  ['Guaraní','PAR','#F2C200','#111111',66,'GUA'],['Sportivo Luqueño','PAR','#F2C200','#1D3F8F',63,'LUQ'],['Sportivo Ameliano','PAR','#1D3F8F','#FFFFFF',62,'AML'],
  ['Emelec','EQU','#1D3F8F','#FFFFFF',67,'EME'],['Aucas','EQU','#F2C200','#E30613',65,'AUC'],['Deportivo Cuenca','EQU','#E30613','#111111',63,'CUE'],
  ['Melgar','PER','#E30613','#111111',65,'MEL'],['Cienciano','PER','#E30613','#FFFFFF',64,'CIE'],['Cusco FC','PER','#F2C200','#111111',62,'CUS'],
  ['Always Ready','BOL','#E30613','#FFFFFF',63,'ALW'],['Wilstermann','BOL','#E30613','#1D3F8F',62,'WIL'],['Caracas','VEN','#E30613','#FFFFFF',64,'CAR']];
const contMk=(X,b,dv)=>X.map((x,i)=>({id:b+i,n:x[0],sg:x[5],cid:PAISN[x[1]],pais:x[1],uf:'',c1:x[2],c2:x[3],div:dv,f:x[4],por:3,ext:1,cont:1}));
const LIBC=contMk(LIBX,2000,'LIB'),SULC=contMk(SULX,2100,'SULA');
const contCl=id=>id>=2300?UCLC[id-2300]:id>=2200?MUNC[id-2200]:id>=2100?SULC[id-2100]:LIBC[id-2000];
const CONTS={
  lib:{n:'Copa Libertadores',cur:'Libertadores',x:LIBC,nbr:7,h:'libH',q:'libQ',conq:'lib',fama:10,camp:'Campeão da América!',campT:'conquista a América'},
  sula:{n:'Copa Sul-Americana',cur:'Sul-Americana',x:SULC,nbr:6,h:'sulaH',q:'sulaQ',conq:'sula',fama:6,camp:'Campeão da Sul-Americana!',campT:'conquista a Sul-Americana'}};
const CK=['lib','sula'];
const LIB_GW=[5,8,10,13,15,18],LIB_KW=[[25,26],[28,29],[32,33],[37]],LIB_F=['Oitavas de final','Quartas de final','Semifinal','Final'];
const libN=CONTS.lib.n;
/* vagas para a próxima edição (chamada antes de o fim da temporada mexer nas divisões) */
function contVagas(){const G=S.g,L=G.lgs&&G.lgs.A;if(!L)return null;const o=classif(L),lib=o.slice(0,6),cb=G.copa&&G.copa.camp;
  if(cb!=null&&!lib.includes(cb))lib.push(cb);else lib.push(o[6]);const sula=o.filter(id=>!lib.includes(id)).slice(0,6);return {lib,sula}}
/* zona da Série A para a tabela: 'zl' Libertadores, 'zs' Sul-Americana (o campeão da Copa do Brasil desloca as vagas) */
function zonaA(k){return k<6?'zl':k<12?'zs':''}
function contNova(ck){const G=S.g,C=CONTS[ck];let br=G[C.q]&&G[C.q].length===C.nbr?G[C.q]:null;
  if(!br){const a=G.clubs.filter(c=>c.div==='A').sort((x,y)=>y.f-x.f||x.id-y.id).map(c=>c.id);br=ck==='lib'?a.slice(0,7):a.slice(7,13)}
  const X=C.x,ids=br.concat(X.map(c=>c.id)),cab=shuffle(br.slice(0,4).concat(X.slice().sort((a,b)=>b.f-a.f||a.id-b.id).slice(0,4).map(c=>c.id)));
  const rest=shuffle(ids.filter(id=>!cab.includes(id))),grp=cab.map(c=>[c]),pais=id=>id>=2000?contCl(id).pais:'BRA';
  /* sorteio: um cabeça por grupo e, quando dá, sem dois do mesmo país no grupo */
  rest.forEach(id=>{let best=null;grp.forEach(g=>{if(g.length>=4)return;const rep=g.filter(x=>pais(x)===pais(id)).length;if(!best||rep<best.rep||(rep===best.rep&&g.length<best.g.length))best={g,rep}});best.g.push(id)});
  const tab={};ids.forEach(id=>tab[id]={p:0,j:0,v:0,e:0,d:0,gp:0,gc:0});
  G[ck]={ck,ano:G.ano,ids,grp,rd:grp.map(g=>rr(g,2)),tab,r:0,ko:null,camp:null,lv:null}}
const libNova=()=>contNova('lib');
const contOrd=(B,g)=>g.slice().sort((a,b)=>{const T=B.tab,x=T[a],y=T[b];return y.p-x.p||(y.gp-y.gc)-(x.gp-x.gc)||y.gp-x.gp||a-b});
function contJogo(B,h,a,rot,neu,pops){const G=S.g,me=G.clube;
  if((h===me||a===me)&&!G.base&&temClube()){const r=meuJogo({tipo:'lib',h,a,rot,neu},pops);return [r.gh,r.ga]}
  return jogoOutro(h,a,neu)}
function contSemana(ck,pops){const G=S.g,B=G[ck],C=CONTS[ck];if(!B||B.ano!==G.ano||B.camp!=null)return;const gi=LIB_GW.indexOf(G.sem),me=G.clube;
  if(gi>=0){B.rd.forEach((R,k)=>R[gi].forEach(([h,a])=>{const [x,y]=contJogo(B,h,a,`${C.n} · grupo ${'ABCDEFGH'[k]}, ${gi+1}ª rodada`,0,pops);const A=B.tab[h],Z=B.tab[a];
      A.j++;Z.j++;A.gp+=x;A.gc+=y;Z.gp+=y;Z.gc+=x;if(x>y){A.v++;A.p+=3;Z.d++}else if(x<y){Z.v++;Z.p+=3;A.d++}else{A.e++;Z.e++;A.p++;Z.p++}}));B.r=gi+1;
    if(gi===5){const o=B.grp.map(g=>contOrd(B,g)),pr=[];for(let k=0;k<8;k+=2){pr.push([o[k][0],o[k+1][1]],[o[k+1][0],o[k][1]])}
      /* no mata-mata, o primeiro do grupo decide em casa */
      B.ko={f:0,ties:pr.map(([s,t])=>({h:t,a:s,g1:null,g2:null,w:null,pen:0})),hist:[]};
      if(B.ids.includes(me)&&!G.base){const ok=B.ko.ties.some(t=>t.h===me||t.a===me);B.lv=ok?'oitavas':'grupos';
        notic(ok?7:6,ok?`${meu().n} avança às oitavas da ${C.n}`:`${meu().n} cai na fase de grupos da ${C.n}`,ok?'O mata-mata começa no segundo semestre.':'Fim da campanha continental nesta temporada.')}}
    return}
  const K=B.ko;if(!K)return;const w=LIB_KW[K.f];if(!w||!w.includes(G.sem))return;const fin=K.f===3,ida=!fin&&G.sem===w[0];
  K.ties.forEach(t=>{if(fin){const [x,y]=contJogo(B,t.h,t.a,`${C.n} · Final (campo neutro)`,1,pops);t.g1=[x,y];if(x!==y)t.w=x>y?t.h:t.a;else{t.pen=1;t.w=libPen(t.h,t.a,pops)}return}
    if(ida){t.g1=contJogo(B,t.h,t.a,`${C.n} · ${LIB_F[K.f]}, ida`,0,pops);return}
    const [x,y]=contJogo(B,t.a,t.h,`${C.n} · ${LIB_F[K.f]}, volta`,0,pops);t.g2=[x,y];const ah=t.g1[0]+y,aa=t.g1[1]+x;
    if(ah!==aa)t.w=ah>aa?t.h:t.a;else{t.pen=1;t.w=libPen(t.a,t.h,pops)}});
  if(!fin&&ida)return;
  K.hist.push({f:K.f,ties:K.ties.map(t=>Object.assign({},t))});const nx=K.ties.map(t=>t.w);
  if(B.ids.includes(me)&&!G.base){const eu=K.ties.find(t=>t.h===me||t.a===me);if(eu)B.lv=eu.w===me?(fin?'campeão':LIB_F[K.f+1].toLowerCase()):(fin?'vice':LIB_F[K.f].toLowerCase())}
  if(fin){B.camp=nx[0];contFim(ck,B);return}
  K.f++;const nt=[];for(let i=0;i<nx.length;i+=2){let h=nx[i],a=nx[i+1];if(K.f<3&&fOf(h)>fOf(a))[h,a]=[a,h];nt.push({h,a,g1:null,g2:null,w:null,pen:0})}K.ties=nt}
/* pênaltis no agregado */
function libPen(h,a,pops){const G=S.g,me=G.clube,w=chance(.5+(fOf(h)-fOf(a))*.01)?h:a;
  if((h===me||a===me)&&!G.base)pops.push({k:'info',t:w===me?'Classificado nos pênaltis!':'Eliminado nos pênaltis',txt:`O agregado terminou empatado contra o ${cl(h===me?a:h).n} e a vaga foi decidida nas cobranças. ${w===me?'A torcida invade o gramado na comemoração.':'Silêncio no vestiário.'}`});return w}
function contFim(ck,B){const G=S.g,P=S.p,C=CONTS[ck],me=G.clube,c=cl(B.camp),eu=B.ids.includes(me)&&!G.base;G[C.h]=G[C.h]||[];G[C.h].push({ano:B.ano,id:B.camp,camp:c.n,lv:eu?B.lv:'',cl:eu?meu().n:''});
  if(B.camp===me&&!G.base){const tt=`${C.n} ${B.ano}`;G.tits.push(tt);passAt().tit.push(tt);G.temp.titB=(G.temp.titB||[]).concat(tt);conq('tit1');conq(C.conq);
    bump('fama',C.fama*famaW('A'));bump('tor',C.fama+2);bump('moral',10);notic(10,`${meu().n} é campeão da ${C.n}!`,`${P.cam} ${C.campT}.`);
    G.pop.push({k:'info',t:C.camp,txt:`O ${meu().n} vence a final e levanta a ${C.n}. Seu nome entra na história do clube.`,e:'Título continental · fama, torcida e moral em alta.'})}
  else notic(eu?6:4,`${c.n} conquista a ${C.n}`,eu&&B.lv==='vice'?`O ${meu().n} fica com o vice.`:'Título continental.')}
/* próximo jogo meu nas copas continentais (lê o estado salvo; sem sorteio) */
function contProx(ck){const G=S.g,B=G[ck],me=G.clube,C=CONTS[ck];if(!B||B.ano!==G.ano||B.camp!=null||!B.ids.includes(me)||G.base)return null;
  if(B.r<6){const k=B.grp.findIndex(g=>g.includes(me)),m=B.rd[k][B.r].find(x=>x[0]===me||x[1]===me);return {rot:`${C.n} · grupo ${'ABCDEFGH'[k]}, ${B.r+1}ª rodada`,sem:LIB_GW[B.r],adv:m[0]===me?m[1]:m[0],casa:m[0]===me}}
  const K=B.ko;if(!K)return null;const t=K.ties.find(x=>x.h===me||x.a===me);if(!t)return null;const w=LIB_KW[K.f],fin=K.f===3,volta=!fin&&t.g1!=null;
  return {rot:`${C.n} · ${LIB_F[K.f]}${fin?' (campo neutro)':volta?', volta':', ida'}`,sem:volta?w[1]:w[0],adv:t.h===me?t.a:t.h,casa:fin?null:volta?t.a===me:t.h===me}}
const libProx=()=>contProx('lib')||contProx('sula');
function vCont(ck){const G=S.g,B=G[ck],me=G.clube,C=CONTS[ck];if(!B)return '';
  let h=`<div class="pn"><h3>${C.n} ${B.ano} <span>32 clubes · grupos de 4 e mata-mata em ida e volta, final única (formato simplificado)${B.camp!=null?' · campeão: '+esc(cl(B.camp).n):''}</span></h3>`;
  h+=`<div class="pb sm mu">${ck==='lib'?'Vagas do Brasil: 1º ao 6º da Série A e o campeão da Copa do Brasil (se ele já estiver entre os seis, entra o 7º).':'Vagas do Brasil: os seis seguintes da Série A que não foram para a Libertadores (em geral, 7º ao 12º).'} Classificação da temporada anterior; na primeira, pela força do elenco.</div>`;
  const tr=t=>`<div class="tie ${t.h===me||t.a===me?'me':''}"><span class="r ${t.w===t.h?'b':''}">${esc(cl(t.h).n)}</span><span class="sc">${t.g1?t.g1[0]+'–'+t.g1[1]:'–'}${t.g2?', '+t.g2[1]+'–'+t.g2[0]+` <i class="agr">(agr. ${t.g1[0]+t.g2[1]}–${t.g1[1]+t.g2[0]}${t.pen?', pên.':''})</i>`:t.pen?' (pên.)':''}</span><span class="${t.w===t.a?'b':''}">${esc(cl(t.a).n)}</span></div>`;
  if(B.ko){if(B.camp==null)h+=`<div class="sub2">${LIB_F[B.ko.f]}</div><div class="ties">${B.ko.ties.map(tr).join('')}</div>`;
    h+=B.ko.hist.slice().reverse().filter(r=>B.camp!=null||r.f!==B.ko.f).map(r=>`<div class="sub2">${LIB_F[r.f]}</div><div class="ties">${r.ties.map(tr).join('')}</div>`).join('')}
  h+=`<div class="tcg">${B.grp.map((g,k)=>`<div><div class="sub2">Grupo ${'ABCDEFGH'[k]}</div>${tabRows(B,contOrd(B,g),B.r>=6?2:0,0)}</div>`).join('')}</div>`;
  const H=G[C.h];if(H&&H.length)h+=`<div class="sub2">Campeões</div><div class="pb sm">${H.slice().reverse().map(x=>`${x.ano}: <b>${esc(x.camp)}</b>${x.cl?` · ${esc(x.cl)}: ${esc(x.lv)}`:''}`).join('<br>')}</div>`;
  return h+'</div>'}
const vLib=()=>vCont('lib');
/* para onde vai cada um no fim da temporada (Painel) */
function contVagaTxt(){const G=S.g,me=G.clube;if(G.base||!temClube()||compDe(me)!=='A')return '';const L=G.lgs.A,o=classif(L),p=o.indexOf(me)+1;if(!p||L.r<1)return '';
  return p<=6?`${p}º na Série A: hoje, vaga na Libertadores do ano que vem.`:p<=12?`${p}º na Série A: hoje, vaga na Sul-Americana do ano que vem.`:p>=17?`${p}º na Série A: zona de rebaixamento.`:`${p}º na Série A: fora das copas continentais por enquanto (Sul-Americana vai até o 12º).`}
(function(){
  const sc=startCarreira;startCarreira=function(){const r=sc.apply(this,arguments);CK.forEach(contNova);return r};
  const ft=fimTemporada;fimTemporada=function(){const G=S.g,q=contVagas();if(q){G.libQ=q.lib;G.sulaQ=q.sula}
    const me=G.clube,Bs=CK.map(k=>G[k]);const r=ft.apply(this,arguments);
    Bs.forEach((B,i)=>{if(B&&B.ids.includes(me)&&B.lv&&G.hist.length){const h=G.hist[G.hist.length-1];if(h&&h.ano===B.ano)h[CK[i]]=B.lv==='campeão'?'Campeão':B.lv==='vice'?'Vice':B.lv==='grupos'?'Fase de grupos':B.lv[0].toUpperCase()+B.lv.slice(1)}});
    if(q&&!G.base&&temClube()&&G.clube===me){if(q.lib.includes(me))notic(8,`${meu().n} garante vaga na ${libN}`,'O clube volta a jogar contra os gigantes do continente.');else if(q.sula.includes(me))notic(7,`${meu().n} garante vaga na Copa Sul-Americana`,'Ano que vem tem viagem pelo continente.')}return r};
  const nt=novaTemporada;novaTemporada=function(){const r=nt.apply(this,arguments);CK.forEach(contNova);return r};
  const ls=ligasSemana;ligasSemana=function(pops){const r=ls.apply(this,arguments);CK.forEach(k=>contSemana(k,pops));return r}})();
