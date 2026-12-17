'use strict';
/* DIRETORIA · motor: semana, caixa, dívidas, prazos, elenco, jogos, tabela, pautas e temporada
   Scripts clássicos compartilham o escopo global (carregados em ordem pelo diretoria.html). */
const SEMS_NOVO=38,HSEM=12;
const SEMT=()=>S.g.sems||SEMS_NOVO;
const MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const POSL=['GOL','GOL','ZAG','ZAG','ZAG','ZAG','LAT','LAT','LAT','LAT','VOL','VOL','VOL','MEI','MEI','MEI','MEI','ATA','ATA','ATA','ATA','ATA'];
const cl=id=>S.g.clubs[id];
const meu=()=>cl(S.g.clube);
const PRES=()=>S.sx==='f'?'Presidenta':'Presidente';
const mesN=sem=>MESES[(2+Math.floor((Math.min(sem,SEMT())-1)/4))%12];
const porMeu=()=>meu().por||2;
const capOf=()=>CAPS[porMeu()-1];
const opex=()=>S.g.opex||9e4;
const divsAtivas=()=>DORD.filter(d=>S.g.fix[d]&&S.g.fix[d].length);
const folhaM=()=>S.g.ele.reduce((s,p)=>s+p.sal,0)+S.g.tec.sal;
const dividaT=()=>S.g.divs.reduce((s,d)=>s+Math.max(0,d.saldo),0);
const patM=()=>S.g.pats.reduce((s,p)=>s+(p.parado?0:p.v),0);
const tvM=()=>Math.round(DIVS[meu().div].tv*(.7+.15*porMeu()));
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
function addPz(lbl,val,ate,tp,ref){const z={id:'z'+(S.g.nid++),lbl,val,ate,tp,ref:ref==null?null:ref,atr:0};S.g.pz.push(z);return z}
function fut(dw,k,d){S.g.fut.push({abs:S.g.abs+dw,k,d:d||{}})}
function addDiv(n,saldo,j,parc,tp){const d={id:'d'+(S.g.nid++),n,saldo,j,parc,tp:tp||'banco',reneg:0};S.g.divs.push(d);return d}
function conq(id){if(S.g.conq[id])return;S.g.conq[id]=S.g.abs;const c=CONQ.find(x=>x.id===id);if(c){dia('Conquista: '+c.n);toast('🏆 Conquista: '+c.n)}}

/* ---------- jogadores ---------- */
function mkJog(ovr,ida,pos,base){return {id:'j'+(S.g.nid++),n:nomeP(),pos:pos||pick(POSL),ida,ovr:Math.round(ovr),sal:salOf(ovr)*(base?.5:1),fim:S.g.ano+RI(0,2),base:!!base,les:false,venda:false}}
function mkElenco(f){const e=[];POSL.forEach((p,i)=>{e.push(mkJog(clamp(f+R(-7,5),40,85),RI(21,33),p))});
  for(let i=0;i<3;i++)e.push(mkJog(f+R(-5,1),RI(17,19),pick(['MEI','ATA','LAT','ZAG']),true));return e}
function forca(){const G=S.g,ps=G.ele.map(p=>p.les&&hashS(p.id+G.abs)%2?p.ovr*.5:p.ovr).sort((a,b)=>b-a).slice(0,11);return avg(ps)+G.tec.q*.6+(G.ind.ves-50)/20-3}
const nivelDiv=()=>avg(S.g.clubs.filter(c=>c.div===meu().div&&c.id!==S.g.clube).map(c=>c.f));
function mercado(){const G=S.g,f=nivelDiv()+3;G.merc=[];for(let i=0;i<6;i++){const ida=RI(19,33),ovr=Math.round(clamp(f+R(-8,8),42,88)),fa=chance(.3);G.merc.push({id:'m'+(G.nid++),n:nomeP(),pos:pick(POSL),ida,ovr,sal:Math.round(salOf(ovr)*R(.9,1.3)/1000)*1000,fee:fa?0:Math.round(valOf(ovr,ida)*R(.6,1.1)/1e5)*1e5,livre:fa})}}

