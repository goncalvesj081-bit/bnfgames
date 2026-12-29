'use strict';
/* DIRETORIA · motor: semana, caixa, dívidas, prazos, elenco, jogos, tabela, pautas e temporada
   Scripts clássicos compartilham o escopo global (carregados em ordem pelo diretoria.html). */
const SEMS_NOVO=40,HSEM=12;
const SEMT=()=>S.g.sems||SEMS_NOVO;
const MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const POSL=['GOL','GOL','ZAG','ZAG','ZAG','ZAG','LAT','LAT','LAT','LAT','VOL','VOL','VOL','MEI','MEI','MEI','MEI','ATA','ATA','ATA','ATA','ATA'];
const cl=id=>S.g.clubs[id];
const meu=()=>cl(S.g.clube);
const PRES=()=>S.sx==='f'?'Presidenta':'Presidente';
const mesN=sem=>MESES[(2+Math.floor((Math.min(sem,SEMT())-1)/4))%12];
/* porte pela torcida (G.torc, em torcida.js); sem ela, o porte original do clube */
const TORL=[1.55e5,5.5e5,1.9e6,6.5e6],porteDe=t=>1+TORL.filter(x=>t>=x).length;
const porMeu=()=>S.g&&S.g.torc?porteDe(S.g.torc):(meu().por||2);
const porEst=()=>meu().por||2;
/* teto de sócios: porte, divisão, programa de sócios, estádio novo e patamar do clube */
const socMax=()=>{const G=S.g,b=SOCB[porMeu()-1]*DIVS[meu().div].soc,ar=G.arena&&G.arena.f===4?1:0;return Math.round(Math.min(250000,b*(3+.5*(((G.obras||{}).soc)||0)+ar)+10000*(typeof exigN==='function'?exigN():0)+8000*ar))};
const capOf=()=>Math.round(CAPS[porEst()-1]*(1+.15*(((S.g&&S.g.obras)||{}).est||0))*(typeof arenaCapX==='function'?arenaCapX():1));
const opex=()=>S.g.opex||9e4;
const divsAtivas=()=>DORD.filter(d=>S.g.fix[d]&&S.g.fix[d].length);
const folhaM=()=>S.g.ele.reduce((s,p)=>s+p.sal,0)+S.g.tec.sal+(S.g.dir?S.g.dir.sal:0);
const dividaT=()=>S.g.divs.reduce((s,d)=>s+Math.max(0,d.saldo),0);
const patM=()=>S.g.pats.reduce((s,p)=>s+(p.parado?0:p.v),0);
/* escala da economia no modo Caso real (dados/real.js); 1 no jogo normal e em saves antigos */
const ecoK=()=>(S&&S.g&&S.g.ek)||1;
const patB=()=>DIVS[meu().div].pat*ecoK();
const tvM=()=>Math.round(DIVS[meu().div].tv*ecoK()*(.7+.15*porMeu()));
const recM=()=>tvM()*(S.g.antecip>0?0:1)+patM()+S.g.soc*45;
const janela=()=>S.g.sem<=6||(S.g.sem>=18&&S.g.sem<=22);
const salOf=(ovr,div)=>Math.max(3000,Math.round(Math.pow(2,(ovr-55)/6)*30*DIVS[div||(S&&S.g&&S.g.clube!=null?meu().div:'B')].salK*((S&&S.g&&S.g.salAdj)||1))*1000);
const valOf=(ovr,ida)=>Math.round(salOf(ovr)*(ida<=21?40:ida<=26?30:ida<=29?18:7)/1e5)*1e5;

function msg(from,txt){S.g.msgs.unshift({from,txt,abs:S.g.abs});S.g.msgs=S.g.msgs.slice(0,30)}
function dia(t){S.g.dia.push(t)}
function toast(t){UI.toast=t;clearTimeout(toast.tm);toast.tm=setTimeout(()=>{UI.toast=null;render()},2600)}
/* efeitos: {cx,con,tor,ves,cre,soc,tecq}; devolve texto curto */
function ef(o){const G=S.g,out=[];if(!o)return '';
  if(o.cx){G.cx+=o.cx;G.st.mov.push([G.abs,o.cx]);if(o.cx>0)G.st.rec+=o.cx;else G.st.desp-=o.cx;out.push((o.cx>0?'+':'')+mi(o.cx))}
  ['con','tor','ves','cre'].forEach(k=>{if(o[k]){G.ind[k]=clamp(G.ind[k]+o[k],0,100);out.push(IND[k]+' '+(o[k]>0?'+':'')+o[k])}});
  if(o.soc){G.soc=Math.max(500,G.soc+o.soc);out.push('Sócios '+(o.soc>0?'+':'')+o.soc.toLocaleString('pt-BR'))}
  if(o.tecq){G.tec.q=clamp(G.tec.q+o.tecq,0,5)}
  return out.join(' · ')}
const IND={con:'Conselho',tor:'Torcida',ves:'Vestiário',cre:'Crédito'};
/* as parcelas em aberto de uma dívida nunca somam mais que o saldo: corta das mais novas e apaga as que zeram */
function ajustaParc(id){const G=S.g,d=G.divs.find(x=>x.id===id);if(!d)return;let resta=Math.max(0,d.saldo);
  G.pz.filter(z=>z.tp==='parc'&&z.ref===id).sort((a,b)=>a.ate-b.ate).forEach(z=>{z.val=Math.min(z.val,resta);resta-=z.val});
  G.pz=G.pz.filter(z=>!(z.tp==='parc'&&z.ref===id&&z.val<=0))}
const parcAberta=id=>S.g.pz.filter(z=>z.tp==='parc'&&z.ref===id).reduce((s,z)=>s+z.val,0);
function addPz(lbl,val,ate,tp,ref){const z={id:'z'+(S.g.nid++),lbl,val,ate,tp,ref:ref==null?null:ref,atr:0};S.g.pz.push(z);return z}
function fut(dw,k,d){S.g.fut.push({abs:S.g.abs+dw,k,d:d||{},orig:typeof DEC!=='undefined'?DEC:null})}
function addDiv(n,saldo,j,parc,tp){const d={id:'d'+(S.g.nid++),n,saldo,j,parc,tp:tp||'banco',reneg:0};S.g.divs.push(d);return d}
function conq(id){if(S.g.conq[id])return;S.g.conq[id]=S.g.abs;const c=CONQ.find(x=>x.id===id);if(c){dia('Conquista: '+c.n);toast('🏆 Conquista: '+c.n)}}

/* ---------- jogadores ---------- */
function mkJog(ovr,ida,pos,base){const j={id:'j'+(S.g.nid++),n:nomeP(),pos:pos||pick(POSL),ida,ovr:Math.round(ovr),sal:salOf(ovr)*(base?.5:1),fim:S.g.ano+RI(0,2),base:!!base,les:false,venda:false};const p=potNovo(j.ovr,ida,base);if(p)j.pot=p;if(base){j.cria=1;j.ev=[[S.g.ano,j.ovr]]}return j}
/* evolução das crias da base: uma marca por temporada */
function evMarca(j,y){if(!j.cria)return;j.ev=j.ev||[];const L=j.ev[j.ev.length-1];if(L&&L[0]===y)L[1]=j.ovr;else j.ev.push([y,j.ovr]);if(j.ev.length>20)j.ev=j.ev.slice(-20)}
/* potencial: teto escondido dos jovens (até 23 anos). O jogo mostra só uma faixa provável. */
function potNovo(ovr,ida,base){if(ida>23)return 0;return Math.min(92,Math.round(ovr+(base?RI(4,20)+(S.g.baseLvl||0)*2:RI(0,10)*(24-ida)/6)))}
function potFaixa(j){if(!j.pot)return null;const G=S.g,w=Math.max(2,9-(G.baseLvl||0)*1.5-(G.dir?G.dir.faro-1:0)|0),ww=j.obs?Math.max(1,w-3):w,a=hashS(String(j.id))%(ww+1);let lo=j.pot-a,hi=j.pot+ww-a;lo=Math.max(lo,j.ovr);hi=Math.min(92,Math.max(hi,lo));return [lo,hi]}
const potSort=j=>{const f=potFaixa(j);return f?(f[0]+f[1])/2:j.ovr};
function mkElenco(f){const e=[];POSL.forEach((p,i)=>{e.push(mkJog(clamp(f+R(-7,5),40,85),RI(21,33),p))});
  for(let i=0;i<3;i++)e.push(mkJog(f+R(-5,1),RI(17,19),pick(['MEI','ATA','LAT','ZAG']),true));return e}
/* fora por seleção ou afastamento: j.fora={ate:semana absoluta,m:motivo} */
const foraJ=j=>!!(j.fora&&j.fora.ate>=S.g.abs);
function forca(){const G=S.g,ps=G.ele.map(p=>foraJ(p)||p.les&&hashS(p.id+G.abs)%2?p.ovr*.5:p.ovr).sort((a,b)=>b-a).slice(0,11);return avg(ps)+G.tec.q*.6+(G.ind.ves-50)/20-3+((G.obras||{}).ct||0)+(G.estudo===G.abs?1.5:0)}
const nivelDiv=()=>avg(S.g.clubs.filter(c=>c.div===meu().div&&c.id!==S.g.clube).map(c=>c.f));

/* ---------- novo jogo ---------- */
function newGame(){const st=UI.setup;
  S={sv:SAVE_VERSION,nome:st.nome.trim()||'Fulano de Tal',sx:st.sx,phase:'tut',tut:0,el:null,tent:0,man:{},seenV:VERSION,escolha:st.clube,desafio:st.des&&st.des!=='normal'?st.des:null,real:st.des==='real'?1:0};save()}
function startMandato(){const id=S.escolha,W=S.mundo,G=S.g={ano:W?W.ano:2027,abs:1,sem:1,mand:1,temp:1,h:HSEM,clube:id,nid:1,clubs:W?W.clubs:CLUBES.map(c=>Object.assign({},c)),
  ele:[],tec:{n:nomeP(),q:2,sal:15e4,fim:2028},cx:0,divs:[],pats:[],soc:0,preco:40,antecip:0,baseLvl:0,obras:{},obra:null,prom:null,salAdj:1,opex:0,
  ind:{con:55,tor:50,ves:55,cre:40},pz:[],pautas:[],fut:[],msgs:[],dia:[],pop:[],hist:[],conq:{},merc:[],res:[],tab:{},fix:{},
  st:{mov:[],rec:0,desp:0,atr:0,vendas:0,divIni:0},used:{},acts:{},fimMot:null,propina:0,opo:null,camp:null,promC:null,consH:[],vendP:[],patOf:null,tecCand:null,cont:null,contProx:null,agenda:null,agU:{},sems:SEMS_NOVO};G.tec.est='equil';G.opo=opoNova();
  const c=cl(id),D=DIVS[c.div],por=c.por,RL=S.real?realOf(c):null;if(RL)G.ek=realK(c);
  G.soc=Math.round(SOCB[por-1]*D.soc);G.pats.push({n:pick(['Construtora Horizonte','Banco Regional','Rede Bom Preço','Grupo Atlântico'])+' (master)',v:Math.round(patB()*(.6+.2*por)/1e4)*1e4,fim:G.abs+76});
  G.preco=[20,30,40,60,80][clamp(DORD.length-1-DORD.indexOf(c.div)+(por>=4?1:0),0,4)];
  G.ele=mkElenco(c.f);const rec=recM();
  G.tec.sal=Math.round(rec*.04/1000)*1000;G.tec.q=2+(por>=4?.5:0);
  const fol0=G.ele.reduce((s,p)=>s+p.sal,0),bil0=publico(G.preco)*G.preco*(D.jogos||19)/9;G.salAdj=((rec+bil0)*.66)/fol0;G.ele.forEach(p=>{p.sal=Math.max(3000,Math.round(p.sal*G.salAdj/1000)*1000)});
  G.opex=Math.round(rec*.03/1000)*1000;G.cx=Math.round(rec*.9/1e4)*1e4;
  const DV=rec*R(...({C:[8,11],D:[5,7]}[c.div]||[10,14]))*(W&&W.dvx||1),r5=x=>Math.round(x/1e4)*1e4;
  if(RL)realDividas(c,rec);else{addDiv('Bancos',r5(DV*.6),.019,r5(DV*.6*.03),'banco');addDiv('Fornecedores e prestadores',r5(DV*.15),.01,r5(DV*.15*.08),'forn');addDiv('Acordos trabalhistas antigos',r5(DV*.25),.005,r5(DV*.25*.05),'trab')}
  G.st.divIni=G.divIni=RL?G.real.dv:dividaT();
  novaTemporadaFix();candDir();G.props=[];G.dirOrc='eq';inicioMes();copaNova();
  msg('Seu Abílio, conselheiro mais antigo','Parabéns pela vitória. Agora começa a parte difícil. Ninguém aqui sabe o tamanho real da dívida; descubra antes que ela descubra você.');
  msg('Conselho de futebol','O clube está sem diretor de futebol: sem ele, ninguém traz reforço. Escolha um na aba Elenco antes que a janela feche.');
  msg('Diretoria financeira','Os vencimentos da folha e das parcelas estão na aba Prazos. Pagar é com você: o sistema não paga sozinho.');
  desafAplica();planAbre();G.metas=metasNovas();S.phase='car';spawnPauta('ingresso');spawnPauta('aposta');save()}

