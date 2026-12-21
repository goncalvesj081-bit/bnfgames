'use strict';
/* BOLEIRO · torneios de tiro curto da base (sub-20), nomes fictícios.
   Duas vezes por temporada, enquanto o jogador está na base: 16 clubes, quatro grupos de quatro em turno único
   (3 rodadas), quartas, semifinal e final em jogo único, uma partida por semana (6 semanas).
   Estado em G.tc (torneio do ano em curso) e histórico em G.tcH. Título, vice e destaque (4 gols ou mais) baixam a exigência para
   subir ao profissional (G.tcBon, usado por promoThr). */
const TC=[
  {k:'prom',n:'Taça das Promessas',w0:2,d:'Torneio de verão sub-20 em tiro curto, com clubes de todo o país.'},
  {k:'rev',n:'Copa Revelação Sub-20',w0:22,d:'Torneio de meio de ano em tiro curto, com clubes da sua região.'}];
const TC_F=['Quartas de final','Semifinal','Final'];
const tcDef=k=>TC.find(t=>t.k===k);
/* participantes: o meu clube e mais 15 (nacional ou regional) */
function tcNovo(t){const G=S.g,me=G.clube,c=meu();let pool=G.clubs.filter(x=>x.id!==me&&['A','B','C'].includes(x.div));
  if(t.k==='rev'){const gi=UFGEO.indexOf(c.uf);pool=shuffle(pool).sort((a,b)=>Math.abs(UFGEO.indexOf(a.uf)-gi)-Math.abs(UFGEO.indexOf(b.uf)-gi))}else pool=shuffle(pool);
  const ids=[me].concat(pool.slice(0,15).map(x=>x.id)),sh=shuffle(ids.slice()),grp=[0,1,2,3].map(i=>sh.slice(i*4,i*4+4)),tab={};ids.forEach(id=>tab[id]={p:0,j:0,v:0,e:0,d:0,gp:0,gc:0});
  G.tc={k:t.k,n:t.n,ano:G.ano,w0:t.w0,ids,grp,tab,r:0,ko:null,camp:null,lv:'grupos',g:0,j:0,res:[]};
  notic(5,`${c.n} disputa a ${t.n}`,`${t.d} Estreia nesta semana.`)}
const tcOrd=(T,g)=>g.slice().sort((a,b)=>{const x=T.tab[a],y=T.tab[b];return y.p-x.p||(y.gp-y.gc)-(x.gp-x.gc)||y.gp-x.gp||a-b});
function tcPlacar(h,a){const fh=forcaDe(h,'sub20'),fa=forcaDe(a,'sub20');return [poisson(1.25*Math.exp((fh-fa)/14)+.1),poisson(1.25*Math.exp((fa-fh)/14))]}
function tcAnota(T,h,a,x,y){const A=T.tab[h],B=T.tab[a];A.j++;B.j++;A.gp+=x;A.gc+=y;B.gp+=y;B.gc+=x;if(x>y){A.v++;A.p+=3;B.d++}else if(x<y){B.v++;B.p+=3;A.d++}else{A.e++;B.e++;A.p++;B.p++}}
/* joga um jogo do torneio; se for o meu (e eu ainda estiver na base), vira partida com lances */
function tcJogo(T,h,a,ko,rot,pops){const G=S.g,me=G.clube;
  if((h===me||a===me)&&G.base&&temClube()){const g0=G.temp.gb,r=meuJogo({tipo:'sub20',h,a,rot,ko},pops);T.g+=G.temp.gb-g0;T.j++;
    const w=ko?(r.w===me?me:(h===me?a:h)):null;return {x:r.gh,y:r.ga,w,pen:r.pen?1:0}}
  const [x,y]=tcPlacar(h,a);let w=null,pen=0;if(ko){if(x!==y)w=x>y?h:a;else{pen=1;w=chance(.5+(forcaDe(h,'sub20')-forcaDe(a,'sub20'))*.01)?h:a}}return {x,y,w,pen}}
