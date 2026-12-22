'use strict';
/* BOLEIRO · títulos mundiais de clubes (formato simplificado), clubes reais com escudo genérico:
   - Copa Intercontinental, todo ano, no fim da temporada (semanas 38 a 40), em campo neutro e jogo único:
     Dérbi das Américas (campeão da Libertadores x representante da Concacaf) e Play-off África-Ásia (líder da liga
     árabe x representante africano) na 38; Desafio (vencedores) na 39; final contra o campeão da Champions League na 40.
   - Mundial de Clubes, a cada quatro anos (2029, 2033...), no meio da temporada: 32 clubes, oito grupos de quatro em
     turno único (semanas 19 a 21) e mata-mata em jogo único (oitavas 22, quartas 23, semi 24, final 25, neutra).
     Vagas: 12 da Europa (campeões da Champions League dos últimos quatro anos e os mais fortes), 6 da América do Sul (campeões da
     Libertadores dos últimos quatro anos e os mais fortes), 4 da Ásia, 4 da África, 5 da Concacaf e 1 da Oceania.
   Estado em G.inter e G.mund, histórico em G.mundH. Clubes novos com ids a partir de 2200 (MUNC, fora do save). */
const MUNX=[
  ['Bayern München','EUR','#DC052D','#FFFFFF',88,'BAY'],['Borussia Dortmund','EUR','#FDE100','#111111',83,'BVB'],['Paris Saint-Germain','EUR','#004170','#DA291C',88,'PSG'],['Bayer Leverkusen','EUR','#E32221','#111111',82,'B04'],
  ['Urawa Red Diamonds','AFC','#E60012','#111111',70,'URA'],['Ulsan HD','AFC','#1D3F8F','#F2C200',69,'ULS'],
  ['Al Ahly','CAF','#C8102E','#FFFFFF',72,'ALY'],['Wydad','CAF','#E30613','#FFFFFF',68,'WAC'],['Espérance de Tunis','CAF','#E30613','#F2C200',68,'EDT'],['Mamelodi Sundowns','CAF','#F2C200','#0B6E4F',70,'MSU'],
  ['Monterrey','CON','#1D3F8F','#FFFFFF',72,'MTY'],['Pachuca','CON','#1D3F8F','#FFFFFF',70,'PAC'],['Seattle Sounders','CON','#5D9741','#236192',68,'SEA'],['León','CON','#0B6E4F','#FFFFFF',68,'LEO'],['Inter Miami','CON','#F7B5CD','#111111',70,'MIA'],
  ['Auckland City','OFC','#1D3F8F','#FFFFFF',55,'AKL']];
const REGN={EUR:'Europa',AFC:'Ásia',CAF:'África',CON:'Concacaf',OFC:'Oceania'};
const MUNC=MUNX.map((x,i)=>({id:2200+i,n:x[0],sg:x[5],cid:REGN[x[1]],reg:x[1],uf:'',c1:x[2],c2:x[3],div:'MUN',f:x[4],por:3,ext:1,cont:1}));
const MREG=r=>MUNC.filter(c=>c.reg===r).map(c=>c.id);
const MUND_GW=[19,20,21],MUND_KW=[22,23,24,25],MUND_F=['Oitavas de final','Quartas de final','Semifinal','Final'],INT_W=[38,39,40];
const MUN_N='Mundial de Clubes',INT_N='Copa Intercontinental';
const mundAno=a=>a>=2029&&(a-2029)%4===0;
/* jogo único em campo neutro; se for o meu clube, vira partida com lances (e pênaltis no empate) */
function mJogo(h,a,rot,ko,pops){const G=S.g,me=G.clube;
  if((h===me||a===me)&&!G.base&&temClube()){const r=meuJogo({tipo:'mund',h,a,rot,neu:1,ko:ko?1:0},pops);return {x:r.gh,y:r.ga,w:ko?r.w:null,pen:r.pen?1:0}}
  const [x,y]=jogoOutro(h,a,1);let w=null,pen=0;if(ko){if(x!==y)w=x>y?h:a;else{pen=1;w=chance(.5+(fOf(h)-fOf(a))*.01)?h:a}}return {x,y,w,pen}}