/* ---------- calendário e tabela ---------- */
function fixtures(ids,turnos){if(ids.length%2)ids=ids.concat([-1]);const n=ids.length,a=ids.slice(),rs=[];for(let r=0;r<n-1;r++){const ro=[];for(let i=0;i<n/2;i++){const h=a[i],w=a[n-1-i];ro.push(r%2?[w,h]:[h,w])}rs.push(ro);a.splice(1,0,a.pop())}const rr=rs.map(ro=>ro.filter(m=>m[0]>=0&&m[1]>=0));return turnos===1?rr:rr.concat(rr.map(ro=>ro.map(([h,w])=>[w,h])))}
/* Séries com grupos (DIVS[d].grp, hoje só a D): grupos regionais em turno e returno e mata-mata de ida e volta.
   G.grp[d] = grupos (listas de ids); G.mm[d] = {nG: rodadas de grupo, f: fase atual (-1 = grupos), ties, po (playoff), lv: fase alcançada, hist} */
function completaD(){const G=S.g;if(!G.clubs.some(c=>c.sg&&c.div==='D'))return;const alvo=CLUBES.filter(c=>c.div==='D').length;let n=G.clubs.filter(c=>c.div==='D').length;
  CLUBES.filter(c=>c.div==='D'&&!G.clubs.some(x=>x.n===c.n)).forEach(c=>{if(n>=alvo)return;G.clubs.push(Object.assign({},c,{id:G.clubs.length}));n++})}
function novaTemporadaFix(){const G=S.g;completaD();G.tab={};G.fix={};G.grp={};G.mm={};
  DORD.forEach(d=>{const ids=shuffle(G.clubs.filter(c=>c.div===d).map(c=>c.id)),F=DIVS[d].grp;G.tab[d]={};ids.forEach(i=>G.tab[d][i]={j:0,v:0,e:0,d:0,gp:0,gc:0,p:0});
    if(F&&ids.length>=F.tam*4){const geo=ids.slice().sort((a,b)=>UFGEO.indexOf(cl(a).uf)-UFGEO.indexOf(cl(b).uf)||String(cl(a).cid).localeCompare(String(cl(b).cid))||a-b);
      const ng=F.ng||Math.round(ids.length/F.tam),gs=[];for(let i=0;i<ng;i++)gs.push(geo.slice(Math.round(i*ids.length/ng),Math.round((i+1)*ids.length/ng)));
      const fx=gs.map(g=>fixtures(shuffle(g),2)),nr=Math.max(...fx.map(f=>f.length));G.fix[d]=[];for(let r=0;r<nr;r++)G.fix[d].push([].concat(...fx.map(f=>f[r]||[])));
      G.grp[d]=gs;G.mm[d]={nG:nr,f:-1,ties:[],po:[],lv:{},seed:{},hist:[]}}
    else{G.fix[d]=ids.length?fixtures(ids,DIVS[d].turnos):[];const Q=DIVS[d].qd;if(Q&&ids.length>=Q.passam*2&&G.fix[d].length+8<=SEMT()){G.qd=G.qd||{};G.qd[d]={nG:G.fix[d].length,f:-1,grp:[],qt:{},fin:null,lv:{},seed:{}}}}});
  G.pf={};DORD.forEach(d=>{const P=DIVS[d].pf,n=(G.fix[d]||[]).length;if(P&&n&&Object.keys(G.tab[d]).length>=8&&n+2<=SEMT())G.pf[d]={nG:n,f:-1,ties:[],lv:{}}});
  if(G.qd)Object.keys(G.qd).forEach(d=>{if(!G.fix[d]||!G.qd[d]||G.qd[d].nG!==G.fix[d].length)delete G.qd[d]})}
function ordemIds(d,ids){const T=S.g.tab[d];return ids.slice().sort((a,b)=>T[b].p-T[a].p||T[b].v-T[a].v||(T[b].gp-T[b].gc)-(T[a].gp-T[a].gc)||T[b].gp-T[a].gp||a-b)}
function ordem(d){return ordemIds(d,Object.keys(S.g.tab[d]).map(Number))}
const mmDe=d=>S.g.mm&&S.g.mm[d];
const nomeG=i=>'A'+(i+1);
const grupoDe=(d,id)=>S.g.grp&&S.g.grp[d]?S.g.grp[d].findIndex(g=>g.includes(id)):-1;
/* classificação final: nas séries com mata-mata, vale a fase alcançada; depois, a campanha nos grupos */
function classif(d){const o=ordem(d),M=mmDe(d),Q=qdDe(d),P=pfDe(d);if(P&&P.f>0)return o.slice().sort((a,b)=>(P.lv[b]>=2?P.lv[b]:0)-(P.lv[a]>=2?P.lv[a]:0)||o.indexOf(a)-o.indexOf(b));if(Q&&Q.f>=0)return o.slice().sort((a,b)=>(Q.lv[b]||0)-(Q.lv[a]||0)||(Q.lv[a]===1&&Q.lv[b]===1&&Q.f>0?qdOrdem(Q,[a,b])[0]===a?-1:1:0)||o.indexOf(a)-o.indexOf(b));if(!M||M.f<0)return o;return o.slice().sort((a,b)=>(M.lv[b]||0)-(M.lv[a]||0)||o.indexOf(a)-o.indexOf(b))}
const posMeu=()=>classif(meu().div).indexOf(S.g.clube)+1;
function mkTies(M,pares){return pares.map(([x,y])=>{const [a,b]=(M.seed[x]||0)<=(M.seed[y]||0)?[x,y]:[y,x];return {a,b,j:[],w:null,ga:0,gb:0,pen:0}})}
function legs(d){const M=mmDe(d),t=M.ties.concat(M.po);S.g.fix[d].push(t.map(x=>[x.b,x.a]),t.map(x=>[x.a,x.b]))}
function fechaTie(t){let ga=0,gb=0;t.j.forEach(([h,w,x,y])=>{if(h===t.a){ga+=x;gb+=y}else{ga+=y;gb+=x}});t.ga=ga;t.gb=gb;if(ga===gb){t.pen=1;t.w=chance(.5)?t.a:t.b}else t.w=ga>gb?t.a:t.b}
function mmAvanca(d){const G=S.g,M=mmDe(d);if(!M)return;const r=G.sem;
  if(r===M.nG&&M.f<0){const F=DIVS[d].grp,gs=G.grp[d],q=[];gs.forEach((g,i)=>ordemIds(d,g).forEach((id,k)=>{if(k<F.passam)q.push({id,g:i,k})}));
    gs.forEach(g=>g.forEach(id=>M.lv[id]=0));q.forEach(x=>M.lv[x.id]=1);
    const all=ordem(d);q.slice().sort((x,y)=>x.k-y.k||all.indexOf(x.id)-all.indexOf(y.id)).forEach((x,i)=>M.seed[x.id]=i);
    const P=(g,k)=>(q.find(x=>x.g===g&&x.k===k)||{}).id,pares=[];
    for(let g=0;g+1<gs.length;g+=2){const h=g+1;pares.push([P(g,0),P(h,3)],[P(h,1),P(g,2)],[P(h,0),P(g,3)],[P(g,1),P(h,2)])}
    M.ties=mkTies(M,pares.filter(x=>x[0]!=null&&x[1]!=null));M.f=0;legs(d);return}
  if(M.f<0||M.f>=FASES.length||r<=M.nG||(r-M.nG)%2)return;
  M.ties.forEach(fechaTie);M.po.forEach(fechaTie);const f=M.f;M.hist.push({f,ties:M.ties,po:M.po});
  M.ties.forEach(t=>M.lv[t.w]=f+2);M.po.forEach(t=>M.lv[t.w]=4.5);
  const ws=M.ties.map(t=>t.w),ls=M.ties.map(t=>t.w===t.a?t.b:t.a);M.po=[];
  if(ws.length<2){M.f=FASES.length;M.ties=[];return}
  const pares=[];for(let i=0;i+1<ws.length;i+=2)pares.push([ws[i],ws[i+1]]);
  M.ties=mkTies(M,pares);if(FASES[f]==='Quartas de final'){const pp=[];for(let i=0;i+1<ls.length;i+=2)pp.push([ls[i],ls[i+1]]);M.po=mkTies(M,pp)}
  M.f=f+1;legs(d)}
/* Série C no formato real: primeira fase em turno único; os 8 primeiros vão a dois quadrangulares (1º, 4º, 5º e 8º; 2º, 3º, 6º e 7º)
   em turno e returno; sobem os 2 primeiros de cada grupo e os líderes fazem a final em ida e volta.
   G.qd[d] = {nG: rodadas da 1ª fase, f: -1 1ª fase, 0 quadrangular, 1 final, 2 encerrada; grp; qt: tabela do quadrangular; fin; lv; seed}
   lv: 1 quadrangular, 2 acesso, 3 vice, 4 campeão */
const qdDe=d=>S.g.qd&&S.g.qd[d];
/* rebaixados de uma série: na C, 2 enquanto ela não chega a 28 clubes (transição real de 2026-2028); depois o jogo usa 6 (a conferir) */
function caiDe(d){const D=DIVS[d];if(!D.qd)return D.cai||SOBE;return S.g.clubs.filter(c=>c.div===d).length<D.qd.alvo?D.cai:D.qd.caiAlvo}
const qdGrupo=(Q,id)=>Q.grp.findIndex(g=>g.includes(id));
function qdOrdem(Q,ids){const T=Q.qt;return ids.slice().sort((a,b)=>T[b].p-T[a].p||T[b].v-T[a].v||(T[b].gp-T[b].gc)-(T[a].gp-T[a].gc)||T[b].gp-T[a].gp||Q.seed[a]-Q.seed[b])}
function qdJogo(Q,h,w,a,b){if(Q.f===0)[[h,a,b],[w,b,a]].forEach(([i,x,y])=>{const t=Q.qt[i];if(!t)return;t.j++;t.gp+=x;t.gc+=y;if(x>y){t.v++;t.p+=3}else if(x===y){t.e++;t.p++}else t.d++});
  else if(Q.f===1&&Q.fin)Q.fin.j.push([h,w,a,b])}
function qdAvanca(d){const G=S.g,Q=qdDe(d);if(!Q)return;const r=G.sem,F=DIVS[d].qd;
  if(Q.f<0&&r===Q.nG){const o=ordem(d).slice(0,F.passam);o.forEach((id,i)=>{Q.seed[id]=i;Q.lv[id]=1;Q.qt[id]={j:0,v:0,e:0,d:0,gp:0,gc:0,p:0}});
    Q.grp=F.grupos.map(g=>g.map(i=>o[i]));const fx=Q.grp.map(g=>fixtures(g.slice(),2));for(let k=0;k<fx[0].length;k++)G.fix[d].push([].concat(...fx.map(f=>f[k]||[])));Q.f=0;return}
  if(Q.f===0&&r===Q.nG+6){const ws=Q.grp.map(g=>{const o=qdOrdem(Q,g);o.slice(0,2).forEach(id=>Q.lv[id]=2);return o[0]});
    const [a,b]=Q.seed[ws[0]]<=Q.seed[ws[1]]?ws:[ws[1],ws[0]];Q.fin={a,b,j:[],w:null,ga:0,gb:0,pen:0};G.fix[d].push([[b,a]],[[a,b]]);Q.f=1;return}
  if(Q.f===1&&r===Q.nG+8){const t=Q.fin;fechaTie(t);Q.lv[t.w]=4;Q.lv[t.w===t.a?t.b:t.a]=3;Q.f=2}}
/* Série B no formato real (DIVS.B.pf): 38 rodadas; sobem os 2 primeiros e os vencedores do playoff 3º x 6º e 4º x 5º, em ida e volta,
   com a volta na casa do mais bem colocado. G.pf[d] = {nG, f: -1 pontos corridos, 0 playoff, 1 encerrado, ties, lv}; lv: 3 acesso direto, 2 acesso no playoff, 1 playoff */
