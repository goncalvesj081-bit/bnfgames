'use strict';
/* BOLEIRO · motor: mundo, ligas, Copa do Brasil, jogo com lances, escalação, evolução, semana e temporada.
   Sorteio só aqui e nos arquivos de regra (nunca nas telas). */
const SEMS=40,HSEM=12,ANO0=2027;
const janela=()=>{const s=S.g.sem;return (s>=1&&s<=3)||(s>=19&&s<=21)};
const COPA_W=[6,11,16,21,26,31],COPA_F=['1ª fase','2ª fase','Oitavas de final','Quartas de final','Semifinal','Final'];
const KO_F=['16 avos de final','Oitavas de final','Quartas de final','Semifinal','Final'];
const SEL_W=[12,24,36];
const ovr=()=>Math.round(S.p.xf);
const temClube=()=>S.g.clube!=null;
const ehBR=k=>!!DIVS[k];
const nvDe=k=>DIVS[k]?DIVS[k].nv:LIGAS[k].nv;
const compN=k=>DIVS[k]?DIVS[k].n:LIGAS[k].n;
const famaW=k=>DIVS[k]?DIVS[k].fama:LIGAS[k].fama;
const extIx=id=>Math.floor((id-1000)/100)*12+(id-1000)%100;
function cl(id){if(id==null)return null;if(id==='BRA')return {id:'BRA',n:'Brasil',sg:'BRA',c1:'#FFDF00',c2:'#009C3B',f:BRA_F};
  if(typeof id==='string'&&id[0]==='s'){const x=SELS[+id.slice(1)],h=hashS(x[0]);return {id,n:x[0],sg:x[0].replace(/[^A-Za-zÀ-ú]/g,'').slice(0,3).toUpperCase(),c1:`hsl(${h%360},55%,40%)`,c2:'#FFFFFF',f:x[1],sel:1}}
  return id>=2000?contCl(id):id>=1000?S.g.ext[extIx(id)]:S.g.clubs[id]}
const meu=()=>cl(S.g.clube);
const compDe=id=>cl(id).div;
const ligaMe=()=>temClube()?S.g.lgs[compDe(S.g.clube)]:null;

/* ---------- mundo ---------- */
function tempNovo(){return {j:0,g:0,a:0,tit:0,res:0,fora:0,min:0,ns:0,nn:0,am:0,vm:0,gl:{},jb:0,gb:0,ab:0,cps:0,sj:0,sg:0}}
function newGame(st){const pot=Math.round(clamp(61+Math.pow(Math.random(),.9)*31,61,92));
  S={sv:SAVE_VERSION,seenV:VERSION,phase:'pen',tut:0,conq:{},
    p:{id:'p'+RI(1e5,9e5),nome:st.pn+' '+st.sn,pn:st.pn,sn:st.sn,cam:st.cam,pos:st.pos,pos0:st.pos,uf:st.uf,est:st.est,ida:16,xf:R(43,50),pot,pot0:pot,obs:0,numP:st.num||POS[st.pos].num,num:RI(26,45),
      forma:82,moral:65,en:100,tec:50,tor:20,ves:50,fama:1,din:800,les:0,lesN:'',lesG:0,susp:0,amar:0,ing:0,cur:0,fam:70,vida:'simples',ajFam:0,casa:0},
    pen:{q:penQs(st.pos),i:0,ans:[],cl:st.clube},g:null}}
function penQs(pos){const g=pos==='GOL'?'g':['ZAG','LAT','VOL'].includes(pos)?'d':'a';return shuffle(QP.map((q,i)=>i).filter(i=>QP[i].p.includes(g))).slice(0,3)}
/* resultado da peneira: passou no clube escolhido ou vai para um clube menor do estado */
function peneiraFim(){const P=S.p,E=S.pen,ok=E.ans.filter((x,i)=>x===QP[E.q[i]].c).length,c=CLUBES[E.cl];
  if(ok>=2)return {ok:1,id:c.id,n:ok};
  const alt=CLUBES.filter(x=>x.uf===c.uf&&x.id!==c.id&&x.f<c.f).sort((a,b)=>b.f-a.f);const id=alt.length?alt[Math.min(alt.length-1,1)].id:CLUBES.filter(x=>x.div==='D'&&x.id!==c.id).sort((a,b)=>Math.abs(UFGEO.indexOf(a.uf)-UFGEO.indexOf(c.uf))-Math.abs(UFGEO.indexOf(b.uf)-UFGEO.indexOf(c.uf)))[0].id;
  return {ok:0,id,n:ok}}
function startCarreira(id){const P=S.p;
  const G=S.g={ano:ANO0,sem:1,abs:1,h:HSEM,clube:id,base:1,clubs:CLUBES.map(c=>Object.assign({},c)),ext:EXTC.map(c=>Object.assign({},c)),
    ctr:{cl:id,sal:1200,fim:ANO0+1,multa:0,papel:'base',atr:0,ini:ANO0},emp:null,empCand:null,props:[],ren:null,
    time:[],tec:null,treino:ESTJ[P.est].tr,acts:{},agenda:[],agU:{},pop:[],fut:[],nw:[],jorn:[],dia:[],
    temp:tempNovo(),car:{j:0,g:0,a:0,tit:0,ns:0,nn:0,am:0,vm:0,jb:0,gb:0,ab:0,min:0,hat:0},hist:[],pass:[],tits:[],prem:[],
    sel:{n:0,conv:0,convT:0,ult:0,j:0,g:0,a:0,jb:0,gb:0,cps:[],titM:0},serie:[],jogos:[],pun:0,semJ:0,dev:0,pat:[],apl:0,lgs:{},copa:null,cap:0,evH:{},entH:{},empr:null,apo:0,ctrH:[]};
  G.tec=tecNovo();passNova(id);ligasNovas();copaNova();agendaNova();S.phase='car';
  notic(5,`${P.cam} chega à base do ${meu().n}`,`Aos 16 anos, o garoto de ${UFN[P.uf]} assina com o sub-20 e sonha com o profissional.`);jornalSemana()}
function passNova(id,empr){const c=cl(id),G=S.g;G.pass.push({id,n:c.n,sg:c.sg,c1:c.c1,c2:c.c2,ini:G.ano,fim:G.ano,j:0,g:0,a:0,tit:[],idolo:0,cap:0,empr:empr?1:0,base:G.base?1:0,temps:1})}
const passAt=()=>S.g.pass[S.g.pass.length-1];
function tecNovo(){const G=S.g,k=Object.keys(TECEST);return {n:nomeP(),est:pick(k),ini:G.abs}}

/* ---------- ligas ---------- */
function rr(ids,turnos){const t=shuffle(ids);if(t.length%2)t.push(-1);const n=t.length,rounds=[];let arr=t.slice();
  for(let r=0;r<n-1;r++){const rd=[];for(let i=0;i<n/2;i++){const a=arr[i],b=arr[n-1-i];if(a<0||b<0)continue;rd.push((i===0?r%2:i%2)?[b,a]:[a,b])}rounds.push(rd);arr=[arr[0],arr[n-1]].concat(arr.slice(1,n-1))}
  if(turnos===2)rounds.push(...rounds.map(rd=>rd.map(([a,b])=>[b,a])));return rounds}
