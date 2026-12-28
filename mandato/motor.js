'use strict';
/* MANDATO · motor: cidade, efeitos, casos, turno, Câmara, obras e balanço.
   S.c é a cidade (continua a mesma a carreira inteira); S.g é o mandato atual; valores de caixa e dívida em receitas mensais. */
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const LIM_FOLHA=54;               /* limite do jogo, a conferir na fonte oficial */
const CUST=[.055,.072,.09];       /* custeio por serviço: cortar, manter, reforçar */
const PASSO={ver:2,pref:1,dep:2,gov:1};
const limF=()=>S.esc==='est'?49:LIM_FOLHA; /* limites do jogo, a conferir */
const ex=k=>k==='pref'||k==='gov';
/* palavra conforme o território: município ou estado */
const W=(m,e)=>S.esc==='est'?e:m;
const casa=()=>W('Câmara',S.c.uf==='DF'?'Câmara Legislativa':'Assembleia');
const membros=()=>W('vereadores','deputados');
const cargoArt=k=>({pref:'a prefeitura',ver:'a Câmara',gov:'o governo do estado',dep:'a Assembleia'})[k];
const HTURNO={ver:8,pref:9,dep:9,gov:10};
const isP=()=>!!(S.g&&ex(S.g.k));
const mv=x=>mi(x*S.c.rec);        /* receitas mensais em reais */
const aprov=()=>S.c.bai.reduce((a,b)=>a+b.h*b.w,0);
const dataG=(m)=>{m=m==null?S.g.m:m;return MES[m%12]+' de '+(S.ano+Math.floor(m/12))};
const nCam=(p,e)=>(e||S.esc)==='est'?(p<1.5e6?15:p<4e6?19:p<1e7?23:27):p<30000?9:p<100000?11:p<300000?15:p<1000000?19:23; /* tamanho do jogo, a conferir */

/* ---------- cidade ---------- */
function novoVer(b){const fem=chance(.35);return {n:nomeP(fem),fem,part:pick(Object.keys(PART)),i:pick(Object.keys(INTER)),b:b==null?RI(0,5):b,rel:RI(34,56)}}
function novaCidade(uf,i,quebrada){const [n,pop,bs]=CIDS[uf][i],nb=['Centro'].concat(shuffle(bs)).slice(0,6);['Vila Nova','Cohab','Rodoviária','Zona Rural','Matadouro'].forEach(x=>{if(nb.length<6&&!nb.includes(x))nb.push(x)});
  const w=nb.map(()=>R(.7,1.5)),t=w.reduce((a,b)=>a+b,0),nec=shuffle(SVK.concat(pick(SVK)));
  const c={n,uf,pop,rec:Math.round(pop*(pop<30000?560:pop<200000?460:430)),cx:quebrada?-.6:R(.1,.5),div:quebrada?6:R(1,2.2),fol:quebrada?57.5:R(48,52),recx:0,cusx:0,sv:{},nv:{},sec:{},
    bai:nb.map((x,k)=>({n:x,w:w[k]/t,h:RI(30,38),nec:nec[k]}))};
  SVK.forEach(k=>{c.sv[k]=quebrada?RI(30,42):RI(44,58);c.nv[k]=1;c.sec[k]=null});
  c.cam=[...Array(nCam(pop))].map(()=>novoVer());c.pref=novoNpc();return c}
function novoNpc(){const fem=chance(.35);return {n:nomeP(fem),fem,part:pick(Object.keys(PART)),cor:chance(.5)?1:0,ap:RI(38,58)}}

/* ---------- jogador ---------- */
function newGame(st){const o=ORIG[st.orig];S={sv:SAVE_VERSION,seenV:VERSION,modo:st.modo,ano:2029,abs:0,seq:1,esc:'mun',o:null,meio:null,phase:'',fut:[],fav:[],favN:0,dia:[],jorn:[],hist:[],ele:[],conq:{},tut:0,consec:0,
    p:{nome:st.pn+' '+st.sn,pn:st.pn,fem:st.fem,orig:st.orig,part:st.part,ida:+st.ida,con:st.modo==='prefeitura'?48:18,img:52,art:st.modo==='prefeitura'?40:28,en:85,din:o.din,b:1},c:null,g:null,camp:null};
  S.c=novaCidade(st.uf,+st.cid,st.modo==='prefeitura');const P=S.p;
  ['con','img','art'].forEach(k=>{if(o.e[k])P[k]=clamp(P[k]+o.e[k],5,95)});if(o.e.hum)S.c.bai.forEach(b=>b.h+=o.e.hum);if(o.fav){S.fav.push({q:o.fav,d:'a herança da família'});S.favN++}
  if(st.part==='raiz')P.con+=6;if(st.part==='semente')P.img+=4;S.c.bai[P.b].h+=14;
  if(st.modo==='governo'||st.modo==='deputado'){const g=st.modo==='governo';S.ano=2031;P.con=clamp(P.con+(g?44:24),20,90);P.art=clamp(P.art+(g?26:12),10,90);P.din+=g?90000:40000;trocaEsc('est',g);if(g){S.c.bai.forEach(b=>b.h+=17);diario(`Assumiu o governo: ${S.c.n}, com as contas quebradas`);startMandato('gov')}else iniciaCamp('dep');return}
  if(st.modo==='prefeitura'){S.c.bai.forEach(b=>b.h+=12);diario(`Assumiu a prefeitura de ${S.c.n}, quebrada`);startMandato('pref')}else iniciaCamp('ver')}
const art=(m,f)=>S.p.fem?f:m;
const CARGOS={ver:['Vereador','Vereadora'],pref:['Prefeito','Prefeita'],dep:['Deputado','Deputada'],gov:['Governador','Governadora']};
const cargoN=(k,f)=>CARGOS[k]?CARGOS[k][(f==null?S.p.fem:f)?1:0]:'Sem cargo';