const pfDe=d=>S.g.pf&&S.g.pf[d];
const pfTie=(P,id)=>P.ties.find(t=>t.a===id||t.b===id);
/* empate no agregado: avança o mais bem colocado na tabela (regra do jogo, a conferir) */
function pfFecha(t){let ga=0,gb=0;t.j.forEach(([h,w,x,y])=>{if(h===t.a){ga+=x;gb+=y}else{ga+=y;gb+=x}});t.ga=ga;t.gb=gb;t.w=ga>=gb?t.a:t.b;t.camp=ga===gb?1:0}
function pfAvanca(d){const G=S.g,P=pfDe(d);if(!P)return;const r=G.sem,F=DIVS[d].pf;
  if(P.f<0&&r===P.nG){const o=ordem(d);o.slice(0,F.diretos).forEach(id=>P.lv[id]=3);P.ties=F.cruz.map(([x,y])=>{P.lv[o[x]]=1;P.lv[o[y]]=1;return {a:o[x],b:o[y],sa:x+1,sb:y+1,j:[],w:null,ga:0,gb:0}});
    G.fix[d].push(P.ties.map(t=>[t.b,t.a]),P.ties.map(t=>[t.a,t.b]));P.f=0;return}
  if(P.f===0&&r===P.nG+2){P.ties.forEach(t=>{pfFecha(t);P.lv[t.w]=2});P.f=1}}
/* situação do clube na série, para painel, avisos e metas */
/* acesso já garantido na temporada em curso (antes da virada de divisão) */
function acessoGar(){const G=S.g,d=meu().div,id=G.clube,M=mmDe(d),Q=qdDe(d),P=pfDe(d);if(DORD.indexOf(d)<=0)return false;
  if(P&&P.f>=0)return (P.lv[id]||0)>=2;if(Q)return Q.f>=1&&(Q.lv[id]||0)>=2;if(M)return M.f>=0&&(M.lv[id]||0)>=5;return false}
function situ(){const G=S.g,d=meu().div,id=G.clube,M=mmDe(d),t=G.tab[d][id],Q=qdDe(d),P=pfDe(d);
  if(P&&P.f>=0){const o=ordem(d),p=o.indexOf(id)+1,lv=P.lv[id]||0,n=o.length;if(lv===3)return {pos:p,n,txt:`${p}º lugar · acesso direto`};
    if(lv===2)return {pos:p,n,txt:`${p}º lugar · acesso no playoff`};if(lv===1)return P.f===0?{pos:p,n,txt:`${p}º lugar · playoff de acesso`}:{pos:p,n,txt:`${p}º lugar · eliminado no playoff`};return {pos:p,n,txt:p+'º lugar'}}
  if(Q){const o=ordem(d),p=o.indexOf(id)+1,lv=Q.lv[id]||0;if(Q.f<0)return {pos:p,n:o.length,txt:t&&t.j?p+'º lugar na primeira fase':'antes da estreia'};
    if(!lv)return {pos:p,n:o.length,txt:`${p}º na primeira fase · fora do quadrangular`};
    if(Q.f===0){const g=qdGrupo(Q,id),q=qdOrdem(Q,Q.grp[g]),k=q.indexOf(id)+1;return {pos:k,n:4,txt:`${k}º no Grupo ${'BC'[g]} do quadrangular`}}
    if(Q.f===1)return lv===2&&(Q.fin.a===id||Q.fin.b===id)?{pos:1,n:4,txt:'Final · acesso garantido'}:lv===2?{pos:2,n:4,txt:'Acesso garantido'}:{pos:3,n:4,txt:'Eliminado no quadrangular'};
    return lv===4?{pos:1,n:4,txt:'Campeão'}:lv===3?{pos:2,n:4,txt:'Vice-campeão · acesso'}:lv===2?{pos:2,n:4,txt:'Acesso no quadrangular'}:{pos:3,n:4,txt:'Eliminado no quadrangular'}}
  if(!M){const o=ordem(d),p=o.indexOf(id)+1;return {pos:p,n:o.length,txt:t&&t.j?p+'º lugar':'antes da estreia'}}
  if(M.f<0){const g=grupoDe(d,id),o=ordemIds(d,G.grp[d][g]),p=o.indexOf(id)+1;return {pos:p,n:o.length,txt:t.j?`${p}º no Grupo ${nomeG(g)}`:`Grupo ${nomeG(g)}, antes da estreia`}}
  const lv=M.lv[id]||0;
  if(M.po.some(x=>x.a===id||x.b===id))return {pos:1,n:4,txt:'Playoff de acesso'};
  if(M.f<FASES.length&&lv===M.f+1)return {pos:1,n:4,txt:FASES[M.f]+(lv>=5?' · acesso garantido':'')};
  if(lv>=7)return {pos:1,n:4,txt:'Campeão'};
  if(lv>=6)return {pos:2,n:4,txt:M.f<FASES.length?'Final · acesso garantido':'Vice-campeão · acesso'};
  if(lv>=5)return {pos:3,n:4,txt:'Semifinalista · acesso'};
  if(lv===4.5)return {pos:3,n:4,txt:'Acesso pelo playoff'};
  if(lv===0)return {pos:6,n:6,txt:'Eliminado na fase de grupos'};
  return {pos:4,n:4,txt:'Eliminado · '+(lv===4?'quartas e playoff':FASES[lv-1])}}
const semJogos=()=>!(S.g.fix[meu().div]||[]).slice(S.g.sem-1).some(ro=>ro.some(m=>m.includes(S.g.clube)));
function rotRod(sem){const G=S.g,d=meu().div,M=mmDe(d),Q=qdDe(d),P=pfDe(d);sem=sem||G.sem;
  if(P&&sem>P.nG)return sem<=P.nG+2?`playoff de acesso · ${sem-P.nG===1?'ida':'volta'}`:'fim da série';
  if(Q){if(sem<=Q.nG)return `primeira fase · rodada ${sem} de ${Q.nG}`;if(sem<=Q.nG+6)return `quadrangular · rodada ${sem-Q.nG} de 6`;if(sem<=Q.nG+8)return `final · ${sem-Q.nG===7?'ida':'volta'}`;return 'fim da série'}
  if(!M){const n=P?P.nG:ultRod();return sem<=n?`rodada ${sem} de ${n}`:'fim da série'}
  if(sem<=M.nG)return `fase de grupos · rodada ${sem} de ${M.nG}`;
  const k=sem-M.nG-1,f=Math.floor(k/2);if(f>=FASES.length)return 'fim da série';
  return `${f===4&&M.po.some(x=>x.a===G.clube||x.b===G.clube)?'Playoff de acesso':FASES[f]} · ${k%2?'volta':'ida'}`}
const rivais=()=>{const G=S.g,d=meu().div,g=grupoDe(d,G.clube),Q=qdDe(d);if(Q&&Q.f===0&&qdGrupo(Q,G.clube)>=0)return Q.grp[qdGrupo(Q,G.clube)].filter(i=>i!==G.clube);return g>=0?G.grp[d][g].filter(i=>i!==G.clube):G.clubs.filter(x=>x.div===d&&x.id!==G.clube).map(x=>x.id)};
function prox(){const G=S.g,d=meu().div,ro=G.fix[d][G.sem-1];if(G.sem>SEMT()||!ro)return null;const m=ro.find(x=>x.includes(G.clube));if(!m)return null;return {casa:m[0]===G.clube,adv:m[0]===G.clube?m[1]:m[0]}}
const ultRod=()=>(S.g.fix[meu().div]||[]).length;
function fOf(id){return id===S.g.clube?forca():cl(id).f+R(-2,2)}
/* a diferença de força é suavizada (tanh) para que jogos entre séries distantes deem placares de futebol */
/* placar: fh já traz o mando; meLado diz de que lado está o meu clube, para o estilo do técnico */
function lambF(fh,fw,neu,meLado){const d=12*Math.tanh((fh-fw)/12);let lh=(neu?1.17:1.3)*Math.exp(d/14),lw=(neu?1.17:1.05)*Math.exp(-d/14);
  if(meLado){const T=estT(),gf=T.gf||1,gs=T.gs||1;if(meLado==='h'){lh*=gf;lw*=gs}else{lw*=gf;lh*=gs}}return [lh,lw]}
function placarF(fh,fw,neu,meLado){const [lh,lw]=lambF(fh,fw,neu,meLado),I=meLado?interPlacar(lh,lw,meLado):null;return I||[poisson(lh),poisson(lw)]}
/* mando vendido (pauta 'mando'): o jogo em casa da semana perde a vantagem */
const mandoFora0=()=>{const m=S.g.mandoV;return !!m&&m.ano===S.g.ano&&m.sem===S.g.sem},mandoFora=h=>h===S.g.clube&&INTC==='liga'&&mandoFora0();
function jogo(h,w,neu){const G=S.g;return placarF(fOf(h)+(neu||mandoFora(h)?0:2.5),fOf(w),neu,h===G.clube?'h':w===G.clube?'w':null)}
const placar2=(fa,fb)=>placarF(fa+2.5,fb,false,null);
const publico=pr=>Math.round(Math.min(capOf(),PUBB[porMeu()-1]*DIVS[meu().div].pub*(.5+S.g.ind.tor/100)*(1+S.g.res.slice(0,3).filter(x=>x==='v').length*.08)*Math.pow(40/pr,.8)*(typeof arenaDem==='function'?arenaDem():1)));
function rodada(){const G=S.g,r=G.sem-1;let mine=null;
  const at=divsAtivas();at.forEach(d=>{const M=mmDe(d),mm=M&&M.f>=0,Q=qdDe(d),qq=Q&&Q.f>=0,P=pfDe(d),pp=P&&P.f===0;(G.fix[d][r]||[]).forEach(([h,w])=>{const [a,b]=jogo(h,w),T=G.tab[d];
    if(pp){const t=pfTie(P,h);if(t)t.j.push([h,w,a,b])}else if(qq)qdJogo(Q,h,w,a,b);else if(mm){const t=M.ties.concat(M.po).find(x=>x.a===h&&x.b===w||x.a===w&&x.b===h);if(t)t.j.push([h,w,a,b])}
    else [[h,a,b],[w,b,a]].forEach(([i,x,y])=>{const t=T[i];t.j++;t.gp+=x;t.gc+=y;if(x>y){t.v++;t.p+=3}else if(x===y){t.e++;t.p++}else t.d++});
    if(h===G.clube||w===G.clube)mine={h,w,a,b}})});
  at.forEach(mmAvanca);at.forEach(qdAvanca);at.forEach(pfAvanca);
  return mine}

/* ---------- mês: receitas, juros, folha e parcelas ---------- */
function inicioMes(){const G=S.g;let rec=0;
  const tv=G.antecip>0?0:tvM();if(G.antecip>0){G.antecip--;dia('Cota de TV antecipada: nada a receber neste mês.')}
  rec+=tv;G.pats.forEach(p=>{if(!p.parado)rec+=p.v});rec+=G.soc*45;const lj=lojaM();rec+=lj;
  G.cx+=rec;G.st.rec+=rec;G.st.mov.push([G.abs,rec]);
  dia(`${mesN(G.sem)}: entraram ${mi(rec)} (TV ${mi(tv)}, patrocínio ${mi(patM())}, sócios ${mi(G.soc*45)}${lj?', loja '+mi(lj):''}).`);
  if(G.cx<0){const j=Math.round(-G.cx*.04);G.cx-=j;G.st.desp+=j;G.ind.cre=clamp(G.ind.cre-3,0,100);dia(`Cheque especial: ${mi(j)} de juros sobre o caixa negativo.`)}
  G.divs.forEach(d=>{if(d.saldo>0){const j=Math.round(d.saldo*d.j);d.saldo+=j}});aplMes();
  addPz('Folha de '+mesN(G.sem),folhaM(),G.abs+3,'folha');
  G.divs.filter(d=>d.saldo>0).forEach(d=>{const v=Math.min(d.parc,d.saldo-parcAberta(d.id));if(v>1000)addPz('Parcela · '+d.n,v,G.abs+3,'parc',d.id)});
  {const tx=(G.ind.tor-50)/800+.008*((G.obras||{}).soc||0),mx=socMax();G.soc=Math.round(G.soc>mx?Math.max(mx,G.soc*.97):G.soc+G.soc*tx*(tx>0?Math.max(0,1-G.soc/mx):1))}if(estT()===ESTT.motiv)ef({ves:1});
  G.pats=G.pats.filter(p=>{if(p.fim<=G.abs){msg('Comercial','Terminou o contrato de patrocínio: '+p.n+'.');return false}return true})}