function ligaNova(k){const G=S.g,br=ehBR(k),ids=(br?G.clubs:G.ext).filter(c=>c.div===k).map(c=>c.id);let rd,grp=null;
  if(k==='D'){const geo=ids.slice().sort((a,b)=>UFGEO.indexOf(cl(a).uf)-UFGEO.indexOf(cl(b).uf)||String(cl(a).cid).localeCompare(String(cl(b).cid))||a-b);grp=[];for(let i=0;i<geo.length;i+=6)grp.push(geo.slice(i,i+6));
    const gr=grp.map(g=>rr(g,2));rd=[];for(let r=0;r<10;r++)rd.push([].concat(...gr.map(x=>x[r])));for(let r=0;r<5;r++)rd.push([])}
  else rd=rr(ids,k==='C'?1:2);
  const n=rd.length,wk=rd.map((x,r)=>3+Math.floor(r*38/n)),tab={};ids.forEach(id=>tab[id]={p:0,j:0,v:0,e:0,d:0,gp:0,gc:0});
  return {k,ids,rd,wk,r:0,tab,art:{},grp,ko:null,ult:[],cls:null}}
function ligasNovas(){const G=S.g;G.lgs={};DORD.concat(LORD).forEach(k=>G.lgs[k]=ligaNova(k))}
function tabAdd(T,h,a,x,y){const A=T[h],B=T[a];if(!A||!B)return;A.j++;B.j++;A.gp+=x;A.gc+=y;B.gp+=y;B.gc+=x;if(x>y){A.v++;A.p+=3;B.d++}else if(x<y){B.v++;B.p+=3;A.d++}else{A.e++;B.e++;A.p++;B.p++}}
function ordem(L,ids){const T=L.tab;return (ids||L.ids).slice().sort((a,b)=>T[b].p-T[a].p||T[b].v-T[a].v||(T[b].gp-T[b].gc)-(T[a].gp-T[a].gc)||T[b].gp-T[a].gp||cl(a).n.localeCompare(cl(b).n,'pt-BR'))}
const grupoDe=(L,id)=>L.grp?L.grp.findIndex(g=>g.includes(id)):-1;
/* classificação final: na Série D, primeiro a fase alcançada no mata-mata */
function classif(L){if(L.cls)return L.cls;if(!L.grp)return ordem(L);const lv={};if(L.ko){L.ko.hist.forEach((h,f)=>h.ties.forEach(t=>{lv[t[0]]=f+1;lv[t[1]]=f+1;lv[t[5]]=f+2}))}
  return L.ids.slice().sort((a,b)=>(lv[b]||0)-(lv[a]||0)||ordem(L).indexOf(a)-ordem(L).indexOf(b))}
const placarBase=(fh,fa,neu)=>{const d=(fh-fa)*.05;return [poisson(clamp(1.3+d+(neu?0:.22),.2,3.6)),poisson(clamp(1.05-d,.15,3.2))]};
const fOf=id=>cl(id).f;
/* gols dos outros clubes na artilharia: dois artilheiros por clube (nomes estáveis) */
function artAdd(L,id,n){if(!L.art[id])L.art[id]=[0,0];for(let i=0;i<n;i++){const x=Math.random();if(x<.36)L.art[id][0]++;else if(x<.56)L.art[id][1]++}}
const artNome=(id,i)=>{const c=cl(id);return c&&c.ext?hpick(EXTN,'ar'+id+S.g.ano+i)+' '+hpick(EXTS,'as'+id+S.g.ano+i):hNome('art'+id+':'+S.g.ano+':'+i)};
function jogoOutro(h,a,neu){return placarBase(fOf(h),fOf(a),neu)}
function ligaRodada(L,pops){const G=S.g,me=G.clube;
  if(L.grp&&L.r>=10){koRodada(L,pops);L.r++;return}
  L.ult=[];L.rd[L.r].forEach(([h,a])=>{let x,y;
    if((h===me||a===me)&&!G.base){const R2=meuJogo({tipo:'liga',k:L.k,h,a,rot:rotLiga(L)},pops);x=R2.gh;y=R2.ga}else{[x,y]=jogoOutro(h,a);artAdd(L,h,x);artAdd(L,a,y)}
    tabAdd(L.tab,h,a,x,y);L.ult.push([h,a,x,y])});L.r++}
const rotLiga=L=>L.grp?(L.r<10?`${compN(L.k)} · ${L.r+1}ª rodada do grupo`:`${compN(L.k)} · ${KO_F[L.r-10]}`):`${compN(L.k)} · ${L.r+1}ª rodada`;
/* mata-mata da Série D: dois de cada grupo, jogo único na casa do mais bem colocado */
function koRodada(L,pops){const G=S.g,me=G.clube,f=L.r-10;
  if(f===0){const vv=[];for(let g=0;g<L.grp.length;g+=2){const a=ordem(L,L.grp[g]),b=ordem(L,L.grp[g+1]||L.grp[g]);vv.push(a[0],b[1],b[0],a[1])}L.ko={f:0,vivos:vv,hist:[]}}
  const v=L.ko.vivos,ties=[],nx=[];L.ult=[];
  for(let i=0;i<v.length;i+=2){const h=v[i],a=v[i+1];let x,y,pen=0,w;
    if((h===me||a===me)&&!G.base){const R2=meuJogo({tipo:'liga',k:L.k,h,a,rot:rotLiga(L),ko:1,neu:f===4},pops);x=R2.gh;y=R2.ga;w=R2.w;pen=R2.pen?1:0}
    else{[x,y]=jogoOutro(h,a,f===4);w=x>y?h:x<y?a:(pen=1,chance(.5+(fOf(h)-fOf(a))*.01)?h:a)}
    ties.push([h,a,x,y,pen,w]);nx.push(w);L.ult.push([h,a,x,y])}
  L.ko.hist.push({f,ties});L.ko.vivos=nx;L.ko.f=f+1;L.rd[L.r]=ties.map(t=>[t[0],t[1]])}
function ligasSemana(pops){const G=S.g;for(const k in G.lgs){const L=G.lgs[k];while(L.r<L.rd.length&&L.wk[L.r]===G.sem)ligaRodada(L,pops)}}

/* ---------- Copa do Brasil (formato simplificado: 64 clubes das Séries A, B e C, jogo único) ---------- */
function copaNova(){const G=S.g;G.copa={vivos:shuffle(G.clubs.filter(c=>c.div!=='D').map(c=>c.id)),f:0,hist:[],camp:null}}
function copaSemana(pops){const G=S.g,C=G.copa,ci=COPA_W.indexOf(G.sem);if(!C||ci<0||C.f!==ci||C.camp!=null)return;const me=G.clube,v=C.vivos,ties=[],nx=[],fin=ci===5;
  for(let i=0;i<v.length;i+=2){let h=v[i],a=v[i+1];if(fOf(h)>fOf(a)&&!fin)[h,a]=[a,h];let x,y,pen=0,w;
    if((h===me||a===me)&&!G.base){const R2=meuJogo({tipo:'copa',h,a,rot:'Copa do Brasil · '+COPA_F[ci],ko:1,neu:fin},pops);x=R2.gh;y=R2.ga;w=R2.w;pen=R2.pen?1:0}
    else{[x,y]=jogoOutro(h,a,fin);w=x>y?h:x<y?a:(pen=1,chance(.5+(fOf(h)-fOf(a))*.01)?h:a)}
    ties.push([h,a,x,y,pen,w]);nx.push(w)}
  C.hist.push({f:ci,ties});C.vivos=nx;C.f++;if(nx.length===1)C.camp=nx[0]}