/* ---------- novo jogo ---------- */
function newGame(){const st=UI.setup;
  S={sv:SAVE_VERSION,nome:st.nome.trim()||'Fulano de Tal',sx:st.sx,phase:'tut',tut:0,el:null,tent:0,man:{},seenV:VERSION,escolha:st.clube};save()}
function startMandato(){const id=S.escolha,G=S.g={ano:2027,abs:1,sem:1,mand:1,temp:1,h:HSEM,clube:id,nid:1,clubs:CLUBES.map(c=>Object.assign({},c)),
  ele:[],tec:{n:nomeP(),q:2,sal:15e4,fim:2028},cx:0,divs:[],pats:[],soc:0,preco:40,antecip:0,baseLvl:0,salAdj:1,opex:0,
  ind:{con:55,tor:50,ves:55,cre:40},pz:[],pautas:[],fut:[],msgs:[],dia:[],pop:[],hist:[],conq:{},merc:[],res:[],tab:{},fix:{},
  st:{mov:[],rec:0,desp:0,atr:0,vendas:0,divIni:0},used:{},acts:{},fimMot:null,propina:0};
  const c=cl(id),D=DIVS[c.div],por=c.por;
  G.soc=Math.round(SOCB[por-1]*D.soc);G.pats.push({n:pick(['Construtora Horizonte','Banco Regional','Rede Bom Preço','Grupo Atlântico'])+' (master)',v:Math.round(D.pat*(.6+.2*por)/1e4)*1e4,fim:G.abs+76});
  G.preco=[20,30,40,60,80][clamp(DORD.length-1-DORD.indexOf(c.div)+(por>=4?1:0),0,4)];
  G.ele=mkElenco(c.f);const rec=recM();
  G.tec.sal=Math.round(rec*.04/1000)*1000;G.tec.q=2+(por>=4?.5:0);
  const fol0=G.ele.reduce((s,p)=>s+p.sal,0),bil0=publico(G.preco)*G.preco*2.1;G.salAdj=((rec+bil0)*.66)/fol0;G.ele.forEach(p=>{p.sal=Math.max(3000,Math.round(p.sal*G.salAdj/1000)*1000)});
  G.opex=Math.round(rec*.03/1000)*1000;G.cx=Math.round(rec*.9/1e4)*1e4;
  const DV=rec*R(10,14),r5=x=>Math.round(x/1e4)*1e4;
  addDiv('Bancos',r5(DV*.6),.019,r5(DV*.6*.03),'banco');addDiv('Fornecedores e prestadores',r5(DV*.15),.01,r5(DV*.15*.08),'forn');addDiv('Acordos trabalhistas antigos',r5(DV*.25),.005,r5(DV*.25*.05),'trab');
  G.st.divIni=dividaT();G.divIni=dividaT();
  novaTemporadaFix();mercado();inicioMes();
  msg('Seu Abílio, conselheiro mais antigo','Parabéns pela vitória. Agora começa a parte difícil. Ninguém aqui sabe o tamanho real da dívida; descubra antes que ela descubra você.');
  msg('Diretoria financeira','Os vencimentos da folha e das parcelas estão na aba Prazos. Pagar é com você: o sistema não paga sozinho.');
  S.phase='car';spawnPauta('ingresso');spawnPauta('aposta');save()}

