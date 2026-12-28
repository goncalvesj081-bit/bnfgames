'use strict';
/* MANDATO · estado: o segundo território da carreira.
   S.esc diz onde a carreira está ('mun' | 'est'); S.c é sempre o território atual e S.o guarda o outro.
   Eleição municipal: mandato começa em 2029, 2033...; estadual: 2031, 2035... (escAno). */
const escAno=a=>((a-2029)%4+4)%4===0?'mun':'est';
const escCargo=k=>k==='dep'||k==='gov'?'est':'mun';
/* troca as tabelas de nomes conforme o território; chamar sempre que S muda */
function setEsc(){SV=S&&S.esc==='est'?SVE:SVM}
function trocaEsc(e,quebrado){if(S.esc===e)return;const at=S.c;at.t=S.abs;let nv=S.o;
  S.o=at;S.esc=e;setEsc();
  if(!nv){nv=novoEstado(at,quebrado);S.c=nv;if(S.modo==='carreira'||S.modo==='prefeitura')S.p.con=clamp(S.p.con*.78,5,100)}
  else{S.c=nv;const n=Math.min(48,S.abs-(nv.t||0));for(let i=0;i<n;i+=2)mesNpc();nv.bai.forEach(b=>b.h+=(38-b.h)*Math.min(.5,n/110))}}
function novoEstado(cid,quebrado){const uf=cid.uf,pop=UFPOP[uf],L=CIDS[uf].slice().sort((a,b)=>b[1]-a[1]),casa=L.find(c=>c[0]===cid.n);
  const R8=L.filter(c=>c!==casa).slice(0,7).concat([casa]).sort((a,b)=>b[1]-a[1]);const w=R8.map(c=>Math.pow(c[1],.45)),t=w.reduce((a,b)=>a+b,0),nec=shuffle(SVK.concat(shuffle(SVK).slice(0,3)));const ap=cid.bai.reduce((a,b)=>a+b.h*b.w,0);
  const c={n:UFN[uf],uf,pop,rec:Math.round(pop*410),cx:quebrado?-.4:R(.1,.4),div:quebrado?6:R(2,3.6),fol:quebrado?50:R(43,47),recx:0,cusx:0,sv:{},nv:{},sec:{},t:S.abs,
    bai:R8.map((x,i)=>{const fem=chance(.3);return {n:x[0],w:w[i]/t,h:x===casa?Math.round(clamp(ap*.95,40,72)):RI(27,35),nec:nec[i],casa:x===casa?1:0,pf:{n:nomeP(fem),fem,rel:RI(36,52)}}})};
  SVK.forEach(k=>{c.sv[k]=quebrado?RI(30,41):RI(43,56);c.nv[k]=1;c.sec[k]=null});c.cam=[...Array(nCam(pop,'est'))].map(()=>novoVer(RI(0,c.bai.length-1)));c.pref=novoNpc();return c}
const cidade=()=>S.esc==='est'?S.o:S.c;
/* quem tem cargo executivo sai: a cadeira fica com outra pessoa */
function largaCargo(){if(!isP())return;SVK.forEach(k=>{S.c.sec[k]=null;S.c.nv[k]=1});S.c.pref=novoNpc()}

/* ---------- eleição no meio do mandato ---------- */
const meioOps=()=>(S.esc==='mun'?['dep','gov']:['ver','pref']).filter(k=>!podeCand(k));
function meioOferece(){const G=S.g;if(G.m<14||G.meio)return;G.meio=1;const L=meioOps();if(L.length)G.pop.push({k:'meio',ops:L})}
function meioVai(k){const G=S.g,p=G.pop[0];if(!p||p.k!=='meio'||!p.ops.includes(k))return;G.pop.shift();const ex=isP();
  if(ex){diario(`Deixou o cargo para disputar ${cargoArt(k)}`);balanco(1);largaCargo();S.meio={ano:S.ano}}
  else{diario(`Candidatura a ${cargoN(k).toLowerCase()} sem deixar o mandato`);S.meio={g:G,ano:S.ano,esc:S.esc}}
  S.g=null;S.ano+=2;S.p.ida+=2;S.abs+=6;trocaEsc(escCargo(k));iniciaCamp(k)}
/* depois da votação; devolve true se a carreira volta ao mandato antigo */
function meioFim(){const M=S.meio,r=S.apu;if(!M)return false;S.meio=null;
  if(r.ok){conq('salto');if(M.g){const novo=S.esc,camp=S.camp;S.ano-=2;S.p.ida-=2;trocaEsc(M.esc);S.g=M.g;balanco(1);S.g=null;S.ano+=2;S.p.ida+=2;trocaEsc(novo);S.camp=camp;S.phase='apura'}return false}
  if(!M.g){S.saiuMeio=1;return false}
  if(ex(r.k)){const w=r.res[0];S.c.pref=Object.assign(novoNpc(),{n:w.n,part:w.part,fem:!!w.fem})}
  trocaEsc(M.esc);S.ano=M.ano;S.p.ida-=2;S.g=M.g;S.g.m=Math.max(S.g.m,22);S.g.h=HTURNO[S.g.k];S.camp=null;S.apu=null;S.phase='game';
  msg('De volta à cadeira',`A eleição passou, e o mandato de ${cargoN(S.g.k).toLowerCase()} continua. Teve colega que nem disfarçou o sorriso.`,apl({cam:-2}));return true}

