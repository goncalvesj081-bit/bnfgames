'use strict';
/* BOLEIRO · Copa Libertadores (formato simplificado): 32 clubes reais, 7 brasileiros e 25 de outros países
   da América do Sul (escudo genérico, só com as cores; força do jogo). Oito grupos de quatro em ida e volta,
   oitavas, quartas e semifinal em ida e volta (empate no agregado vai para os pênaltis) e final única em campo
   neutro. Brasileiros: os seis primeiros da Série A e o campeão da Copa do Brasil da temporada anterior (se já
   estiver entre os seis, entra o sétimo); na primeira temporada, os sete mais fortes da Série A.
   Estado em G.lib (temporada atual), vagas em G.libQ e histórico em G.libH. Ids estrangeiros a partir de 2000. */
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
const PAISN={ARG:'Argentina',URU:'Uruguai',CHI:'Chile',COL:'Colômbia',PAR:'Paraguai',EQU:'Equador',PER:'Peru',BOL:'Bolívia'};
const LIBC=LIBX.map((x,i)=>({id:2000+i,n:x[0],sg:x[5],cid:PAISN[x[1]],uf:'',c1:x[2],c2:x[3],div:'LIB',f:x[4],por:3,ext:1,lib:1}));
const LIB_GW=[5,8,10,13,15,18],LIB_KW=[[25,26],[28,29],[32,33],[37]],LIB_F=['Oitavas de final','Quartas de final','Semifinal','Final'];
const libN='Copa Libertadores';
/* vagas brasileiras para a próxima edição (chamada antes do fim da temporada mexer nas divisões) */
function libVagas(){const G=S.g,L=G.lgs&&G.lgs.A;if(!L)return null;const o=classif(L),q=o.slice(0,6),cb=G.copa&&G.copa.camp;
  if(cb!=null&&!q.includes(cb))q.push(cb);else q.push(o[6]);return q}
function libNova(){const G=S.g;let br=G.libQ&&G.libQ.length===7?G.libQ:null;
  if(!br)br=G.clubs.filter(c=>c.div==='A').sort((a,b)=>b.f-a.f||a.id-b.id).slice(0,7).map(c=>c.id);
  const ids=br.concat(LIBC.map(c=>c.id)),pot=[br.slice(0,4).concat(LIBC.slice().sort((a,b)=>b.f-a.f||a.id-b.id).slice(0,4).map(c=>c.id))];
  const rest=shuffle(ids.filter(id=>!pot[0].includes(id))),cab=shuffle(pot[0]),grp=cab.map(c=>[c]);
  /* sorteio: um cabeça por grupo; brasileiros espalhados, sem dois do mesmo país no grupo quando possível */
  const pais=id=>id>=2000?LIBX[id-2000][1]:'BRA';
  rest.forEach(id=>{let best=null;grp.forEach(g=>{if(g.length>=4)return;const rep=g.filter(x=>pais(x)===pais(id)).length;if(!best||rep<best.rep||(rep===best.rep&&g.length<best.g.length))best={g,rep}});best.g.push(id)});
  const tab={};ids.forEach(id=>tab[id]={p:0,j:0,v:0,e:0,d:0,gp:0,gc:0});
  G.lib={ano:G.ano,ids,grp,rd:grp.map(g=>rr(g,2)),tab,r:0,ko:null,camp:null,lv:null,meu:null}}
const libTem=id=>S.g.lib&&S.g.lib.ano===S.g.ano&&S.g.lib.ids.includes(id);
const libOrd=g=>g.slice().sort((a,b)=>{const T=S.g.lib.tab,x=T[a],y=T[b];return y.p-x.p||(y.gp-y.gc)-(x.gp-x.gc)||y.gp-x.gp||a-b});
function libJogo(h,a,rot,neu,pops){const G=S.g,me=G.clube;
  if((h===me||a===me)&&!G.base&&temClube()){const r=meuJogo({tipo:'lib',h,a,rot,neu},pops);return [r.gh,r.ga]}
  return jogoOutro(h,a,neu)}
