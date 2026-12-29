'use strict';
/* DIRETORIA · mercado: vendas trazidas pelo diretor, patrocínio master negociado e técnicos com perfil.
   Valores, empresas e pessoas são fictícios. Sorteio só nas funções de motor, nunca nas telas. */

/* ---------- vendas: o diretor traz as propostas, o presidente aprova ---------- */
const REV_PCT=.2,REV_DESC=.75;
function alvoVenda(){const G=S.g,nv=nivelDiv();
  const cs=G.ele.filter(j=>!j.les&&!(G.vendP||[]).some(v=>v.j===j.id)).map(j=>{let w=0;
    if(j.cria&&j.pot)w+=Math.max(0,j.pot-nv)*1.2+(j.ovr>=nv-4?4:0);
    if(j.ida>=29&&j.sal>salOf(j.ovr)*1.05)w+=4;
    if(j.ovr>=nv+6)w+=3;
    return {j,w}}).filter(x=>x.w>0);
  if(!cs.length)return null;let x=Math.random()*cs.reduce((s,c)=>s+c.w,0);for(const c of cs){x-=c.w;if(x<=0)return c.j}return cs[0].j}
function novaVenda(){const G=S.g;if(!podeVender())return;const D=G.dir,j=alvoVenda();if(!D||!j)return;
  const base=j.cria&&j.pot?valOf(Math.round((j.ovr+j.pot)/2),j.ida):valOf(j.ovr,j.ida),v=Math.round(base*R(.85,1.3)/1e5)*1e5;
  const sup=G.clubs.filter(c=>c.id!==G.clube&&DORD.indexOf(c.div)<=DORD.indexOf(meu().div));const ext=j.cria&&chance(.45)||!sup.length;
  const com=D.eti===0?Math.round(v*R(.15,.25)/1e4)*1e4:0;
  const p={id:'v'+(G.nid++),j:j.id,cl:ext?-1:pick(sup).id,v:v-com,com,rev:!!j.cria,ate:G.abs+2};
  G.vendP.unshift(p);msg(D.n+' · diretor de futebol',`Chegou proposta por ${j.n}: ${mi(p.v)}${p.rev?'. Por ser da base, dá para pedir parte de uma revenda futura':''}. Está na aba Elenco.`)}
const compradorN=id=>id<0?'um clube do exterior':cl(id).n;
function vendAprov(id,comRev){const G=S.g,p=(G.vendP||[]).find(x=>x.id===id);if(!p)return;if(!podeVender()){toast(`O elenco está no mínimo (${G.ele.length} jogadores): não dá para vender agora.`);return}const j=G.ele.find(x=>x.id===p.j);G.vendP=G.vendP.filter(x=>x!==p);if(!j)return;
  const v=comRev&&p.rev?Math.round(p.v*REV_DESC/1e4)*1e4:p.v;
  vender(j.id,v,p.cl<0?null:p.cl);if(comRev&&p.rev)fut(RI(30,70),'revenda',{n:j.n,pot:j.pot||j.ovr,ida:j.ida});
  if(p.com)fut(RI(6,14),'dirCom',{n:G.dir?G.dir.n:'o diretor',v:p.com,j:j.n});snd('ok');toast(`${j.n} vendido por ${mi(v)}.`)}
function vendRecusa(id){const G=S.g;G.vendP=(G.vendP||[]).filter(x=>x.id!==id)}
function semanaVendas(){const G=S.g;G.vendP=(G.vendP||[]).filter(p=>{if(p.ate<G.abs||!janela()||!G.ele.some(j=>j.id===p.j)){const j=G.ele.find(x=>x.id===p.j);if(j)dia(`A proposta por ${j.n} venceu sem resposta.`);return false}return true});
  if(G.dir&&janela()&&G.vendP.length<2&&chance(.3))novaVenda()}

/* ---------- patrocínio master: três propostas, uma investigação, uma contraproposta ---------- */
const EMPN=['Construtora Horizonte','Banco Regional','Grupo Atlântico','Rede Bom Preço','Seguradora Pampa','Energia Cerrado','Telecom Litoral','Cooperativa Vale Verde','Atacadão Central','Vitta Planos de Saúde'],
  BETN=['PalpiteMax','GolBet Brasil','ApostaJá','SorteFC'];
const isMaster=p=>p.master||/\(master\)/.test(p.n);
/* valor de mercado da camisa: divisão, porte (pela torcida), humor da torcida, exigência (títulos recentes) e vitrine continental */
const patMerc=()=>{const G=S.g,D=DIVS[meu().div],x=typeof exigN==='function'?exigN():0,ct=G.cont&&G.cont.ano===G.ano?(G.cont.c==='lib'?.15:.07):0;
  return Math.round(patB()*(.6+.2*porMeu())*(.8+G.ind.tor/250)*(1+.2*x+ct)*(typeof PF==='function'&&PF().orig==='emp'?1.08:1)/1e4)*1e4};