/* ---------- calendário e tabela ---------- */
function fixtures(ids,turnos){if(ids.length%2)ids=ids.concat([-1]);const n=ids.length,a=ids.slice(),rs=[];for(let r=0;r<n-1;r++){const ro=[];for(let i=0;i<n/2;i++){const h=a[i],w=a[n-1-i];ro.push(r%2?[w,h]:[h,w])}rs.push(ro);a.splice(1,0,a.pop())}const rr=rs.map(ro=>ro.filter(m=>m[0]>=0&&m[1]>=0));return turnos===1?rr:rr.concat(rr.map(ro=>ro.map(([h,w])=>[w,h])))}
function novaTemporadaFix(){const G=S.g;G.tab={};G.fix={};DORD.forEach(d=>{const ids=shuffle(G.clubs.filter(c=>c.div===d).map(c=>c.id));G.fix[d]=ids.length?fixtures(ids,DIVS[d].turnos):[];G.tab[d]={};ids.forEach(i=>G.tab[d][i]={j:0,v:0,e:0,d:0,gp:0,gc:0,p:0})})}
function ordem(d){const T=S.g.tab[d];return Object.keys(T).map(Number).sort((a,b)=>T[b].p-T[a].p||T[b].v-T[a].v||(T[b].gp-T[b].gc)-(T[a].gp-T[a].gc)||T[b].gp-T[a].gp||a-b)}
const posMeu=()=>ordem(meu().div).indexOf(S.g.clube)+1;
function prox(){const G=S.g,d=meu().div,ro=G.fix[d][G.sem-1];if(G.sem>SEMT()||!ro)return null;const m=ro.find(x=>x.includes(G.clube));if(!m)return null;return {casa:m[0]===G.clube,adv:m[0]===G.clube?m[1]:m[0]}}
const ultRod=()=>(S.g.fix[meu().div]||[]).length;
function fOf(id){return id===S.g.clube?forca():cl(id).f+R(-2,2)}
function jogo(h,w){const fh=fOf(h)+2.5,fw=fOf(w),lh=1.3*Math.exp((fh-fw)/14),lw=1.05*Math.exp((fw-fh)/14);return [poisson(lh),poisson(lw)]}
const publico=pr=>Math.round(Math.min(capOf(),PUBB[porMeu()-1]*DIVS[meu().div].pub*(.5+S.g.ind.tor/100)*(1+S.g.res.slice(0,3).filter(x=>x==='v').length*.08)*Math.pow(40/pr,.8)));
function rodada(){const G=S.g,r=G.sem-1;let mine=null;
  divsAtivas().forEach(d=>(G.fix[d][r]||[]).forEach(([h,w])=>{const [a,b]=jogo(h,w),T=G.tab[d];
    [[h,a,b],[w,b,a]].forEach(([i,x,y])=>{const t=T[i];t.j++;t.gp+=x;t.gc+=y;if(x>y){t.v++;t.p+=3}else if(x===y){t.e++;t.p++}else t.d++});
    if(h===G.clube||w===G.clube)mine={h,w,a,b}}));
  return mine}

/* ---------- mês: receitas, juros, folha e parcelas ---------- */
function inicioMes(){const G=S.g;let rec=0;
  const tv=G.antecip>0?0:tvM();if(G.antecip>0){G.antecip--;dia('Cota de TV antecipada: nada a receber neste mês.')}
  rec+=tv;G.pats.forEach(p=>{if(!p.parado)rec+=p.v});rec+=G.soc*45;
  G.cx+=rec;G.st.rec+=rec;G.st.mov.push([G.abs,rec]);
  dia(`${mesN(G.sem)}: entraram ${mi(rec)} (TV ${mi(tv)}, patrocínio ${mi(patM())}, sócios ${mi(G.soc*45)}).`);
  if(G.cx<0){const j=Math.round(-G.cx*.04);G.cx-=j;G.st.desp+=j;G.ind.cre=clamp(G.ind.cre-3,0,100);dia(`Cheque especial: ${mi(j)} de juros sobre o caixa negativo.`)}
  G.divs.forEach(d=>{if(d.saldo>0){const j=Math.round(d.saldo*d.j);d.saldo+=j}});
  addPz('Folha de '+mesN(G.sem),folhaM(),G.abs+3,'folha');
  G.divs.filter(d=>d.saldo>0).forEach(d=>addPz('Parcela · '+d.n,Math.min(d.parc,d.saldo),G.abs+3,'parc',d.id));
  G.soc=Math.round(G.soc*(1+(G.ind.tor-50)/800));
  G.pats=G.pats.filter(p=>{if(p.fim<=G.abs){msg('Comercial','Terminou o contrato de patrocínio: '+p.n+'.');return false}return true})}
