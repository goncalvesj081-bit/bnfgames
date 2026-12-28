'use strict';
/* MANDATO · campanha: oito semanas, pesquisa sem sorteio, eleição em turno único (formato simplificado) e os anos fora do cargo */
const CSEM=8;
const tE=A=>S.esc==='est'&&A.te||A.t;
function iniciaCamp(k){const C=S.c,P=S.p;const inc=ex(k)&&S.g&&S.g.k===k&&!S.g.cassado;S.phase='camp';UI.open=null;
  const cp={k,sem:1,ac:3,f:{},cam:{},g:0,prom:[],pop:null,r:null,ali:0,inc:inc?1:0,din:0};
  if(ex(k)){const n=C.pop>150000?3:2;cp.adv=[...Array(n)].map((_,i)=>{const fem=chance(.35);return {n:nomeP(fem),fem,part:pick(Object.keys(PART).filter(x=>x!==P.part)),s:inc?RI(50,64):RI(48,62)}});
    cp.adv[0].s+=6;
    if(!inc){const p=C.pref;if(p.ap>30&&!p.fim2){cp.adv[0]={n:p.n,fem:p.fem,part:p.part,s:Math.round(37+p.ap*.5),at:1};}}}
  else{const N=C.cam.length;cp.N=N;cp.riv=[...Array(N*4)].map((_,i)=>W(44,36)+i/(N*4)*36+R(-3,3)).sort((a,b)=>b-a)}
  cp.larg=S.hist.filter(h=>h.saiu&&ex(h.k)).length;cp.g-=cp.larg*4; /* cada cargo executivo largado no meio pesa em toda campanha seguinte */
  P.en=clamp(P.en+25,40,100);S.camp=cp}
/* força do candidato num bairro, sem sorteio */
function forcaB(i){const P=S.p,c=S.camp,b=S.c.bai[i];return 10+.42*b.h+.12*P.con+.28*P.img+.07*P.art+(c.f[i]||0)+c.g+(b.pf?(b.pf.rel-45)*.2:0)}
function advB(a,i){return a.s+(hashS(a.n+i)%11)-5+S.camp.sem*2.1}
function pesq(){const c=S.camp,C=S.c;if(ex(c.k)){const tot=[0].concat(c.adv.map(()=>0));C.bai.forEach((b,i)=>{const e=[forcaB(i)].concat(c.adv.map(a=>advB(a,i))).map(x=>Math.exp(x/16)),s=e.reduce((x,y)=>x+y,0);e.forEach((x,j)=>tot[j]+=x/s*b.w*100)});return tot}
  const m=C.bai.reduce((a,b,i)=>a+forcaB(i)*b.w,0);return {m,pos:1+c.riv.filter(x=>x+c.sem*.8>m).length}}
const escC=()=>({ver:1,pref:2.2,dep:2.6,gov:6})[S.camp.k];
const CACT={
  rua:{t:'Caminhada num bairro',te:'Caravana numa região',d:'O voto mais firme. Rende menos se repetir.',en:9,al:1},
  comicio:{t:'Comício',d:'Rende mais para quem já é conhecido.',en:9,cu:5000},
  radio:{t:'Entrevista na rádio',d:'Aumenta o quanto conhecem você.',en:5},
  redes:{t:'Vídeos nas redes',d:'Barato e cansa pouco.',en:3,cu:1500},
  vaq:{t:'Vaquinha',d:'Dinheiro de muita gente, pouco de cada uma.',en:5},
  alianca:{t:'Buscar aliança',d:'Apoio traz voto. Leia o preço.',en:4},
  prefs:{est:1,t:'Almoço com um prefeito',d:'O apoio da prefeitura pesa na região inteira.',en:6,al:1},
  desc:{t:'Descansar',d:'Recupera energia.',en:-26}};
