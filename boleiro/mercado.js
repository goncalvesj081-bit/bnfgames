'use strict';
/* BOLEIRO · mercado: salário e valor, propostas na janela (fato escondido: atraso de salário e promessa vazia de titularidade),
   renovação, transferência, empréstimo, empresário (ética escondida), patrocínio pessoal e finanças. Valores do jogo. */
function salMerc(o,k){const b=DIVS[k]?DIVS[k].sal:LIGAS[k].sal*DIVS.A.sal;return Math.max(1500,Math.round(b*Math.pow(1.11,o-nvDe(k))*(1+S.p.fama/250)/100)*100)}
function valM(){const P=S.p,i=P.ida,fi=i<=21?1.5:i<=25?1.25:i<=28?1:i<=31?.55:i<=33?.3:.15;return Math.round(1e5*Math.pow(1.2,P.xf-55)*fi*(1+P.fama/150)/1e4)*1e4}
const VIDA={simples:{n:'Simples',c:1500,d:'Apartamento alugado, carro popular. Sobra dinheiro.'},conf:{n:'Confortável',c:12000,d:'Casa boa e carro novo. Moral um pouco maior.'},luxo:{n:'Luxo',c:60000,d:'Mansão, carros e festas. Moral e fama sobem; o dinheiro voa.'}};
const CASAS=[{n:'Casa simples para a família',v:3e5},{n:'Casa boa para a família',v:1.2e6},{n:'Mansão para a família',v:5e6}];
const APL_TX=.007;
function patrimonio(){const P=S.p,G=S.g;return P.din+(G?G.apl:0)+(P.casa?CASAS[P.casa-1].v*.9:0)}
const comEmp=()=>S.g.emp?S.g.emp.com/100:0;

/* ---------- finanças do mês ---------- */
function finMes(){const G=S.g,P=S.p,r={y:G.ano,s:G.sem,sal:0,com:0,pat:0,vida:0,fam:0,ren:0,atr:0};
  if(temClube()&&G.base)r.sal=1200;
  else if(G.ctr){const s=G.ctr.sal;if(G.ctr.atr&&chance(.4)){G.dev+=s;r.atr=s}else{r.sal=s;if(G.dev>0&&chance(.5)){r.sal+=G.dev;G.dev=0}}r.com=Math.round(r.sal*comEmp())}
  r.pat=G.pat.reduce((a,p)=>a+p.v,0);r.vida=G.base||!G.ctr&&!temClube()&&P.ida<18?0:VIDA[P.vida].c;
  const liq=r.sal-r.com+r.pat;if(P.ajFam&&liq>0){r.fam=Math.round(liq*.1);bump('fam',3);bump('moral',1)}
  r.ren=Math.round(G.apl*APL_TX);G.apl+=r.ren;P.din+=liq-r.vida-r.fam;
  G.finH=(G.finH||[]).concat([r]).slice(-24);
  if(r.atr&&G.dev>=G.ctr.sal*2&&!G.pop.some(p=>p.id==='atraso')&&!(G.evH.atraso>G.abs-8)){G.evH.atraso=G.abs;G.pop.push({k:'ev',id:'atraso',d:{v:G.dev},inv:{},ch:null})}
  if(P.din<0&&!G.pop.some(p=>p.t==='Conta no vermelho'))G.pop.push({k:'info',t:'Conta no vermelho',txt:`Você gastou mais do que ganhou e está com ${mi(P.din)} na conta. Baixe o padrão de vida na aba Finanças ou resgate a aplicação.`})}
function aplicar(v){const P=S.p,G=S.g;v=Math.min(v,P.din);if(v<=0)return;P.din-=v;G.apl+=v;toast(`Aplicado ${mi(v)}.`)}
function resgatar(v){const P=S.p,G=S.g;v=Math.min(v,G.apl);if(v<=0)return;G.apl-=v;P.din+=v;toast(`Resgatado ${mi(v)}.`)}
const aplVals=()=>{const d=S.p.din;return [1e4,5e4,2e5,1e6,5e6].filter(v=>v<=d).slice(-3)};
function compraCasa(i){const P=S.p,c=CASAS[i];if(!c||P.casa>i||P.din<c.v-(P.casa?CASAS[P.casa-1].v*.9:0))return;P.din-=c.v-(P.casa?CASAS[P.casa-1].v*.9:0);P.casa=i+1;bump('fam',20);bump('moral',10);conq('casa');decisao('Comprou: '+c.n.toLowerCase());notic(6,`${P.cam} dá ${c.n.toLowerCase()}`,'"Era o sonho da minha mãe", disse o jogador.')}