const copaViva=id=>S.g.copa&&S.g.copa.vivos.includes(id)&&S.g.copa.camp==null;

/* ---------- escalação ---------- */
function bonusTec(ida,me){const t=S.g.tec;if(!t)return 0;let b=0;if(t.est==='base'){if(ida<=21)b+=2.5}else if(t.est==='med'){if(ida>=28)b+=2;if(ida<=20)b-=2}
  if(me){const P=S.p;if(S.g.adp>0)b-=2.5*(1-P.ing/100);if(t.est==='disc')b+=(P.tec-50)*.05;if(t.est==='pai')b+=(P.moral-50)*.03;if(t.est==='tat'&&S.g.treino==='tat')b+=1.5;b+=vaO('tat')*(t.est==='tat'?.2:.1)}return b}
function escScore(x,me){const P=S.p;if(me)return P.xf+(P.forma-75)*.1+(P.tec-50)*.08+(P.moral-50)*.03+bonusTec(P.ida,1);return x.o+.3+bonusTec(x.ida,0)}
const rivaisPos=()=>S.g.time.filter(t=>t.pos===S.p.pos);
/* expectativa sem sorteio (usada na tela) */
function expectEsc(){const G=S.g,P=S.p;if(!temClube()||G.base)return null;if(P.les>0)return {t:'Lesionado',c:'er'};if(P.susp>0)return {t:'Suspenso',c:'er'};if(G.pun>0)return {t:'Afastado pelo técnico',c:'er'};
  const rv=rivaisPos().map(t=>escScore(t)).sort((a,b)=>b-a),v=VAGAS[P.pos],last=rv[v-1]!=null?rv[v-1]:0,d=escScore(null,1)-last;
  return d>=3?{t:'Titular absoluto',c:'ok'}:d>=0?{t:'Titular provável',c:'ok'}:d>=-3?{t:'Briga por posição',c:'wa'}:d>=-7?{t:'Banco',c:'wa'}:{t:'Fora dos planos',c:'er'}}
function escala(cmp){const G=S.g,P=S.p,o=P.xf;
  if(P.les>0)return {r:'fora',mot:'lesionado ('+P.lesN+')'};
  if(cmp.tipo==='sel'){const ref={1:58,2:68,3:83}[G.sel.convT]||83;return o+(P.forma-75)*.08+R(-3,3)>=ref?{r:'tit'}:{r:'res',mot:'no banco da seleção'}}
  if(cmp.tipo==='sub20'){const nv=forcaDe(G.clube,'sub20');return o+R(-3,3)>=nv-1?{r:'tit'}:{r:'res',mot:'no banco do sub-20'}}
  if(G.sel.conv&&SEL_W.includes(G.sem))return {r:'fora',mot:'a serviço da seleção'};
  if(P.susp>0){P.susp--;return {r:'fora',mot:'suspenso'}}
  if(G.pun>0)return {r:'fora',mot:'afastado pelo técnico'};
  const my=escScore(null,1)+R(-3,3),rv=rivaisPos().map(t=>escScore(t)+R(-3,3)),v=VAGAS[P.pos],rank=rv.filter(x=>x>my).length;
  if(rank<v)return {r:'tit'};if(rank===v||chance(.5))return {r:'res',mot:'no banco'};return {r:'fora',mot:'não relacionado'}}
function forcaDe(id,tipo){const n=S.g.sel.convT||3;if(id==='BRA')return n===3?BRA_F:n===2?72:62;const c=cl(id);if(c.sel)return n===3?c.f:c.f-(n===2?13:23);if(tipo==='sub20')return 40+(c.f-45)*.4;return c.f}

/* ---------- elenco (companheiros, para a escalação e os lances) ---------- */
function genTime(id){const c=cl(id),G=S.g,P=S.p,t=[];let n=0;POSK.forEach(pos=>{const k=GRUPO[pos]-(pos===P.pos?1:0);for(let i=0;i<k;i++)t.push(novoComp(c,pos,'t'+(++n)+'-'+RI(1e3,9e3)))});
  t.sort((a,b)=>(b.o+b.ida*.4)-(a.o+a.ida*.4));if(t[0])t[0].cap=1;return t}
function novoComp(c,pos,id){return {id,n:c.ext&&chance(.65)?nomeX():nomeP(),pos,o:Math.round(clamp(c.f+R(-8,5),35,94)),ida:RI(18,34),gL:0}}
/* virada de temporada: idade, evolução e algumas trocas no elenco */
function timeTemp(){const G=S.g,c=meu();if(!c)return [];const sai=[],chega=[];
  G.time.forEach(t=>{t.ida++;t.o=Math.round(clamp(t.o+(t.ida<=23?RI(0,4):t.ida<=29?RI(-1,2):RI(-4,0))+(c.f-t.o)*.1,35,94));t.gL=0});
  G.time=G.time.filter(t=>{const s=t.ida>=35||chance(.22);if(s)sai.push(t);return !s});
  sai.forEach(t=>{const nv=novoComp(c,t.pos,'t'+RI(1e5,9e5));G.time.push(nv);chega.push(nv)});
  G.time.forEach(t=>t.cap=0);G.time.slice().sort((a,b)=>(b.o+b.ida*.4)-(a.o+a.ida*.4))[0].cap=1;return {sai,chega}}
const capitao=()=>S.g.cap?null:S.g.time.find(t=>t.cap);