function pagar(id){const G=S.g,z=G.pz.find(x=>x.id===id);if(!z)return;if(G.cx<z.val){toast('Caixa insuficiente.');return}
  G.cx-=z.val;G.st.desp+=z.val;G.st.mov.push([G.abs,-z.val]);G.pz=G.pz.filter(x=>x!==z);
  if(z.tp==='parc'){const d=G.divs.find(x=>x.id===z.ref);if(d){d.saldo-=z.val;ajustaParc(d.id);if(d.saldo<=1000){d.saldo=0;G.pz=G.pz.filter(x=>!(x.tp==='parc'&&x.ref===d.id));msg('Financeiro','Dívida quitada: '+d.n+'.');dia('Dívida quitada: '+d.n);conq('quitou')}}}
  if(z.tp==='folha'&&z.atr){G.ind.ves=clamp(G.ind.ves+6,0,100);dia('Folha atrasada paga. O vestiário respira.')}
  snd('ok');toast('Pago: '+z.lbl)}
function atrasos(){const G=S.g;G.pz.filter(z=>z.ate<=G.abs).forEach(z=>{
  if(!z.atr){G.st.atr++;if(z.tp==='folha'){G.st.atrF=(G.st.atrF||0)+1;notic(8,`Salários atrasados no ${meu().n}`,'Vestiário')}dia('Venceu sem pagamento: '+z.lbl+'.')}
  z.atr++;
  if(z.tp==='folha'){ef({ves:-7,con:-2,tor:-1});if(z.atr===1)msg('Capitão','Presidente, o grupo está sem salário. A gente vai jogar, mas não dá para segurar por muito tempo.');if(z.atr===5)addPauta('greve')}
  else if(z.tp==='parc'){const d=G.divs.find(x=>x.id===z.ref);if(z.atr===1&&d){d.saldo+=Math.round(z.val*.02);ef({cre:-6,con:-2})}else ef({cre:-1})}
  else if(z.tp==='avulso'){if(z.atr===1)ef({cre:-5,con:-3})}})}

/* ---------- semana ---------- */
function endWeek(){const G=S.g;if(S.phase!=='car')return;
  G.dia=[];elencoCompleta();
  G.pautas.filter(c=>!c.res&&c.ate<=G.abs).forEach(c=>perderPauta(c));
  atrasos();promessa();
  /* jogo da rodada */
  const p=prox(),rot=rotRod(),m=rodada();
  if(m){const nos=m.h===G.clube?m.a:m.b,eles=m.h===G.clube?m.b:m.a,adv=cl(m.h===G.clube?m.w:m.h),casa=m.h===G.clube;
    const r=nos>eles?'v':nos===eles?'e':'d';G.res.unshift(r);G.res=G.res.slice(0,10);
    const cla=classico(adv.id);let bil=0,pub=0;if(casa){const je=G.jogoEsp&&(!G.jogoEsp.s||G.jogoEsp.s===G.sem&&G.jogoEsp.riv===adv.id)?G.jogoEsp:null,pr=je?je.p:G.preco;pub=je?je.pub:publico(pr);if(cla&&!je)pub=Math.min(capOf(),Math.round(pub*1.5));bil=pub*pr;if(je)G.jogoEsp=null;if(G.mandoV&&G.mandoV.ano===G.ano&&G.mandoV.sem===G.sem){bil=0;pub=0}G.cx+=bil;G.st.rec+=bil;G.st.mov.push([G.abs,bil]);}
    ef(r==='v'?{tor:1+(cla?3:0)+(estT()===ESTT.ofens?1:0),ves:1+(cla?1:0)}:r==='d'?{tor:-1-(cla?3:0),ves:-1-(cla?1:0)}:{});
    if(cla){const c=G.st.cla=G.st.cla||{j:0,v:0,d:0};c.j++;if(r==='v')c.v++;if(r==='d')c.d++}
    const tie=(()=>{const M=mmDe(meu().div),Q=qdDe(meu().div),P=pfDe(meu().div);if(P&&P.f===1&&G.sem===P.nG+2){const t=pfTie(P,G.clube);if(t)return t}if(Q&&Q.f===2&&Q.fin&&(Q.fin.a===G.clube||Q.fin.b===G.clube)&&G.sem===Q.nG+8)return Q.fin;return M&&M.hist.length&&M.hist[M.hist.length-1].ties.concat(M.hist[M.hist.length-1].po).find(t=>(t.a===G.clube||t.b===G.clube)&&t.j.length&&t.j[t.j.length-1][0]===m.h&&t.j[t.j.length-1][1]===m.w&&G.sem-M.nG===2*(M.hist.length))})();
    G.pop.push({k:'jogo',mv:casa&&mandoFora0()?G.mandoV.cid:undefined,nos,eles,adv:adv.id,casa,pub,bil,r,rod:G.sem,rot,pos:posMeu(),st:situ().txt,cla:cla||undefined,agg:tie?{nos:tie.a===G.clube?tie.ga:tie.gb,eles:tie.a===G.clube?tie.gb:tie.ga,pen:tie.pen,camp:tie.camp,pas:tie.w===G.clube}:null,div:meu().div});
    dia(`${rot.charAt(0).toUpperCase()+rot.slice(1)}: ${casa?meu().n+' '+nos+' x '+eles+' '+adv.n:adv.n+' '+eles+' x '+nos+' '+meu().n+' (fora)'}${casa?` · público ${pub.toLocaleString('pt-BR')}, renda ${mi(bil)}`:''}.`)}
  const mc=copaSemana();
  if(mc){const casa=mc.h===G.clube&&!mc.F.neutro,nos=mc.h===G.clube?mc.a:mc.b,eles=mc.h===G.clube?mc.b:mc.a,adv=cl(mc.h===G.clube?mc.w:mc.h),r=nos>eles?'v':nos===eles?'e':'d';G.res.unshift(r);G.res=G.res.slice(0,10);
    let bil=0,pub=0;if(casa){pub=Math.min(capOf(),Math.round(publico(G.preco)*1.2));bil=pub*G.preco;G.cx+=bil;G.st.rec+=bil;G.st.mov.push([G.abs,bil])}
    ef(r==='v'?{tor:1}:r==='d'?{tor:-1}:{});
    const t=mc.t,fim=t.w!=null,ida=mc.F.w.length>1,agg=fim&&(ida||t.pen)?{nos:t.a===G.clube?t.ga:t.gb,eles:t.a===G.clube?t.gb:t.ga,pen:t.pen,pas:t.w===G.clube,unico:!ida}:null,rc='Copa do Brasil · '+mc.F.n+(ida?(mc.li?' · volta':' · ida'):'');
    G.pop.push({k:'jogo',nos,eles,adv:adv.id,casa,pub,bil,r,rod:G.sem,rot:rc,st:copaSitu(),agg,comp:'Copa do Brasil',div:meu().div});
    dia(`${rc}: ${meu().n} ${nos} x ${eles} ${adv.n}${casa?` · público ${pub.toLocaleString('pt-BR')}, renda ${mi(bil)}`:mc.F.neutro?' (campo neutro)':' (fora)'}${fim?' · '+copaSitu():''}.`)}
  const mx=contSemana()||mundSemana();
  if(mx){const r=mx.nos>mx.eles?'v':mx.nos===mx.eles?'e':'d';G.res.unshift(r);G.res=G.res.slice(0,10);let bil=0,pub=0;
    if(mx.casa){pub=Math.min(capOf(),Math.round(publico(G.preco)*1.3));bil=pub*G.preco;G.cx+=bil;G.st.rec+=bil;G.st.mov.push([G.abs,bil])}
    ef(r==='v'?{tor:1}:r==='d'?{tor:-1}:{});contDesgaste();
    G.pop.push({k:'jogo',nos:mx.nos,eles:mx.eles,ext:{n:mx.adv.n,pais:mx.adv.pais,c1:mx.adv.c1,c2:mx.adv.c2},casa:!!mx.casa,neutro:mx.casa==null,pub,bil,r,rod:G.sem,rot:mx.rot,st:mx.st,agg:mx.agg,comp:mx.comp||CONT[G.cont.c].n,div:meu().div});
    dia(`${mx.rot}: ${meu().n} ${mx.nos} x ${mx.eles} ${mx.adv.n}${mx.casa?` · público ${pub.toLocaleString('pt-BR')}, renda ${mi(bil)}`:mx.casa==null?' (campo neutro)':' (fora)'}.`)}
  G.cx-=opex();G.st.desp+=opex();
  ['con','tor','ves','cre'].forEach(k=>{const x=G.ind[k];G.ind[k]=Math.round(x+(50-x)*.04)});
  if(G.sem%4===0&&prox()){const s=situ(),k=Math.max(1,Math.round(s.n*.15));ef({con:s.pos<=k?3:s.pos>s.n-k?-3:0})}
  const md=(G.obras||{}).med||0;G.ele.forEach(j=>{if(j.les&&chance(.2+.1*md)){j.les=false;dia(j.n+' voltou de lesão.')}else if(j.cron&&!j.les&&chance(.3-.07*md))j.les=true});
  /* propostas por jogadores à venda */
  G.ele.filter(j=>j.venda).forEach(j=>{if(chance(.55)){const v=Math.round(valOf(j.ovr,j.ida)*R(.65,1.2)/1e5)*1e5;G.pop.push({k:'oferta',j:j.id,v,cl:pick(G.clubs.filter(c=>c.id!==G.clube&&DORD.indexOf(c.div)<=DORD.indexOf(meu().div)+1)).id})}});
  recJogos();jornalSemana();serieSnap();
  G.abs++;G.sem++;G.h=HSEM;G.acts={};agendaNova();if(G.sem===18&&G.sem<=SEMT())planAbre();
  if(G.sem<=SEMT()&&(G.sem-1)%4===0)inicioMes();
  G.fut.filter(f=>f.abs<=G.abs).forEach(futDispara);
  G.fut=G.fut.filter(f=>f.abs>G.abs);
  semanaDir();semanaObra();semanaPol();semanaVendas();semanaPat();semanaSaf();semanaAss();semanaExig();semanaArena();ambCheck();
  if(G.sem<=SEMT()){if(G.pautas.filter(c=>!c.res).length<3&&chance(.42))spawnPauta();if(G.sem>=3&&chance(.25))spawnEv()}
  if(G.cx<-recM()*1.5)ef({con:-4,cre:-3});
  if(G.ind.con<=8){fimJogo('afastado');return}
  if(G.sem>SEMT())fimTemporada();
  save()}

/* fotografia da semana, para a aba Análise */
/* foto da semana para a aba Análise; serieFoto() também dá o ponto "agora" da semana em curso, sem gravar */
function serieFoto(){const G=S.g,s=situ(),L=(G.serie||[])[(G.serie||[]).length-1],mesma=L&&L.y===G.ano;
  return {a:G.abs,y:G.ano,s:G.sem,d:meu().div,cx:Math.round(G.cx),dv:Math.round(dividaT()),con:G.ind.con,tor:G.ind.tor,ves:G.ind.ves,cre:G.ind.cre,p:s.pos,n:s.n,f:Math.round(forca()*10)/10,nv:Math.round(nivelDiv()*10)/10,
    tc:G.torc||null,rc:G.st.rec,dc:G.st.desp,r:Math.max(0,G.st.rec-(mesma?L.rc:0)),g:Math.max(0,G.st.desp-(mesma?L.dc:0))}}
function serieSnap(){const G=S.g;G.serie=G.serie||[];G.serie.push(serieFoto());
  if(G.serie.length>160)G.serie=G.serie.slice(-160)}

/* ---------- pautas ---------- */
function addPauta(k){const G=S.g,T=PAUTA[k],c={id:'p'+(G.nid++),k,abs0:G.abs,ate:G.abs+T.prazo,inv:{},res:null,v:{},hid:{}};T.make(c);G.pautas.unshift(c);G.used[k]=G.abs;
  addPz('Decidir: '+nomePt(c),0,c.ate,'pauta',c.id);msg(T.quem||'Secretaria','Nova pauta na sua mesa: '+nomePt(c)+'.');return c}
function spawnPauta(k){const G=S.g;if(k)return addPauta(k);
  const ok=Object.keys(PAUTA).filter(x=>!PAUTA[x].auto&&(!G.used[x]||G.abs-G.used[x]>=20)&&!G.pautas.some(c=>c.k===x&&!c.res)&&(!PAUTA[x].cond||PAUTA[x].cond(G)));
  if(ok.length)addPauta(pick(ok))}