function patOfertas(){const G=S.g,b=patMerc();
  const em=shuffle(EMPN.slice()),r=chance(.6)?2:1;
  const os=[{n:em[0],v:b*R(.9,1.05),dur:38,bon:0,risco:0},{n:em[1],v:b*R(1.05,1.2),dur:76,bon:b*R(1.5,2.5),risco:0},{n:r===2?pick(BETN):em[2],v:b*R(1.35,1.6),dur:38,bon:0,risco:r}]
    .map(o=>({id:'po'+(G.nid++),n:o.n,v:Math.round(o.v/1e4)*1e4,dur:o.dur,bon:Math.round(o.bon/1e4)*1e4,risco:o.risco,inv:0,neg:0}));
  G.patOf={ate:G.abs+4,os};msg('Comercial','Três empresas querem a camisa principal. As propostas estão na aba Finanças e valem por quatro semanas.')}
function patInv(id){const G=S.g,o=G.patOf&&G.patOf.os.find(x=>x.id===id);if(!o||o.inv)return;if(G.h<2){toast('Sem horas nesta semana.');return}G.h-=2;o.inv=1;snd()}
const patInvTxt=o=>o.risco===2?'Empresa de apostas com muitas reclamações de clientes e um processo em andamento. Se ela for impedida de operar, o contrato cai e a marca fica na camisa.':o.risco===1?'Atrasou pagamentos a fornecedores nos últimos meses. O balanço mostra caixa apertado.':'Balanço saudável, pagamentos em dia com outros clubes e fornecedores.';
function patNeg(id){const G=S.g,o=G.patOf&&G.patOf.os.find(x=>x.id===id);if(!o||o.neg)return;o.neg=1;
  if(chance(.45+G.ind.tor/250)){o.v=Math.round(o.v*1.1/1e4)*1e4;toast(`${o.n} aceitou: ${mi(o.v)}/mês.`)}else{G.patOf.os=G.patOf.os.filter(x=>x!==o);toast(`${o.n} não gostou da contraproposta e retirou a oferta.`)}}
function patAceita(id){const G=S.g,o=G.patOf&&G.patOf.os.find(x=>x.id===id);if(!o)return;
  G.pats.filter(isMaster).forEach(p=>{p.fim=Math.min(p.fim,G.abs)});G.pats=G.pats.filter(p=>!isMaster(p));
  const pid='pt'+(G.nid++);G.pats.push({id:pid,n:o.n+' (master)',v:o.v,fim:G.abs+o.dur,bon:o.bon,master:1});G.patOf=null;
  if(o.risco===2)fut(RI(8,20),'apostaIrreg',{id:pid,n:o.n});else if(o.risco===1)fut(RI(10,25),'apostaCalote',{id:pid,n:o.n});
  ef({cre:1});snd('ok');toast(`Patrocínio master assinado: ${mi(o.v)}/mês.`)}
function semanaPat(){const G=S.g;if(G.patOf&&G.patOf.ate<G.abs){G.patOf=null;dia('As propostas de patrocínio master venceram sem resposta.')}
  if(!G.patOf&&!G.pats.some(isMaster)&&(G.patPausa||0)<=G.abs){G.patPausa=G.abs+6;patOfertas()}}
function patBonus(res){const G=S.g;if(!(res.subiu||res.campeao))return;G.pats.filter(p=>p.bon&&!p.parado).forEach(p=>{G.cx+=p.bon;G.st.rec+=p.bon;G.st.mov.push([G.abs,p.bon]);dia(`Bônus do patrocínio ${p.n}: ${mi(p.bon)} pelo ${res.campeao?'título':'acesso'}.`)})}

/* ---------- técnico com perfil ---------- */
const ESTT={equil:{n:'Equilibrado',d:'Sem efeito especial.'},
  base:{n:'Aposta na base',d:'Garotos da base evoluem mais a cada temporada.'},
  ofens:{n:'Ofensivo',d:'O time faz e sofre mais gols. Vitória anima mais a torcida.',gf:1.15,gs:1.1},
  retr:{n:'Retranqueiro',d:'Menos gols dos dois lados.',gf:.88,gs:.8},
  motiv:{n:'Motivador',d:'Vestiário +1 todo mês.'}};
const estT=()=>ESTT[(S.g.tec&&S.g.tec.est)||'equil']||ESTT.equil;
const multaTec=()=>Math.round(S.g.tec.sal*6/1000)*1000;
function buscaTec(){const G=S.g;if(G.h<2){toast('Sem horas nesta semana.');return}G.h-=2;const r=recM();
  G.tecCand=[0,1,2].map(()=>{const q=Math.round(R(1.5,4.6)*2)/2,est=pick(Object.keys(ESTT));return {id:'t'+(G.nid++),n:nomeP(),q,est,sal:Math.max(2e4,Math.round(r*.035*Math.pow(q/2.5,1.6)/1000)*1000),fim:G.ano+RI(1,2)}});snd()}