function pagar(id){const G=S.g,z=G.pz.find(x=>x.id===id);if(!z)return;if(G.cx<z.val){toast('Caixa insuficiente.');return}
  G.cx-=z.val;G.st.desp+=z.val;G.st.mov.push([G.abs,-z.val]);G.pz=G.pz.filter(x=>x!==z);
  if(z.tp==='parc'){const d=G.divs.find(x=>x.id===z.ref);if(d){d.saldo-=z.val;if(d.saldo<=1000){d.saldo=0;msg('Financeiro','Dívida quitada: '+d.n+'.');dia('Dívida quitada: '+d.n);conq('quitou')}}}
  if(z.tp==='folha'&&z.atr){G.ind.ves=clamp(G.ind.ves+6,0,100);dia('Folha atrasada paga. O vestiário respira.')}
  snd('ok');toast('Pago: '+z.lbl)}
function atrasos(){const G=S.g;G.pz.filter(z=>z.ate<=G.abs).forEach(z=>{
  if(!z.atr){G.st.atr++;dia('Venceu sem pagamento: '+z.lbl+'.')}
  z.atr++;
  if(z.tp==='folha'){ef({ves:-7,con:-2,tor:-1});if(z.atr===1)msg('Capitão','Presidente, o grupo está sem salário. A gente vai jogar, mas não dá para segurar por muito tempo.');if(z.atr===5)addPauta('greve')}
  else if(z.tp==='parc'){const d=G.divs.find(x=>x.id===z.ref);if(z.atr===1&&d){d.saldo+=Math.round(z.val*.02);ef({cre:-6,con:-2})}else ef({cre:-1})}
  else if(z.tp==='avulso'){if(z.atr===1)ef({cre:-5,con:-3})}})}

/* ---------- semana ---------- */
function endWeek(){const G=S.g;if(S.phase!=='car')return;
  G.dia=[];
  G.pautas.filter(c=>!c.res&&c.ate<=G.abs).forEach(c=>perderPauta(c));
  atrasos();
  /* jogo da rodada */
  const p=prox(),m=rodada();
  if(m){const nos=m.h===G.clube?m.a:m.b,eles=m.h===G.clube?m.b:m.a,adv=cl(m.h===G.clube?m.w:m.h),casa=m.h===G.clube;
    const r=nos>eles?'v':nos===eles?'e':'d';G.res.unshift(r);G.res=G.res.slice(0,10);
    let bil=0,pub=0;if(casa){const pr=G.jogoEsp?G.jogoEsp.p:G.preco;pub=G.jogoEsp?G.jogoEsp.pub:publico(pr);bil=pub*pr;G.jogoEsp=null;G.cx+=bil;G.st.rec+=bil;G.st.mov.push([G.abs,bil]);}
    ef(r==='v'?{tor:1,ves:1}:r==='d'?{tor:-1,ves:-1}:{});
    G.pop.push({k:'jogo',nos,eles,adv:adv.id,casa,pub,bil,r,rod:G.sem,pos:posMeu(),div:meu().div});
    dia(`Rodada ${G.sem}: ${meu().n} ${casa?nos+' x '+eles+' '+adv.n:''}${casa?'':eles+' x '+nos+' '+adv.n+' (fora)'}${casa?` · público ${pub.toLocaleString('pt-BR')}, renda ${mi(bil)}`:''}.`)}
  G.cx-=opex();G.st.desp+=opex();
  ['con','tor','ves','cre'].forEach(k=>{const x=G.ind[k];G.ind[k]=Math.round(x+(50-x)*.04)});
  if(G.sem%4===0&&prox()){const ps=posMeu(),n=ordem(meu().div).length;ef({con:ps<=3?3:ps>n-3?-3:0})}
  G.ele.forEach(j=>{if(j.les&&chance(.2)){j.les=false;dia(j.n+' voltou de lesão.')}else if(j.cron&&!j.les&&chance(.3))j.les=true});
  /* propostas por jogadores à venda */
  G.ele.filter(j=>j.venda).forEach(j=>{if(chance(.55)){const v=Math.round(valOf(j.ovr,j.ida)*R(.65,1.2)/1e5)*1e5;G.pop.push({k:'oferta',j:j.id,v,cl:pick(G.clubs.filter(c=>c.id!==G.clube&&DORD.indexOf(c.div)<=DORD.indexOf(meu().div)+1)).id})}});
  G.abs++;G.sem++;G.h=HSEM;G.acts={};
  if(G.sem<=SEMT()&&(G.sem-1)%4===0)inicioMes();
  G.fut.filter(f=>f.abs<=G.abs).forEach(f=>{const r=FUT[f.k]&&FUT[f.k](f.d);if(r)G.pop.push({k:'info',t:r.t,txt:r.txt,e:r.e})});
  G.fut=G.fut.filter(f=>f.abs>G.abs);
  if(G.sem===18)mercado();
  if(G.sem<=SEMT()){if(G.pautas.filter(c=>!c.res).length<3&&chance(.42))spawnPauta();if(G.sem>=3&&chance(.25))spawnEv()}
  if(G.cx<-recM()*1.5)ef({con:-4,cre:-3});
  if(G.ind.con<=8){fimJogo('afastado');return}
  if(G.sem>SEMT())fimTemporada();
  save()}

