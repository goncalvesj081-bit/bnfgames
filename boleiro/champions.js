'use strict';
/* BOLEIRO · Champions League (formato simplificado do modelo de 2024): 36 clubes reais (escudo genérico, força do jogo).
   Fase de liga: cada clube faz 8 jogos contra 8 adversários diferentes (as 8 primeiras rodadas de um rodízio de 36)
   numa tabela única; 1º-8º vão direto às oitavas, 9º-24º jogam o playoff, 25º-36º saem. Playoff, oitavas, quartas e
   semifinal em ida e volta (o mais bem colocado decide em casa; empate no agregado vai para os pênaltis) e final única
   em campo neutro. Vagas (do fim da temporada anterior; na primeira, pela força): 4 da Inglaterra, 4 da Espanha,
   4 da Itália e 2 de Portugal, mais 22 clubes de outros países (os 4 europeus de MUNC e os 18 de UCLX, ids 2300+).
   Estado em G.ucl, vagas em G.uclQ, campeões em G.uclH. O campeão é o representante da Europa na Copa Intercontinental. */
const UCLX=[
  ['RB Leipzig','#DD0741','#FFFFFF',80,'RBL'],['Eintracht Frankfurt','#E1000F','#111111',78,'SGE'],['VfB Stuttgart','#FFFFFF','#E32219',77,'VFB'],
  ['Olympique de Marseille','#FFFFFF','#2FAEE0',78,'OM'],['AS Monaco','#E30613','#FFFFFF',78,'ASM'],['Lille','#E01E13','#1D3F8F',77,'LIL'],['Olympique Lyonnais','#FFFFFF','#1D3F8F',76,'OL'],
  ['Ajax','#FFFFFF','#D2122E',77,'AJA'],['PSV','#E30613','#FFFFFF',78,'PSV'],['Feyenoord','#E30613','#111111',77,'FEY'],
  ['Celtic','#0B6E4F','#FFFFFF',73,'CFC'],['Club Brugge','#0067B1','#111111',75,'CLU'],['Galatasaray','#A90432','#FDB912',76,'GAL'],['Fenerbahçe','#FFED00','#002B5C',75,'FEN'],
  ['Red Bull Salzburg','#FFFFFF','#D0021B',73,'RBS'],['Shakhtar Donetsk','#F28C00','#111111',72,'SHK'],['Dinamo Zagreb','#1D3F8F','#FFFFFF',71,'DZG'],['Young Boys','#F2C200','#111111',70,'YB']];
const UCLC=UCLX.map((x,i)=>({id:2300+i,n:x[0],sg:x[4],cid:'Europa',uf:'',c1:x[1],c2:x[2],div:'UCL',f:x[3],por:3,ext:1,cont:1}));
const UCL_N='Champions League',UCL_VG={ING:4,ESP:4,ITA:4,POR:2};
const UCL_LW=[5,7,9,11,14,16,18,20],UCL_KW=[[23,24],[26,27],[29,30],[33,34],[37]],UCL_F=['Playoff','Oitavas de final','Quartas de final','Semifinal','Final'];
function uclVagas(){const G=S.g,q=[];for(const k in UCL_VG){const L=G.lgs&&G.lgs[k];if(!L)return null;q.push(...classif(L).slice(0,UCL_VG[k]))}return q}
function uclNova(){const G=S.g;let q=G.uclQ&&G.uclQ.length===14?G.uclQ:null;
  if(!q){q=[];for(const k in UCL_VG)q.push(...G.ext.filter(c=>c.div===k).sort((a,b)=>b.f-a.f||a.id-b.id).slice(0,UCL_VG[k]).map(c=>c.id))}
  const ids=q.concat(MREG('EUR'),UCLC.map(c=>c.id)),rd=rr(ids,1).slice(0,8),tab={};ids.forEach(id=>tab[id]={p:0,j:0,v:0,e:0,d:0,gp:0,gc:0});
  G.ucl={ano:G.ano,ids,rd,tab,r:0,ko:null,camp:null,lv:null,seed:null}}