/* ---------- emendas do deputado ---------- */
const emCota=()=>3+(S.g.com==='orc'?1:0);
const EMI=['Instituto Futuro Melhor','Instituto Mãos Dadas','Associação Passo Certo','Instituto Novo Olhar'];
function emAbre(b){const G=S.g;if(G.k!=='dep'||!S.c.bai[b]||G.em<1||G.h<1||G.emd)return;G.h--;const n=S.c.bai[b].n;G.emd={b,emp:shuffle([{n:(S.c.uf==='DF'?'Administração de ':'Prefeitura de ')+n,s:'obr',ch:.25,pf:1},{n:'Santa Casa de '+n,s:'sau',ch:.18},{n:pick(EMI),s:pick(['edu','soc']),ch:.5}]).map(e=>({n:e.n,s:e.s,pf:e.pf||0,ruim:chance(e.ch)?1:0,rv:0}))}}
function emRef(i){const G=S.g,e=G.emd&&G.emd.emp[i];if(!e||e.rv||G.h<1)return;G.h--;e.rv=1}
function emFecha(i){const G=S.g,D=G.emd,e=D&&D.emp[i];if(!e)return;const b=S.c.bai[D.b],t=`Emenda para ${e.n}`;G.em--;G.emN=(G.emN||0)+1;b.pf.rel=clamp(b.pf.rel+(e.pf?12:4),0,100);G.emd=null;
  G.emL=(G.emL||[]).concat({n:e.n,b:b.n,s:e.s,m:G.m});const f=apl(e.ruim?{bai:3,fut:['emdesv',RI(6,22)]}:{bai:9,[e.s]:2,con:1},{b:D.b,dec:t});G.agR={t,x:e.ruim?'O dinheiro saiu. A prestação de contas é que demora.':'Dinheiro na conta e placa na porta.',fx:f};diario(t+' ('+b.n+')')}
function comEntra(k){const G=S.g;if(G.k!=='dep'||!COM[k]||G.com===k||(G.comM!=null&&G.m-G.comM<24))return;G.com=k;G.comM=G.m;if(k==='orc')G.em++;diario(`Entrou na comissão: ${COM[k].n}`)}
function comRodada(){const G=S.g;if(G.com==='sau')S.p.img=clamp(S.p.img+.6,0,100);else if(G.com==='seg')S.p.con=clamp(S.p.con+.9,0,100);else if(G.com==='etica')S.c.cam.forEach(v=>v.rel=clamp(v.rel-.3,0,100))}

/* ---------- pedidos dos prefeitos ao governador ---------- */
function pedNovo(){const G=S.g;G.ped=G.ped||[];const L=S.c.bai.map((b,i)=>i).filter(i=>!G.ped.some(p=>p.b===i));if(!L.length)return;const [t,s]=pick(PEDP);G.ped.push({id:S.seq++,b:pick(L),t,s,c:Math.round(R(.01,.03)*1000)/1000,mau:chance(.3)?1:0,rv:0,m:4})}
const pedDe=id=>(S.g.ped||[]).find(p=>p.id===+id);
function pedRef(id){const p=pedDe(id);if(!p||p.rv||S.g.h<1)return;S.g.h--;p.rv=1}
function pedFecha(id,sim){const G=S.g,p=pedDe(id);if(!p)return;const b=S.c.bai[p.b],pf=b.pf;G.ped=G.ped.filter(x=>x!==p);const t=`Convênio com ${b.n}: ${p.t.toLowerCase()}`;
  if(sim){G.conv=(G.conv||0)+1;if(G.conv>=12)conq('conven');pf.rel=clamp(pf.rel+14,0,100);const f=apl(p.mau?{cx:-p.c,bai:2,fut:['convdesv',RI(5,18)]}:{cx:-p.c,bai:6,[p.s]:1.5},{b:p.b,dec:t});G.pedR={t,x:'Assinado, com foto e aperto de mão.',fx:f}}
  else{const c=p.rv&&p.mau;pf.rel=clamp(pf.rel-(c?2:8),0,100);G.pedR={t:'Pedido recusado: '+b.n,x:c?'Você explicou o motivo. A resposta foi um silêncio comprido.':`${pf.n} saiu do palácio sem dar entrevista.`,fx:c?apl({img:1}):[[b.n+': relação −8','er']]}}
  diario(sim?t:G.pedR.t)}
function govRodada(){const G=S.g;G.ped=G.ped||[];G.pedR=null;G.ped.slice().forEach(p=>{p.m--;if(p.m<0){G.ped.splice(G.ped.indexOf(p),1);const pf=S.c.bai[p.b].pf;pf.rel=clamp(pf.rel-5,0,100)}});if(G.ped.length<4&&chance(.45))pedNovo();
  if(!G.pop.some(p=>p.k==='ev')){const C=S.c,pior=C.bai.map((b,i)=>[b.h,i]).sort((a,b)=>a[0]-b[0])[0][1],u=S.fv=S.fv||{};
    if(C.sv.soc<38&&S.abs-(u.g_onda||-99)>=10&&chance(.14)){u.g_onda=S.abs;G.pop.push({k:'ev',c:novoCaso('g_onda',{b:pior})})}
    else if(C.sv.sau<38&&S.abs-(u.g_fila||-99)>=10&&chance(.14)){u.g_fila=S.abs;G.pop.push({k:'ev',c:novoCaso('g_fila',{b:pior})})}}}