const CARGOS_T={vereador:'ver',deputado:'dep',governador:'gov'};
const npcN=f=>W(f?'prefeita':'prefeito',f?'governadora':'governador');
/* textos: troca as marcas pelos dados do caso; o resultado ainda passa por esc() na tela */
function tp(t,c){c=c||{};const C=S.c;return String(t).replace(/\{(\w+)\}/g,(m,k)=>k==='b'?(C.bai[c.b||0]||C.bai[0]).n:k==='v'?mv(c.v||.1):k==='cid'?C.n:k==='pref'?(c.pf||C.pref.n):k==='prefeito'?art('prefeito','prefeita'):CARGOS_T[k]?cargoN(CARGOS_T[k]).toLowerCase():k==='casa'?casa():k==='membros'?membros():k==='chefe'?npcN(C.pref.fem):k==='Ochefe'?(C.pref.fem?'A ':'O ')+npcN(C.pref.fem):k==='ogoverno'?W('a prefeitura','o governo do estado'):k==='nogoverno'?W('na prefeitura','no governo'):k==='dolugar'?W('da cidade','do estado'):k==='fonte'?W('o estado','a União'):k==='o'?art('o','a'):k==='a'?art('','a'):c[k]!=null?c[k]:'')}

/* ---------- registro ---------- */
/* em campanha, S.ano já é o começo do próximo mandato */
const noCargo=()=>!!(S.g&&S.phase==='game');
const anoAt=()=>noCargo()?S.ano+Math.floor(Math.min(47,S.g.m)/12):S.ano-1;
function diario(t,o){S.dia.push({ano:anoAt(),m:noCargo()?S.g.m%12:9,t,o:o||null,k:noCargo()?S.g.k:'camp'});if(S.dia.length>260)S.dia.splice(0,S.dia.length-260)}
function notic(t,l){if(!S.g)return;S.jorn.unshift({t,l:l||'',q:dataG(),e:S.esc});S.jorn.length=Math.min(S.jorn.length,12)}
function conq(k){if(!S.conq[k]){S.conq[k]=anoAt();UI.toast='Conquista: '+CONQ[k][0]}}
function msg(t,x,fx,por){S.g.pop.push({k:'msg',t,x,fx:fx||[],por:por||null})}

/* ---------- efeitos ---------- */
const FXN={con:'Conhecimento',img:'Imagem',art:'Articulação',en:'Energia',fol:'Folha'};
/* ganho encolhe perto do teto: de 45 para cima, cada ponto custa mais */
const enc=(v,at)=>v>0?v*clamp((100-at)/55,.15,1):v;
const rd=v=>Math.round(v*10)/10;
/* aplica e devolve as etiquetas do que mudou: [texto, cor] */
function apl(e,c){c=c||{};const P=S.p,C=S.c,fx=[],sg=x=>(x>0?'+':'−')+f1(Math.abs(x)).replace(',0','');if(!e)return fx;
  const pref=isP();
  for(const k in e){let v=e[k];
    if(['con','img','art','en'].includes(k)){if(!v)continue;if(k!=='en')v=rd(enc(v,P[k]));if(k==='img'&&v<0)v=rd(v*.85);P[k]=clamp(P[k]+v,0,100);fx.push([FXN[k]+' '+sg(v),v>0?'ok':'er'])}
    else if(k==='din'){P.din+=v;fx.push(['Seu bolso '+(v>0?'+':'')+mi(v),v>0?'ok':'er'])}
    else if(k==='hum'){C.bai.forEach(b=>b.h=clamp(b.h+enc(v,b.h),0,100));v=rd(enc(v,aprov()));fx.push([W('Todos os bairros','Todas as regiões')+' '+sg(v),v>0?'ok':'er'])}
    else if(k==='bai'){const b=C.bai[c.b||0];v=rd(enc(v,b.h));b.h=clamp(b.h+v,0,100);fx.push([b.n+' '+sg(v),v>0?'ok':'er'])}
    else if(k==='cam'){C.cam.forEach(x=>x.rel=clamp(x.rel+v,0,100));fx.push([casa()+' '+sg(v),v>0?'ok':'er'])}
    else if(SV[k]){C.sv[k]=clamp(C.sv[k]+v,0,100);fx.push([SV[k].n+' '+sg(v),v>0?'ok':'er'])}
    else if(k==='pref'){if(S.esc!=='est')continue;C.bai.forEach(b=>b.pf.rel=clamp(b.pf.rel+v,0,100));fx.push(['Prefeitos '+sg(v),v>0?'ok':'er'])}
    else if(k==='fav'){S.fav.push({q:tp(v,c),d:c.dec||''});S.favN++;fx.push(['Você deve um favor','er'])}
    else if(k==='pago'){const i=S.fav.findIndex(f=>f.q===c.q);if(i>=0)S.fav.splice(i,1);fx.push(['Favor encerrado','ok'])}
    else if(k==='fut'){fut(v[1],v[0],{b:c.b,o:c.dec})}
    else if(k==='dem'){if(c.sk&&C.sec[c.sk]){C.sec[c.sk]=null;fx.push(['Secretaria sem titular','wa'])}}
    else if(k==='fis'){S.g.fisOk++;if(c.h){C.pref.ap=Math.max(5,C.pref.ap-25);C.pref.cor=0;if(c.fisBom)conq('fiscal')}}
    else if(k==='vota'){c.vota=1}
    else if(pref){
      if(k==='cx'){C.cx+=v;fx.push(['Caixa '+(v>0?'+':'')+mv(v),v>0?'ok':'er'])}
      else if(k==='div'){C.div=Math.max(0,C.div+v);fx.push(['Dívida '+(v>0?'+':'')+mv(v),v>0?'er':'ok'])}
      else if(k==='fol'){C.fol=clamp(C.fol+v,30,80);fx.push(['Folha '+sg(v)+' pt',v>0?'er':'ok'])}
      else if(k==='rec'){C.recx+=v;fx.push(['Receita '+sg(v)+'%',v>0?'ok':'er'])}
      else if(k==='cus'){C.cusx+=v;fx.push(['Custo mensal '+(v>0?'+':'')+mv(v/100),v>0?'er':'ok'])}}}
  return fx}