const custoC=k=>(CACT[k].cu||0)*escC();
const todo=()=>W('Cidade toda','Estado todo');
const podeC=k=>{const c=S.camp,A=CACT[k];return (!A.est||S.esc==='est')&&c.ac>0&&!c.pop&&(A.en<0||S.p.en>=A.en)&&S.p.din>=custoC(k)&&!(k==='alianca'&&c.ali>=2)};
function campAct(k,b){const c=S.camp,P=S.p;if(!CACT[k]||!podeC(k)||(CACT[k].al&&(b==null||!S.c.bai[b])))return;c.ac--;P.en=clamp(P.en-CACT[k].en,0,100);P.din-=custoC(k);const n=c.cam[k]=(c.cam[k]||0)+1;let x='',fx=[];
  if(k==='rua'){const v=c.cam['b'+b]=(c.cam['b'+b]||0)+1,g=Math.round((P.part==='praca'?6.5:5)/(1+(v-1)*.45)*10)/10;c.f[b]=(c.f[b]||0)+g;x=hpk(['Aperto de mão, criança no colo e três cafés.','Uma senhora mostrou o encanamento. Você mostrou o caderno.','O cachorro da esquina não apoiou. O resto da rua, sim.'],'r'+c.sem+c.ac);fx=[[S.c.bai[b].n+' +'+f1(g)+' de força','ok']].concat(apl({con:1}))}
  else if(k==='comicio'){const g=Math.round((.6+P.con/45)/(1+(n-1)*.35)*10)/10;c.g+=g;x='Palanque, caixa de som e bandeira na janela.';fx=[[todo()+' +'+f1(g)+' de força','ok']]}
  else if(k==='prefs'){const pf=S.c.bai[b].pf,g=pf.rel>75?6:13;pf.rel=clamp(pf.rel+g,0,100);x=`${pf.n} pediu pressa numa obra e prometeu ajudar.`;fx=[[S.c.bai[b].n+' +'+f1(g*.2)+' de força','ok']]}
  else if(k==='radio'){x='Dez minutos sem gaguejar.';c.g+=.5;fx=apl({con:Math.max(2,6-n)})}
  else if(k==='redes'){x='O vídeo com a sua mãe rendeu mais que o programa de governo.';fx=apl({con:Math.max(1,(P.part==='semente'?6:4)-Math.floor(n/2))})}
  else if(k==='vaq'){const v=Math.round((2000+P.img*110+P.con*60)*escC()/100)*100;P.din+=v;x='Moeda no cofrinho e Pix de vinte reais.';fx=[['Seu bolso +'+mi(v),'ok']]}
  else if(k==='desc'){x='Dormiu oito horas. A equipe achou que era boato.';fx=[['Energia +26','ok']]}
  else if(k==='alianca'){c.ali++;c.pop={k:'ali',q:pick(['O empresário '+nomeP(false),'O deputado '+nomeP(false),'O dono da rádio, '+nomeP(false)]),b:RI(0,S.c.bai.length-1),ch:null};return}
  c.r={t:tE(CACT[k])+(b!=null?' · '+S.c.bai[b].n:''),x,fx}}
function aliChoose(v){const p=S.camp.pop,c=S.camp;if(!p||p.k!=='ali'||p.ch!=null)return;const ok=S.p.art+(S.p.part==='ponte'?20:0)>=45;p.ch=v;
  if(v==='fav'){S.p.din+=12000*escC();c.g+=3.5;p.r='Apoio fechado. O preço fica para depois, com juros.';p.fx=[[todo()+' +3,5 de força','ok'],['Seu bolso +'+mi(12000*escC()),'ok']].concat(apl({fav:p.q},{dec:'o apoio na campanha'}))}
  else if(v==='prog'){if(ok){c.g+=2;p.r='Fechou em torno de duas propostas assinadas em público. Sem dívida.';p.fx=[[todo()+' +2 de força','ok']].concat(apl({img:1}))}else{p.r='Ele queria mais do que ideias. Saiu antes do café.';p.fx=apl({art:2})}}
  else{p.r='Cada um para o seu lado, com educação.';p.fx=[]}}