const lider=k=>{const L=S.g.lgs&&S.g.lgs[k];return L?classif(L)[0]:null};
/* ---------- Copa Intercontinental ---------- */
function interSemana(pops){const G=S.g,i=INT_W.indexOf(G.sem);if(i<0)return;const me=G.clube;
  if(i===0){const lib=G.lib&&G.lib.ano===G.ano?G.lib.camp:null;if(lib==null)return;
    const con=pick(MREG('CON')),ara=lider('ARA')||1400,caf=pick(MREG('CAF'));G.inter={ano:G.ano,lib,ties:[],camp:null,eu:null};
    [[lib,con,'Dérbi das Américas'],[ara,caf,'Play-off África-Ásia']].forEach(([h,a,n])=>{const r=mJogo(h,a,`${INT_N} · ${n}`,1,pops);G.inter.ties.push({f:0,n,h,a,x:r.x,y:r.y,w:r.w,pen:r.pen})});
    interNotic(0);return}
  const I=G.inter;if(!I||I.ano!==G.ano||I.camp!=null)return;
  if(i===1){const [d,p]=I.ties;const r=mJogo(d.w,p.w,`${INT_N} · Desafio`,1,pops);I.ties.push({f:1,n:'Desafio',h:d.w,a:p.w,x:r.x,y:r.y,w:r.w,pen:r.pen});interNotic(1);return}
  const U=G.ucl&&G.ucl.ano===G.ano&&G.ucl.camp!=null?G.ucl.camp:null,eu=U!=null?U:['ING','ESP','ITA','POR'].map(lider).filter(x=>x!=null).sort((a,b)=>fOf(b)-fOf(a)||a-b)[0];I.eu=eu;const ch=I.ties[2];
  const r=mJogo(ch.w,eu,`${INT_N} · Final`,1,pops);I.ties.push({f:2,n:'Final',h:ch.w,a:eu,x:r.x,y:r.y,w:r.w,pen:r.pen});I.camp=r.w;mundFim(INT_N,I.ano,r.w,I.ties.some(t=>t.h===me||t.a===me),interLv(I))}
function interLv(I){const me=S.g.clube,t=I.ties.filter(x=>x.h===me||x.a===me).pop();if(!t)return '';return t.w===me?(t.f===2?'campeão':'final'):t.f===2?'vice':t.n.toLowerCase()}
function interNotic(f){const G=S.g,me=G.clube,t=G.inter.ties.filter(x=>x.f===f).find(x=>x.h===me||x.a===me);if(!t||G.base)return;
  notic(8,t.w===me?`${meu().n} vence o ${t.n} e segue no ${INT_N}`:`${meu().n} cai no ${t.n} do ${INT_N}`,t.w===me?'Mais um passo rumo ao título mundial.':'Fim do sonho mundial.')}