function fut(m,k,d){S.fut.push({q:S.abs+m,k,d:Object.assign({e:S.esc},d||{})})}

/* consequência que chega em outro território: atinge a imagem e a região (ou bairro) de casa */
function futEf(f){const F=FUT[f.k],e=F.e;if((f.d.e||'mun')===S.esc)return [e,{b:f.d.b}];const r={};['con','img','art'].forEach(k=>{if(e[k])r[k]=e[k]});if(e.hum)r.bai=e.hum;return [r,{b:Math.max(0,S.c.bai.findIndex(b=>b.casa))}]}
/* ---------- casos (pautas e eventos) ---------- */
const casoT=c=>PAUTA[c.k]||EVT[c.k];
const par=(v,h)=>Array.isArray(v)?v[h]:v;
function novoCaso(k,x){const T=PAUTA[k]||EVT[k];return Object.assign({id:S.seq++,k,h:chance(.5)?1:0,b:T.b!=null?T.b:RI(0,S.c.bai.length-1),n:nomeP(false),f:nomeP(true),e:nomeE(),v:R(.12,.28),pf:S.c.pref.n,rv:{},pz:T.pz||0,ch:null},x||{})}
function escolhePauta(){const G=S.g,L=Object.keys(PAUTA).filter(k=>PAUTA[k].c===G.k&&!(k==='d_prefpede'&&S.c.uf==='DF')&&!G.pau.some(p=>p.k===k)&&!(S.fv||(S.fv={}))[k+'x']);const ord=L.map(k=>[k,(S.fv[k]||-999)+R(0,10)]).sort((a,b)=>a[1]-b[1]);const k=ord[0]&&ord[0][0];if(!k||S.abs-(S.fv[k]||-999)<8)return null;S.fv[k]=S.abs;return k}
function casoInv(c,i){const T=casoT(c),q=T.inv&&T.inv[i];if(!q||c.rv[i]||c.ch!=null||S.g.h<q.h)return;S.g.h-=q.h;c.rv[i]=1}
function casoDecide(c,i){if(c.ch!=null)return;const T=casoT(c),o=T.o[i],h=c.h;c.ch=i;c.q1=par(o.q,h);c.dec=tp(T.t,c)+': '+tp(o.t,c).toLowerCase();c.fisBom=c.q1===1;
  c.r=tp(par(o.r,h),c);c.fx=apl(par(o.e,h),c);S.g.dec++;if(c.q1===1)S.g.boas++;
  diario(tp(T.t,c)+' — '+tp(o.t,c),c.r);if(PAUTA[c.k])notic(manch(c),c.r);snd(c.q1<0?'ruim':'ok')}
const manch=c=>(c.q1===1?['Acerto: ','Bem resolvido: ']:c.q1<0?['Crise: ','Deu errado: ']:['Decisão: ','Em aberto: '])[hashS(c.id)%2]+tp(casoT(c).t,c).toLowerCase();
/* fecha o caso depois do resultado */
function casoFecha(c){const G=S.g;G.pau=G.pau.filter(x=>x!==c);const vota=c.vota;if(G.pop[0]&&G.pop[0].c===c)G.pop.shift();if(vota)cassaVota()}

/* ---------- mandato ---------- */
function startMandato(k){const keep=S.g&&S.g.k===k&&ex(k)?S.g.obras.filter(o=>!o.fim):[];
  if(!(S.g&&S.g.k===k&&ex(k)))S.c.imp={a:0,b:0,m:{}};
  S.g={k,m:0,h:HTURNO[k],pau:[],pop:[],at:0,vis:{},ent:0,fis:0,fisOk:0,leis:{},pos:'ind',obras:keep,lic:null,prom:(S.camp&&S.camp.prom)||[],dec:0,boas:0,ser:[],cas:0,agR:null,agU:{},projM:-9,scand:{},entH:{},luz:0};
  S.phase='game';S.camp=null;const C=S.c;conq(k==='ver'?'eleito':k);S.cg=S.cg||{};S.cg[k]=1;if(S.cg.ver&&S.cg.pref&&S.cg.dep&&S.cg.gov)conq('quatro');if(k==='gov'&&S.modo==='carreira')conq('vila');if(k==='dep')S.g.em=3;if(k==='gov'){pedNovo();pedNovo()}
  if(ex(k)){SVK.forEach(s=>{if(!C.sec[s])S.g.scand[s]=candSec()});S.consec=S.consecK===k?S.consec+1:1;S.consecK=k}else S.consec=0;
  const p=escolhePauta();if(p)S.g.pau.push(novoCaso(p));serie()}