const uclOrd=()=>{const B=S.g.ucl,T=B.tab;return B.ids.slice().sort((a,b)=>{const x=T[a],y=T[b];return y.p-x.p||(y.gp-y.gc)-(x.gp-x.gc)||y.gp-x.gp||a-b})};
const uclZona=k=>k<8?'up':k<24?'zs':'';
function uclJogo(h,a,rot,neu,pops){const G=S.g,me=G.clube;if((h===me||a===me)&&!G.base&&temClube()){const r=meuJogo({tipo:'lib',h,a,rot,neu},pops);return [r.gh,r.ga]}return jogoOutro(h,a,neu)}
function uclSemana(pops){const G=S.g,B=G.ucl;if(!B||B.ano!==G.ano||B.camp!=null)return;const me=G.clube,li=UCL_LW.indexOf(G.sem);
  if(li>=0){B.rd[li].forEach(([h,a])=>{const [x,y]=uclJogo(h,a,`${UCL_N} · fase de liga, ${li+1}ª rodada`,0,pops);const A=B.tab[h],Z=B.tab[a];
      A.j++;Z.j++;A.gp+=x;A.gc+=y;Z.gp+=y;Z.gc+=x;if(x>y){A.v++;A.p+=3;Z.d++}else if(x<y){Z.v++;Z.p+=3;A.d++}else{A.e++;Z.e++;A.p++;Z.p++}});B.r=li+1;
    if(li===7){const o=uclOrd();B.seed={};o.forEach((id,k)=>B.seed[id]=k);B.top=o.slice(0,8);const pr=[];for(let k=0;k<8;k++)pr.push({h:o[23-k],a:o[8+k]});
      B.ko={f:0,ties:pr.map(t=>Object.assign(t,{g1:null,g2:null,w:null,pen:0})),hist:[]};
      if(B.ids.includes(me)&&!G.base){const p=o.indexOf(me)+1;B.lv=p<=8?'oitavas':p<=24?'playoff':'fase de liga';
        notic(p<=24?7:6,p<=8?`${meu().n} vai direto às oitavas da ${UCL_N}`:p<=24?`${meu().n} vai ao playoff da ${UCL_N}`:`${meu().n} cai na fase de liga da ${UCL_N}`,`${p}º lugar na fase de liga.`)}}
    return}
  const K=B.ko;if(!K)return;const w=UCL_KW[K.f];if(!w||!w.includes(G.sem))return;const fin=K.f===4,ida=!fin&&G.sem===w[0];
  K.ties.forEach(t=>{if(fin){const [x,y]=uclJogo(t.h,t.a,`${UCL_N} · Final (campo neutro)`,1,pops);t.g1=[x,y];if(x!==y)t.w=x>y?t.h:t.a;else{t.pen=1;t.w=libPen(t.h,t.a,pops)}return}
    if(ida){t.g1=uclJogo(t.h,t.a,`${UCL_N} · ${UCL_F[K.f]}, ida`,0,pops);return}
    const [x,y]=uclJogo(t.a,t.h,`${UCL_N} · ${UCL_F[K.f]}, volta`,0,pops);t.g2=[x,y];const ah=t.g1[0]+y,aa=t.g1[1]+x;if(ah!==aa)t.w=ah>aa?t.h:t.a;else{t.pen=1;t.w=libPen(t.a,t.h,pops)}});
  if(!fin&&ida)return;K.hist.push({f:K.f,ties:K.ties.map(t=>Object.assign({},t))});const nx=K.ties.map(t=>t.w);
  if(B.ids.includes(me)&&!G.base){const eu=K.ties.find(t=>t.h===me||t.a===me);if(eu)B.lv=eu.w===me?(fin?'campeão':UCL_F[K.f+1].toLowerCase()):(fin?'vice':UCL_F[K.f].toLowerCase())}
  if(fin){B.camp=nx[0];uclFim(B);return}
  /* chave fixa: o 1º da fase de liga pega o vencedor do 16º x 17º, e assim por diante; depois, vencedores em sequência */
  const sd=id=>B.seed[id];let pr=[];if(K.f===0)pr=B.top.map((id,k)=>[id,nx[7-k]]);else for(let i=0;i<nx.length;i+=2)pr.push([nx[i],nx[i+1]]);
  K.f++;K.ties=pr.map(([u,v])=>{const [b,p]=K.f===4?[u,v]:sd(u)<sd(v)?[u,v]:[v,u];return {h:p,a:b,g1:null,g2:null,w:null,pen:0}})}
function uclFim(B){const G=S.g,P=S.p,me=G.clube,c=cl(B.camp),eu=B.ids.includes(me)&&!G.base;G.uclH=(G.uclH||[]).concat({ano:B.ano,id:B.camp,camp:c.n,lv:eu?B.lv:'',cl:eu?meu().n:''});
  if(B.camp===me&&!G.base){const tt=`${UCL_N} ${B.ano}`;G.tits.push(tt);passAt().tit.push(tt);G.temp.titB=(G.temp.titB||[]).concat(tt);conq('tit1');conq('ucl');
    bump('fama',12);bump('tor',12);bump('moral',10);notic(10,`${meu().n} é campeão da ${UCL_N}!`,`${P.cam} conquista a Europa.`);
    G.pop.push({k:'info',t:'Campeão da Europa!',txt:`O ${meu().n} vence a final e levanta a ${UCL_N}. O maior palco de clubes do mundo é seu.`,e:'Título continental · fama, torcida e moral lá em cima.'})}
  else notic(eu?6:5,`${c.n} conquista a ${UCL_N}`,eu&&B.lv==='vice'?`O ${meu().n} fica com o vice.`:'Título europeu.')}