/* ---------- propostas ---------- */
function propNova(livre,forc){const G=S.g,P=S.p,o=P.xf,em=G.emp,cur=temClube()?G.clube:null,pool=[];
  G.clubs.forEach(c=>{if(c.id===cur)return;const d=o-c.f;if(d<-6||d>(livre?26:12))return;pool.push({c,w:Math.max(.1,1+(c.por||1)*.15-Math.abs(d-2)*.07)})});
  if(o>=66&&(em&&em.ext||P.fama>=35))G.ext.forEach(c=>{if(c.id===cur)return;const d=o-c.f;if(d<-5||d>12)return;pool.push({c,w:em&&em.ext?1.3:.8})});
  if(!forc&&!pool.length)return null;const tot=pool.reduce((s,x)=>s+x.w,0);let r=Math.random()*tot;const c=forc||(pool.find(x=>(r-=x.w)<=0)||pool[0]).c;
  if(G.props.some(p=>p.cl===c.id))return null;
  const sal=Math.round(salMerc(o,c.div)*R(.85,1.25)*(1+(em?em.rede*.03:0))/100)*100,conc=Math.round(c.f+R(-5,7)),papel=o>=c.f+2?'tit':o>=c.f-3?(chance(.5)?'tit':'rod'):'res';
  return {id:'pr'+RI(1e5,9e5),cl:c.id,sal,anos:P.ida>=32?1:RI(2,4),luv:Math.round(sal*R(1,5)/1e3)*1e3,papel,conc,atr:atrasa(c),empF:em&&em.eti===0&&chance(.5)?1:0,fee:cur&&!G.base?Math.round(valM()*R(.8,1.3)/1e4)*1e4:0,inv:{},exp:G.abs+2,cp:0,emp:G.empr?1:0}}
const PAPEL={tit:'titular',rod:'rodízio com o titular',res:'reserva, para crescer aos poucos'};
const promVazia=pr=>pr.papel==='tit'&&pr.conc>S.p.xf+2;
/* melhor decisão (só para o modo #dev e o robô) */
const propBoa=pr=>!pr.atr&&!promVazia(pr)&&!pr.empF&&pr.sal>=(S.g.ctr?S.g.ctr.sal*1.1:0)&&cl(pr.cl).f>=(temClube()?meu().f-3:0);
/* janela atual (ano e qual das duas): quem acabou de se transferir não recebe propostas na mesma janela */
const janId=()=>S.g.ano*10+(S.g.sem<10?1:2);
function mercadoSemana(){const G=S.g,P=S.p;G.props=G.props.filter(p=>p.exp>=G.abs);if(G.adp>0)G.adp--;
  const em=G.emp;let n=0;
  if(!temClube())n=1+poisson(.5);
  else if(!G.base&&janela()&&!G.empr&&G.trfJ!==janId())n=poisson((.22+(em?em.rede*.1:0)+P.fama/120+Math.max(0,P.xf-meu().f)*.05+(G.querSair?.5:0))*(em?1:.5));
  for(let i=0;i<n&&G.props.length<4;i++){const pr=propNova(!temClube());if(pr){G.props.push(pr);if(i===0)notic(3,`${cl(pr.cl).n} quer ${P.cam}`,`A proposta é de ${mi(pr.sal)} por mês.`)}}
  /* renovação */
  if(temClube()&&!G.base&&!G.empr&&G.ctr&&G.ctr.fim===G.ano&&!G.ren&&G.sem>=10&&G.sem<=30&&G.sem%5===0){
    if(P.xf>=meu().f-6&&P.ida<=35){G.ren={sal:Math.round(salMerc(P.xf,meu().div)*R(.95,1.15)/100)*100,anos:P.ida>=31?1:RI(2,4),ped:0};G.pop.push({k:'info',t:'Proposta de renovação',txt:`O ${meu().n} quer renovar o seu contrato, que termina no fim da temporada. A proposta está na aba Carreira.`})}
    else if(G.sem>=25){G.ren={no:1};G.pop.push({k:'info',t:'Sem renovação',txt:`A diretoria do ${meu().n} avisou o seu empresário: o clube não vai renovar. No fim da temporada você fica livre no mercado.`})}}
  /* empréstimo para ganhar minutos */
  if(temClube()&&!G.base&&janela()&&G.semJ>=6&&P.ida<=25&&!G.empr&&!G.pop.some(p=>p.id==='emprestimo')&&chance(.45)){const o=G.clubs.filter(c=>DORD.indexOf(c.div)>=DORD.indexOf(meu().div)&&c.id!==G.clube&&P.xf>=c.f-1&&P.xf<=c.f+10);if(o.length)G.pop.push({k:'ev',id:'emprestimo',d:{cl:pick(o).id},inv:{},ch:null})}
  /* empresários procuram o garoto */
  if(!G.emp&&!G.empCand&&P.ida>=17&&(G.sem%6===2||!temClube())){G.empCand=[empNovo(),empNovo(),empNovo()];G.pop.push({k:'info',t:'Empresários na porta',txt:'Três empresários querem cuidar da sua carreira. Veja na aba Carreira: peça referências antes de assinar.'})}}