function candSec(){return shuffle(['tec','pol','ami']).map(tp=>{const fem=chance(.5);return {n:nomeP(fem),fem,tp,comp:tp==='tec'?RI(60,90):tp==='pol'?RI(38,68):RI(42,74),eti:chance(tp==='tec'?.12:tp==='pol'?.45:.3)?0:1,rv:0}})}
const SECT={tec:['Perfil técnico','Entende do assunto. O Legislativo preferia outro nome.'],pol:['Indicação política','Agrada ao Legislativo. O resto é aposta.'],ami:['Pessoa de confiança','Trabalhou com você na campanha.']};
function secContrata(k,i){const L=S.g.scand[k];if(!L||!L[i])return;const s=L[i];S.c.sec[k]=s;delete S.g.scand[k];if(s.tp==='pol')S.c.cam.forEach(v=>v.rel=clamp(v.rel+3,0,100));else if(s.tp==='tec')S.c.cam.forEach(v=>v.rel=clamp(v.rel-1,0,100));diario(`Nomeou ${s.n} para a ${SV[k].s}`)}
function secRef(k,i){const s=S.g.scand[k]&&S.g.scand[k][i];if(!s||s.rv||S.g.h<1)return;S.g.h--;s.rv=1}
function secTroca(k){S.c.sec[k]=null;S.g.scand[k]=candSec()}
function serie(){S.g.ser.push({m:S.g.m,a:Math.round(aprov()*10)/10,c:Math.round(S.c.cx*100)/100})}

/* conta do mês da prefeitura, em receitas mensais (sem sorteio: a tela usa a mesma função) */
function contaMes(){const C=S.c,anc=S.p.part==='ancora'?.985:1,mes=S.g?S.g.m%12:5;const x={rec:(1+C.recx/100+impRec())*(mes===11?1.12:mes===0?1.08:mes>=6&&mes<=8?.95:1),fol:C.fol/100*anc,cus:SVK.reduce((a,k)=>a+CUST[C.nv[k]],0)+C.cusx/100,cam:W(.05,.1),par:Math.min(C.div,C.div>0?Math.max(.012,C.div*.012):0),jur:C.div*.006*anc};x.sal=x.rec-x.fol-x.cus-x.cam-x.par-x.jur;return x}
const alvoSv=k=>{const C=S.c,s=C.sec[k];return clamp(26+C.nv[k]*15+(s?s.comp:22)*.3-(C.cx<-1?8:0)-(S.g&&S.g.cong&&isP()?3:0),5,95)};
/* impostos: C.imp guarda o nível de cada um (-1 baixo, 0 normal, 1 alto) e o mês da última mudança (m). Valores do jogo.
   r: % da receita por nível; bai: pontos na meta de cada bairro [baixo, alto]; mov: % de receita ganho ou perdido por mês pelo movimento do comércio */
const IMPO={
  a:{n:['IPTU','IPVA'],d:['Pesa em cada casa. Os bairros sentem direto.','Pesa em quem tem carro ou moto. As regiões sentem direto.'],r:.02,bai:[3,-5],mov:0},
  b:{n:['ISS','ICMS'],d:['Pesa no comércio e nos serviços. Alto demais, o movimento cai aos poucos; baixo, cresce.','Pesa em tudo o que se compra. Alto demais, empresa vai embora aos poucos; baixo, o movimento cresce.'],r:.025,bai:[1.5,-2.5],mov:.06}};
const impDe=()=>S.c.imp||(S.c.imp={a:0,b:0,m:{}});
const impN=k=>W(IMPO[k].n[0],IMPO[k].n[1]);
const impRec=()=>{const I=S.c.imp;return I?I.a*IMPO.a.r+I.b*IMPO.b.r:0};
/* cada bairro sente de um jeito (0,6 a 1,4), sem sorteio */
const impSen=b=>.6+(hashS(b.n+'imp')%9)/10;
const impB=b=>{const I=S.c.imp;return I?['a','b'].reduce((t,k)=>t+(I[k]?IMPO[k].bai[I[k]>0?1:0]:0),0)*impSen(b):0};
const impFalta=k=>{const m=impDe().m[k];return m==null?0:Math.max(0,12-(S.abs-m))};
function impMuda(k,n){if(!IMPO[k]||![-1,0,1].includes(n)||!isP()||S.phase!=='game')return;const I=impDe(),d=n-I[k];if(!d||impFalta(k))return;I[k]=n;I.m[k]=S.abs;const t=`${impN(k)} ${n>0?'alto':n<0?'baixo':'normal'}`;
  UI.imR={t,x:d>0?'O carnê chegou antes da explicação.':'A notícia correu mais rápido que o decreto.',fx:apl(d>0?{hum:-2*d,img:-2*d,cam:-2*d}:{hum:-1.5*d,img:-1*d},{dec:t})};diario(`Mudou o imposto: ${t}`);notic(d>0?`Sobe o ${impN(k)}`:`Cai o ${impN(k)}`,d>0?'Comerciantes e moradores fazem a conta.':'O governo diz que cabe no orçamento.')}
/* cobrança de devedores: entra uma vez por ano */
const devFalta=()=>{const m=impDe().m.dev;return m==null?0:Math.max(0,12-(S.abs-m))};
function devCobra(){const G=S.g;if(!isP()||S.phase!=='game'||G.h<2||devFalta())return;G.h-=2;impDe().m.dev=S.abs;UI.imR={t:'Cobrança de devedores',x:'Metade era empresa grande que "tinha esquecido".',fx:apl({cx:.05,hum:-1,art:-1},{dec:'Cobrança de devedores'})};diario('Cobrou os maiores devedores de imposto')}
/* gasto por área: a folha é dividida por pesos do jogo; o resto (adm) é o gabinete e a administração */
const FOLP={mun:{sau:.27,edu:.38,obr:.09,lim:.08,soc:.07},est:{sau:.2,edu:.34,obr:.05,lim:.04,soc:.26}};
function gastoArea(k){const x=contaMes(),pes=x.fol*FOLP[S.esc][k],ver=CUST[S.c.nv[k]];return {pes,ver,tot:pes+ver,pc:(pes+ver)/x.rec*100}}
function gastoAdm(){return contaMes().fol*(1-SVK.reduce((a,k)=>a+FOLP[S.esc][k],0))}
const alvoCom=(k,n)=>{const C=S.c,o=C.nv[k];C.nv[k]=n;const r=alvoSv(k);C.nv[k]=o;return r};
/* cortes fora das áreas: um de cada por ano. eco = economia por mês, em receitas mensais */
const CORTES={
  cc:{t:'Cortar cargos de confiança',d:'Baixa a folha. Os padrinhos ficam nas cadeiras do plenário.',h:2,eco:.012,e:{fol:-1.2,cam:-5}},
  ctr:{t:'Renegociar contratos',d:'Aluguel, combustível, telefone. Ninguém perde nada, menos o seu dia.',h:3,eco:.007,e:{cus:-.7,en:-8}}};