/* ---------- o jogo ---------- */
const DEFP=['GOL','ZAG','LAT','VOL'];
const LCH=['chutou cruzado e parou no goleiro','acertou a trave','cabeceou por cima','perdeu cara a cara','bateu colocado e a bola raspou a trave'];
function meuJogo(cmp,pops){const G=S.g,P=S.p,me=cmp.tipo==='sel'?'BRA':G.clube,casa=cmp.h===me,adv=casa?cmp.a:cmp.h,o=P.xf,E=ESTJ[P.est];
  const es=escala(cmp),LZ=lanceDo(cmp,es);let on=null;
  if(es.r==='tit')on=[0,chance(.22)?RI(60,86):90];else if(es.r==='res'&&chance(cmp.tipo==='sel'?.55:.6)){const e=RI(46,82);on=[e,90]}
  if(LZ)on=[on?on[0]:0,90];
  const fr=on?(on[1]-on[0])/90:0,f0=forcaDe(me,cmp.tipo);let fMe=f0;const fOp=forcaDe(adv,cmp.tipo);
  if(on)fMe+=clamp((o-f0)*.08,-3,4)*fr*(P.forma<50?.6:1);
  let [x,y]=placarBase(casa?fMe:fOp,casa?fOp:fMe,cmp.neu),nos=casa?x:y,eles=casa?y:x;
  const inOn=m=>on&&m>=on[0]&&m<=on[1];
  const mins=n=>Array.from({length:n},()=>RI(1,93)).sort((a,b)=>a-b);
  const mult=clamp(1+(o-f0)*.035,.5,2.2)*(P.forma<45?.8:1),pg=SHG[P.pos]*mult*E.g*(1+vaO('fin')*.015)*(cmp.tipo==='sel'||cmp.tipo==='sub20'?1:relMult()),pa=SHA[P.pos]*mult*E.a*(1+vaO('tec')*.015)*(cmp.tipo==='sel'||cmp.tipo==='sub20'?1:relMult());
  const comp=cmp.tipo==='sel'?null:G.time,nm=()=>cmp.tipo==='sel'||cmp.tipo==='sub20'?nomeP():(()=>{const w=comp.filter(t=>t.pos!=='GOL');let s=0;const ws=w.map(t=>s+=SHG[t.pos]+.01);const r=Math.random()*s;return w[ws.findIndex(v=>v>=r)]||w[0]})();
  const nomeAdv=()=>{const c=cl(adv);return c.sel||c.ext?nomeX():nomeP()};
  const lc=[];let g=0,a=0,gcOn=0;
  mins(nos).forEach(m=>{if(inOn(m)&&chance(pg)){g++;const as=chance(.6)?(comp?relPasse(nm):nm()):null;if(comp)relGol(as,'gol');lc.push({m,tp:'gol',t:`GOL! ${P.cam} marca${as?` depois do passe de ${typeof as==='string'?as:as.n}`:''}.`})}
    else{const sc=nm(),scn=typeof sc==='string'?sc:sc.n;if(typeof sc==='object'&&cmp.tipo==='liga')sc.gL++;
      if(inOn(m)&&chance(pa)){a++;if(comp)relGol(sc,'ass');lc.push({m,tp:'ass',t:`Gol de ${scn}, com assistência sua.`})}else lc.push({m,tp:'golN',t:`Gol de ${scn}.`})}});
  mins(eles).forEach(m=>{if(inOn(m))gcOn++;lc.push({m,tp:'golC',t:`Gol do ${cl(adv).n}: ${nomeAdv()}.`})});
  let am=0,vm=0,def=0,np=0;
  /* lance decisivo escolhido pelo jogador (lances.js) */
  let LR=null;if(LZ){LR=lanceRes(LZ,on);nos+=LR.dn;eles+=LR.de;g+=LR.g;a+=LR.a;gcOn+=LR.de;def+=LR.def;if(LR.dn>LR.g)lc.push({m:LR.m,tp:'golN',t:'Gol do seu time.'});if(LR.de)lc.push({m:LR.m+1,tp:'golC',t:`Gol do ${cl(adv).n}.`});lc.push(...LR.lc);if(casa){x=nos;y=eles}else{x=eles;y=nos}
    if(LR.am)am=1;if(LR.vm){vm=1;on[1]=LR.m}else if(LR.sai)on[1]=LR.sai}
  if(on){const cm=E.c*(['ZAG','VOL'].includes(P.pos)?1.4:1);if(chance(.1*cm)){am=1;lc.push({m:RI(on[0]+1,on[1]),tp:'card',t:'Cartão amarelo para você.'})}
    if(chance(.011*cm)){vm=1;const m=RI(Math.max(on[0]+5,20),on[1]);on[1]=m;lc.push({m,tp:'red',t:'Cartão vermelho! Você está fora do jogo.'})}
    if(P.pos==='GOL'){def=Math.round(poisson(clamp(1.7+(fOp-fMe)*.06,.4,4))*fr);if(def>=3)lc.push({m:RI(on[0]+1,on[1]),tp:'def',t:`Grande defesa sua num chute de ${nomeAdv()}.`});if(chance(.03*fr)){np=1;lc.push({m:RI(on[0]+1,on[1]),tp:'def',t:'Pênalti para o adversário... e você defende!'})}}
    else if(g===0&&['ATA','MEI'].includes(P.pos)&&chance(.55))lc.push({m:RI(on[0]+1,on[1]),tp:'ch',t:`Você ${pick(LCH)}.`});
    if(on[0]>0)lc.push({m:on[0],tp:'sub',t:'Você entra em campo.'});else if(on[1]<90&&!vm)lc.push({m:on[1],tp:'sub',t:'Você é substituído.'})}
  lc.sort((p,q)=>p.m-q.m);
  const rs=nos>eles?'v':nos<eles?'d':'e';let nota=null;
  if(on){let n=6.1+g*1+a*.6+(rs==='v'?.35:rs==='d'?-.35:0)+(o-f0)*.025+(P.forma-70)*.01+vaO(VA_POS[P.pos])*.03+(LR?LR.nota:0)+R(-.7,.7)-am*.2-vm*1.3;
    if(P.pos==='GOL'){n+=def*.22+np*.8-gcOn*.35+(eles===0&&fr>.9?.7:0)}else if(['ZAG','LAT'].includes(P.pos)){n+=(eles===0&&fr>.9?.4:0)-gcOn*.18}
    if(on[1]-on[0]<25)n=6+(n-6)*.6;nota=Math.round(clamp(n,3,10)*10)/10}
  /* pênaltis no mata-mata */
  let pen=null,w=null;if(cmp.ko){if(nos!==eles)w=nos>eles?me:adv;else{let pr=.5+(fMe-fOp)*.008;let txt;
      if(on&&P.pos==='GOL'){const d=chance(.35);pr+=d?.12:0;txt=d?'Nos pênaltis, você defende uma cobrança.':'Nos pênaltis, você não pega nenhuma.'}
      else if(on&&chance(.7)){const ok=chance(.76+(o-70)*.005);pr+=ok?.04:-.1;txt=ok?'Você bate o seu pênalti com categoria.':'Você perde o seu pênalti.'}
      const pas=chance(clamp(pr,.15,.85));pen={pas,t:txt};w=pas?me:adv;if(txt)lc.push({m:120,tp:pas?'ch':'golC',t:txt+(pas?' Classificado nos pênaltis!':' Eliminado nos pênaltis.')})}}
  /* estatística e indicadores */
  const T=G.temp,C=G.car;
  if(cmp.tipo==='sel'){if(on){if(G.sel.convT===3){G.sel.j++;G.sel.g+=g;G.sel.a+=a}else{G.sel.jb++;G.sel.gb+=g}T.sj++;T.sg+=g;bump('fama',(g*1.6+a*.6+.6)*(G.sel.convT===3?1:.4));if(g&&G.sel.convT===3)conq('golsel')}bump('moral',rs==='v'?3:rs==='d'?-2:0)}
  else if(cmp.tipo==='sub20'){if(on){C.jb++;C.gb+=g;C.ab+=a;T.jb++;T.gb+=g;T.ab+=a;bump('fama',g*.15);bump('tec',(nota-6.5)*.5)}bump('moral',rs==='v'?1:rs==='d'?-1:0)}
  else{if(on){T.j++;C.j++;T.g+=g;C.g+=g;T.a+=a;C.a+=a;T.min+=on[1]-on[0];C.min+=on[1]-on[0];T.ns+=nota;T.nn++;C.ns+=nota;C.nn++;if(es.r==='tit'){T.tit++;C.tit++}
      if(cmp.tipo==='liga')T.gl[cmp.k]=(T.gl[cmp.k]||0)+g;else T.cps+=g;
      const ps=passAt();ps.j++;ps.g+=g;ps.a+=a;const cs=eles===0&&fr>.9&&DEFP.includes(P.pos)?1:0;if(cs){T.cs=(T.cs||0)+1;C.cs=(C.cs||0)+1;ps.cs=(ps.cs||0)+1;bump('tor',P.pos==='GOL'?1.5:.9);bump('fama',.4*famaW(compDe(G.clube)))}if(P.pos==='GOL'&&def)bump('tor',Math.min(def,6)*.25+np*2);
      bump('moral',(nota-6.5)*1.5);bump('tor',((nota-6.5)*1.2+g*1.5)*E.t);bump('tec',(nota-6.5)*.8);bump('fama',(g*.8+a*.3+(nota>=8?.5:0))*famaW(compDe(G.clube))*E.f);
      if(P.ida<=23&&nota>=8.5){const v=P.pot;P.pot=Math.max(v,Math.min(96,(P.pot0||P.pot)+18,P.pot+.25));T.dpot=(T.dpot||0)+P.pot-v;T.dpA=(T.dpA||0)+P.pot-v}
      if(C.j===1)conq('estreia');if(g&&C.g===g)conq('gol1');if(g>=3){conq('hat');C.hat++;notic(8,`${P.cam} faz três contra o ${cl(adv).n}`,`Hat-trick ${casa?'em casa':'fora de casa'}, nota ${f1(nota)}.`)}
      if(g&&P.lesG){conq('volta');P.lesG=0}if(P.ida>=38)conq('veterano');G.semJ=0}
    else{G.semJ++;bump('moral',es.r==='fora'?-1.5:-.5)}
    if(es.r==='res')T.res++;if(es.r==='fora')T.fora++;
    bump('moral',rs==='v'?2:rs==='d'?-2:0);bump('ves',rs==='v'?.4:0);bump('tor',rs==='v'?.4:rs==='d'?-.4:0)}
  if(on){P.forma=clamp(P.forma-fr*7*(P.est==='fis'?.75:1),0,100);P.en=clamp(P.en-fr*12,0,100);
    if(cmp.tipo!=='sub20'){if(am){T.am++;C.am++;if(cmp.tipo!=='sel'){P.amar++;if(P.amar>=3){P.amar=0;P.susp=1;lc.push({m:91,tp:'card',t:'Terceiro amarelo: você cumpre suspensão no próximo jogo.'})}}}if(vm){T.vm++;C.vm++;if(cmp.tipo!=='sel')P.susp=chance(.3)?2:1}}}
  const pop={k:'jogo',tipo:cmp.tipo,rot:cmp.rot,h:cmp.h,a:cmp.a,gh:x,gh2:y,casa,es:es.r,mot:es.mot||'',on:on?[on[0],on[1]]:null,g,as:a,nota,def,lc,pen,res:rs,sem:G.sem,dec:LR?LR.dec:null};
  if(cmp.tipo!=='sel'&&cmp.tipo!=='sub20')G.jogos.push({sem:G.sem,rot:cmp.rot,adv,casa,nos,eles,es:es.r,on:!!on,g,a,nota,pen:pen?(pen.pas?1:0):null,cl:G.clube});
  if(cmp.tipo==='sub20'){G.jogosB=G.jogosB||[];G.jogosB.push(Object.assign({sem:G.sem,rot:cmp.rot,adv,casa,nos,eles,es:es.r,on:!!on,g,a,nota,pen:pen?(pen.pas?1:0):null,cl:G.clube},{b:1}))}
  pops.push(pop);
  /* lesão */
  if(LR&&LR.les)lesao(pops);else if(on){const pl=(.017+(P.forma<50?.025:0)+(P.en<30?.025:0)+Math.max(0,P.ida-30)*.004)*E.l*(1-clamp(vaO('fis'),-10,10)*.02)*(G.acts.fisio?.7:1)*(G.treino==='leve'?.8:1)*fr;if(chance(pl))lesao(pops)}
  return {gh:x,ga:y,w,pen}}