/* ---------- Mundial de Clubes (a cada quatro anos) ---------- */
function mundNova(){const G=S.g;if(!mundAno(G.ano)){G.mund=null;return}
  const eu=[];(G.uclH||[]).filter(h=>h.ano>=G.ano-4).forEach(h=>{if(!eu.includes(h.id))eu.push(h.id)});
  G.ext.filter(c=>c.div!=='ARA').concat(MUNC.filter(c=>c.reg==='EUR'),UCLC).sort((a,b)=>b.f-a.f||a.id-b.id).forEach(c=>{if(eu.length<12&&!eu.includes(c.id))eu.push(c.id)});
  const libc=(G.libH||[]).filter(h=>h.ano>=G.ano-4).map(h=>h.id!=null?h.id:(G.clubs.find(c=>c.n===h.camp)||LIBC.find(c=>c.n===h.camp)||{}).id).filter(x=>x!=null);
  const sa=[];libc.forEach(id=>{if(!sa.includes(id))sa.push(id)});
  const fortes=G.clubs.filter(c=>c.div==='A').concat(LIBC).sort((a,b)=>b.f-a.f||a.id-b.id).map(c=>c.id);fortes.forEach(id=>{if(sa.length<6&&!sa.includes(id))sa.push(id)});
  const ara=G.ext.filter(c=>c.div==='ARA').sort((a,b)=>b.f-a.f||a.id-b.id).slice(0,2).map(c=>c.id);
  const ids=eu.concat(sa,ara,MREG('AFC'),MREG('CAF'),MREG('CON'),MREG('OFC'));
  const reg=id=>id>=2300?'EUR':id>=2200?MUNC[id-2200].reg:id>=2000?'SA':id>=1000?(cl(id).div==='ARA'?'AFC':'EUR'):'SA';
  const cab=ids.slice().sort((a,b)=>fOf(b)-fOf(a)||a-b).slice(0,8),grp=shuffle(cab).map(c=>[c]);
  shuffle(ids.filter(id=>!cab.includes(id))).forEach(id=>{let best=null;grp.forEach(g=>{if(g.length>=4)return;const rep=g.filter(x=>reg(x)===reg(id)).length;if(!best||rep<best.rep||(rep===best.rep&&g.length<best.g.length))best={g,rep}});best.g.push(id)});
  const tab={};ids.forEach(id=>tab[id]={p:0,j:0,v:0,e:0,d:0,gp:0,gc:0});
  G.mund={ano:G.ano,ids,grp,rd:grp.map(g=>rr(g,1)),tab,r:0,ko:null,camp:null,lv:null};
  if(ids.includes(G.clube)&&!G.base)notic(9,`${meu().n} está no ${MUN_N} ${G.ano}`,'32 clubes dos seis continentes no meio da temporada.')}
function mundSemana(pops){const G=S.g,M=G.mund;if(!M||M.ano!==G.ano||M.camp!=null)return;const me=G.clube,gi=MUND_GW.indexOf(G.sem);
  if(gi>=0){M.rd.forEach((R,k)=>R[gi].forEach(([h,a])=>{const r=mJogo(h,a,`${MUN_N} · grupo ${'ABCDEFGH'[k]}, ${gi+1}ª rodada`,0,pops);const A=M.tab[h],Z=M.tab[a],x=r.x,y=r.y;
      A.j++;Z.j++;A.gp+=x;A.gc+=y;Z.gp+=y;Z.gc+=x;if(x>y){A.v++;A.p+=3;Z.d++}else if(x<y){Z.v++;Z.p+=3;A.d++}else{A.e++;Z.e++;A.p++;Z.p++}}));M.r=gi+1;
    if(gi===2){const o=M.grp.map(g=>contOrd(M,g)),pr=[];for(let k=0;k<8;k+=2)pr.push([o[k][0],o[k+1][1]],[o[k+1][0],o[k][1]]);M.ko={f:0,ties:pr.map(([h,a])=>({h,a})),hist:[]};
      if(M.ids.includes(me)&&!G.base){const ok=pr.some(t=>t.includes(me));M.lv=ok?'oitavas':'grupos';notic(ok?8:6,ok?`${meu().n} avança no ${MUN_N}`:`${meu().n} cai na fase de grupos do ${MUN_N}`,ok?'Agora é mata-mata, em jogo único.':'Fim da campanha mundial.')}}
    return}
  const K=M.ko;if(!K||MUND_KW[K.f]!==G.sem)return;const ties=K.ties.map(t=>{const r=mJogo(t.h,t.a,`${MUN_N} · ${MUND_F[K.f]}`,1,pops);return {h:t.h,a:t.a,x:r.x,y:r.y,w:r.w,pen:r.pen}});
  K.hist.push({f:K.f,ties});const nx=ties.map(t=>t.w),eu=ties.find(t=>t.h===me||t.a===me);
  if(eu&&!G.base)M.lv=eu.w===me?(K.f===3?'campeão':MUND_F[K.f+1].toLowerCase()):(K.f===3?'vice':MUND_F[K.f].toLowerCase());
  if(K.f===3){M.camp=nx[0];mundFim(MUN_N,M.ano,M.camp,M.ids.includes(me),M.lv);return}
  K.f++;K.ties=[];for(let i=0;i<nx.length;i+=2)K.ties.push({h:nx[i],a:nx[i+1]})}