const corteFalta=k=>{const m=(S.g.cort||{})[k];return m==null?0:Math.max(0,12-(S.g.m-m))};
function corteFaz(k){const G=S.g,X=CORTES[k];if(!X||!isP()||S.phase!=='game'||corteFalta(k)||G.h<X.h)return;G.h-=X.h;(G.cort=G.cort||{})[k]=G.m;const eco=mv(X.eco);UI.coR={t:X.t,fx:apl(X.e,{dec:X.t})};diario(`${X.t}: economia de ${eco} por mês`)}
/* contratações congeladas: a folha para de crescer e todo serviço tende a 3 pontos a menos */
function congela(){if(isP()&&S.phase==='game')S.g.cong=S.g.cong?0:1}
/* adiantar a dívida com o caixa: % do que dá para pagar hoje (nunca deixa o caixa negativo) */
const AMORT=[25,50,100];
const amortV=p=>Math.max(0,Math.min(S.c.cx,S.c.div))*p/100;
function amortiza(p){if(!isP()||S.phase!=='game'||!AMORT.includes(p))return;const C=S.c,v=amortV(p);if(v<=0)return;const t=mv(v);C.cx-=v;C.div-=v;if(C.div<1e-6)C.div=0;if(C.cx<1e-6)C.cx=0;
  if(C.div<=0){conq('divida');diario(`Quitou a dívida ${W('da prefeitura','do estado')}, com ${t} do caixa`)}else diario(`Adiantou ${t} da dívida`);UI.amR=C.div<=0?`Dívida quitada com ${t}. A parcela sumiu das contas.`:`${t} abatidos da dívida.`}
function mesPref(){const C=S.c,G=S.g,x=contaMes();C.cx+=x.sal;C.div=Math.max(0,C.div-x.par);if(C.imp&&C.imp.b)C.recx-=C.imp.b*IMPO.b.mov;if(!G.cong)C.fol+=W(.045,.03);if(C.div<=0)conq('divida');
  SVK.forEach(k=>C.sv[k]=clamp(C.sv[k]+(alvoSv(k)-C.sv[k])*.07+R(-.6,.6),0,100));
  const med=avg(SVK.map(k=>C.sv[k]));
  C.bai.forEach(b=>{const alvo=.5*C.sv[b.nec]+.2*med+.22*S.p.img+impB(b);b.h=clamp(b.h+(alvo-b.h)*.055+R(-.7,.7),0,100)});
  if(C.cx<-1&&!(G.m%3)){const fx=apl({hum:-3,img:-2,cam:-1});msg('Salário atrasado','O caixa não fechou a folha. Servidores fazem fila no banco e a cidade inteira fica sabendo.',fx,'Caixa muito negativo')}
  if(C.fol>limF()&&G.m%6===5){const fx=apl({img:-3});msg('Alerta sobre a folha',`A folha consome ${f1(C.fol)}% da receita, acima do limite de ${limF()}% usado pelo jogo (a conferir). O órgão de contas mandou um aviso, e o aviso vazou.`,fx)}
  /* obras */
  G.obras.filter(o=>!o.fim).forEach(o=>{if(C.cx<-.8&&chance(.5)){o.par=1;return}o.par=0;o.m--;C.cx-=o.par2;if(o.ruim&&!o.av&&o.m<=o.m0/2&&chance(.5)){o.av=1;o.m+=3;C.cx-=OBRAS[o.k].c*.15;msg('A obra parou',`A ${o.e} abandonou o canteiro (${OBRAS[o.k].n}, ${C.bai[o.b].n}) e só volta com mais dinheiro. Você pagou a diferença.`,[['Caixa −'+mv(OBRAS[o.k].c*.15),'er'],['Mais 3 meses','wa']],'Empreiteira escolhida sem referência')}
    if(o.m<=0){o.fim=1;G.ent++;const O=OBRAS[o.k];const fx=apl({bai:O.h,[O.s]:O.x,con:1},{b:o.b});if(o.ruim)fut(RI(10,34),'obracai',{b:o.b,o:`${O.n} em ${C.bai[o.b].n}, com a ${o.e}`});msg('Obra entregue',`${O.n} em ${C.bai[o.b].n}. Teve fita, banda e bolo.`,fx);notic(`${C.bai[o.b].n} ganha ${O.n.toLowerCase()}`,'A placa já tem o nome do gestor.');diario(`Entregou: ${O.n} em ${C.bai[o.b].n}`);if(G.ent>=8)conq('obras')}});
  C.cam.forEach(v=>v.rel=clamp(v.rel-.45+(aprov()>60?.25:aprov()<35?-.4:0),0,100));
  if(C.bai.every(b=>b.h>=75))conq('amado');
  SVK.forEach(k=>{const s=C.sec[k];if(s&&!s.eti&&!G.pop.some(p=>p.k==='ev')&&chance(.022)){G.pop.push({k:'ev',c:novoCaso('secesc',{q:s.n,sk:k})})}else if(!s&&!G.scand[k])G.scand[k]=candSec()});
  /* cassação: imagem no chão e Câmara contra, por três meses */
  const rel=avg(C.cam.map(v=>v.rel));if(rel<30&&S.p.img<32){G.cas++;if(G.cas===1)msg('Cheiro de cassação',`Com a imagem baixa e o Legislativo contra, já se fala em tirar você do cargo. Aproxime-se dos ${membros()} ou recupere a confiança da rua.`);if(G.cas>=3){G.cas=0;G.pop.push({k:'ev',c:novoCaso('cassa')})}}else G.cas=0}