/* ---------- lesão ---------- */
const LESN={1:['lesão muscular leve','pancada no tornozelo','desconforto na coxa'],2:['estiramento na coxa','entorse no tornozelo','lesão no adutor'],3:['ruptura do ligamento do joelho','fratura no pé','lesão grave na coxa']};
function lesao(pops){const P=S.p,x=Math.random(),sv=x<.6-(P.ida>32?.1:0)?1:x<.9?2:3,n=pick(LESN[sv]),sem=sv===1?RI(1,2):sv===2?RI(3,6):RI(12,26);
  if(sv===1){P.les=sem;P.lesN=n;pops.push({k:'info',t:'Lesão leve',txt:`O departamento médico diagnosticou ${n}. Você fica fora por ${pl(sem,'semana')}.`})}
  else pops.push({k:'ev',id:'lesao',d:{sv,n,sem,ok:chance(sv===3?.45:.55)?1:0},inv:{},ch:null})}

/* ---------- seleção ---------- */
function selNivel(){const P=S.p,o=P.xf;const T=S.g.temp,tr=T.j?T.tit/T.j:0,sc=o+S.p.fama*.06+(T.j>=3?(tr-.5)*8:0)+(P.moral-50)*.02+R(-2,2);
  if(sc>=80&&!S.g.base)return 3;if(P.ida<=17&&sc>=55)return 1;if(P.ida<=20&&sc>=63)return 2;return 0}
function selConvoca(){const G=S.g,P=S.p;if(!SEL_W.includes(G.sem+1)||P.les>2){G.sel.conv=0;return}const n=selNivel();G.sel.conv=n?1:0;G.sel.convT=n;G.sel.ult=n;
  if(n){G.sel.n=Math.max(G.sel.n,n);const t=n===3?'seleção principal':n===2?'seleção sub-20':'seleção sub-17';bump('fama',n===3?6:2);bump('moral',8);conq(n===3?'conv':'convb');
    G.pop.push({k:'info',t:'Convocado!',txt:`Você está na lista da ${t} para os jogos da próxima semana. ${n===3?'A camisa amarela pesa: o país inteiro vai assistir.':'Uma vitrine para o mundo: olheiros de fora acompanham.'}`+(temClube()&&!G.base?' Você vai desfalcar o clube na rodada.':'')});
    notic(n===3?9:5,`${P.cam} é convocado para a ${t}`,n===3?'Primeira lista com o nome dele, para alegria da torcida.':'Mais um garoto revelado no Brasil chamado para a base.')}}