/* título: conta na carreira (mesma via dos torneios: G.temp.titB) */
function mundFim(n,ano,camp,eu,lv){const G=S.g,P=S.p,me=G.clube,c=cl(camp);G.mundH=(G.mundH||[]).concat({n,ano,camp:c.n,lv:eu&&!G.base?lv:'',cl:eu&&!G.base?meu().n:''});
  if(camp===me&&!G.base){const tt=`${n} ${ano}`;G.tits.push(tt);passAt().tit.push(tt);G.temp.titB=(G.temp.titB||[]).concat(tt);conq('tit1');conq('mundcl');
    bump('fama',(n===MUN_N?14:10)*famaW('A'));bump('tor',14);bump('moral',12);notic(10,`${meu().n} é campeão do mundo!`,`${P.cam} conquista o ${n}.`);
    G.pop.push({k:'info',t:'Campeão do mundo!',txt:`O ${meu().n} vence a final e conquista o ${n}. A cidade para; o seu nome fica para sempre na história do clube.`,e:'Título mundial · fama, torcida e moral lá em cima.'})}
  else notic(eu?7:4,`${c.n} conquista o ${n}`,eu&&lv==='vice'?`O ${meu().n} fica com o vice.`:'Título mundial.')}
/* próximo jogo meu (lê o estado salvo; sem sorteio) */
function mundProx(){const G=S.g,me=G.clube,out=[];if(G.base||!temClube())return out;const M=G.mund;
  if(M&&M.ano===G.ano&&M.camp==null&&M.ids.includes(me)){if(M.r<3){const k=M.grp.findIndex(g=>g.includes(me)),m=M.rd[k][M.r].find(x=>x.includes(me));if(m)out.push({rot:`${MUN_N} · grupo ${'ABCDEFGH'[k]}, ${M.r+1}ª rodada`,sem:MUND_GW[M.r],adv:m[0]===me?m[1]:m[0],casa:null})}
    else if(M.ko){const t=M.ko.ties.find(x=>x.h===me||x.a===me);if(t)out.push({rot:`${MUN_N} · ${MUND_F[M.ko.f]} (campo neutro)`,sem:MUND_KW[M.ko.f],adv:t.h===me?t.a:t.h,casa:null})}}
  const B=G.lib;if(B&&B.ano===G.ano&&B.camp===me&&!(G.inter&&G.inter.ano===G.ano))out.push({rot:`${INT_N} · Dérbi das Américas (adversário da Concacaf, sorteado na semana)`,sem:INT_W[0]});
  const I=G.inter;if(I&&I.ano===G.ano&&I.camp==null){const ult=I.ties[I.ties.length-1];const vivo=I.ties.filter(t=>t.f===ult.f).some(t=>t.w===me);if(vivo)out.push({rot:`${INT_N} · ${ult.f===0?'Desafio':'Final'} (campo neutro)`,sem:INT_W[ult.f+1]})}
  return out}