function promToggle(k){const L=S.camp.prom,i=L.indexOf(k);if(S.camp.sem>1)return;if(i>=0){L.splice(i,1);S.camp.g-=1.5}else if(L.length<3&&PROM[k]&&PROM[k].c===S.camp.k){L.push(k);S.camp.g+=1.5}}
function campSem(){const c=S.camp;if(c.pop)return;c.r=null;c.sem++;c.ac=3;S.p.en=clamp(S.p.en+17,0,100);
  if(c.sem>CSEM){c.sem=CSEM;eleicao();return}
  if(c.sem===3||c.sem===7){const u=c.cev||(c.cev=[]),L=CEV.map((_,i)=>i).filter(i=>!u.includes(i)),i=pick(L);u.push(i);c.pop={k:'cev',i,n:nomeP(false),b:RI(0,S.c.bai.length-1),ch:null,id:S.seq++}}
  if(c.sem===5)c.pop={k:'deb',L:shuffle([0,1,2,3,4]).slice(0,2).concat(5),i:0,ch:null,pts:0,id:S.seq++}}
function cevChoose(j){const p=S.camp.pop;if(p.ch!=null)return;const o=CEV[p.i].o[j];p.ch=j;S.camp.g+=o.p;p.r=o.r;p.fx=[[todo()+' '+(o.p>=0?'+':'−')+Math.abs(o.p)+' de força',o.p>0?'ok':o.p<0?'er':'']].concat(apl(o.e,p));diario('Campanha: '+tp(o.t,p))}
function debChoose(j){const p=S.camp.pop;if(p.ch!=null)return;p.ch=j;const v=DEBATE[p.L[p.i]].o[j][1]*.6;p.pts+=v;S.camp.g+=v}
function debNext(){const p=S.camp.pop;if(p.ch==null)return;p.i++;p.ch=null;if(p.i>=p.L.length){S.camp.pop=null;S.camp.r={t:'Debate',x:p.pts>=5?'Quem viu, comentou no dia seguinte.':p.pts>=1?'Você passou pelo debate sem susto.':'O corte do seu pior momento já tem trilha sonora.',fx:apl({con:4}).concat([[todo()+' '+(p.pts>=0?'+':'−')+f1(Math.abs(p.pts))+' de força',p.pts>=0?'ok':'er']])}}}

function eleicao(){const c=S.camp,C=S.c;let r={k:c.k,ano:S.ano-1};
  if(ex(c.k)){const noi=[R(-3,3)].concat(c.adv.map(()=>R(-3,3))),tot=noi.map(()=>0);r.bai=C.bai.map((b,i)=>{const e=[forcaB(i)+noi[0]].concat(c.adv.map((a,j)=>advB(a,i)+noi[j+1])).map(x=>Math.exp(x/16)),s=e.reduce((x,y)=>x+y,0);e.forEach((x,j)=>tot[j]+=x/s*b.w*100);return {n:b.n,p:e[0]/s*100}});
    r.res=[{n:S.p.nome,part:S.p.part,p:tot[0],me:1}].concat(c.adv.map((a,j)=>({n:a.n,part:a.part,p:tot[j+1],fem:a.fem}))).sort((a,b)=>b.p-a.p);r.ok=!!r.res[0].me;r.pct=tot[0];r.pos=r.res.findIndex(x=>x.me)+1;if(r.ok&&r.pct>=60)conq('lava')}
  else{const m=C.bai.reduce((a,b,i)=>a+forcaB(i)*b.w,0)+R(-1.5,1.5);r.N=c.N;r.pos=1+c.riv.filter(x=>x+c.sem*.8>m).length;r.ok=r.pos<=c.N;r.pct=0;r.bai=C.bai.map((b,i)=>({n:b.n,p:clamp(forcaB(i),0,100)}));r.votos=Math.max(12,Math.round(C.pop*.68*.5/(c.N*4)*Math.exp((m-54)/13)))}
  if(r.ok){if(c.inc)conq('reel');if(c.inc&&(S.modo==='prefeitura'||S.modo==='governo')&&S.hist.length===1)conq('resgate');if(S.ele.some(e=>!e.ok))conq('volta')}
  r.inc=c.inc;S.ele.push({k:c.k,ano:r.ano,ok:r.ok,pos:r.pos,pct:r.pct});S.apu=r;S.phase='apura';diario(r.ok?`Eleição: ${cargoN(c.k)} de ${C.n}`:`Perdeu a eleição para ${cargoArt(c.k)}`);snd(r.ok?'vit':'ruim')}