/* ---------- pautas ---------- */
function addPauta(k){const G=S.g,T=PAUTA[k],c={id:'p'+(G.nid++),k,abs0:G.abs,ate:G.abs+T.prazo,inv:{},res:null,v:{},hid:{}};T.make(c);G.pautas.unshift(c);G.used[k]=G.abs;
  addPz('Decidir: '+T.nome,0,c.ate,'pauta',c.id);msg(T.quem||'Secretaria','Nova pauta na sua mesa: '+T.nome+'.');return c}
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
  S.g.pz=S.g.pz.filter(z=>!(z.tp==='pauta'&&z.ref===c.id));msg('Secretaria','O prazo da pauta "'+T.nome+'" passou sem decisão.');dia('Pauta sem decisão: '+T.nome+'.')}

/* ---------- eventos ---------- */
function spawnEv(){const G=S.g,ok=EVT.filter(e=>(!G.used['e_'+e.id]||(!e.once&&G.abs-G.used['e_'+e.id]>=20))&&(!e.cond||e.cond(G)));if(!ok.length)return;const e=pick(ok);G.used['e_'+e.id]=G.abs;G.pop.push({k:'ev',id:e.id})}
function evChoose(i){const G=S.g,p=G.pop[0],e=EVT.find(x=>x.id===p.id),o=e.o[i];if(p.ch!=null)return;p.ch=i;const r=o.run?o.run(G):null;p.r=(r&&r.txt)||o.r;p.e=ef(o.ef);if(r&&r.e)p.e=(p.e?p.e+' · ':'')+r.e}

/* ---------- ações da semana ---------- */
const ACOES=[
  {k:'reuniao',t:'Reunião com o elenco',h:2,d:'Vestiário +4. Uma vez por semana.',run:()=>({e:ef({ves:4})})},
  {k:'coletiva',t:'Entrevista coletiva',h:1,d:'Torcida e Conselho, conforme a fase do time.',run:()=>{const G=S.g,v=G.res.slice(0,3).filter(x=>x==='v').length;return {e:v>=2?ef({tor:3,con:1}):v===0&&G.res.length?ef({tor:-1,con:1}):ef({tor:1})}}},
  {k:'patroc',t:'Visitar empresas da cidade',h:3,d:'Chance de um patrocínio menor.',run:()=>{const G=S.g;if(chance(.18+G.ind.tor/400)){const v=Math.max(2000,Math.round(R(4,12)*(DIVS[meu().div].pat*(.6+.2*porMeu())/5e5))*1e4);G.pats.push({n:pick(['Rede Bom Preço','Auto Center Avenida','Farmácias Saúde+','Faculdade Horizonte','Padaria Trigo de Ouro'])+' (manga)',v,fim:G.abs+38});return {txt:'Fechou um patrocínio de manga.',e:'+'+mi(v)+'/mês'}}return {txt:'Muito cafezinho e nenhuma assinatura. Desta vez.'}}},
  {k:'base',t:'Acompanhar a base',h:2,d:'Vestiário +1, conhece as joias.',run:()=>{const G=S.g,j=G.ele.filter(x=>x.base).sort((a,b)=>b.ovr-a.ovr)[0];return {txt:j?`O treinador do sub-20 fala bem de ${j.n} (${j.pos}, ${j.ida} anos).`:'A base está vazia.',e:ef({ves:1})}}}];