function selSemana(pops){const G=S.g;if(!G.sel.conv||!SEL_W.includes(G.sem))return;const n=G.sel.convT,ops=shuffle(SELS.map((s,i)=>i)).slice(0,2);
  ops.forEach((i,k)=>{const h=k===0?'BRA':'s'+i,a=k===0?'s'+i:'BRA';meuJogo({tipo:'sel',h,a,rot:(n===3?'Seleção':'Seleção '+(n===2?'sub-20':'sub-17'))+' · '+(n===3&&chance(.5)?'Eliminatórias':'amistoso')},pops)});G.sel.conv=0}
/* Copa do Mundo e Mundial sub-20: selecao.js (wcRun) */

/* ---------- evolução ---------- */
const TAXA={16:.55,17:.5,18:.45,19:.4,20:.36,21:.32,22:.28,23:.24,24:.2,25:.16,26:.12,27:.08,28:.06,29:.04};
const DECL={30:.6,31:1,32:1.5,33:2,34:2.6,35:3.2,36:3.8,37:4.5,38:5,39:5.5};
/* quanto o esforço da semana mexe no teto (sem sorteio; a tela usa para explicar). Depois dos 21, 60% */
function potEsf(jogou){const G=S.g,P=S.p,A=G.acts,L=[];const ad=(t,v)=>{if(v)L.push([t,v])};
  ad(G.treino==='leve'?'treino leve':'treino',G.treino==='leve'?-.02:.02);ad('academia',A.academia?.025:0);ad('treino extra',A.extra?.035:0);
  if(jogou)ad(jogou==='tit'?'jogar de titular':'entrar no jogo',jogou==='tit'?.025:jogou==='res'?.01:0);ad('festa',A.festa?-.04:0);ad('balada',A.balada?-.04:0);ad('cansaço',P.en<25?-.03:0);ad('moral baixa',P.moral<30?-.02:0);
  const f=P.ida<=21?1:P.ida<=23?.6:0;L.forEach(x=>x[1]*=f);return {t:L.reduce((s,x)=>s+x[1],0),L,f}}
function cresce(jogou){const G=S.g,P=S.p,A=G.acts;let m=1+(ESTJ[P.est].tr===G.treino?.12:0)+(A.academia?.12:0)+(A.extra?.2:0)+(jogou==='tit'?.2:jogou==='res'?.06:-.08);
  if(temClube()){const k=compDe(G.clube);m+=ehBR(k)?{A:.12,B:.05,C:-.03,D:-.08}[k]:.15}else m-=.25;
  if(G.tec&&G.tec.est==='base'&&P.ida<=21)m+=.08;if(P.en<25)m-=.2;if(P.moral<30)m-=.12;if(G.treino==='leve')m*=.35;m=clamp(m,.2,1.9);
  /* até os 23 anos o teto também se constrói (potEsf): treino, academia, treino extra e minutos sobem o potencial; treino leve, festa, cansaço e moral baixa derrubam */
  if(P.ida<=23){if(P.pot0==null)P.pot0=P.pot;const d=potEsf(jogou).t;
    const v=P.pot;P.pot=clamp(P.pot+d,Math.min(v,Math.max(P.xf,P.pot0-8)),Math.max(v,Math.min(96,P.pot0+14)));G.temp.dpot=(G.temp.dpot||0)+P.pot-v;G.temp.dpE=(G.temp.dpE||0)+P.pot-v}
  if(P.ida<=29){const gap=Math.max(0,P.pot-P.xf);P.xf+=gap*TAXA[P.ida]*m/SEMS}
  else{const d=DECL[Math.min(39,P.ida)]||5.5;P.xf-=d/SEMS*(A.academia?.7:1)*(G.treino==='fis'?.85:1)*(P.forma<40?1.2:1)*(P.est==='fis'?.85:1);if(P.pot>P.xf)P.pot=P.xf}
  P.xf=clamp(P.xf,30,97)}
function semanaEvolui(jogou){const G=S.g,P=S.p,A=G.acts;cresce(jogou);
  P.forma=clamp(P.forma+4+vaO('fis')*.08+(G.treino==='leve'?4:0)+(G.treino==='fis'?1.5:0)+(A.fisio?5:0)+(jogou?0:3)-(P.en<25?4:0)-(P.vida==='luxo'&&A.festa?2:0),0,100);
  P.en=clamp(P.en+30+(G.treino==='leve'?10:0),0,100);
  if(G.treino==='tat')bump('tec',.6);
  if(P.les>0){P.les-=A.fisio&&chance(.5)?2:1;if(P.les<=0){P.les=0;G.pop.push({k:'info',t:'Liberado',txt:`O departamento médico liberou você depois de ${P.lesN}. ${P.lesG?'Foi longo; a torcida quer ver você voltar bem.':'De volta aos treinos com o grupo.'}`});P.lesN=''}}
  P.moral+= (60-P.moral)*.04;P.ves+=(50-P.ves)*.02;P.tor+=(45-P.tor)*.015;P.fama=Math.max(0,P.fama-(G.semJ>2?.15:.03));
  if(P.fama>famaTeto())P.fama=Math.max(0,P.fama-.3);if(P.vida==='conf')bump('moral',.3);if(P.vida==='luxo'){bump('moral',.6);bump('fama',.15)}
  if(G.pun>0)G.pun--}
/* faixa provável do potencial (estável: sai do id do jogador, sem sorteio) */
/* faixa do potencial: o topo acompanha o teto escondido (sobe e desce junto com ele, com uma folga fixa por jogador);
   com a idade e os olheiros a faixa estreita pelo lado de baixo, então o esforço nunca aparece como teto menor */
function potFaixa(){const P=S.p;if(P.ida>=29)return null;const o=ovr(),pt=Math.max(o,Math.round(Math.max(P.pot,P.xf))),w=Math.round(clamp(16-(P.ida-16)*1.6-P.obs*3,2,16)),u=hashS(P.id+':pf')%(Math.min(w,4)+1);
  const hi=Math.min(99,pt+u),lo=Math.max(o,Math.min(pt,hi-w));return [lo,Math.max(lo+1,hi)]}

/* ---------- indicadores ---------- */
const IND={forma:'Forma',moral:'Moral',tec:'Técnico',tor:'Torcida',ves:'Vestiário',fama:'Fama'};
/* teto da fama: cresce com a força, a seleção e os títulos; acima dele a fama quase não sobe e cai devagar */
function famaTeto(){const G=S.g;return clamp(18+(ovr()-50)*1.9+(G.sel.j>0?10:G.sel.n?4:0)+Math.min(12,G.tits.length*2)+G.sel.titM*8+(G.pass.some(p=>p.idolo)?5:0),12,100)}
function bump(k,d){const P=S.p;if(k==='din'){P.din+=d;return d}if(k==='xf'){P.xf=clamp(P.xf+d,30,97);return d}if(k==='en'){P.en=clamp(P.en+d,0,100);return d}if(k==='pot'){P.pot=clamp(P.pot+d,P.xf,96);return d}if(k==='fam'){P.fam=clamp(P.fam+d,0,100);return d}if(k==='fama'&&d>0){const t=famaTeto();d*=P.fama>=t?.06:clamp((t-P.fama)/t*1.4,.15,1)}const v=P[k];P[k]=clamp(v+d,0,100);return P[k]-v}
/* aplica efeitos e devolve o texto em fichas */
const EFN={xf:'Força',en:'Energia',fam:'Família',pot:''};
function ef(o){const out=[];for(const k in o){const d=o[k];if(!d)continue;
  if(k==='din'){bump('din',d);out.push(`Dinheiro ${d>0?'+':'−'}${mi(Math.abs(d))}`);continue}
  if(k==='pun'){S.g.pun=Math.max(S.g.pun,d);out.push(`Afastado por ${pl(d,'semana')}`);continue}
  if(k==='les'){S.p.les=Math.max(S.p.les,d);out.push(`Fora por ${pl(d,'semana')}`);continue}
  const r=bump(k,d),nm=k in EFN?EFN[k]:IND[k];if(nm&&Math.round(r*10))out.push(`${nm} ${r>0?'+':'−'}${String(Math.abs(Math.round(r*10)/10)).replace('.',',')}`)}return out.join(' · ')}