function cassaVota(){const C=S.c,v=C.cam.map(x=>x.rel+RI(-10,10)<34),n=v.filter(Boolean).length,need=Math.ceil(C.cam.length*2/3);const cai=n>=need;
  S.g.pop.unshift({k:'voto',t:cai?'Mandato cassado':'Você fica',x:`${n} votos pela cassação; o jogo exige ${need} de ${C.cam.length} (dois terços, a conferir).`,v:v.map(x=>x?'n':'s'),eu:0,lg:['contra você','a seu favor']});
  if(cai){S.g.cassado=1;apl({img:-15,con:5});diario('Teve o mandato cassado')}else diario('Escapou da cassação')}
/* cidade governada por outra pessoa */
function mesNpc(){const C=S.c,p=C.pref;SVK.forEach(k=>C.sv[k]=clamp(C.sv[k]+((p.cor?44:55)-C.sv[k])*.04+R(-.8,.8),5,95));p.ap=clamp(p.ap+(avg(SVK.map(k=>C.sv[k]))-p.ap)*.03+R(-1,1),5,85);C.cx+=((p.cor?-.4:.4)-C.cx)*.04;C.div=Math.max(.3,C.div*(p.cor?1.002:.992));C.fol+=((p.cor?54.5:51)-C.fol)*.04}

/* passa o turno */
function passa(){const G=S.g,P=S.p,C=S.c;if(!G||G.pop.length)return;
  const vel=PASSO[G.k];G.agR=null;UI.toast=null;
  for(let i=0;i<vel;i++){S.abs++;if(isP())mesPref();else mesNpc();G.m++}
  P.en=clamp(P.en+(isP()?20:22),0,100);G.h=HTURNO[G.k];
  P.din+=({ver:3000,pref:6500,dep:9000,gov:11000})[G.k]*vel;P.con=clamp(P.con-Math.max(.1,(P.con-45)*.022)*vel,0,100);P.img=clamp(P.img+(50-P.img)*(P.img>50?.022:.012)*vel,0,100);P.art=clamp(P.art-Math.max(0,P.art-50)*.012*vel,0,100);
  if(!isP()){C.bai.forEach((b,i)=>b.h=clamp(b.h-(b.h>38?.075*(b.h-38)+.2:0),0,100));if(G.pos==='opo')P.con=clamp(P.con+1,0,100)}
  if(P.en<15){const fx=apl({img:-3});msg('Você está no limite','Exausto não é jeito de governar. Uma resposta atravessada saiu no jornal.'.replace('Exausto',art('Exausto','Exausta')),fx,'Energia muito baixa')}
  /* prazos */
  G.pau.slice().forEach(c=>{c.pz--;if(c.pz<0){G.pau.splice(G.pau.indexOf(c),1);const fx=apl({img:-4,bai:-4},c);msg('O prazo passou',`${tp(casoT(c).t,c)}: você não decidiu, e a cidade decidiu por você.`,fx);diario(`Perdeu o prazo: ${tp(casoT(c).t,c)}`)}});
  /* consequências */
  S.fut.filter(f=>f.q<=S.abs).forEach(f=>{S.fut.splice(S.fut.indexOf(f),1);const F=FUT[f.k];if(!F)return;const fx=apl(...futEf(f));msg(F.t,tp(P.fem&&F.xf||F.x,{b:f.d.b}),fx,f.d.o);notic(F.t,'');diario(F.t,f.d.o?'Por causa de: '+f.d.o:null)});
  if(G.m<48){
    if(G.k==='gov')govRodada();if(G.k==='dep'){comRodada();if(G.m%12===0){G.em=emCota()}}
    const cap=isP()?3:2;if(G.pau.length<cap&&chance(isP()?.62:.72)){const k=escolhePauta();if(k)G.pau.push(novoCaso(k))}
    if(!G.pop.some(p=>p.k==='ev')){
      if(S.fav.length&&chance((isP()?.05:.025)*S.fav.length+.01)){const f=pick(S.fav);G.pop.push({k:'ev',por:f.d,c:novoCaso('cobra',{q:f.q})})}
      else if(chance(isP()?.26:.38)){const L=Object.keys(EVT).filter(k=>EVT[k].c.includes(G.k)&&(!EVT[k].cond||EVT[k].cond())&&S.abs-((S.fv=S.fv||{})[k]||-999)>=18);if(L.length){const k=pick(L);S.fv[k]=S.abs;G.pop.push({k:'ev',c:novoCaso(k)})}}}}
  if(G.m<46)meioOferece();serie();if(G.m>=48||G.cassado)G.fimQ=1;checaFim()}
function checaFim(){const G=S.g;if(S.phase==='game'&&G&&(G.fimQ||G.cassado)&&!G.pop.length)balanco()}

