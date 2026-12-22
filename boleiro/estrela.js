'use strict';
/* BOLEIRO · Troféu Estrela Mundial (prêmio fictício da Gazeta) com ranking anual e recordes do clube e da seleção.
   G.stars: 12 craques fictícios do mundo (nome, país, clube real com escudo genérico, idade, força), que evoluem,
   trocam de clube e se aposentam. Todo fim de temporada, estAno(res,add) dá nota a cada um e a você e monta o top 10
   (G.estR); o vencedor vai para G.estH. Recordes: recDe(id) cria, sem sorteio (hashS), o artilheiro e o recordista de
   jogos de cada clube (fictícios); recSemana avisa quando você passa (G.recB). Seleção: REC_SEL. */
const ESTN=['Lukas','Mateo','Adrien','Jonas','Emil','Kenji','Youssef','Tomás','Nico','Elias','Mason','Dario','Sami','Kofi','Joel','Theo','Anders','Matteo','Idris','Rúben'],
  ESTS=['Varenne','Holtz','Moreau','Kessler','Aranda','Lindqvist','Ferrante','Castell','Brandt','Sorensen','Haddad','Iwata','Marchetti','Okonkwo','Delacroix','Petrov','Vasquez','Albrecht','Nkemelu','Strand'];
function estClubes(){const G=S.g;return G.ext.filter(c=>['ING','ESP','ITA'].includes(c.div)).sort((a,b)=>b.f-a.f||a.id-b.id).slice(0,9).map(c=>c.id).concat([2200,2202])}
function estNovo(ida,f){const ps=SELS.map((s,i)=>i).filter(i=>SELS[i][1]>=76);const br=chance(.1);return {n:br?nomeP():pick(ESTN)+' '+pick(ESTS),pais:br?'BRA':'s'+pick(ps),cl:pick(estClubes()),ida,f}}
function estIni(){const G=S.g;if(!G.stars)G.stars=Array.from({length:12},()=>estNovo(RI(21,31),RI(85,92)))}
/* nota do jogador na corrida (mesma escala dos craques) */
function estNota(res){const G=S.g,P=S.p,T=G.temp,c=meu();if(G.base||!c||T.j<15||P.xf<80)return null;const nota=T.nn?T.ns/T.nn:6.5,def=['GOL','ZAG','LAT','VOL'].includes(P.pos);
  const vis=['ING','ESP','ITA'].includes(c.div)?0:['POR','ARA'].includes(c.div)?-2:c.div==='A'?-1.5:-6;
  return P.xf+(nota-7)*(def?6:4.5)+Math.min(6,(T.g+T.a*.7)*(def?.25:.12))+(def?Math.min(5,(T.cs||0)/T.j*(P.pos==='GOL'?11:8)):0)+(res.tit.length+(T.titB||[]).length)*1.5+(P.fama-70)*.05+vis}
function estAno(res,add){const G=S.g,P=S.p;estIni();const uc=(G.uclH||[]).find(h=>h.ano===G.ano),lid=k=>G.lgs[k]?classif(G.lgs[k])[0]:null;
  const L=G.stars.map(s=>{const k=cl(s.cl).div;const b=(uc&&uc.id===s.cl?4:0)+(G.lgs[k]&&lid(k)===s.cl?2:0);return {n:s.n,pais:cl(s.pais).n,cl:cl(s.cl).n,sc:s.f+3+R(-3,3)+b,eu:0}});
  const pn=estNota(res);if(pn!=null)L.push({n:P.cam,pais:'Brasil',cl:meu().n,sc:pn,eu:1});L.sort((a,b)=>b.sc-a.sc);
  const top=L.slice(0,10).map(x=>({n:x.n,pais:x.pais,cl:x.cl,eu:x.eu})),pos=L.findIndex(x=>x.eu)+1;G.estR={ano:G.ano,top,pos:pn!=null?pos:0};
  G.estH=(G.estH||[]).concat({ano:G.ano,n:top[0].n,cl:top[0].cl,pais:top[0].pais,eu:pos||0});res.est=G.estR;
  if(pos===1){add('estrela','Troféu Estrela Mundial');conq('estrela');bump('fama',10);notic(10,`${P.cam} ganha o Troféu Estrela Mundial`,'O melhor jogador do planeta na temporada.')}
  else if(pos&&pos<=3){add('estrela3',`Top 3 do Troféu Estrela Mundial (${pos}º)`);bump('fama',4);notic(8,`${P.cam} termina em ${pos}º no Troféu Estrela Mundial`,`${top[0].n} (${top[0].cl}) leva o prêmio.`)}
  else if(pos&&pos<=10){bump('fama',2);notic(6,`${P.cam} fica em ${pos}º no Troféu Estrela Mundial`,`O prêmio fica com ${top[0].n}.`)}
  else notic(4,`${top[0].n} ganha o Troféu Estrela Mundial`,`Craque do ${top[0].cl}.`);
  /* o mundo anda: evolução, transferências e aposentadorias */
  G.stars=G.stars.map(s=>{s.ida++;s.f=clamp(s.f+(s.ida<26?RI(0,2):s.ida<=30?RI(-1,1):-RI(1,3)),78,94);if(chance(.12))s.cl=pick(estClubes().filter(x=>x!==s.cl));
    return s.ida>=36||s.f<83?estNovo(RI(19,22),RI(84,88)):s})}