/* ---------- semana ---------- */
let DEC=null;
function endWeek(){const G=S.g,P=S.p;if(G.pop.length)return;G.nw=[];
  const pops=[],tcJ=tcSemana(pops);if(!tcJ&&G.base&&temClube()&&G.sem>=3&&G.sem%2===1){const op=G.clubs.filter(c=>c.id!==G.clube&&c.uf===meu().uf);const adv=(op.length?pick(op):pick(G.clubs.filter(c=>c.div===meu().div&&c.id!==G.clube))).id;const casa=chance(.5);meuJogo({tipo:'sub20',h:casa?G.clube:adv,a:casa?adv:G.clube,rot:'Sub-20 · jogo da base'},pops)}
  ligasSemana(pops);copaSemana(pops);selSemana(pops);
  const jg=pops.filter(p=>p.k==='jogo'&&p.tipo!=='sel'&&p.tipo!=='sub20');const jogou=jg.some(p=>p.es==='tit'&&p.on)?'tit':jg.some(p=>p.on)?'res':pops.some(p=>p.k==='jogo'&&p.on)?'res':'';
  semanaEvolui(jogou);
  if(G.sem%4===0)finMes();
  futDispara();mercadoSemana();basePromo();selConvoca();eventoSemana();semanaTec();conqCheck();
  G.pop=pops.concat(G.pop);
  serieSnap();jornalSemana();
  G.sem++;G.abs++;G.h=HSEM;G.acts={};
  if(G.sem>SEMS)fimTemporada();else agendaNova();save()}
function serieSnap(){const G=S.g,P=S.p,last=G.jogos.filter(j=>j.sem===G.sem&&j.on).slice(-1)[0];G.serie.push({y:G.ano,s:G.sem,nv:temClube()&&!G.base?nvDe(compDe(G.clube)):null,o:Math.round(P.xf*10)/10,fo:Math.round(P.forma),mo:Math.round(P.moral),pa:Math.round(patrimonio()),n:last?last.nota:null});if(G.serie.length>1000)G.serie.splice(0,G.serie.length-1000)}
/* técnico demitido depois de má fase */
function semanaTec(){const G=S.g;if(!temClube()||G.base)return;const ult=G.jogos.filter(j=>j.cl===G.clube).slice(-5);if(ult.length<5||G.abs-G.tec.ini<8)return;
  const der=ult.filter(j=>j.nos<j.eles).length;if(der>=4&&chance(.35)){const old=G.tec;G.tec=tecNovo();const P=S.p;const d=Math.round(45+P.fama/8)-P.tec;bump('tec',d);
    G.pop.push({k:'info',t:'Técnico demitido',txt:`${old.n} caiu depois de ${der} derrotas nos últimos 5 jogos. Chega ${G.tec.n}, estilo ${TECEST[G.tec.est].n.toLowerCase()}: ${TECEST[G.tec.est].d} A disputa por posição recomeça.`});
    notic(6,`${meu().n} demite ${old.n}`,`${G.tec.n} assume o comando.`)}}
/* base: subir ao profissional */
const promoThr=()=>meu().f-13-(S.g.tcBon||0);
function basePromo(){const G=S.g,P=S.p;if(!G.base||!temClube()||G.ren||G.pop.some(p=>p.id==='promo'))return;if(P.ida>=17&&(G.sem===20||G.sem===8)&&P.xf>=promoThr())G.pop.push({k:'ev',id:'promo',d:{sal:salMerc(P.xf,compDe(G.clube))*.7,anos:3},inv:{},ch:null})}
function virarPro(sal,anos){const G=S.g,P=S.p,c=meu();G.base=0;passAt().base=0;
  G.ctr={cl:c.id,sal:Math.round(sal/100)*100,fim:G.ano+anos-1,multa:Math.round(valM()*3/1e4)*1e4,papel:'res',atr:atrasa(c),ini:G.ano};
  P.num=P.xf>=c.f+1?POS[P.pos].num:RI(13,39);G.time=genTime(c.id);G.ctrH.push({cl:c.n,ano:G.ano,sal:G.ctr.sal,fim:G.ctr.fim,tp:'Primeiro contrato'});
  passAt().pro=G.ano;notic(8,`${P.cam} assina o primeiro contrato profissional`,`O ${c.n} sobe o garoto da base até ${G.ctr.fim}.`)}
const atrasa=c=>c.ext?(c.div==='ARA'?(chance(.12)?1:0):(chance(.05)?1:0)):(chance({A:.08,B:.2,C:.35,D:.45}[c.div])?1:0);