function acao(k){const G=S.g,A=ACOES.find(x=>x.k===k);if(!A||G.acts[k])return;if(G.h<A.h){toast('Sem horas nesta semana.');return}G.h-=A.h;G.acts[k]=1;const r=A.run()||{};toast((r.txt?r.txt+' ':'')+(r.e||''))}

/* ---------- finanças ---------- */
const limiteCred=()=>Math.round(S.g.ind.cre/40*recM()*1.2/1e5)*1e5;
const taxaCred=()=>clamp(.042-S.g.ind.cre*.0003,.015,.045);
const parcela=(P,j,n)=>Math.round(P*j/(1-Math.pow(1+j,-n)));
function emprestimo(v){const G=S.g;if(v>limiteCred()-G.divs.filter(d=>d.tp==='emp').reduce((s,d)=>s+d.saldo,0)){toast('O banco não libera esse valor.');return}
  const j=taxaCred();addDiv('Empréstimo '+(G.ano)+' · '+f1(j*100)+'% a.m.',v,j,parcela(v,j,12),'emp');G.cx+=v;G.st.mov.push([G.abs,v]);ef({cre:-4});dia('Empréstimo de '+mi(v)+'.');toast('Empréstimo liberado: '+mi(v))}
function reneg(id){const G=S.g,d=G.divs.find(x=>x.id===id);if(!d||d.reneg>=G.hist.length+1)return;if(G.h<3){toast('Sem horas nesta semana.');return}G.h-=3;d.reneg=G.hist.length+1;
  if(chance(.25+G.ind.cre/150)){d.j=Math.round(d.j*.75*10000)/10000;d.parc=Math.round(d.parc*.85);ef({cre:2});toast('Renegociado: juros e parcela menores.');dia('Renegociação aceita: '+d.n)}else toast('O credor não aceitou. Pague em dia e tente na próxima temporada.')}

function quitar(id){const G=S.g,d=G.divs.find(x=>x.id===id);if(!d||d.saldo<=0)return;if(G.cx<d.saldo){toast('Caixa insuficiente.');return}G.cx-=d.saldo;G.st.desp+=d.saldo;G.st.mov.push([G.abs,-d.saldo]);d.saldo=0;G.pz=G.pz.filter(z=>!(z.tp==='parc'&&z.ref===id));ef({cre:3});dia('Dívida quitada: '+d.n);conq('quitou');toast('Dívida quitada: '+d.n)}
/* ---------- elenco e mercado ---------- */
function contratar(id){const G=S.g,m=G.merc.find(x=>x.id===id);if(!m||!janela())return;if(G.cx<m.fee){toast('Caixa insuficiente.');return}
  G.cx-=m.fee;G.st.desp+=m.fee;G.st.mov.push([G.abs,-m.fee]);G.ele.push({id:'j'+(G.nid++),n:m.n,pos:m.pos,ida:m.ida,ovr:m.ovr,sal:m.sal,fim:G.ano+(m.ida>30?0:1),base:false,les:false,venda:false});G.merc=G.merc.filter(x=>x!==m);ef({tor:1});toast('Contratado: '+m.n)}
function vender(j,v,cid){const G=S.g,p=G.ele.find(x=>x.id===j);if(!p)return;G.ele=G.ele.filter(x=>x!==p);G.cx+=v;G.st.rec+=v;G.st.vendas+=v;G.st.mov.push([G.abs,v]);if(p.base){ef({tor:-3});if(v>=1e7)conq('joia')}dia(`${p.n} vendido ao ${cl(cid)?cl(cid).n:'exterior'} por ${mi(v)}.`)}