function vMund(){const G=S.g,me=G.clube,M=G.mund,I=G.inter;let h='';
  const tr=t=>`<div class="tie ${t.h===me||t.a===me?'me':''}"><span class="r ${t.w===t.h?'b':''}">${esc(cl(t.h).n)}</span><span class="sc">${t.x!=null?t.x+'–'+t.y+(t.pen?' (pên.)':''):'–'}</span><span class="${t.w===t.a?'b':''}">${esc(cl(t.a).n)}</span></div>`;
  h+=`<div class="pn"><h3>${INT_N} <span>todo ano, nas semanas 38 a 40 · jogo único em campo neutro (formato simplificado)</span></h3><div class="pb sm mu">O campeão da Libertadores joga o Dérbi das Américas contra um clube da Concacaf; o vencedor enfrenta o vencedor do Play-off África-Ásia no Desafio, e quem passa decide o título contra o campeão da Champions League.</div>`;
  if(I&&I.ano===G.ano)h+=[0,1,2].map(f=>{const ts=I.ties.filter(t=>t.f===f);return ts.length?`<div class="sub2">${['Primeira fase','Desafio','Final'][f]}</div><div class="ties">${ts.map(tr).join('')}</div>`:''}).join('');
  else h+=`<div class="pb sm">${G.lib&&G.lib.camp!=null?'Começa na semana 38.':'Começa na semana 38, com o campeão da Libertadores desta temporada.'}</div>`;h+='</div>';
  if(M&&M.ano===G.ano){h+=`<div class="pn"><h3>${MUN_N} ${M.ano} <span>32 clubes · grupos de 4 em turno único e mata-mata em jogo único, campo neutro (formato simplificado)${M.camp!=null?' · campeão: '+esc(cl(M.camp).n):''}</span></h3>`;
    if(M.ko){if(M.camp==null)h+=`<div class="sub2">${MUND_F[M.ko.f]}</div><div class="ties">${M.ko.ties.map(t=>tr(Object.assign({x:null},t))).join('')}</div>`;h+=M.ko.hist.slice().reverse().map(r=>`<div class="sub2">${MUND_F[r.f]}</div><div class="ties">${r.ties.map(tr).join('')}</div>`).join('')}
    h+=`<div class="tcg">${M.grp.map((g,k)=>`<div><div class="sub2">Grupo ${'ABCDEFGH'[k]}</div>${tabRows(M,contOrd(M,g),M.r>=3?2:0,0)}</div>`).join('')}</div></div>`}
  else{const pr=[0,1,2,3,4].map(i=>G.ano+i).find(mundAno);h+=`<div class="pn"><h3>${MUN_N} <span>a cada quatro anos</span></h3><div class="pb sm">Próxima edição: ${pr}, nas semanas 19 a 25. Vão 12 clubes da Europa (os campeões da Champions League dos últimos quatro anos e os mais fortes), 6 da América do Sul (os campeões da Libertadores dos últimos quatro anos e os mais fortes), 4 da Ásia, 4 da África, 5 da Concacaf e 1 da Oceania.</div></div>`}
  if(G.mundH&&G.mundH.length)h+=`<div class="pn"><h3>Campeões mundiais</h3><div class="pb sm">${G.mundH.slice().reverse().map(x=>`${x.ano} · ${esc(x.n)}: <b>${esc(x.camp)}</b>${x.cl?` · ${esc(x.cl)}: ${esc(x.lv)}`:''}`).join('<br>')}</div></div>`;
  return h}
(function(){
  const sc=startCarreira;startCarreira=function(){const r=sc.apply(this,arguments);mundNova();return r};
  const nt=novaTemporada;novaTemporada=function(){const r=nt.apply(this,arguments);mundNova();return r};
  const ft=fimTemporada;fimTemporada=function(){const G=S.g,me=G.clube,M=G.mund,I=G.inter;const r=ft.apply(this,arguments);const h=G.hist[G.hist.length-1];
    if(h){const v=[];if(M&&M.ano===h.ano&&M.ids.includes(me)&&M.lv)v.push(`${MUN_N}: ${M.lv}`);if(I&&I.ano===h.ano){const lv=interLv(I);if(lv)v.push(`${INT_N}: ${lv}`)}if(v.length)h.mund=v.join(' · ')}return r};
  const ls=ligasSemana;ligasSemana=function(pops){const r=ls.apply(this,arguments);mundSemana(pops);interSemana(pops);return r}})();