/* ---------- temporada ---------- */
function fimTemporada(){const G=S.g,P=S.p,me=G.clube,c=meu(),T=G.temp;
  const res={ano:G.ano,ida:P.ida,cl:me,clN:c?c.n:'Sem clube',div:c?c.div:'',j:T.j,g:T.g,a:T.a,cs:T.cs||0,nota:T.nn?T.ns/T.nn:null,tit:[],prem:[],pos:null,sit:'',base:G.base?1:0,o0:G.serie.find(s=>s.y===G.ano)?G.serie.find(s=>s.y===G.ano).o:Math.round(P.xf),o:Math.round(P.xf),sel:T.sj,selg:T.sg,jb:T.jb,gb:T.gb,cps:null};
  /* posição e títulos do clube atual */
  if(c&&!G.base){const L=G.lgs[c.div],o=classif(L),pos=o.indexOf(me)+1;res.pos=pos;const br=ehBR(c.div);
    if(pos===1){const t=(br?(c.div==='A'?'Campeão brasileiro':'Campeão da '+DIVS[c.div].n):'Campeão da '+LIGAS[c.div].n)+' '+G.ano;res.tit.push(t);if(c.div==='A')conq('bras')}
    if(br&&DIVS[c.div].sobe&&pos<=DIVS[c.div].sobe){res.sit='Acesso';conq('acesso')}else if(br&&DIVS[c.div].cai&&pos>o.length-DIVS[c.div].cai)res.sit='Rebaixado'}
  if(G.copa&&G.copa.camp===me&&c&&!G.base){res.tit.push('Copa do Brasil '+G.ano);conq('copa')}
  if(c&&!G.base){const ch=G.copa&&G.copa.hist.slice().reverse().find(h=>h.ties.some(t=>t[0]===me||t[1]===me));if(ch)res.copa=G.copa.camp===me?'Campeão':COPA_F[ch.f]+(ch.f===5?' (vice)':'')}
  res.tit.forEach(t=>{G.tits.push(t);passAt().tit.push(t);conq('tit1');notic(10,`${c.n}: ${t.replace(/ \d{4}$/,'')}!`,`${P.cam} levanta a taça.`)});
  if(res.tit.length)bump('fama',res.tit.length*4*famaW(c.div)),bump('tor',8);
  /* prêmios fictícios (Gazeta da Bola) */
  premios(res);
  if(T.titB)res.tit=res.tit.concat(T.titB);if(T.premB)res.prem=res.prem.concat(T.premB);
  /* seleção: Copa do Mundo e Mundial sub-20 */
  const extra=[];if(G.ano%4===2){const eu=G.sel.ult===3&&P.les<4,r=wcRun(0,eu);extra.push(...r.pops);res.cps=r.nome+': '+(eu?r.f:`campeão ${r.camp}; o Brasil (sem você) parou em: ${r.f.toLowerCase()}`)}
  else if(G.ano%2===1){const eu=P.ida<=20&&G.sel.ult===2&&P.les<4,r=wcRun(1,eu);extra.push(...r.pops);if(eu)res.cps=r.nome+': '+r.f}
  /* acesso e rebaixamento no mundo todo */
  promoveTudo();
  /* passagem e histórico */
  const ps=passAt();ps.fim=G.ano;if(c&&!G.base&&P.tor>=85&&ps.temps>=3&&!ps.idolo&&ps.j>=60){ps.idolo=1;conq('idolo');notic(9,`${P.cam} vira ídolo do ${c.n}`,'A torcida canta o nome dele antes de o jogo começar.')}
  if(ps.temps>=10&&!ps.base)conq('bandeira');if(T.j>=20&&!T.am&&!T.vm)conq('limpo');
  /* teto da temporada (até os 21): boa temporada em campo também conta; a mensagem só diz a direção */
  /* desempenho: até os 23 anos, temporada boa sobe o teto (7,2: +1; 7,6: +2; 8,0: +3; depois dos 21, 60%), até pot0+16 */
  if(P.ida<=23&&!G.base&&T.j>=15&&res.nota>=7.2){const v=P.pot,b=(res.nota>=8?3:res.nota>=7.6?2:1)*(P.ida<=21?1:.6);P.pot=Math.max(v,Math.min(96,(P.pot0||P.pot)+18,P.pot+b));T.dpot=(T.dpot||0)+P.pot-v;T.dpA=(T.dpA||0)+P.pot-v}
  if(P.ida<=23){const d=T.dpot||0;res.pot=d>=1?`A comissão técnica vê você indo mais longe: o teto subiu ${f1(d)} na temporada (esforço ${f1(T.dpE||0)}, atuações ${f1(T.dpA||0)}).`:d<=-.5?'Os olheiros notaram o descuido: a temporada custou parte do seu teto.':d>0?'O seu teto subiu um pouco com o esforço da temporada.':'O seu teto ficou onde estava.'}
  G.hist.push(res);P.ida++;
  /* contrato, empréstimo e base */
  const fimMsgs=[];
  if(G.empr){const E=G.empr;G.empr=null;G.clube=E.orig;G.ctr=E.ctr;G.base=0;passNova(E.orig);G.time=genTime(E.orig);G.tec=tecNovo();numAtribui(cl(E.orig),'');fimMsgs.push(`O empréstimo acabou: você volta ao ${meu().n}.`)}
  else if(c&&G.ctr&&G.ctr.fim<=G.ano&&!G.base){fimMsgs.push(`O contrato com o ${c.n} terminou. Você está livre para assinar com quem quiser.`);G.clube=null;G.ctr=null;G.time=[];G.tec=null;notic(6,`${P.cam} deixa o ${c.n} ao fim do contrato`,'Livre no mercado.')}
  if(G.base&&temClube()&&P.ida>=18){if(P.xf>=promoThr()-4){virarPro(salMerc(P.xf,compDe(G.clube))*.6,3);fimMsgs.push(`Aos 18 anos, o ${meu().n} sobe você ao profissional com contrato até ${G.ctr.fim}.`)}
    else{fimMsgs.push(`Aos 18 anos, o ${meu().n} não vai aproveitar você no profissional. Dispensado da base: agora é buscar clube.`);G.clube=null;G.base=0;G.ctr=null;notic(4,`${P.cam} é dispensado da base do ${c.n}`,'O garoto procura um novo clube.')}}
  res.msgs=fimMsgs;
  /* aposentadoria obrigatória aos 40 */
  res.obrig=P.ida>=40;
  G.tempRes=res;S.phase='temp';G.pop=extra.concat(G.pop.filter(p=>p.k==='info'&&/^Camisa/.test(p.t)))}
function promoveTudo(){const G=S.g;const cls={};DORD.forEach(k=>cls[k]=classif(G.lgs[k]));const mv={};
  DORD.forEach((k,i)=>{const D=DIVS[k],o=cls[k];if(D.sobe&&i>0)o.slice(0,D.sobe).forEach(id=>mv[id]=DORD[i-1]);if(D.cai&&i<DORD.length-1)o.slice(o.length-D.cai).forEach(id=>mv[id]=DORD[i+1])});
  G.clubs.forEach(c=>{const nv=mv[c.id];if(nv){c.f+=DORD.indexOf(nv)<DORD.indexOf(c.div)?1.5:-1.5;c.div=nv}c.f=Math.round(clamp(c.f+R(-1.5,1.5)+(DIVS[c.div].nv-c.f)*.08,40,90)*10)/10});
  G.ext.forEach(c=>{c.f=Math.round(clamp(c.f+R(-1.5,1.5)+(LIGAS[c.div].nv-c.f)*.05,55,92)*10)/10})}
function novaTemporada(){const G=S.g,P=S.p;G.ano++;G.sem=1;G.abs++;G.h=HSEM;G.acts={};G.temp=tempNovo();G.jogos=[];G.jogosB=[];G.agU={};G.ren=null;G.props=G.props.filter(p=>0);
  ligasNovas();copaNova();if(temClube()&&!G.base){const r=timeTemp();if(r.chega&&r.chega.length)notic(4,`${meu().n} renova o elenco`,`Chegam ${r.chega.slice(0,3).map(t=>t.n).join(', ')}${r.chega.length>3?' e outros':''}.`);passAt().temps+=passAt().fim<G.ano?1:0;passAt().fim=G.ano;if(chance(.25)){const o=G.tec;G.tec=tecNovo();bump('tec',Math.round(45+P.fama/8)-P.tec);notic(5,`${meu().n} troca de técnico`,`Sai ${o.n}, chega ${G.tec.n} (${TECEST[G.tec.est].n.toLowerCase()}).`)}}
  else if(G.base&&temClube()){passAt().fim=G.ano;passAt().temps++}
  P.forma=clamp(P.forma+20,0,90);P.en=100;P.amar=0;S.phase='car';agendaNova();jornalSemana()}