function contrataTec(id){const G=S.g,c=(G.tecCand||[]).find(x=>x.id===id);if(!c)return;const m=multaTec();if(G.cx<m){toast('Caixa insuficiente para a multa do técnico atual.');return}
  G.cx-=m;G.st.desp+=m;G.st.mov.push([G.abs,-m]);dia(`${G.tec.n} foi demitido (multa de ${mi(m)}). ${c.n} assume.`);
  notic(7,`${c.n} é o novo técnico do ${meu().n}`,`${G.tec.n} sai com multa de ${mi(m)}`);G.tec={n:c.n,q:c.q,sal:c.sal,fim:c.fim,est:c.est};G.tecCand=null;ef({ves:-2,tor:1});snd('ok');toast(c.n+' é o novo técnico.')}

/* ---------- reunião de planejamento antes de cada janela ----------
   O técnico diz as carências, o presidente define a verba da janela e se o diretor fecha sozinho ou traz para aprovação.
   G.plan = {jid (janela), verba, gasto, auto}. Sem G.plan (saves antigos), o diretor só traz nomes para aprovar, sem teto. */
const janId=()=>S.g.ano+'-'+(S.g.sem<=6?1:2);
function planVals(){const G=S.g,r=recM(),base=Math.max(1e5,Math.round(r*1.5/1e5)*1e5);return [0,base,base*2,base*4].map(v=>Math.round(v/1e4)*1e4)}
function planAbre(){const G=S.g;if(G.pop.some(p=>p.k==='plan'))return;const vs=planVals();G.pop.unshift({k:'plan',jid:G.ano+'-'+(G.sem<=6?1:2),verba:vs[1],auto:true})}
function planTec(){const G=S.g,ms=Object.keys(NEED).map(mediaPos).filter(x=>x),fa=Math.round(avg(ms));return carRank().slice(0,3).map((p,i)=>{const js=G.ele.filter(j=>j.pos===p&&!j.cron),m=mediaPos(p);
  return {p,txt:js.length<NEED[p]?`${POSN[p]||p}: só ${js.length} no elenco, preciso de ${NEED[p]}${m?`, e o melhor nível é ${m}`:''}.`:`${POSN[p]||p}: os titulares têm força ${m}${m<fa?`, abaixo da média dos titulares do time (${fa})`:m===fa?`, só na média do time (${fa})`:`; dá para subir o nível e ganhar opção no banco`}.`}})}
const POSN={GOL:'Goleiro',ZAG:'Zagueiro',LAT:'Lateral',VOL:'Volante',MEI:'Meia',ATA:'Atacante'};
function planOk(){const G=S.g,p=G.pop[0];if(!p||p.k!=='plan')return;G.pop.shift();
  G.plan={jid:p.jid,verba:p.verba,gasto:0,auto:!!p.auto};const vs=planVals();G.dirOrc=p.verba===0?'eco':p.verba>=vs[3]?'inv':p.verba>=vs[2]?'eq':'eco';
  msg((G.dir?G.dir.n:'Diretoria de futebol')+' · diretor de futebol',G.dir?(p.verba?`Entendido: ${mi(p.verba)} para a janela. ${p.auto?'Eu fecho os nomes dentro da verba e aviso cada contratação.':'Trago os nomes e o senhor decide cada um.'}`:'Sem verba: só procuro jogadores livres, que custam só o salário.'):'Sem diretor de futebol, a verba fica parada. Contrate um na aba Elenco.');
  notic(4,`Diretoria define ${p.verba?mi(p.verba):'verba zero'} para a janela de transferências`,'Mercado')}
const planResta=()=>{const P=S.g.plan;return P&&P.jid===janId()?Math.max(0,P.verba-P.gasto):null};
/* contratação automática pelo diretor, dentro da verba */
function planAuto(p){const G=S.g,P=G.plan;if(!P||P.jid!==janId()||!P.auto)return false;const D=G.dir;
  if(p.fee>planResta()||G.cx<p.fee){G.props=G.props.filter(x=>x!==p);msg(D.n+' · diretor de futebol',`Deixei passar ${p.n} (${p.pos}): ${G.cx<p.fee?'o caixa não cobria':'estourava a verba da janela'}.`);return true}
  if(D.eti===2)p.exame=1;if(p.exame&&p.cron){G.props=G.props.filter(x=>x!==p);msg(D.n+' · diretor de futebol',`Ia fechar com ${p.n}, mas o exame achou lesão crônica. Desisti.`);return true}
  aprovarProp(p.id);P.gasto+=p.fee;msg(D.n+' · diretor de futebol',`Fechei com ${p.n} (${p.pos}, força ${p.ovr}, ${p.ida} anos)${p.fee?` por ${mi(p.fee)}`:', sem custo de transferência'}. Sobra ${mi(planResta())} da verba.`);return true}