function propInv(id,k){const G=S.g,pr=G.props.find(p=>p.id===id);if(!pr||pr.inv[k]||G.h<1)return;G.h--;const c=cl(pr.cl),P=S.p,em=G.emp;let t='';
  if(k==='ex')t=pr.atr?`Um ex-jogador do ${c.n} conta, em off: "Lá o salário atrasa. Teve mês de três semanas de espera."`:`Um ex-jogador do ${c.n} garante: "Salário em dia, estrutura boa. Pode ir tranquilo."`;
  else if(k==='el')t=promVazia(pr)?`O melhor da sua posição lá tem força ${pr.conc}, e você tem ${ovr()}. A promessa de titularidade é difícil de cumprir.`:`O melhor da sua posição lá tem força ${pr.conc}, e você tem ${ovr()}. ${pr.conc<=P.xf?'Você chegaria para jogar.':'Vai ter briga, mas dá.'}`;
  else if(k==='emp'){if(!em)return;t=em.eti===2?`${em.n}: "${pr.atr?'Cuidado: esse clube atrasa salário. ':''}${promVazia(pr)?'E a vaga de titular é conversa: tem gente melhor lá. ':''}${!pr.atr&&!promVazia(pr)?'Negócio limpo, pode confiar.':'Eu pensaria duas vezes.'}"`:em.eti===1?`${em.n}: "${pr.atr?'Ouvi dizer que lá atrasa salário.':'Clube sério, até onde sei.'} Sobre a posição, não sei te dizer."`:`${em.n}: "É a proposta da sua vida. Assina logo antes que eles desistam."`}
  pr.inv[k]=t}
function propContra(id){const G=S.g,pr=G.props.find(p=>p.id===id);if(!pr||pr.cp)return;pr.cp=1;const c=cl(pr.cl),pc=clamp(.55+(S.p.xf-c.f)*.05+(G.emp?G.emp.rede*.03:0),.15,.9);
  if(chance(pc)){pr.sal=Math.round(pr.sal*1.15/100)*100;pr.luv=Math.round(pr.luv*1.1/1e3)*1e3;pr.cpR=`O ${c.n} aceitou: salário de ${mi(pr.sal)}.`}
  else if(chance(.5)){G.props=G.props.filter(p=>p.id!==id);toast(`O ${c.n} não gostou da contraproposta e retirou a oferta.`)}else pr.cpR=`O ${c.n} manteve a oferta original.`}
function propRecusa(id){const G=S.g;const pr=G.props.find(p=>p.id===id);G.props=G.props.filter(p=>p.id!==id);if(pr)decisao(`Recusou a proposta do ${cl(pr.cl).n}`)}
function propAceita(id){const G=S.g,pr=G.props.find(p=>p.id===id);if(!pr)return;transferir(pr)}
function transferir(pr){const G=S.g,P=S.p,old=temClube()?meu():null,c=cl(pr.cl),em=G.emp;G.trfJ=janId();G.props=[];
  const d=decisao(`Assinou com o ${c.n} (${mi(pr.sal)} por mês, ${PAPEL[pr.papel]})`);
  if(old){const ps=passAt();ps.fim=G.ano;G.pop.push({k:'adeusCl',ps:Object.assign({},ps),tor:Math.round(P.tor),pr:pr.fee});
    if(rivaisDe(old.id).includes(c.id)){bump('fama',2);notic(9,`Traição? ${P.cam} troca o ${old.n} pelo rival ${c.n}`,'A torcida antiga promete vaias no clássico.')}
    else notic(7,`${P.cam} deixa o ${old.n} e acerta com o ${c.n}`,pr.fee?`Negócio de ${mi(pr.fee)}.`:'Saída sem custo.')}
  else notic(6,`${P.cam} acerta com o ${c.n}`,`Contrato até ${G.ano+pr.anos-(G.sem<=21?1:0)}.`);
  const com=Math.round(pr.luv*comEmp());P.din+=pr.luv-com;
  if(pr.empF&&em)fut(RI(5,12),'empDesvio',{v:Math.round(pr.luv*R(.25,.45)/1e3)*1e3,cl:c.n,n:em.n});
  G.clube=c.id;G.base=0;G.empr=null;G.ctr={cl:c.id,sal:pr.sal,fim:G.ano+pr.anos-(G.sem<=21?1:0),multa:Math.round(valM()*(c.ext?4:2.5)/1e4)*1e4,papel:pr.papel,atr:pr.atr,ini:G.ano,luv:pr.luv};
  G.ctrH.push({cl:c.n,ano:G.ano,sal:pr.sal,fim:G.ctr.fim,tp:pr.fee?'Transferência':'Contrato'});
  timeNovo(c,pr.conc);
  if(c.ext){conq('exterior');if(c.div==='ING')conq('ing');G.adp=P.ing>=60?0:Math.round(10*(1-P.ing/100));if(G.adp)G.pop.push({k:'info',t:'Adaptação',txt:`Língua nova, frio, comida diferente. Sem ${P.ing>=30?'um inglês firme':'falar a língua'}, as primeiras semanas vão ser difíceis: o técnico demora a confiar. O estudo na agenda ajuda.`})}
  G.props=[];G.ren=null;G.pun=0;G.semJ=0;P.amar=0;passNova(c.id);
  if(promVazia(pr))fut(8,'promVazia',{cl:c.n})}