/* ---------- agenda ---------- */
const podeAg=(k)=>{const A=AGENDA[k],G=S.g;return A.c.includes(G.k)&&(!A.cond||A.cond(G))&&G.h>=A.h&&(A.en<0||S.p.en>=A.en)&&!(A.uma&&G.m-(G.agU[k]==null?-99:G.agU[k])<A.uma)};
function agenda(k,b){const G=S.g,A=AGENDA[k];if(!A||!podeAg(k)||G.pop.length)return;if(A.al&&(b==null||!S.c.bai[b]))return;G.h-=A.h;S.p.en=clamp(S.p.en-A.en,0,100);if(A.uma)G.agU[k]=G.m;
  if(A.pop==='ent'){const L=ENTREV.map((e,i)=>i).filter(i=>ENTREV[i].c.includes(G.k)),i=L.map(x=>[x,(G.entH[x]==null?-99:G.entH[x])+R(0,3)]).sort((a,z)=>a[1]-z[1])[0][0];G.entN=(S.abs-(G.entU==null?-9:G.entU)<=2)?1:0;G.entU=S.abs;G.entH[i]=G.m;G.pop.push({k:'ent',i,ch:null,id:S.seq++});return}
  const r=A.run(G,b);G.agR={t:tE(A)+(b!=null?' · '+S.c.bai[b].n:''),x:r.txt,fx:apl(r.e,{b:b||0})}}
function entChoose(p,j){if(p.ch!=null)return;p.ch=j;const o=ENTREV[p.i].o[j],e=Object.assign({},o[1]);if(S.g.entN)for(const k in e)if(e[k]>0)e[k]=Math.max(1,Math.round(e[k]/2));p.fx=apl(e);diario('Entrevista: '+o[0])}

/* ---------- Câmara ---------- */
/* s: tendência de cada vereador, sem sorteio (a tela mostra); a votação soma a incerteza do dia */
function tende(v,f,o){let s=v.rel*.9+f+(v.part===S.p.part?8:0)+(S.p.art-40)*.12;if(o==='trans'||o==='live'||o==='gastos'||o==='diaria')s+=v.i==='lisura'?12:v.i==='cargo'?-9:0;if(o==='reforma'&&v.i==='cargo')s-=10;if((o==='conc'||o==='creche')&&v.i==='causa')s+=8;if(!isP()&&S.g.pos==='opo')s-=5;if(!isP()&&S.g.pos==='base')s+=5;const tg=(lista()[o]||{}).tg;if(tg==='lis')s+=v.i==='lisura'?12:v.i==='cargo'?-9:0;if(tg==='cor'&&v.i==='cargo')s-=10;if(tg==='cau'&&v.i==='causa')s+=8;if(tg==='cau'&&S.g.com==='sau')s+=7;return s}
const LV=52;
const lista=()=>({pref:PROJ,ver:VPROJ,gov:PROJG,dep:PROJD})[S.g.k];
function previsao(k){const L=lista()[k],eu=isP()?0:1,n=S.c.cam.filter(v=>tende(v,L.f,k)>=LV).length+eu;return {n,t:S.c.cam.length+eu,ok:n>(S.c.cam.length+eu)/2}}
const esperaProj=()=>Math.max(0,3-(S.g.m-S.g.projM));
function vota(k){const G=S.g,L=lista()[k];if(!L||G.leis[k]||esperaProj()||G.h<2||G.pop.length)return;G.h-=2;G.projM=G.m;const eu=isP()?0:1,v=S.c.cam.map(x=>tende(x,L.f,k)+RI(-9,9)>=LV?'s':'n');if(eu)v.push('s');const n=v.filter(x=>x==='s').length,ok=n>v.length/2;let fx=[];
  if(ok){G.leis[k]=G.m||1;fx=apl(L.e,{dec:'Projeto aprovado: '+L.t})}else fx=apl({art:-1,img:-1});
  G.pop.push({k:'voto',t:ok?'Aprovado':'Rejeitado',x:`${L.t}: ${n} a ${v.length-n}.`,v,eu,fx,lg:['a favor','contra']});diario((ok?'Aprovou: ':'Perdeu a votação: ')+L.t);notic(ok?`${casa()} aprova: ${L.t.toLowerCase()}`:`${casa()} derruba: ${L.t.toLowerCase()}`,`${n} votos a ${v.length-n}.`);snd(ok?'ok':'ruim')}
/* conversa com um vereador: ouvir (1h) ou atender o pedido (custa caixa, folha ou agenda) */
function camOuve(i){const v=S.c.cam[i],G=S.g;if(!v||G.h<1||v.ov===S.abs)return;G.h--;v.ov=S.abs;v.rel=clamp(v.rel+(S.p.part==='ponte'?8:6),0,100)}
const PEDE={bairro:{t:G=>`Pequenas melhorias em ${S.c.bai[0].n}`,e:{cx:-.03}},cargo:{t:()=>'Um cargo para o grupo dele',e:{fol:.35,img:-1}},causa:{t:()=>'Verba para a causa',e:{cx:-.03,edu:1}},fama:{t:()=>'Palco na próxima inauguração',e:{con:-2}},lisura:{t:()=>'Publicar uma planilha de gastos',e:{img:1,en:-6}}};
function camAtende(i){const v=S.c.cam[i];if(!v||!isP()||S.g.h<1||(v.at&&S.abs-v.at<8))return;S.g.h--;v.at=S.abs;v.rel=clamp(v.rel+16,0,100);const e=PEDE[v.i].e;UI.fxC=apl(v.i==='bairro'?{cx:-.03,bai:3}:e,{b:v.b});diario(`Atendeu o pedido de ${v.n}`)}
function fiscaliza(){const G=S.g;if(isP()||G.h<3||S.p.en<8||G.pau.some(p=>p.k==='dossie'))return;G.h-=3;S.p.en-=8;const g=22+(S.p.part==='farol'?8:0)+(G.pos==='opo'?6:G.pos==='base'?-6:0)+(G.com==='etica'?10:0);G.fis+=g;const fx=[['Fiscalização +'+g,'ok']];if(G.fis>=100){G.fis=0;G.pau.push(novoCaso('dossie',{h:S.c.pref.cor}));fx.push(['Dossiê pronto nas pautas','go'])}G.agR={t:W('Fiscalizar a prefeitura','Fiscalizar o governo'),x:hpk(['Três caixas de papel e uma rinite.','Um servidor ajudou sem querer aparecer.','Notas, notas e mais notas.'],'f'+S.abs+G.h),fx}}
const hpk=(a,k)=>a[hashS(k)%a.length];
function posiciona(v){const G=S.g;if(isP()||G.pos===v||!['base','ind','opo'].includes(v)||(G.posM!=null&&G.m-G.posM<12))return;G.pos=v;G.posM=G.m;const d=v==='base'?{cam:4,art:3,img:-3}:v==='opo'?{con:4,cam:-4}:{img:2};G.agR={t:'Sua posição',x:v==='base'?W('Você entrou na base do prefeito.','Você entrou na base do governo.'):v==='opo'?'Você foi para a oposição.':'Você se declarou independente.',fx:apl(d)};diario(G.agR.x)}