function vEst(r){if(!r||!r.top)return '';return `<div class="pn"><h3>Troféu Estrela Mundial ${r.ano} <span>${esc(GAZETA)} · prêmio fictício</span></h3>${(()=>{const li=(x,i)=>`<div class="li ${x.eu?'me':''}"><b style="width:26px">${i+1}º</b><div class="t"><b>${esc(x.n)}${x.eu?' (você)':''}</b><span>${esc(x.pais)} · ${esc(x.cl)}</span></div></div>`;
    return r.top.slice(0,3).map(li).join('')+`<details class="tv" ${r.pos>3&&r.pos<=10?'open':''}><summary>Do 4º ao 10º</summary>${r.top.slice(3).map((x,i)=>li(x,i+3)).join('')}</details>`})()}
  ${r.pos>10?`<div class="pb sm mu">Você ficou em ${r.pos}º.</div>`:!r.pos?`<div class="pb sm mu">Você não entrou na disputa (precisa de 15 jogos e força 80 ou mais).</div>`:''}</div>`}
/* ---------- recordes ---------- */
const REC_SEL={n:'Waldir Bandeira',g:80,j:110};
function recDe(id){const c=cl(id),h=hashS('rec:'+c.n),o=id<1000?CLUBES[id]:id<2000?EXTC.find(x=>x.id===id):null,f=(o||c).f||60,q=n=>Math.floor(h/n);const g=Math.round(55+(f-45)*4.2+h%45),j=Math.round(g*2.4+80+q(8)%120);
  return {g,j,cs:Math.round(j*.27+q(64)%25),ncs:NOMES[q(131072)%NOMES.length]+' '+SOBRE[q(2048)%SOBRE.length],ng:NOMES[h%NOMES.length]+' '+SOBRE[q(32)%SOBRE.length],nj:NOMES[q(512)%NOMES.length]+' '+SOBRE[q(8192)%SOBRE.length]}}
function meuNoClube(id){let g=0,j=0,cs=0;S.g.pass.forEach(p=>{if(p.id===id&&!p.base){g+=p.g;j+=p.j;cs+=p.cs||0}});return {g,j,cs}}
function recSemana(){const G=S.g,P=S.p;G.recB=G.recB||{};const ok=(k,t,l)=>{if(G.recB[k])return;G.recB[k]=1;conq('recorde');bump('tor',6);bump('fama',4);notic(9,t,l);G.pop.push({k:'info',t:'Recorde!',txt:t+'. '+l,e:'Seu nome na história · torcida e fama sobem.'})};
  if(temClube()&&!G.base){const c=meu(),R=recDe(c.id),M=meuNoClube(c.id);
    if(M.g>R.g)ok('g'+c.id,`${P.cam} vira o maior artilheiro da história do ${c.n}`,`Passa ${R.ng}, que tinha ${R.g} gols.`);
    if(P.pos==='GOL'&&M.cs>R.cs)ok('cs'+c.id,`${P.cam} vira o goleiro com mais jogos sem sofrer gol pelo ${c.n}`,`Passa ${R.ncs}, que tinha ${R.cs}.`);
    if(M.j>R.j)ok('j'+c.id,`${P.cam} vira o jogador com mais jogos pelo ${c.n}`,`Passa ${R.nj}, que tinha ${R.j} jogos.`)}
  if(G.sel.g>REC_SEL.g)ok('selg',`${P.cam} vira o maior artilheiro da história da seleção`,`Passa ${REC_SEL.n}, que tinha ${REC_SEL.g} gols.`)}
function recLinha(){const G=S.g;if(!temClube()||G.base)return '';const c=meu(),R=recDe(c.id),M=meuNoClube(c.id),f=R.g-M.g;return f>0&&f<=15?`Faltam ${f+1} gols para você virar o maior artilheiro da história do ${c.n}.`:''}
function recPanel(){const G=S.g,c=meu();if(!c||G.base)return '';const R=recDe(c.id),M=meuNoClube(c.id),bar=(a,b)=>`<div class="bar"><div style="width:${Math.min(100,Math.round(a/b*100))}%"></div></div>`;
  const row=(t,nm,v,me,un)=>`<div class="kv"><span>${t}: <b>${esc(nm)}</b>, ${v} ${un}</span><b>você: ${me}</b></div>${bar(me,v)}${me>v?'<div class="xs" style="color:var(--ok)">Recorde é seu.</div>':`<div class="xs mu">faltam ${v-me+1}</div>`}`;
  return `<div class="pn"><h3>Recordes do ${esc(c.n)} <span>nomes fictícios</span></h3><div class="pb">${row('Maior artilheiro',G.recB&&G.recB['g'+c.id]?'era '+R.ng:R.ng,R.g,M.g,'gols')}${row('Mais jogos',G.recB&&G.recB['j'+c.id]?'era '+R.nj:R.nj,R.j,M.j,'jogos')}${S.p.pos==='GOL'?row('Mais jogos sem sofrer gol',G.recB&&G.recB['cs'+c.id]?'era '+R.ncs:R.ncs,R.cs,M.cs,'jogos'):''}
    ${G.sel.j?`<div class="sub2">Seleção</div>${row('Maior artilheiro',REC_SEL.n,REC_SEL.g,G.sel.g,'gols')}`:''}</div></div>`}
(function(){const ew=endWeek;endWeek=function(){const r=ew.apply(this,arguments);if(S.g&&S.phase==='car')recSemana();return r}})();