function timeNovo(c,conc){const G=S.g,P=S.p;G.time=genTime(c.id);if(conc){const r=G.time.filter(t=>t.pos===P.pos).sort((a,b)=>b.o-a.o)[0];if(r)r.o=conc}
  G.tec=tecNovo();P.tec=50;P.tor=clamp(38+P.fama/4,0,80);P.ves=50;G.cap=0;P.num=P.xf>=c.f+2?POS[P.pos].num:RI(13,39)}
/* empréstimo até o fim da temporada */
function emprestar(id){const G=S.g,P=S.p,c=cl(id);G.empr={orig:G.clube,ctr:G.ctr};passAt().fim=G.ano;G.clube=id;G.ctr={cl:id,sal:G.ctr.sal,fim:G.ano,multa:0,papel:'tit',atr:atrasa(c),ini:G.ano,emp:1};timeNovo(c,0);G.semJ=0;passNova(id,1);notic(5,`${P.cam} é emprestado ao ${c.n}`,'Até o fim da temporada, para ganhar minutos.')}

/* ---------- renovação ---------- */
function renAceita(){const G=S.g,R0=G.ren;if(!R0||R0.no)return;G.ctr.sal=R0.sal;G.ctr.fim=G.ano+R0.anos;G.ctr.multa=Math.round(valM()*2.5/1e4)*1e4;G.ren={ok:1};bump('tor',4);bump('tec',3);
  G.ctrH.push({cl:meu().n,ano:G.ano,sal:R0.sal,fim:G.ctr.fim,tp:'Renovação'});decisao(`Renovou com o ${meu().n} até ${G.ctr.fim}`);notic(5,`${S.p.cam} renova com o ${meu().n}`,`Novo contrato até ${G.ctr.fim}.`)}
function renPede(){const G=S.g,R0=G.ren,P=S.p;if(!R0||R0.ped||R0.no)return;R0.ped=1;const pc=clamp(.5+(P.xf-meu().f)*.06+(P.tec-50)*.01,.1,.9);
  if(chance(pc)){R0.sal=Math.round(R0.sal*1.2/100)*100;R0.r='A diretoria aceitou o aumento.'}else if(chance(.4)){G.ren={no:1};bump('tor',-3);toast('A diretoria se irritou e retirou a proposta de renovação.')}else R0.r='A diretoria disse que é o máximo que pode pagar.'}
function renRecusa(){const G=S.g;G.ren={rec:1};decisao('Recusou a renovação: sai livre no fim do contrato');bump('tor',-5)}

/* ---------- empresário ---------- */
function empNovo(){const rede=RI(1,5);return {id:'e'+RI(1e5,9e5),n:nomeP(),com:RI(5,14),rede,ext:chance(.3+rede*.08),eti:chance(rede>=4?.4:.25)?0:chance(.5)?1:2,ref:0}}
const ETI=['Ex-clientes contam que ele some com parte das luvas e empurra o jogador para o negócio que paga mais a ele.','Correto, mas some quando a carreira do cliente esfria.','Ex-clientes falam bem: honesto, conta tudo e briga pelo jogador.'];
function empRef(id){const G=S.g,e=(G.empCand||[]).find(x=>x.id===id);if(!e||e.ref||G.h<1)return;G.h--;e.ref=1}
function empContrata(id){const G=S.g,e=(G.empCand||[]).find(x=>x.id===id);if(!e)return;G.emp=e;G.empCand=null;decisao(`Contratou o empresário ${e.n} (${e.com}% de comissão)`);if(e.eti===0)fut(RI(10,22),'empRumor',{n:e.n})}
const multaEmp=()=>Math.max(1e4,Math.round((S.g.ctr?S.g.ctr.sal:0)/1e3)*1e3);
function empDemite(){const G=S.g;if(!G.emp)return;const m=multaEmp();S.p.din-=m;decisao(`Demitiu o empresário ${G.emp.n} (multa de ${mi(m)})`);G.emp=null;G.empCand=[empNovo(),empNovo(),empNovo()]}