/* renova a Câmara e o prefeito depois da eleição */
function posEleicao(){if(meioFim())return;const r=S.apu,C=S.c;C.cam=C.cam.map(v=>chance(.5)?Object.assign(v,{rel:Math.round(v.rel*.7+15),ov:null,at:null}):novoVer());const N=nCam(C.pop);
  if(ex(r.k)&&r.ok){C.cam.length>N&&(C.cam.length=N);while(C.cam.length<N)C.cam.push(novoVer());C.cam.forEach(v=>v.rel=clamp(v.rel+4,0,100))}
  if(r.ok&&!ex(r.k)){C.cam.length=Math.min(C.cam.length,N-1)}else while(C.cam.length<N)C.cam.push(novoVer());
  if(!(ex(r.k)&&r.ok)){if(ex(r.k)){const w=r.res[0];C.pref=Object.assign(novoNpc(),{n:w.n,part:w.part,fem:!!w.fem})}else if(chance(.55)||isP())C.pref=novoNpc();if(isP())SVK.forEach(k=>{C.sec[k]=null;C.nv[k]=1})}
  else if(!r.inc){SVK.forEach(k=>{C.sec[k]=null;C.nv[k]=1})}
  if(r.ok)startMandato(r.k);else iniciaFora();S.apu=null}

/* ---------- fora do cargo ---------- */
function iniciaFora(dois){if(isP())SVK.forEach(k=>{S.c.sec[k]=null;S.c.nv[k]=1});if(S.camp===null&&isP())S.c.pref=novoNpc();S.g=null;S.camp=null;S.consec=0;S.cumpriu=1;S.fora={p:null,i:0,ch:null,n:dois||S.saiuMeio?2:3};S.saiuMeio=0;S.phase='fora'}
function foraPath(k){const F=FORA[k];if(!F||S.fora.p||(F.cond&&!F.cond()))return;S.fora.p=k;S.fora.fx=apl(F.e,{dec:'os anos fora do cargo'});S.g=null;S.dia.push({ano:S.ano,m:0,t:'Fora do cargo: '+tp(S.p.fem&&F.nf||F.n),o:null,k:'fora'})}
function foraChoose(j){const f=S.fora;if(!f.p||f.ch!=null)return;const E=FORA[f.p].ev[f.i],o=E.o[j];if(!o)return;f.ch=j;f.r=o.r;f.fx=apl(o.e,{dec:E.t});S.dia.push({ano:S.ano+f.i,m:5,t:E.t+' — '+o.t,o:o.r,k:'fora'})}
function foraNext(){const f=S.fora;if(f.ch==null)return;const n=f.n||3;for(let i=0;i<(n===2?12:16);i++){S.abs++;mesNpc()}S.c.bai.forEach(b=>b.h=clamp(b.h+(W(40,34)-b.h)*.12,0,100));S.p.en=clamp(S.p.en+25,0,100);f.i++;f.ch=null;f.fx=[];
  S.fut=S.fut.filter(x=>{if(x.q>S.abs)return true;const F=FUT[x.k];if(F){const fx=apl(...futEf(x));S.dia.push({ano:S.ano+f.i,m:0,t:F.t,o:x.d.o?'Por causa de: '+x.d.o:null,k:'fora'});f.av=(f.av||[]).concat({t:F.t,x:tp(S.p.fem&&F.xf||F.x,{b:x.d.b}),por:x.d.o,fx})}return false});
  if(f.i>=n){S.fora=null;if(n===2){S.ano+=2;S.p.ida+=2;S.cumpriu=1}else viraCiclo();trocaEsc(escAno(S.ano));S.phase='cand'}}