const TCR=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]];
/* chamado no endWeek antes do jogo comum da base; devolve true se o meu clube jogou pelo torneio */
function tcSemana(pops){const G=S.g;
  if(G.base&&temClube()&&(!G.tc||G.tc.ano!==G.ano||G.tc.camp!=null)){const t=TC.find(x=>x.w0===G.sem);if(t&&!(G.tc&&G.tc.ano===G.ano&&G.tc.k===t.k))tcNovo(t)}
  const T=G.tc;if(!T||T.ano!==G.ano||T.camp!=null)return false;const i=G.sem-T.w0;if(i<0||i>5)return false;const me=G.clube;let jogou=false;
  if(i<=2){T.grp.forEach((g,gi)=>TCR[i].forEach(([u,v])=>{const h=g[u],a=g[v];const r=tcJogo(T,h,a,0,`${T.n} · grupo ${'ABCD'[gi]}, ${i+1}ª rodada`,pops);if(h===me||a===me)jogou=true;tcAnota(T,h,a,r.x,r.y)}));T.r=i+1;
    if(i===2){const o=T.grp.map(g=>tcOrd(T,g));T.ko={f:0,vivos:[o[0][0],o[1][1],o[1][0],o[0][1],o[2][0],o[3][1],o[3][0],o[2][1]],hist:[]};
      const eu=T.ko.vivos.includes(me);T.lv=eu?'quartas':'grupos';if(!eu&&G.base)notic(4,`${meu().n} cai na fase de grupos da ${T.n}`,'O sub-20 volta para casa mais cedo.')}}
  else{const K=T.ko,f=i-3,v=K.vivos,ties=[],nx=[];for(let k=0;k<v.length;k+=2){const h=v[k],a=v[k+1];const r=tcJogo(T,h,a,1,`${T.n} · ${TC_F[f]}`,pops);if(h===me||a===me)jogou=true;ties.push([h,a,r.x,r.y,r.pen,r.w]);nx.push(r.w)}
    K.hist.push({f,ties});K.vivos=nx;K.f=f+1;if(nx.includes(me))T.lv=f===2?'campeão':TC_F[f+1].toLowerCase();else if(v.includes(me))T.lv=f===2?'vice':TC_F[f].toLowerCase();
    if(f===2){T.camp=nx[0];tcFim(T)}}
  return jogou}
/* fim do torneio: título, prêmio de artilheiro e efeito na subida ao profissional */
function tcFim(T){const G=S.g,P=S.p,me=G.clube,c=cl(T.camp),eu=T.ids.includes(me)&&G.base;G.tcH=G.tcH||[];
  G.tcH.push({n:T.n,ano:T.ano,lv:eu?T.lv:'',camp:c.n,g:T.g,j:T.j,cl:eu?meu().n:''});
  if(!eu){notic(3,`${c.n} conquista a ${T.n}`,'Título do sub-20.');return}
  const tt=`${T.n} ${T.ano}`;let bon=0;
  if(T.camp===me){G.tits.push(tt);passAt().tit.push(tt);G.temp.titB=(G.temp.titB||[]).concat(tt);conq('tit1');bump('tec',6);bump('fama',3);bump('moral',8);bon+=2;
    notic(9,`${meu().n} é campeão da ${T.n}!`,`${P.cam} levanta a taça com o sub-20${T.g?` e ${T.g} ${T.g===1?'gol':'gols'} no torneio`:''}.`);
    G.pop.push({k:'info',t:`Campeão da ${T.n}!`,txt:`O sub-20 do ${meu().n} levanta a taça. A diretoria do profissional estava na arquibancada.`,e:'Título na carreira · técnico, fama e moral em alta · a exigência para subir ao profissional diminui.'})}
  else if(T.lv==='vice'){bump('tec',2);bon+=1;G.pop.push({k:'info',t:`Vice da ${T.n}`,txt:`O ${meu().n} perdeu a final para o ${c.n}. Doeu, mas a campanha chamou a atenção.`})}
  const art=T.g>=4;if(art){const p=`Destaque da ${T.n} ${T.ano}`;G.prem.push(p);G.temp.premB=(G.temp.premB||[]).concat(p);bon+=1;bump('fama',2);notic(7,`${P.cam} é o destaque da ${T.n}`,`${T.g} gols em ${T.j} jogos.`)}
  G.tcBon=Math.min(4,(G.tcBon||0)+bon)}