/* ---------- obras ---------- */
function abreLic(k,b){const G=S.g;if(!OBRAS[k]||!S.c.bai[b]||G.obras.filter(o=>!o.fim).length>=3||G.h<1)return;G.h--;const mk=(pr,ch)=>({n:nomeE(),pr:pr*R(.95,1.05),ruim:chance(ch)?1:0,rv:0});let L=[mk(.78,.6),mk(1,.25),mk(1.22,.08)];while(new Set(L.map(x=>x.n)).size<3)L.forEach(x=>x.n=nomeE());G.lic={k,b,emp:shuffle(L)}}
function licRef(i){const G=S.g,e=G.lic&&G.lic.emp[i];if(!e||e.rv||G.h<1)return;G.h--;e.rv=1}
function licFecha(i){const G=S.g,L=G.lic,e=L&&L.emp[i];if(!e)return;const O=OBRAS[L.k],ct=O.c*e.pr;S.c.cx-=ct*.2;G.obras.push({k:L.k,b:L.b,e:e.n,m:O.m,m0:O.m,par2:ct*.8/O.m,ruim:e.ruim,rv:0,av:0,fim:0});G.lic=null;diario(`Contratou a ${e.n}: ${O.n} em ${S.c.bai[L.b].n}`)}

/* ---------- fim do mandato ---------- */
/* saiu=1: deixou o cargo no meio para disputar outro; fecha as contas sem mudar de tela */
function balanco(saiu){const G=S.g,C=S.c,P=S.p;const pr=G.prom.map(k=>({k,ok:!!PROM[k].ok(G)})),n=pr.filter(x=>x.ok).length;let fx=[];
  if(pr.length)fx=apl({hum:n*3-(pr.length-n)*4,img:n*2-(pr.length-n)*3});
  if(pr.length&&n===pr.length)conq('prom');if(saiu)fx=fx.concat(apl(isP()?{hum:-12,img:-8}:{img:-1}));if(isP()&&!saiu&&C.cx>=0)conq('azul');
  const r={k:G.k,ini:S.ano,saiu:saiu?1:0,fim:G.cassado?S.ano+Math.floor(Math.min(47,G.m)/12):saiu?S.ano+1:S.ano+3,ap:Math.round(aprov()),pr,fx,ent:G.ent,leis:Object.keys(G.leis).length,cx:C.cx,div:C.div,fol:C.fol,dec:G.dec,boas:G.boas,cas:G.cassado?1:0,at:G.at,fis:G.fisOk,nota:0};
  r.nota=Math.round(clamp(aprov()*.5+(G.dec?G.boas/G.dec*25:12)+(pr.length?n/pr.length*15:6)+(isP()?(C.cx>=0?5:0)+Math.min(5,G.ent):Math.min(10,r.leis*3+G.fisOk*3+(G.emN||0))),0,100)*(saiu?.5:1));r.emN=G.emN||0;r.conv=G.conv||0;
  S.hist.push(r);if(r.cas)S.cumpriu=0;S.g.bal=r;if(!saiu)S.phase='bal';UI.open=null;if(S.hist.reduce((a,h)=>a+(h.fim-h.ini+1),0)>=16)conq('longa')}
/* vira o ciclo eleitoral: quatro anos a mais */
function viraCiclo(){S.ano+=4;S.p.ida+=4}
/* o que dá para disputar agora: devolve null (pode) ou o motivo */
function podeCand(k){if(S.p.ida>=76)return 'A idade pede descanso (limite do jogo: 75 anos).';if(ex(k)&&S.consecK===k&&S.consec>=2)return 'Dois mandatos seguidos no mesmo cargo: é preciso ficar um de fora (regra do jogo, a conferir).';
  if(k==='gov'&&S.p.ida<30)return 'Só a partir dos 30 anos (regra do jogo, a conferir).';if(k==='gov'&&!(S.cg&&(S.cg.pref||S.cg.dep||S.cg.gov)))return 'É preciso ter sido prefeito ou deputado antes (regra do jogo).';
  /* na primeira vez no estado, parte do conhecimento se perde: o estado é maior que a cidade */
  const con=S.p.con*(escCargo(k)==='est'&&S.esc==='mun'&&!S.o?.78:1),min={ver:0,pref:30,dep:32,gov:52}[k];if(con<min)return `Pouca gente ${W('na cidade','no estado')} conhece você: precisa de ${min} de conhecimento${con<S.p.con?' (no estado, o seu vale '+Math.round(con)+')':''}.`;
  const u=S.hist[S.hist.length-1];if(u&&u.cas&&!S.cumpriu)return 'Depois da cassação, o jogo exige ficar uma eleição de fora (a conferir).';return null}