const pauta=id=>S.g.pautas.find(c=>c.id===id);
function investigar(c,k){const G=S.g,I=PAUTA[c.k].inv.find(x=>x.k===k);if(!I||c.inv[k]||c.res)return;if(G.h<I.h){toast('Sem horas nesta semana.');return}G.h-=I.h;c.inv[k]=1;snd()}
function decidir(c,k){const G=S.g,T=PAUTA[c.k];if(c.res)return;const o=T.ops(c).find(x=>x.k===k);if(!o||o.dis&&o.dis(c))return;
  const q=T.q(c,k),best=T.ops(c).map(x=>[x.k,T.q(c,x.k)]).sort((a,b)=>b[1]-a[1])[0][0];
  const r=T.run(c,k)||{};c.res={op:k,q,best,txt:r.txt||'',e:r.e||'',abs:G.abs};
  G.pz=G.pz.filter(z=>!(z.tp==='pauta'&&z.ref===c.id));G.certas=(G.certas||0)+(q>=1?1:0);if(G.certas>=10)conq('certas');
  if(q>=1)snd('ok');else if(q<.4)snd('ruim')}
function perderPauta(c){const T=PAUTA[c.k],r=T.perder?T.perder(c):{txt:'O prazo passou sem decisão.'};c.res={op:null,q:0,best:null,txt:r.txt,e:r.e||'',abs:S.g.abs,perdeu:1};
  S.g.pz=S.g.pz.filter(z=>!(z.tp==='pauta'&&z.ref===c.id));msg('Secretaria','O prazo da pauta "'+nomePt(c)+'" passou sem decisão.');dia('Pauta sem decisão: '+nomePt(c)+'.')}

/* ---------- eventos ---------- */
function spawnEv(){const G=S.g,ok=EVT.filter(e=>!e.ag&&(!G.used['e_'+e.id]||(!e.once&&G.abs-G.used['e_'+e.id]>=20))&&(!e.cond||e.cond(G)));if(!ok.length)return;const e=pick(ok);G.used['e_'+e.id]=G.abs;G.pop.push({k:'ev',id:e.id})}
function evChoose(i){const G=S.g,p=G.pop[0],e=EVT.find(x=>x.id===p.id),o=tx(e.o,G)[i];if(p.ch!=null)return;p.ch=i;const r=o.run?o.run(G):null;p.r=(r&&r.txt)||o.r;p.e=ef(o.ef);if(r&&r.e)p.e=(p.e?p.e+' · ':'')+r.e}

/* ---------- ações da semana ---------- */
const ACOES=[
  {k:'reuniao',t:'Reunião com o elenco',h:2,d:'Vestiário +4. Uma vez por semana; feita toda semana, rende menos.',run:()=>{const G=S.g,n=(G.reuRec=(G.reuRec||[]).filter(a=>G.abs-a<4)).length;G.reuRec.push(G.abs);return {txt:n?'O grupo já ouviu o discurso.':'',e:ef({ves:[4,2,1,0][Math.min(n,3)]})}}},
  {k:'coletiva',t:'Entrevista coletiva',h:1,d:'Três perguntas dos repórteres. Você escolhe as respostas.',run:()=>{entrevista();return {}}},
  ];
/* compromissos da semana: 3 sorteados entre os que cabem na situação, sem repetir os da semana anterior */
function agendaNova(){const G=S.g;G.agU=G.agU||{};const prev=G.agenda||[];let ok=AGP.filter(a=>a.cond(G)&&!(a.uma&&G.agU[a.k]===G.ano)&&!prev.includes(a.k));if(ok.length<3)ok=AGP.filter(a=>a.cond(G)&&!(a.uma&&G.agU[a.k]===G.ano));G.agenda=shuffle(ok.map(a=>a.k)).slice(0,3)}
function acao(k){const G=S.g,fx=ACOES.find(x=>x.k===k),A=fx||((G.agenda||[]).includes(k)&&AGP.find(x=>x.k===k));if(!A||G.acts[k])return;if(!fx&&A.cond&&!A.cond(G)){toast('Esse compromisso não está mais disponível nesta semana.');return}if(G.h<A.h){toast('Sem horas nesta semana.');return}
  const c=A.custo?A.custo(G):0;if(c&&G.cx<c){toast('Caixa insuficiente.');return}if(c){G.cx-=c;G.st.desp+=c;G.st.mov.push([G.abs,-c])}
  G.h-=A.h;G.acts[k]=1;if(A.uma){G.agU=G.agU||{};G.agU[k]=G.ano}const r=A.run(G)||{};
  if(fx){const t=(r.txt?r.txt+' ':'')+(r.e||'');if(t)toast(t)}else if(r.txt)G.pop.unshift({k:'info',t:tx(A.t,G),txt:r.txt,e:[r.e,c?'−'+mi(c):''].filter(Boolean).join(' · ')})}

/* ---------- finanças ---------- */
const limiteCred=()=>Math.round(S.g.ind.cre/40*recM()*1.2/1e5)*1e5;
const taxaCred=()=>clamp(.042-S.g.ind.cre*.0003,.015,.045);
const parcela=(P,j,n)=>Math.round(P*j/(1-Math.pow(1+j,-n)));
function emprestimo(v){const G=S.g;if(semBanco()){toast('Desafio Sem banco: nenhum banco empresta para o clube.');return}if(v>limiteCred()-G.divs.filter(d=>d.tp==='emp').reduce((s,d)=>s+d.saldo,0)){toast('O banco não libera esse valor.');return}
  const j=taxaCred();addDiv('Empréstimo '+(G.ano)+' · '+f1(j*100)+'% a.m.',v,j,parcela(v,j,12),'emp');G.cx+=v;G.st.mov.push([G.abs,v]);ef({cre:-4});dia('Empréstimo de '+mi(v)+'.');toast('Empréstimo liberado: '+mi(v))}
function reneg(id){const G=S.g,d=G.divs.find(x=>x.id===id);if(!d||d.reneg>=G.hist.length+1)return;if(G.h<3){toast('Sem horas nesta semana.');return}G.h-=3;d.reneg=G.hist.length+1;
  if(chance(.25+G.ind.cre/150)){d.j=Math.round(d.j*.75*10000)/10000;d.parc=Math.round(d.parc*.85);ef({cre:2});toast('Renegociado: juros e parcela menores.');dia('Renegociação aceita: '+d.n)}else toast('O credor não aceitou. Pague em dia e tente na próxima temporada.')}

/* amortização parcial: paga parte do saldo; a parcela mensal continua a mesma, então o prazo encurta */
function amortVals(d){const G=S.g,max=Math.min(G.cx,d.saldo);const e=Math.pow(10,Math.floor(Math.log10(Math.max(1e4,d.saldo))));
  return [1,2,5,10,20,50].map(k=>k*e/10).filter(v=>v>=5e4&&v<d.saldo&&v<=max).slice(-2)}
function amortizar(id,v){const G=S.g,d=G.divs.find(x=>x.id===id);v=Math.round(v);if(!d||d.saldo<=0||v<=0)return;if(v>=d.saldo)return quitar(id);if(G.cx<v){toast('Caixa insuficiente.');return}
  G.cx-=v;G.st.desp+=v;G.st.mov.push([G.abs,-v]);d.saldo-=v;ajustaParc(id);
  const ec=Math.round(v*d.j);dia(`Amortização de ${mi(v)}: ${d.n}. Juros evitados no próximo mês: ${mi(ec)}.`);toast(`Amortizado ${mi(v)}. Saldo: ${mi(d.saldo)}.`);if(d.j>=.015)ef({cre:1})}
/* aplicação financeira: rende APL_TX ao mês (valor do jogo), carência de APL_CAR semanas; resgate antes da carência perde o rendimento.
   G.apl = {v: saldo aplicado, ren: rendimento acumulado, car: semana (abs) em que o resgate fica livre} */
const APL_TX=.008,APL_CAR=4;
function aplVals(){const G=S.g;if(G.cx<5e4)return [];const e=Math.pow(10,Math.floor(Math.log10(G.cx)));return [1,2,5,10,20,50].map(k=>k*e/10).filter(v=>v>=5e4&&v<=G.cx).slice(-3)}
function aplicar(v){const G=S.g;v=Math.round(v);if(v<=0||G.cx<v){toast('Caixa insuficiente.');return}
  G.cx-=v;G.apl=G.apl||{v:0,ren:0,car:0};const A=G.apl;A.pr=aplPr(A)+v;A.v+=v;A.rl=0;A.car=G.abs+APL_CAR;dia(`Aplicação de ${mi(v)}. Resgate sem perda ${semTxt(G.apl.car)}.`);toast(`Aplicado ${mi(v)}.`)}
/* pr: quanto foi aplicado (sem o rendimento); rl: rendimento ganho desde o último aporte, que se perde no resgate antes da carência */
const aplPr=A=>A.pr!=null?A.pr:Math.max(0,A.v-(A.ren||0));
const aplPerda=(A,v)=>S.g.abs<A.car?Math.round((A.rl||0)*Math.min(1,v/A.v)):0;
function rsgVals(){const A=S.g.apl;if(!A||A.v<=0)return [];const e=Math.pow(10,Math.floor(Math.log10(A.v)));return [1,2,5,10,20,50].map(k=>k*e/10).filter(v=>v>=5e4&&v<A.v*.9).slice(-3)}
function resgatar(v){const G=S.g,A=G.apl;if(!A||A.v<=0)return;v=+v>0?Math.min(+v,A.v):A.v;const tudo=v>=A.v-1000,perda=aplPerda(A,tudo?A.v:v),pr=aplPr(A);if(tudo)v=A.v;
  G.cx+=v-perda;A.pr=Math.max(0,pr-pr*v/A.v);A.rl=Math.max(0,(A.rl||0)-perda);A.v-=v;A.ren=Math.max(0,A.v-A.pr);
  dia(perda?`Resgate antes da carência: ${mi(v-perda)} de volta, perdendo ${mi(perda)} de rendimento.`:`Resgate da aplicação: ${mi(v)}.`);toast(`Resgatado ${mi(v-perda)}.`);if(A.v<1000)G.apl=null}
function aplMes(){const G=S.g,A=G.apl;if(!A||A.v<=0)return;const r=Math.round(A.v*APL_TX);A.pr=aplPr(A);A.v+=r;A.ren=A.v-A.pr;A.um=r;if(G.abs<A.car)A.rl=(A.rl||0)+r;G.st.rec+=r;G.st.mov.push([G.abs,r]);dia(`Aplicação rendeu ${mi(r)} no mês.`);
  const atr=G.pz.filter(z=>z.tp==='folha'&&z.atr).length;
  if(atr){ef({con:-3,ves:-2});msg('Conselho deliberativo',`O clube tem ${mi(A.v)} aplicado e ${atr>1?atr+' folhas atrasadas':'folha atrasada'}. Dinheiro rendendo no banco enquanto o salário atrasa não se explica.`)}}
function quitar(id){const G=S.g,d=G.divs.find(x=>x.id===id);if(!d||d.saldo<=0)return;if(G.cx<d.saldo){toast('Caixa insuficiente.');return}G.cx-=d.saldo;G.st.desp+=d.saldo;G.st.mov.push([G.abs,-d.saldo]);d.saldo=0;G.pz=G.pz.filter(z=>!(z.tp==='parc'&&z.ref===id));ef({cre:3});dia('Dívida quitada: '+d.n);conq('quitou');notic(6,`${meu().n} quita a dívida com ${d.n}`,'Finanças');toast('Dívida quitada: '+d.n)}
/* ---------- elenco e mercado ---------- */
/* ---------- diretor de futebol: o presidente contrata o diretor; o diretor traz os reforços; o presidente aprova ou veta ----------
   cand: candidatos (faro 1–5 e estilo visíveis; eti 0 = cobra comissão escondida, 1 = correto, 2 = rigoroso, escondida até pedir referências) */
const ESTILOS={garimpo:{n:'Garimpeiro',d:'Jovens baratos, com espaço para crescer',ida:[18,23],of:-2,fee:.75,sal:.9},
  equil:{n:'Equilibrado',d:'Jogadores prontos, a preço de mercado',ida:[21,29],of:0,fee:1,sal:1},
  medalhao:{n:'Medalhão',d:'Veteranos de nome, caros e prontos para jogar',ida:[28,33],of:2,fee:1.15,sal:1.2}};
const ORC={eco:{n:'Economia',of:-2,fee:.6,livre:.45},eq:{n:'Equilíbrio',of:0,fee:1,livre:.25},inv:{n:'Investir',of:3,fee:1.4,livre:.1}};
const NEED={GOL:2,ZAG:4,LAT:4,VOL:3,MEI:4,ATA:5};
function candDir(){const G=S.g,r=recM();G.cand=[0,1,2].map(()=>{const faro=RI(1,5),est=pick(Object.keys(ESTILOS)),eti=chance(.3)?0:chance(.6)?1:2;
  return {id:'d'+(G.nid++),n:nomeP(),faro,est,eti,ref:0,sal:Math.max(4000,Math.round(r*(.012+.006*faro)*(est==='medalhao'?1.2:1)/1000)*1000),car:RI(4,22)}})}