function uclProx(){const G=S.g,B=G.ucl,me=G.clube;if(!B||B.ano!==G.ano||B.camp!=null||!B.ids.includes(me)||G.base)return null;
  if(B.r<8){const m=B.rd[B.r].find(x=>x.includes(me));return m?{rot:`${UCL_N} · fase de liga, ${B.r+1}ª rodada`,sem:UCL_LW[B.r],adv:m[0]===me?m[1]:m[0],casa:m[0]===me}:null}
  const K=B.ko;if(!K)return null;const t=K.ties.find(x=>x.h===me||x.a===me);if(!t)return null;const w=UCL_KW[K.f],fin=K.f===4,volta=!fin&&t.g1!=null;
  return {rot:`${UCL_N} · ${UCL_F[K.f]}${fin?' (campo neutro)':volta?', volta':', ida'}`,sem:volta?w[1]:w[0],adv:t.h===me?t.a:t.h,casa:fin?null:volta?t.a===me:t.h===me}}
function vUcl(){const G=S.g,B=G.ucl,me=G.clube;if(!B)return '';
  let h=`<div class="pn"><h3>${UCL_N} ${B.ano} <span>36 clubes · fase de liga com 8 jogos, playoff e mata-mata em ida e volta, final única (formato simplificado)${B.camp!=null?' · campeão: '+esc(cl(B.camp).n):''}</span></h3>`;
  h+=`<div class="pb sm mu">Vagas: 4 da Inglaterra, 4 da Espanha, 4 da Itália e 2 de Portugal pela classificação da temporada anterior, mais 22 clubes de outros países. Do 1º ao 8º vão direto às oitavas; do 9º ao 24º jogam o playoff.</div>`;
  const tr=t=>`<div class="tie ${t.h===me||t.a===me?'me':''}"><span class="r ${t.w===t.h?'b':''}">${esc(cl(t.h).n)}</span><span class="sc">${t.g1?t.g1[0]+'–'+t.g1[1]:'–'}${t.g2?', '+t.g2[1]+'–'+t.g2[0]+` <i class="agr">(agr. ${t.g1[0]+t.g2[1]}–${t.g1[1]+t.g2[0]}${t.pen?', pên.':''})</i>`:t.pen?' (pên.)':''}</span><span class="${t.w===t.a?'b':''}">${esc(cl(t.a).n)}</span></div>`;
  if(B.ko){if(B.camp==null)h+=`<div class="sub2">${UCL_F[B.ko.f]}</div><div class="ties">${B.ko.ties.map(tr).join('')}</div>`;h+=B.ko.hist.slice().reverse().filter(r=>B.camp!=null||r.f!==B.ko.f).map(r=>`<div class="sub2">${UCL_F[r.f]}</div><div class="ties">${r.ties.map(tr).join('')}</div>`).join('')}
  h+=`<div class="sub2">Fase de liga · ${B.r} de 8 rodadas</div>${tabRows(B,uclOrd(),0,12,uclZona)}<div class="zleg"><span class="up">Oitavas: 1º ao 8º</span><span class="zs">Playoff: 9º ao 24º</span><span class="dn">Eliminados: 25º ao 36º</span></div>`;
  if(G.uclH&&G.uclH.length)h+=`<div class="sub2">Campeões</div><div class="pb sm">${G.uclH.slice().reverse().map(x=>`${x.ano}: <b>${esc(x.camp)}</b>${x.cl?` · ${esc(x.cl)}: ${esc(x.lv)}`:''}`).join('<br>')}</div>`;
  return h+'</div>'}
/* vaga europeia para o Painel (quem joga nas ligas do jogo) */
function uclVagaTxt(){const G=S.g,me=G.clube;if(G.base||!temClube())return '';const k=compDe(me),n=UCL_VG[k];if(!n)return '';const L=G.lgs[k],p=classif(L).indexOf(me)+1;if(!p||L.r<1)return '';
  return p<=n?`${p}º na ${LIGAS[k].n}: hoje, vaga na ${UCL_N} do ano que vem (vão ${n}).`:`${p}º na ${LIGAS[k].n}: fora da ${UCL_N} por enquanto (vão os ${n} primeiros).`}
(function(){
  const sc=startCarreira;startCarreira=function(){const r=sc.apply(this,arguments);uclNova();return r};
  const ft=fimTemporada;fimTemporada=function(){const G=S.g,q=uclVagas();if(q)G.uclQ=q;const me=G.clube,B=G.ucl;const r=ft.apply(this,arguments);
    if(B&&B.ids.includes(me)&&B.lv&&G.hist.length){const h=G.hist[G.hist.length-1];if(h&&h.ano===B.ano)h.ucl=B.lv==='campeão'?'Campeão':B.lv==='vice'?'Vice':B.lv[0].toUpperCase()+B.lv.slice(1)}
    if(q&&!G.base&&temClube()&&G.clube===me&&q.includes(me))notic(8,`${meu().n} garante vaga na ${UCL_N}`,'Ano que vem tem as noites de gala da Europa.');return r};
  const nt=novaTemporada;novaTemporada=function(){const r=nt.apply(this,arguments);uclNova();return r};
  const ls=ligasSemana;ligasSemana=function(pops){const r=ls.apply(this,arguments);uclSemana(pops);return r}})();