function libSemana(pops){const G=S.g,B=G.lib;if(!B||B.ano!==G.ano||B.camp!=null)return;const gi=LIB_GW.indexOf(G.sem);
  if(gi>=0){B.rd.forEach((R,k)=>R[gi].forEach(([h,a])=>{const [x,y]=libJogo(h,a,`${libN} · grupo ${'ABCDEFGH'[k]}, ${gi+1}ª rodada`,0,pops);const A=B.tab[h],Z=B.tab[a];
      A.j++;Z.j++;A.gp+=x;A.gc+=y;Z.gp+=y;Z.gc+=x;if(x>y){A.v++;A.p+=3;Z.d++}else if(x<y){Z.v++;Z.p+=3;A.d++}else{A.e++;Z.e++;A.p++;Z.p++}}));B.r=gi+1;
    if(gi===5){const o=B.grp.map(libOrd),pr=[];for(let k=0;k<8;k+=2){pr.push([o[k][0],o[k+1][1]],[o[k+1][0],o[k][1]])}
      /* no mata-mata, o primeiro de grupo decide em casa */
      B.ko={f:0,ties:pr.map(([s,t])=>({h:t,a:s,g1:null,g2:null,w:null,pen:0})),hist:[]};const me=G.clube;
      if(B.ids.includes(me)&&!G.base){const ok=B.ko.ties.some(t=>t.h===me||t.a===me);B.lv=ok?'oitavas':'grupos';
        notic(ok?7:6,ok?`${meu().n} avança às oitavas da ${libN}`:`${meu().n} cai na fase de grupos da ${libN}`,ok?'O mata-mata começa no segundo semestre.':'Fim do sonho continental nesta temporada.')}}
    return}
  const K=B.ko;if(!K)return;const w=LIB_KW[K.f];if(!w||!w.includes(G.sem))return;const fin=K.f===3,ida=!fin&&G.sem===w[0],me=G.clube;
  K.ties.forEach(t=>{if(fin){const [x,y]=libJogo(t.h,t.a,`${libN} · Final (campo neutro)`,1,pops);t.g1=[x,y];if(x!==y)t.w=x>y?t.h:t.a;else{t.pen=1;t.w=libPen(t.h,t.a,pops)}return}
    if(ida){t.g1=libJogo(t.h,t.a,`${libN} · ${LIB_F[K.f]}, ida`,0,pops);return}
    const [x,y]=libJogo(t.a,t.h,`${libN} · ${LIB_F[K.f]}, volta`,0,pops);t.g2=[x,y];const ah=t.g1[0]+y,aa=t.g1[1]+x;
    if(ah!==aa)t.w=ah>aa?t.h:t.a;else{t.pen=1;t.w=libPen(t.a,t.h,pops)}});
  if(!fin&&ida)return;
  K.hist.push({f:K.f,ties:K.ties.map(t=>Object.assign({},t))});const nx=K.ties.map(t=>t.w);
  if(B.ids.includes(me)&&!G.base){const eu=K.ties.find(t=>t.h===me||t.a===me);if(eu)B.lv=eu.w===me?(fin?'campeão':LIB_F[K.f+1].toLowerCase()):(fin?'vice':LIB_F[K.f].toLowerCase())}
  if(fin){B.camp=nx[0];libFim(B);return}
  K.f++;const nt=[];for(let i=0;i<nx.length;i+=2){let h=nx[i],a=nx[i+1];if(K.f<3&&fOf(h)>fOf(a))[h,a]=[a,h];nt.push({h,a,g1:null,g2:null,w:null,pen:0})}K.ties=nt}
/* pênaltis: quem tem o jogador em campo ganha um empurrão pequeno da torcida, nada mais */
function libPen(h,a,pops){const G=S.g,me=G.clube,w=chance(.5+(fOf(h)-fOf(a))*.01)?h:a;
  if((h===me||a===me)&&!G.base)pops.push({k:'info',t:w===me?'Classificado nos pênaltis!':'Eliminado nos pênaltis',txt:`O agregado terminou empatado contra o ${cl(h===me?a:h).n} e a vaga foi decidida nas cobranças. ${w===me?'A torcida invade o gramado na comemoração.':'Silêncio no vestiário.'}`});return w}
function libFim(B){const G=S.g,P=S.p,me=G.clube,c=cl(B.camp);G.libH=G.libH||[];G.libH.push({ano:B.ano,camp:c.n,lv:B.ids.includes(me)?B.lv:'',cl:B.ids.includes(me)?meu().n:''});
  if(B.camp===me&&!G.base){const tt=`${libN} ${B.ano}`;G.tits.push(tt);passAt().tit.push(tt);G.temp.titB=(G.temp.titB||[]).concat(tt);conq('tit1');conq('lib');
    bump('fama',10*famaW('A'));bump('tor',12);bump('moral',10);notic(10,`${meu().n} é campeão da ${libN}!`,`${P.cam} conquista a América.`);
    G.pop.push({k:'info',t:'Campeão da América!',txt:`O ${meu().n} vence a final e levanta a ${libN}. Seu nome entra na história do clube.`,e:'Título continental · fama, torcida e moral em alta.'})}
  else notic(B.ids.includes(me)?6:4,`${c.n} conquista a ${libN}`,B.lv==='vice'?`O ${meu().n} fica com o vice.`:'Título continental.')}