const multaDir=()=>S.g.dir?S.g.dir.sal*3:0;
function contratarDir(id){const G=S.g,c=(G.cand||[]).find(x=>x.id===id);if(!c)return;const m=multaDir();if(G.cx<m){toast('Caixa insuficiente para a multa do diretor atual.');return}
  if(G.dir){G.cx-=m;G.st.desp+=m;G.st.mov.push([G.abs,-m]);dia(`${G.dir.n} deixou a diretoria de futebol (multa de ${mi(m)}).`)}
  G.dir=Object.assign({},c,{desde:G.abs,traz:0,aprov:0});G.cand=G.cand.filter(x=>x!==c);G.props=[];msg('Diretoria de futebol',`${c.n} assumiu como diretor de futebol. "Na janela eu trago os nomes; a palavra final é sua, ${PRES().toLowerCase()}."`);snd('ok');toast('Contratado: '+c.n)}
function demitirDir(){const G=S.g;if(!G.dir)return;const m=multaDir();if(G.cx<m){toast('Caixa insuficiente para a multa.');return}
  G.cx-=m;G.st.desp+=m;G.st.mov.push([G.abs,-m]);dia(`${G.dir.n} foi demitido (multa de ${mi(m)}).`);G.dir=null;G.props=[];candDir();toast('Diretor demitido.')}
function refDir(id){const G=S.g,c=(G.cand||[]).find(x=>x.id===id);if(!c||c.ref)return;if(G.h<2){toast('Sem horas nesta semana.');return}G.h-=2;c.ref=1;snd()}
const REF=['"Nos dois últimos clubes, os reforços vinham sempre do mesmo empresário. Ninguém provou nada, mas ninguém esqueceu."','"Trabalhador e correto. Erra de vez em quando, mas nunca ouvi nada sobre dinheiro por fora."','"Rígido com contrato e com exame médico. Já perdeu jogador por recusar comissão."'];
/* carência: posição em que o elenco está mais fraco ou mais curto */
function carRank(){const G=S.g,fa=avg(G.ele.map(j=>j.ovr));
  return Object.keys(NEED).map(p=>{const js=G.ele.filter(j=>j.pos===p&&!j.cron).sort((a,b)=>b.ovr-a.ovr),top=js.slice(0,Math.ceil(NEED[p]/2));return {p,sc:(NEED[p]-js.length)*6+(fa-(top.length?avg(top.map(j=>j.ovr)):40))}}).sort((a,b)=>b.sc-a.sc).map(x=>x.p)}
function carencia(){return carRank()[0]}
/* elenco mínimo: abaixo de ELE_MIN a base sobe garotos para completar o grupo; abaixo de ELE_OK o diretor trabalha mais */
const ELE_MIN=18,ELE_OK=22;
function elencoCompleta(){const G=S.g;if(!G||!G.ele)return 0;let n=0;const ns=[];
  while(G.ele.length<ELE_MIN){const pos=carRank()[0],j=mkJog(clamp(nivelDiv()-9+(G.baseLvl||0)*2+R(-3,3),40,80),RI(17,19),pos,true);j.fim=G.ano+2;G.ele.push(j);ns.push(j.n+' ('+pos+')');n++}
  if(n){msg('Categorias de base',`O elenco estava curto demais para a temporada. Subimos ${n} garoto${n>1?'s':''} da base: ${ns.join(', ')}. O grupo precisa de pelo menos ${ELE_MIN} jogadores.`);dia(`A base subiu ${n} garoto${n>1?'s':''} para completar o elenco.`)}
  return n}
const podeVender=()=>S.g.ele.length>ELE_MIN
/* posição da próxima proposta: varia entre as mais carentes e não repete posição que ainda espera decisão */
function posProp(){const G=S.g,pend=(G.props||[]).map(p=>p.pos),rk=carRank().filter(p=>!pend.includes(p)),livres=Object.keys(NEED).filter(p=>!pend.includes(p));
  if(!rk.length)return pick(Object.keys(NEED));if(chance(.2))return pick(livres);const w=[.5,.3,.2],t=rk.slice(0,3);let x=Math.random()*w.slice(0,t.length).reduce((a,b)=>a+b,0);for(let i=0;i<t.length;i++){x-=w[i];if(x<=0)return t[i]}return t[0]}
const mediaPos=p=>{const js=S.g.ele.filter(j=>j.pos===p).sort((a,b)=>b.ovr-a.ovr).slice(0,Math.ceil(NEED[p]/2));return js.length?Math.round(avg(js.map(j=>j.ovr))):0};
function novaProp(){const G=S.g,D=G.dir,E=ESTILOS[D.est],O=ORC[G.dirOrc||'eq'],pos=posProp(),ida=RI(E.ida[0],E.ida[1]);
  const cap=planResta();let ovr=Math.round(clamp(nivelDiv()+2+(D.faro-3)*1.5+O.of+E.of+R(-4,4),40,88)),livre=chance(O.livre)||cap===0;
  if(!livre&&cap!=null&&Math.round(valOf(ovr,ida)*.8*O.fee*E.fee/1e4)*1e4>cap){livre=true;ovr=Math.max(40,ovr-2)}
  const real=livre?0:Math.round(valOf(ovr,ida)*R(.7,1.1)*O.fee*E.fee*(1.1-.04*D.faro)/1e4)*1e4;
  const com=D.eti===0&&!livre?Math.round(real*R(.2,.35)/1e4)*1e4:0,cron=D.eti===0?chance(.3):D.eti===1?chance(.1):false;
  const sal=Math.round(salOf(ovr)*R(.95,1.25)*E.sal/1000)*1000;
  const p={id:'r'+(G.nid++),n:nomeP(),pos,ida,ovr,pot:potNovo(ovr,ida,false)||undefined,sal,fee:real+com,com,cron,exame:0,ate:G.abs+2,de:pick(G.clubs.filter(c=>c.id!==G.clube&&Math.abs(DORD.indexOf(c.div)-DORD.indexOf(meu().div))<=1)).id};
  p.txt=`${pos===carencia()?pos+' é a nossa maior carência. ':''}${p.n} tem ${ida} anos${livre?' e está livre: custa só o salário':`; o ${cl(p.de).n} pede ${mi(p.fee)}`}.${D.eti===2?' Fiz o exame médico completo antes de trazer.':''}`;
  G.props.unshift(p);D.traz++;if(planAuto(p))return;msg(D.n+' · diretor de futebol','Trouxe um nome para a janela: '+p.n+' ('+pos+'). Está na aba Elenco, esperando a sua decisão.')}
function exameProp(id){const G=S.g,p=G.props.find(x=>x.id===id),c=custoExame();if(!p||p.exame)return;if(G.cx<c){toast('Caixa insuficiente.');return}G.cx-=c;G.st.desp+=c;G.st.mov.push([G.abs,-c]);p.exame=1;toast(p.cron?'O exame achou uma lesão crônica.':'Exame limpo.')}
const custoExame=()=>Math.max(5000,Math.round(recM()*.01/1000)*1000);
function aprovarProp(id){const G=S.g,p=G.props.find(x=>x.id===id);if(!p)return;if(!janela()){toast('A janela está fechada.');return}if(G.cx<p.fee){toast('Caixa insuficiente.');return}
  G.cx-=p.fee;G.st.desp+=p.fee;G.st.mov.push([G.abs,-p.fee]);G.props=G.props.filter(x=>x!==p);if(G.plan&&G.plan.jid===janId()&&!G.plan.auto)G.plan.gasto+=p.fee;
  G.ele.push({id:p.id,n:p.n,pos:p.pos,ida:p.ida,ovr:p.ovr,pot:p.pot,sal:p.sal,fim:G.ano+(p.ida>30?0:1),base:false,les:false,cron:!!p.cron,venda:false});
  notic(5,`${p.n} é o novo reforço do ${meu().n}`,`${p.pos}, força ${p.ovr}`);if(G.dir)G.dir.aprov++;ef({tor:1});if(p.com)fut(RI(6,14),'dirCom',{n:G.dir?G.dir.n:'o diretor',v:p.com,j:p.n});snd('ok');toast('Aprovado: '+p.n)}
function vetarProp(id){const G=S.g;G.props=G.props.filter(x=>x.id!==id)}
function semanaDir(){const G=S.g;G.props=(G.props||[]).filter(p=>{if(p.ate<G.abs||!janela()){dia(`${p.n} acertou com outro clube: a proposta do diretor venceu.`);return false}return true});
  if(!G.dir||!janela())return;const jid=G.ano+'-'+(G.sem<=6?1:2);if(G.dirJan!==jid){G.dirJan=jid;G.dirN=0}
  const cur=G.ele.length<ELE_OK;if(G.props.length<(cur?3:2)&&G.dirN<(cur?8:4)&&chance(cur?.9:.6)){G.dirN++;novaProp()}}
function vender(j,v,cid){const G=S.g,p=G.ele.find(x=>x.id===j);if(!p)return;if(p.cria)G.st.vendCria=1;recVenda(p,v,cid);G.ele=G.ele.filter(x=>x!==p);G.cx+=v;G.st.rec+=v;G.st.vendas+=v;G.st.mov.push([G.abs,v]);if(p.base){ef({tor:-3});if(v>=1e7)conq('joia')}dia(`${p.n} vendido ao ${cl(cid)?cl(cid).n:'exterior'} por ${mi(v)}.`)}

/* ---------- obras e melhorias: a qualquer momento, uma por vez, à vista ou em 10 parcelas (+15%) ---------- */
const OBRAS={
  ct:{n:'Centro de treinamento',d:'Time mais forte: +1 de força por nível.',k:2,sem:6},
  base:{n:'Categorias de base',d:'A base revela mais e melhores jogadores.',k:1.5,sem:5},
  med:{n:'Departamento médico',d:'Lesões mais raras e recuperação mais rápida.',k:1,sem:3},
  est:{n:'Estádio',d:'+15% de capacidade por nível.',k:3,sem:10},
  soc:{n:'Programa de sócio-torcedor',d:'Mais sócios a cada mês.',k:.8,sem:2},
  loja:{n:'Loja e marketing',d:'Receita de produtos: 3% da receita recorrente por nível.',k:1,sem:3}};
const OBRA_MAX=3;
const nivObra=k=>k==='base'?(S.g.baseLvl||0):((S.g.obras||{})[k]||0);
const custoObra=k=>Math.round(OBRAS[k].k*recM()*(nivObra(k)+1)/1e4)*1e4;
const lojaM=()=>Math.round((tvM()+patM()+S.g.soc*45)*.03*nivObra('loja'));
function iniciarObra(k,parc){const G=S.g;if(G.obra||!OBRAS[k]||nivObra(k)>=OBRA_MAX)return;const c=custoObra(k);
  if(parc)addDiv('Obra: '+OBRAS[k].n,Math.round(c*1.15/1e4)*1e4,0,Math.round(c*.115/1e4)*1e4,'forn');
  else{if(G.cx<c){toast('Caixa insuficiente.');return}G.cx-=c;G.st.desp+=c;G.st.mov.push([G.abs,-c])}
  G.obra={k,fim:G.abs+OBRAS[k].sem,c};dia(`Obra iniciada: ${OBRAS[k].n} (${parc?'em 10 parcelas':'à vista'}).`);snd('ok');toast('Obra iniciada: '+OBRAS[k].n)}
function semanaObra(){const G=S.g,o=G.obra;if(!o||o.fim>G.abs)return;G.obra=null;G.obras=G.obras||{};
  if(o.k==='base')G.baseLvl=(G.baseLvl||0)+1;else G.obras[o.k]=(G.obras[o.k]||0)+1;
  G.opex=Math.round((opex()+o.c*.002)/1000)*1000;
  notic(5,`Obra entregue no ${meu().n}: ${OBRAS[o.k].n}`,'Estrutura');G.pop.push({k:'info',t:'Obra entregue',txt:`${OBRAS[o.k].n}: agora no nível ${nivObra(o.k)} de ${OBRA_MAX}. A manutenção entra no custo operacional.`,e:ef({tor:1,ves:o.k==='ct'||o.k==='med'?2:0})})}