/* ---------- temporada ---------- */
function fimTemporada(){const G=S.g;const res={ano:G.ano,div:meu().div,pos:posMeu(),mov:[],rec:G.st.rec,desp:G.st.desp,div0:G.st.divIni,div1:dividaT(),atr:G.st.atr,camp:{}};
  const at=divsAtivas();at.forEach(d=>{const o=ordem(d);res.camp[d]=o[0];G.clubs[o[0]].tit=(G.clubs[o[0]].tit||0)+1});
  const mv=[];for(let i=0;i<at.length-1;i++){const up=at[i],dn=at[i+1],o1=ordem(up),o2=ordem(dn),k=Math.max(1,Math.min(SOBE,Math.floor(o1.length/4),Math.floor(o2.length/4)));
    o1.slice(-k).forEach(id=>mv.push([id,dn,-2]));o2.slice(0,k).forEach(id=>mv.push([id,up,2]))}
  mv.forEach(([id,d,df])=>{G.clubs[id].div=d;G.clubs[id].f+=df});
  const banda={A:[64,84],B:[57,72],C:[50,64],D:[44,58]};G.clubs.forEach(c=>{const b=banda[c.div]||[44,84];c.f=clamp(Math.round(c.f+R(-2,2)),b[0],b[1])});
  res.novaDiv=meu().div;res.subiu=DORD.indexOf(res.novaDiv)<DORD.indexOf(res.div);res.caiu=DORD.indexOf(res.novaDiv)>DORD.indexOf(res.div);res.campeao=res.pos===1;
  if(res.subiu){ef({con:15,tor:15,ves:5});conq('acesso')}if(res.caiu)ef({con:-20,tor:-15});if(res.campeao){conq(res.div==='A'?'titulo':'campeao')}
  if(res.novaDiv==='A')conq('elite');
  if(!res.atr)conq('emdia');if(res.div1<=G.divIni/2)conq('metade');
  G.hist.push(res);S.phase='temp';G.tempRes=res;
  /* contratos */
  G.ele.forEach(j=>{j.ida++;j.ovr=clamp(Math.round(j.ovr+(j.ida<=21?RI(0,3)+(G.baseLvl?RI(0,G.baseLvl):0):j.ida<=26?RI(-1,2):j.ida<=29?RI(-2,1):RI(-4,-1))),40,88);j.venda=false;if(j.base&&j.ida>21)j.base=false});
  const apos=G.ele.filter(j=>j.ida>=35);apos.forEach(j=>dia(j.n+' pendurou as chuteiras.'));G.ele=G.ele.filter(j=>j.ida<35);
  G.venc=G.ele.filter(j=>j.fim<=G.ano).map(j=>({id:j.id,pede:Math.round(Math.max(j.sal,salOf(j.ovr))*R(1,1.25)/1000)*1000,dec:null}));
  for(let i=0;i<1+(G.baseLvl>=2?1:0);i++)G.ele.push(mkJog(nivelDiv()-7+G.baseLvl*3+R(-3,5),17,pick(['MEI','ATA','LAT','ZAG','VOL']),true))}
function decidirVenc(id,ren){const v=S.g.venc.find(x=>x.id===id);if(v)v.dec=ren?'r':'s'}
function novaTemporada(){const G=S.g;
  G.venc.forEach(v=>{const j=G.ele.find(x=>x.id===v.id);if(!j)return;if(v.dec==='r'){j.sal=v.pede;j.fim=G.ano+RI(1,2)+1}else{G.ele=G.ele.filter(x=>x!==j);dia(j.n+' deixou o clube ao fim do contrato.')}});
  if(G.tec.fim<=G.ano){G.tec.fim=G.ano+2;G.tec.sal=Math.round(G.tec.sal*1.1/1000)*1000;msg('Diretoria de futebol','Renovamos com '+G.tec.n+' por mais duas temporadas.')}
  G.venc=[];G.ano++;G.sem=1;G.temp++;G.opex=Math.round(Math.max(opex()*.8,recM()*.03)/1000)*1000;G.res=[];G.st={mov:[],rec:0,desp:0,atr:0,vendas:0,divIni:dividaT()};G.tempRes=null;
  novaTemporadaFix();mercado();inicioMes();S.phase='car';save()}
function reeleicao(){const G=S.g,h=G.hist.slice(-3);const pts=G.ind.con*.5+G.ind.tor*.3+G.ind.cre*.2+h.filter(x=>x.subiu||x.campeao).length*8-h.filter(x=>x.caiu).length*12+(dividaT()<h[0].div0?8:-8);
  const v=clamp(Math.round(100+(pts-50)*3+R(-12,12)),20,190);G.reel={v,c:200-v,ok:v>100};if(v>100){conq('reeleito');G.mand++;G.temp=0}return G.reel}
function fimJogo(mot){S.g.fimMot=mot;S.phase='fim';save()}