/* próximo jogo meu na Libertadores (lê o estado salvo; sem sorteio) */
function libProx(){const G=S.g,B=G.lib,me=G.clube;if(!B||B.ano!==G.ano||B.camp!=null||!B.ids.includes(me)||G.base)return null;
  if(B.r<6){const k=B.grp.findIndex(g=>g.includes(me)),m=B.rd[k][B.r].find(x=>x[0]===me||x[1]===me);return {rot:`${libN} · grupo ${'ABCDEFGH'[k]}, ${B.r+1}ª rodada`,sem:LIB_GW[B.r],adv:m[0]===me?m[1]:m[0],casa:m[0]===me}}
  const K=B.ko;if(!K)return null;const t=K.ties.find(x=>x.h===me||x.a===me);if(!t)return null;const w=LIB_KW[K.f],fin=K.f===3,volta=!fin&&t.g1!=null;
  return {rot:`${libN} · ${LIB_F[K.f]}${fin?' (campo neutro)':volta?', volta':', ida'}`,sem:volta?w[1]:w[0],adv:t.h===me?t.a:t.h,casa:fin?null:volta?t.a===me:t.h===me}}
function vLib(){const G=S.g,B=G.lib,me=G.clube;if(!B)return '';
  let h=`<div class="pn"><h3>${libN} ${B.ano} <span>32 clubes · grupos de 4 e mata-mata em ida e volta, final única (formato simplificado)${B.camp!=null?' · campeão: '+esc(cl(B.camp).n):''}</span></h3>`;
  const tr=t=>`<div class="tie ${t.h===me||t.a===me?'me':''}"><span class="r ${t.w===t.h?'b':''}">${esc(cl(t.h).n)}</span><span class="sc">${t.g1?t.g1[0]+'–'+t.g1[1]:'–'}${t.g2?', '+t.g2[1]+'–'+t.g2[0]+` <i class="agr">(agr. ${t.g1[0]+t.g2[1]}–${t.g1[1]+t.g2[0]}${t.pen?', pên.':''})</i>`:t.pen?' (pên.)':''}</span><span class="${t.w===t.a?'b':''}">${esc(cl(t.a).n)}</span></div>`;
  if(B.ko){if(B.camp==null&&B.ko.ties.some(t=>t.g1==null||!t.w))h+=`<div class="sub2">${LIB_F[B.ko.f]}</div><div class="ties">${B.ko.ties.map(tr).join('')}</div>`;
    h+=B.ko.hist.slice().reverse().map(r=>`<div class="sub2">${LIB_F[r.f]}</div><div class="ties">${r.ties.map(tr).join('')}</div>`).join('')}
  const T={tab:B.tab};h+=`<div class="tcg">${B.grp.map((g,k)=>`<div><div class="sub2">Grupo ${'ABCDEFGH'[k]}</div>${tabRows(T,libOrd(g),B.r>=6?2:0,0)}</div>`).join('')}</div>`;
  if(G.libH&&G.libH.length)h+=`<div class="sub2">Campeões</div><div class="pb sm">${G.libH.slice().reverse().map(x=>`${x.ano}: <b>${esc(x.camp)}</b>${x.cl?` · ${esc(x.cl)}: ${esc(x.lv)}`:''}`).join('<br>')}</div>`;
  return h+'</div>'}
(function(){
  const sc=startCarreira;startCarreira=function(){const r=sc.apply(this,arguments);libNova();return r};
  const ft=fimTemporada;fimTemporada=function(){const G=S.g,q=libVagas();if(q)G.libQ=q;
    const me=G.clube,B=G.lib;const r=ft.apply(this,arguments);
    if(B&&B.ids.includes(me)&&B.lv&&G.hist.length){const h=G.hist[G.hist.length-1];if(h&&h.ano===B.ano)h.lib=B.lv==='campeão'?'Campeão':B.lv==='vice'?'Vice':B.lv==='grupos'?'Fase de grupos':B.lv[0].toUpperCase()+B.lv.slice(1)}
    if(q&&q.includes(me)&&!G.base)notic(8,`${meu().n} garante vaga na ${libN}`,'O clube volta a jogar contra os gigantes do continente.');return r};
  const nt=novaTemporada;novaTemporada=function(){const r=nt.apply(this,arguments);libNova();return r};
  const ls=ligasSemana;ligasSemana=function(pops){const r=ls.apply(this,arguments);libSemana(pops);return r}})();