/* ---------- entrevista coletiva: perguntas conforme a situação, respostas por alternativa ---------- */
/* repetição cansa: só os ganhos encolhem; as perdas valem inteiras */
const escala=(o,f)=>{if(!o)return o;const r={};Object.keys(o).forEach(k=>{r[k]=o[k]>0?Math.round(o[k]*f):o[k]});return r};
function entrevista(){const G=S.g;G.entH=G.entH||{};G.entRec=(G.entRec||[]).filter(a=>G.abs-a<6);const rec=G.entRec.length;G.entRec.push(G.abs);
  const ok=ENTREV.filter(q=>q.cond(G)&&(!G.entH[q.id]||G.abs-G.entH[q.id]>=(q.id==='folha'?4:12))),pri=['folha','tec','fase','arb'];
  const a=ok.filter(q=>pri.includes(q.id)).sort((x,y)=>pri.indexOf(x.id)-pri.indexOf(y.id)),b=shuffle(ok.filter(q=>!pri.includes(q.id)));
  const qs=a.concat(b).slice(0,3).map(q=>({id:q.id,rep:pick(REPORT)}));qs.forEach(q=>G.entH[q.id]=G.abs);
  if(!qs.length){toast('Os repórteres não têm pergunta nova. Sem coletiva nesta semana.');return}
  G.pop.unshift({k:'entrev',qs,i:0,ch:null,r:'',e:'',f:[1,.5,.25,0][Math.min(rec,3)]})}
function entChoose(i){const G=S.g,p=G.pop[0];if(!p||p.k!=='entrev'||p.ch!=null)return;const q=ENTREV.find(x=>x.id===p.qs[p.i].id),o=q.o(G)[i];if(!o)return;
  p.ch=i;p.r=o.r+(p.f<1&&o.ef&&Object.values(o.ef).some(x=>x>0)?(p.f?' (A imprensa já ouviu muito você nas últimas semanas: o efeito positivo foi menor.)':' (Coletiva demais: ninguém prestou atenção nas boas notícias.)'):'');p.e=ef(escala(o.ef,p.f==null?1:p.f));if(o.run){const r=o.run(G);if(r)p.e=(p.e?p.e+' · ':'')+r}if(o.prom)G.prom={k:o.prom,ate:G.abs+1}}
function entNext(){const G=S.g,p=G.pop[0];if(!p||p.k!=='entrev')return;if(p.i<p.qs.length-1){p.i++;p.ch=null;p.r='';p.e=''}else G.pop.shift()}
function promessa(){const G=S.g,pr=G.prom;if(!pr||pr.ate>G.abs)return;G.prom=null;
  if(pr.k==='folha'){if(G.pz.some(z=>z.tp==='folha'&&z.atr)){ef({ves:-6,con:-3,cre:-2});msg('Capitão','Presidente, o senhor prometeu na entrevista. O grupo leu no jornal e continua sem salário.');dia('Promessa da coletiva quebrada: a folha continua atrasada.')}
    else{ef({ves:2,con:1});dia('Promessa da coletiva cumprida: a folha foi paga.')}}}

/* ---------- Copa do Brasil (formato de 2027: 128 clubes; 1ª a 4ª fase em jogo único, 5ª fase a semifinal em ida e volta, final única)
   Série A entra na 5ª fase; 8 clubes na 3ª (campeões da C e da D da temporada anterior e os mais bem ranqueados);
   os demais 100 pelo ranking do jogo (série e força). Cotas por fase: valores do jogo, fictícios. ---------- */
const COPA=[{n:'1ª fase',em:'na 1ª fase',w:[2],p:4e5},{n:'2ª fase',em:'na 2ª fase',w:[4],p:6e5},{n:'3ª fase',em:'na 3ª fase',w:[6],p:8e5},{n:'4ª fase',em:'na 4ª fase',w:[8],p:1e6},
  {n:'5ª fase',em:'na 5ª fase',w:[11,13],p:1.8e6},{n:'Oitavas de final',em:'nas oitavas de final',w:[16,18],p:3e6},{n:'Quartas de final',em:'nas quartas de final',w:[24,26],p:4.5e6},
  {n:'Semifinal',em:'na semifinal',w:[31,33],p:8e6},{n:'Final',em:'na final',w:[36],p:15e6,neutro:1}];
const COPA_CAMP=4e7;
const rkv=id=>DORD.indexOf(cl(id).div)*100-cl(id).f;
function sorteio(ids,f){const L=shuffle(ids.slice()),pr=[];while(L.length>1){const x=L.shift();let k=f<=3?L.findIndex(y=>cl(y).uf!==cl(x).uf):0;if(k<0)k=0;const y=L.splice(k,1)[0];pr.push(rkv(x)<=rkv(y)?[x,y]:[y,x])}
  return pr.map(([a,b])=>({a,b,j:[],w:null,ga:0,gb:0,pen:0}))}
function copaEntra(ids,f){const G=S.g,C=G.copa;ids.forEach(id=>C.lv[id]=f);if(ids.includes(G.clube)){const v=COPA[f].p;G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);dia(`Copa do Brasil: cota de ${mi(v)} por jogar ${COPA[f].em.replace(/^na /,'a ').replace(/^nas /,'as ')}.`)}}
function copaNova(){const G=S.g;const A=G.clubs.filter(c=>c.div==='A').map(c=>c.id),rk=G.clubs.filter(c=>c.div!=='A').map(c=>c.id).sort((a,b)=>rkv(a)-rkv(b)||a-b);
  if(A.length<20||rk.length<108){G.copa=null;return}
  const lh=G.hist.length?G.hist[G.hist.length-1]:null,dir=[];if(lh&&lh.camp)['C','D'].forEach(d=>{const id=lh.camp[d];if(id!=null&&cl(id).div!=='A'&&!dir.includes(id))dir.push(id)});
  const f3=dir.concat(rk.filter(id=>!dir.includes(id))).slice(0,8),rest=rk.filter(id=>!f3.includes(id)),f2=rest.slice(0,60),f1=rest.slice(60,100);
  G.copa={ano:G.ano,fase:0,ties:sorteio(f1,0),ent:{1:f2,2:f3,4:A.slice(0,20)},lv:{},hist:[],camp:null};copaEntra(f1,0)}
function copaSitu(){const G=S.g,C=G.copa,me=G.clube;if(!C)return '';
  if(C.camp===me)return 'Campeão da Copa do Brasil';if(C.camp!=null&&C.lv[me]===COPA.length-1)return 'Vice-campeão da Copa do Brasil';
  if(C.fase<COPA.length&&C.ties.some(t=>t.a===me||t.b===me))return 'Copa do Brasil: '+COPA[C.fase].n;
  const e=Object.keys(C.ent).find(f=>+f>C.fase&&C.ent[f].includes(me));if(e!=null)return 'Copa do Brasil: entra '+COPA[e].em;
  if(C.lv[me]==null)return 'Fora da Copa do Brasil desta temporada';
  return 'Eliminado da Copa do Brasil '+COPA[C.lv[me]].em}
function copaProx(){const G=S.g,C=G.copa,me=G.clube;if(!C||C.fase>=COPA.length)return null;const t=C.ties.find(x=>x.a===me||x.b===me);if(!t)return null;
  const F=COPA[C.fase],li=t.j.length;if(li>=F.w.length)return null;const w=F.w[li];return {w,adv:t.a===me?t.b:t.a,casa:F.neutro?null:(F.w.length===1?t.b===me:(li===0?t.b===me:t.a===me)),fase:F.n+(F.w.length>1?(li?' · volta':' · ida'):'')}}
function copaSemana(){const G=S.g,C=G.copa;if(!C||C.fase>=COPA.length)return null;const F=COPA[C.fase],li=F.w.indexOf(G.sem);if(li<0)return null;let mine=null;
  C.ties.forEach(t=>{const [h,w]=F.w.length===1?[t.b,t.a]:(li===0?[t.b,t.a]:[t.a,t.b]),res=jogo(h,w,F.neutro);t.j.push([h,w,res[0],res[1]]);if(h===G.clube||w===G.clube)mine={h,w,a:res[0],b:res[1],t,F,li}});
  if(li===F.w.length-1){const f=C.fase;C.ties.forEach(fechaTie);C.hist.push({f,ties:C.ties});const ws=C.ties.map(t=>t.w);
    if(mine){const t=mine.t,adv=t.a===G.clube?t.b:t.a;if(t.w===G.clube)ef({tor:2,con:1});else if(DORD.indexOf(cl(adv).div)>DORD.indexOf(meu().div)){ef({tor:-3,con:-2});dia(`Zebra: eliminado da Copa do Brasil pelo ${cl(adv).n}, de série abaixo.`)}else ef({tor:-1})}
    C.fase++;if(C.fase>=COPA.length){C.camp=ws[0];C.lv[ws[0]]=COPA.length;if(ws[0]===G.clube){G.cx+=COPA_CAMP;G.st.rec+=COPA_CAMP;G.st.mov.push([G.abs,COPA_CAMP]);ef({con:10,tor:10,ves:5});conq('copa');dia(`Campeão da Copa do Brasil! Prêmio de ${mi(COPA_CAMP)}.`)}}
    else{const ent=C.ent[C.fase]||[];C.ties=sorteio(ws.concat(ent),C.fase);copaEntra(ws,C.fase);if(ent.length)copaEntra(ent,C.fase)}}
  return mine}

/* ---------- temporada ---------- */
/* ---------- metas da temporada (definidas pelo Conselho no início de cada temporada) ---------- */
function metasNovas(){const G=S.g,d=meu().div,D=DIVS[d],i=DORD.indexOf(d),fo=forca(),os=G.clubs.filter(c=>c.div===d&&c.id!==G.clube),n=os.length+1,rk=1+os.filter(c=>c.f>fo).length;
  const at=divsAtivas(),temAbaixo=at.indexOf(d)<at.length-1,temAcima=i>0,M=mmDe(d),Q=qdDe(d),cai=caiDe(d);let esp;
  if(Q)esp=rk<=Math.ceil(D.sobe*1.5)&&temAcima?{max:D.sobe,txt:`Conquistar o acesso à ${DIVS[DORD[i-1]].n}`}:rk<=n/2?{max:D.qd.passam,txt:'Classificar para o quadrangular (8 primeiros)'}:{max:n-cai,txt:'Não cair'};else
  if(M){const passa=G.grp[d].length*D.grp.passam;esp=rk<=Math.round(n/8)&&temAcima?{max:D.sobe,txt:`Conquistar o acesso à ${DIVS[DORD[i-1]].n}`}:{max:passa,txt:'Passar da fase de grupos'}}
  else if(!temAcima)esp=rk<=3?{max:3,txt:'Brigar pelo título: terminar entre os 3 primeiros'}:rk<=8?{max:8,txt:'Terminar entre os 8 primeiros'}:{max:n-cai,txt:'Fugir do rebaixamento'};
  else if(rk<=Math.ceil((D.sobe||4)*1.5))esp={max:D.sobe||4,txt:`Conquistar o acesso à ${DIVS[DORD[i-1]].n}`};
  else if(rk<=n/2||!temAbaixo)esp={max:Math.floor(n/2),txt:'Terminar na primeira metade da tabela'};
  else esp={max:n-cai,txt:'Não cair'};
  const ms=[Object.assign({k:'pos'},esp),{k:'folha',txt:'Pagar todas as folhas em dia'}];
  if(dividaT()>0)ms.push({k:'div',txt:'Terminar a temporada devendo menos do que no início'});
  return ms}
function metaOk(m){const G=S.g;return m.k==='pos'?posMeu()<=m.max:m.k==='folha'?!(G.st.atrF||0):m.k==='div'?dividaT()<G.st.divIni:false}
function fimTemporada(){const G=S.g;const res={ano:G.ano,div:meu().div,pos:posMeu(),posTxt:mmDe(meu().div)||qdDe(meu().div)||pfDe(meu().div)?situ().txt:null,copa:copaSitu(),copaCamp:G.copa?G.copa.camp:null,metas:(G.metas||[]).map(m=>({txt:m.txt,k:m.k,ok:metaOk(m)})),mov:[],rec:G.st.rec,desp:G.st.desp,div0:G.st.divIni,div1:dividaT(),atr:G.st.atr,camp:{}};
  {const xn=exigN();res.exig=xn;res.metas.forEach(m=>ef({con:m.ok?4:(m.k==='pos'||m.k==='tit'?-6:-4)-xn*2}))}
  const at=divsAtivas();at.forEach(d=>{const o=classif(d);res.camp[d]=o[0];G.clubs[o[0]].tit=(G.clubs[o[0]].tit||0)+1});
  const mv=[];for(let i=0;i<at.length-1;i++){const up=at[i],dn=at[i+1],o1=classif(up),o2=classif(dn),kd=Math.max(1,Math.min(caiDe(up),Math.floor(o1.length/4))),ku=Math.max(1,Math.min(DIVS[dn].sobe||SOBE,Math.floor(o2.length/4)));
    o1.slice(-kd).forEach(id=>mv.push([id,dn,-2]));o2.slice(0,ku).forEach(id=>mv.push([id,up,2]))}
  mv.forEach(([id,d,df])=>{G.clubs[id].div=d;G.clubs[id].f+=df});
  const banda={A:[64,84],B:[57,72],C:[50,64],D:[44,58]};G.clubs.forEach(c=>{const b=banda[c.div]||[44,84];c.f=clamp(Math.round(c.f+R(-2,2)),b[0],b[1])});
  res.novaDiv=meu().div;res.subiu=DORD.indexOf(res.novaDiv)<DORD.indexOf(res.div);res.caiu=DORD.indexOf(res.novaDiv)>DORD.indexOf(res.div);res.campeao=res.pos===1;
  if(res.subiu){ef({con:15,tor:15,ves:5});conq('acesso')}if(res.caiu)ef({con:-20,tor:-15});if(res.campeao){conq(res.div==='A'?'titulo':'campeao')}
  if(res.novaDiv==='A')conq('elite');
  if(!res.atr)conq('emdia');if(G.divIni>0&&res.div1<=G.divIni/2)conq('metade');
  promCobra(res);patBonus(res);safFimTemp(res);res.cont=G.cont?contSitu():null;contVaga(res);
  {const T0=G.tab[res.div]&&G.tab[res.div][G.clube];if(T0){res.pts=T0.p;res.der=T0.d;res.inv=T0.j>=10&&!T0.d}}
  res.contCamp=G.cont&&G.cont.camp===1?G.cont.c:null;res.mund=!!(G.mund&&G.mund.ano===G.ano&&G.mund.camp===1);res.mundTxt=G.mund&&G.mund.ano===G.ano?mundSitu():null;desafAvalia(res);
  const ca=G.st.cla;if(ca&&ca.j){res.cla=ca;if(ca.v===ca.j){ef({tor:5,con:3})}else if(!ca.v&&ca.d){ef({tor:-4,con:-4})}}
  G.hist.push(res);ambCheck();S.phase='temp';G.tempRes=res;
  temporadaFato(res);idolosTemp(res);
  /* contratos */
  G.ele.forEach(j=>{j.ida++;if(j.pot&&j.ida<=24){const gap=Math.max(0,j.pot-j.ovr),xb=j.cria&&estT()===ESTT.base?R(1,2):0;j.ovr=clamp(Math.min(j.pot,Math.round(j.ovr+gap*R(.22,.42)+R(-1,1.5)+xb)),40,92);if(j.ida>=24)delete j.pot}else j.ovr=clamp(Math.round(j.ovr+(j.ida<=26?RI(-1,2):j.ida<=29?RI(-2,1):RI(-4,-1))),40,88);j.venda=false;if(j.base&&j.ida>21)j.base=false});
  const apos=G.ele.filter(j=>j.ida>=35);apos.forEach(j=>{dia(j.n+' pendurou as chuteiras.');idoloAposenta(j)});G.ele=G.ele.filter(j=>j.ida<35);
  G.venc=G.ele.filter(j=>j.fim<=G.ano).map(j=>({id:j.id,pede:Math.round(Math.max(j.sal,salOf(j.ovr))*R(1,1.25)/1000)*1000,dec:null}));
  if(!G.bas)for(let i=0;i<1+(G.baseLvl>=2?1:0);i++)G.ele.push(mkJog(nivelDiv()-7+G.baseLvl*3+R(-3,5),17,pick(['MEI','ATA','LAT','ZAG','VOL']),true));
  G.ele.forEach(j=>evMarca(j,G.ano+1))}
function decidirVenc(id,ren){const v=S.g.venc.find(x=>x.id===id);if(v)v.dec=ren?'r':'s'}
function novaTemporada(){const G=S.g;
  G.venc.forEach(v=>{const j=G.ele.find(x=>x.id===v.id);if(!j)return;if(v.dec==='r'){j.sal=v.pede;j.fim=G.ano+RI(1,2)+1}else{G.ele=G.ele.filter(x=>x!==j);dia(j.n+' deixou o clube ao fim do contrato.');idoloSai(j)}});
  if(G.tec.fim<=G.ano){G.tec.fim=G.ano+2;G.tec.sal=Math.round(G.tec.sal*1.1/1000)*1000;msg('Diretoria de futebol','Renovamos com '+G.tec.n+' por mais duas temporadas.')}
  G.venc=[];G.ano++;G.sem=1;if((G.sems||38)>=38)G.sems=SEMS_NOVO;G.temp++;G.opex=Math.round(Math.max(opex()*.8,recM()*.03)/1000)*1000;G.res=[];G.st={mov:[],rec:0,desp:0,atr:0,vendas:0,divIni:dividaT()};G.tempRes=null;
  novaTemporadaFix();if(!G.dir)candDir();inicioMes();copaNova();contNova();safNovaTemp();planAbre();despAbre();G.tecCand=null;G.metas=metasNovas();elencoCompleta();S.phase='car';save()}
function reeleicao(){const G=S.g,pq=intencao(),C=G.camp||{b:0},O=G.opo||{f:35};
  const v=clamp(Math.round(pq+R(-12,12)),20,190);G.reel={v,c:200-v,ok:v>100,pq,camp:C.b,opo:O.f,cand:C.cand||null,prom:C.prom||null};
  if(v>100){conq('reeleito');G.mand++;G.temp=0;if(C.prom)G.promC={k:C.prom,ano:G.ano+1,zero:C.promZ||0};if(G.opo){G.opo.f=clamp(G.opo.f-15,0,100);G.opo.n=nomeP()}}
  G.camp=null;return G.reel}
/* ---------- política: oposição, assembleia de contas, pedido de afastamento e campanha ---------- */
const opoNova=()=>({n:nomeP(),f:35});
const semAssemb=()=>Math.round(SEMT()/2)+1;
function semanaPol(){const G=S.g;if(!G.opo)G.opo=opoNova();const O=G.opo,ruins=G.res.slice(0,5).filter(r=>r==='d').length;
  const alvo=clamp(85-G.ind.con*.75+ruins*3+(G.cx<0?5:0),5,95);O.f=Math.round(clamp(O.f+(alvo-O.f)*.08,0,100));
  if(G.sem===semAssemb()&&G.assemb!==G.ano){G.assemb=G.ano;consAbre('contas');msg('Secretaria do Conselho','Hoje é dia de assembleia: prestação de contas da temporada. Os conselheiros vão perguntar, e depois o plenário vota.')}
  else if(G.ind.con<=22&&O.f>=60&&G.sem>=3&&G.sem<=SEMT()-3&&(!G.afastU||G.abs-G.afastU>=20)){G.afastU=G.abs;consAbre('afast');msg(O.n+' · oposição','A oposição protocolou o pedido de afastamento do presidente. A votação é hoje, depois da defesa em plenário.')}
  if(G.temp===3&&G.sem>=SEMT()-9&&!G.camp){G.camp={cand:O.n,b:0,vis:0,deb:0,prom:null};G.pop.push({k:'info',t:'Começou a campanha',txt:`A oposição lançou ${G.camp.cand} para a eleição do fim da temporada. No Painel, você acompanha a pesquisa, visita conselheiros, marca o debate e escolhe uma promessa de campanha.`})}}
function consAbre(tipo){const G=S.g,ok=CONS[tipo].filter(q=>q.cond(G)),qs=shuffle(ok.slice()).slice(0,3).map((q,i)=>({id:q.id,c:tipo==='debate'?null:CONSN[(G.abs+i*5)%CONSN.length]}));
  G.pop.push({k:'cons',tipo,qs,i:0,ch:null,r:'',e:'',pts:0,res:null})}
function consChoose(i){const G=S.g,p=G.pop[0];if(!p||p.k!=='cons'||p.ch!=null||p.res)return;const q=CONS[p.tipo].find(x=>x.id===p.qs[p.i].id),o=q.o(G)[i];if(!o)return;
  p.ch=i;p.r=o.r;p.e=ef(o.ef);p.pts+=o.q}
function consNext(){const G=S.g,p=G.pop[0];if(!p||p.k!=='cons')return;
  if(p.res){G.pop.shift();if(p.res.fora)fimJogo('afastado');return}
  if(p.i<p.qs.length-1){p.i++;p.ch=null;p.r='';p.e='';return}
  const O=G.opo;G.consH=G.consH||[];
  if(p.tipo==='contas'){const fav=clamp(Math.round(62+G.ind.con*.9-O.f*.35+p.pts*14+R(-8,8)),15,190),ok=fav>100;
    p.res={fav,con:200-fav,ok,txt:ok?'Contas aprovadas. A oposição perde fôlego até a próxima assembleia.':'Contas reprovadas. Não tira você do cargo, mas a oposição ganha discurso e o mercado percebe.',e:ok?ef({con:3}):ef({con:-6,cre:-2})};O.f=clamp(O.f+(ok?-8:10),0,100);G.consH.unshift({ano:G.ano,t:'Contas '+(ok?'aprovadas':'reprovadas'),fav,ok});notic(8,`Conselho ${ok?'aprova':'reprova'} as contas do presidente: ${fav} a ${200-fav}`,'Conselho')}
  else if(p.tipo==='afast'){const sim=clamp(Math.round(O.f*1.4+(50-G.ind.con)*1.6-p.pts*16+R(-10,10)),10,190),fora=sim>=134;
    p.res={fav:200-sim,con:sim,ok:!fora,fora,txt:fora?`${sim} votos pelo afastamento: mais de dois terços. O mandato acaba aqui.`:`O afastamento precisava de 134 votos (dois terços) e teve ${sim}. Você fica, e a oposição sai menor.`,e:fora?'':ef({con:6})};if(!fora)O.f=clamp(O.f-15,0,100);G.consH.unshift({ano:G.ano,t:fora?'Afastado pelo Conselho':'Afastamento rejeitado',fav:200-sim,ok:!fora});notic(9,fora?'Conselho afasta o presidente':`Presidente sobrevive: afastamento tem só ${sim} votos`,'Conselho')}
  else if(p.tipo==='saf'){p.res=safVotacao(p);G.consH.unshift({ano:G.ano,t:'SAF '+(p.res.ok?'aprovada':'rejeitada'),fav:p.res.fav,ok:p.res.ok})}
  else{const b=p.pts*6;G.camp.b+=b;p.res={deb:1,ok:b>=0,txt:`${b>0?'Você ganhou o debate':b<0?'Você perdeu o debate':'Debate empatado'}: ${b>=0?'+':''}${b} votos na pesquisa.`,e:''}}}
/* campanha da reeleição */
function campVisita(){const G=S.g,C=G.camp;if(!C||G.acts.visita)return;if(G.h<3){toast('Sem horas nesta semana.');return}G.h-=3;G.acts.visita=1;const g=Math.max(1,4-Math.floor(C.vis/2));C.vis++;C.b+=g;toast(`Conselheiros visitados: +${g} votos na pesquisa.`)}
function campDebate(){const G=S.g,C=G.camp;if(!C||C.deb)return;C.deb=1;consAbre('debate')}
function campProm(k){const G=S.g,C=G.camp;if(!C||C.prom||!PROMC.find(x=>x.k===k))return;C.prom=k;C.promZ=dividaT()===0?1:0;C.b+=6;toast('Promessa registrada: +6 votos. Ela será cobrada na próxima temporada.')}
function ptsReel(){const G=S.g,h=G.hist.slice(-3);if(!h.length)return 50;return G.ind.con*.5+G.ind.tor*.3+G.ind.cre*.2+h.filter(x=>x.subiu||x.campeao).length*8-h.filter(x=>x.caiu).length*12+h.reduce((s,x)=>s+(x.metas||[]).reduce((t,m)=>t+(m.ok?3:-3),0),0)+(dividaT()<h[0].div0?8:-8)}
function intencao(){const G=S.g,O=G.opo||{f:35},C=G.camp||{b:0};return Math.round(100+(ptsReel()-50)*3+C.b-(O.f-40)*.8)}
function promCobra(res){const G=S.g,P=G.promC;if(!P||P.ano!==G.ano)return;G.promC=null;const s=situ();
  const ok=P.k==='folha'?!(G.st.atrF||0):P.k==='divida'?(dividaT()<G.st.divIni||dividaT()===0):P.k==='joia'?!G.st.vendCria:s.pos<=Math.ceil(s.n/2);
  res.promC={t:promT(PROMC.find(x=>x.k===P.k),!!P.zero),ok};ef(ok?{con:5,tor:2}:{con:-10,tor:-3});if(!ok&&G.opo)G.opo.f=clamp(G.opo.f+10,0,100)}
function fimJogo(mot){S.g.fimMot=mot;S.phase='fim';hallAdd();save()}
