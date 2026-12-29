'use strict';
/* DIRETORIA · dados: pautas (o equivalente aos casos do Suits).
   Cada pauta: nome, quem, prazo (semanas), cond(G), make(c) (sorteia c.v e o fato escondido c.hid),
   intro(c), inv (perguntas: revelam fatos e custam horas), ops(c), q(c,k) (qualidade 0–1 dada a verdade),
   run(c,k) (efeitos e consequências futuras via fut()), why(c) (explicação) e m (Manual do Dirigente).
   Consequências futuras ficam em FUT (o save guarda só a chave e os dados). */
const sc=()=>Math.max(.05,patB()*(.6+.2*porMeu())/5e5);
const r5=x=>x>=1e6?Math.round(x/1e5)*1e5:Math.max(1e4,Math.round(x/1e4)*1e4);
const aperto=()=>S.g.cx<folhaM()*1.2;
/* jogo em casa da pauta do ingresso: o primeiro clássico das próximas 10 semanas; sem clássico, o próximo jogo.
   Começa na semana seguinte, porque a decisão pode ficar para lá. */
function ingJogo(){const G=S.g,F=G.fix[meu().div]||[];let p=null;for(let s=G.sem+1;s<=Math.min(F.length,G.sem+10);s++){const m=(F[s-1]||[]).find(x=>x[0]===G.clube);if(!m)continue;
  if(classico(m[1]))return {riv:m[1],s,cla:1};if(!p)p={riv:m[1],s,cla:0}}return p}
/* 1.26.1: pauta aberta em save antigo, com adversário sorteado, passa a valer para um jogo do calendário */
function ingFix(){const G=S.g;G.pautas.forEach(c=>{if(c.k!=='ingresso'||c.res||c.v.cla!=null)return;const j=ingJogo();if(!j)return;if(!j.cla)c.v.b=Math.round(c.v.b/1.5);Object.assign(c.v,j);
  G.pz.forEach(z=>{if(z.tp==='pauta'&&z.ref===c.id)z.lbl='Decidir: '+nomePt(c)})})}
const nomePt=c=>PAUTA[c.k].nomeC?PAUTA[c.k].nomeC(c):PAUTA[c.k].nome;
const PAUTA={
/* c.v: riv (adversário) e s (semana do jogo) saem do calendário real; cla = é clássico (rivaisDe). Fora da posse, só aparece com clássico em casa à vista */
ingresso:{nome:'Preço do ingresso do clássico',nomeC:c=>c.v.cla===0?'Preço do ingresso':'Preço do ingresso do clássico',quem:'Marketing',prazo:1,cond:()=>{const j=ingJogo();return !!j&&!!j.cla},m:['elastic','recorrente'],
  make(c){const G=S.g,j=ingJogo()||{riv:rivais()[0],cla:0,s:G.sem+1};c.v.e=R(.5,1.3);Object.assign(c.v,j);c.v.b=Math.round(PUBB[porMeu()-1]*DIVS[meu().div].pub*(.5+G.ind.tor/100)*(j.cla?1.5:1))},
  pub:(c,p)=>Math.round(Math.min(capOf(),c.v.b*Math.pow(40/p,c.v.e))),
  intro:c=>`${c.v.cla===0?'O próximo jogo em casa é':'Vem aí, em casa, o clássico'} contra o <b>${esc(cl(c.v.riv).n)}</b>${c.v.s?`, na semana ${c.v.s}`:''}. O marketing quer saber o preço da arquibancada. O estádio tem ${capOf().toLocaleString('pt-BR')} lugares.`,
  inv:[{k:'mkt',q:'Pedir ao marketing uma estimativa de público para cada preço',quem:'Marketing',h:1,a:c=>[20,50,100].map(p=>`R$ ${p}: cerca de ${PAUTA.ingresso.pub(c,p).toLocaleString('pt-BR')} pessoas, renda de ${mi(p*PAUTA.ingresso.pub(c,p))}`).join('. ')+'.'},
       {k:'soc',q:'Ouvir o representante dos sócios',quem:'Conselho de sócios',h:1,a:c=>`"Presidente, ${c.v.cla===0?'jogo em casa':'clássico'} é dia de casa cheia. Ingresso caro, a gente vê pela TV e reclama na porta."`}],
  ops:c=>[{k:'p20',t:'R$ 20, preço popular',d:'Torcida +4'},{k:'p50',t:'R$ 50',d:'Sem efeito na torcida'},{k:'p100',t:'R$ 100',d:'Torcida −4'}],
  val(c,k){const p=+k.slice(1),t={20:4,50:0,100:-4}[p];return p*this.pub(c,p)+t*1.2e5*sc()},
  q(c,k){const v=['p20','p50','p100'].map(x=>this.val(c,x)),b=Math.max(...v);return Math.round(clamp(this.val(c,k)/b,0,1)*100)/100},
  run(c,k){const p=+k.slice(1),pub=this.pub(c,p);S.g.jogoEsp={p,pub,s:c.v.s,riv:c.v.riv};return {txt:`Ingresso a R$ ${p}. Expectativa: ${pub.toLocaleString('pt-BR')} pessoas e ${mi(p*pub)} de renda contra o ${cl(c.v.riv).n}${c.v.s?`, na semana ${c.v.s}`:''}.`,e:ef({tor:{20:4,50:0,100:-4}[p]})}},
  why(c){const best=['p20','p50','p100'].sort((a,b)=>this.val(c,b)-this.val(c,a))[0];return `Com a demanda deste jogo, o melhor equilíbrio entre renda e torcida era <b>R$ ${best.slice(1)}</b>. Receita é preço × público: ${[20,50,100].map(p=>`R$ ${p} → ${mi(p*this.pub(c,p))}`).join(', ')}.`},
  perder:()=>({txt:'Ninguém decidiu, e o ingresso saiu pelo preço de sempre.'})},

aposta:{nome:'Patrocínio de casa de apostas',quem:'Diretoria comercial',prazo:2,m:['compliance','garantia'],
  make(c){c.v.emp=pick(EMPRESAS);c.v.V=r5(R(6,10)*1e5*sc());c.v.M=r5(c.v.V*R(1.15,1.4));c.hid.irreg=chance(.35);c.hid.calote=!c.hid.irreg&&chance(.4)},
  intro:c=>`A <b>${esc(c.v.emp)}</b> quer a marca na camisa: <b>${mi(c.v.V)} por mês</b> durante duas temporadas. O diretor comercial está empolgado: "É dinheiro que não volta, ${PRES().toLowerCase()}."`,
  inv:[{k:'jur',q:'Pedir ao jurídico que confira se a empresa está autorizada a operar no Brasil',quem:'Jurídico',h:2,a:c=>c.hid.irreg?'"Não aparece na lista de empresas autorizadas pelo governo federal. Se for proibida de operar, o contrato cai e a marca fica na nossa camisa."':'"Está autorizada e com a documentação em ordem."'},
       {k:'ref',q:'Ligar para o presidente de um clube que ela já patrocinou',quem:'Telefone',h:1,a:c=>c.hid.calote?'"Pagaram três meses e sumiram. Até hoje estou cobrando."':c.hid.irreg?'"Pagaram, mas a empresa mudou de nome duas vezes no meio do contrato."':'"Pagaram em dia. Sem reclamação."'},
       {k:'mkt',q:'Pedir ao comercial uma comparação com o mercado',quem:'Comercial',h:1,a:c=>`"Clubes do nosso tamanho recebem perto de ${mi(c.v.M)} por mês por esse espaço."`}],
  ops:c=>[{k:'ass',t:'Assinar como está',d:mi(c.v.V)+'/mês'},{k:'con',t:'Contraproposta: valor de mercado e três meses adiantados como garantia',d:'Pode ser recusada'},{k:'rec',t:'Recusar',d:'Sem patrocínio'}],
  q(c,k){const h=c.hid;if(h.irreg)return {ass:0,con:.3,rec:1}[k];if(h.calote)return {ass:0,con:1,rec:.9}[k];return {ass:.6,con:1,rec:.2}[k]},
  run(c,k){const G=S.g,h=c.hid;
    if(k==='rec')return {txt:'Você agradeceu e recusou.'};
    if(k==='con'&&h.calote)return {txt:`A ${c.v.emp} não aceitou adiantar nada e desistiu do negócio.`};
    const v=k==='con'?c.v.M:c.v.V,id='pt'+(G.nid++);G.pats.push({id,n:c.v.emp+' (camisa)',v,fim:G.abs+36});let e='';
    if(k==='con'){G.cx+=3*v;G.st.rec+=3*v;e='+'+mi(3*v)+' adiantados'}
    if(h.irreg)fut(RI(4,7),'apostaIrreg',{id,n:c.v.emp});if(h.calote)fut(RI(8,12),'apostaCalote',{id,n:c.v.emp});
    return {txt:`Contrato assinado: ${mi(v)} por mês.`,e:e||('+'+mi(v)+'/mês')}},
  why(c){const h=c.hid;return h.irreg?'A empresa não estava autorizada a operar. Bastava perguntar ao jurídico: recusar era o certo, e nenhum adiantamento compensa a marca de uma empresa ilegal na camisa.':h.calote?'A empresa tinha histórico de calote. Uma ligação revelava isso; exigir garantia (ou recusar) protegia o clube: quem não pretende pagar não aceita adiantar.':'A empresa era séria e pagava abaixo do mercado. A contraproposta com garantia rendia mais, e ela aceitaria.'},
  perder:()=>({txt:'A empresa fechou com outro clube.'})},

venda:{nome:'Proposta pela joia da base',quem:'Diretoria de futebol',prazo:2,cond:G=>G.ele.some(j=>j.base),m:['direitos','recorrente'],
  make(c){const j=S.g.ele.filter(x=>x.base).sort((a,b)=>b.ovr-a.ovr)[0];c.v.j=j.id;c.v.n=j.n;c.v.ida=j.ida;c.v.O=r5(Math.max(valOf(j.ovr,j.ida)*R(1.1,1.6),3e6*sc()));c.v.comp=pick(ESTRANG);c.hid.pct=pick([1,.8,.7,.6]);c.hid.leilao=chance(.4)},
  intro:c=>`O <b>${esc(c.v.comp)}</b> oferece <b>${mi(c.v.O)}</b> por ${esc(c.v.n)}, ${c.v.ida} anos, revelado no clube. A torcida já canta o nome dele.`,
  inv:[{k:'jur',q:'Perguntar ao jurídico quanto dos direitos econômicos é do clube',quem:'Jurídico',h:1,a:c=>c.hid.pct===1?'"100% nossos."':`"O clube tem ${c.hid.pct*100}%. Os outros ${Math.round((1-c.hid.pct)*100)}% foram cedidos a um investidor na gestão passada. Da proposta, entram ${mi(c.v.O*c.hid.pct)}."`},
       {k:'emp',q:'Sondar o empresário do jogador',quem:'Empresário',h:1,a:c=>c.hid.leilao?'"Tem outro clube europeu de olho. Se segurar uma semana, a proposta sobe."':'"Só existe essa proposta. Os outros esperam ele jogar mais um ano."'},
       {k:'fin',q:'Pedir ao financeiro o efeito no caixa',quem:'Financeiro',h:1,a:c=>aperto()?'"Hoje o caixa não cobre a próxima folha. Venda é dinheiro não recorrente, mas apagaria o incêndio."':'"O caixa aguenta sem a venda. Dá para escolher com calma."'}],
  ops:c=>[{k:'ven',t:'Vender agora',d:'Torcida −3'},{k:'ped',t:'Segurar e pedir 30% a mais',d:'O comprador pode desistir'},{k:'ren',t:'Recusar e renovar com aumento',d:'Salário dobra, torcida +4'}],
  q(c,k){if(c.hid.leilao)return {ven:.6,ped:1,ren:.5}[k];return aperto()?{ven:1,ped:.4,ren:.3}[k]:{ven:.7,ped:.4,ren:1}[k]},
  run(c,k){const G=S.g,j=G.ele.find(x=>x.id===c.v.j);if(!j)return {txt:'O jogador já não estava no clube.'};const pc=c.hid.pct;
    if(k==='ven'){vender(j.id,c.v.O*pc,null);return {txt:`${j.n} vendido. Entraram ${mi(c.v.O*pc)}${pc<1?` (${pc*100}% de ${mi(c.v.O)})`:''}.`}}
    if(k==='ped'){if(c.hid.leilao){const v=c.v.O*1.3*pc;vender(j.id,v,null);return {txt:`Outro clube entrou na disputa e a proposta subiu. Entraram ${mi(v)}.`}}
      if(chance(.5)){vender(j.id,c.v.O*pc,null);return {txt:`O comprador não subiu, mas manteve a oferta. Entraram ${mi(c.v.O*pc)}.`}}return {txt:`O ${c.v.comp} desistiu e foi atrás de outro jogador.`}}
    j.sal=Math.max(6e4,j.sal*2);j.fim=G.ano+3;return {txt:`${j.n} renovou por três temporadas.`,e:ef({tor:4,ves:2})}},
  why(c){return `${c.hid.pct<1?`O clube só tinha ${c.hid.pct*100}% dos direitos econômicos: a proposta valia ${mi(c.v.O*c.hid.pct)} de verdade. `:''}${c.hid.leilao?'Havia outro interessado: segurar e pedir mais era a jogada.':'Não havia outro interessado; '+(aperto()?'com o caixa apertado, vender resolvia a folha.':'com o caixa em ordem, renovar valorizava o jogador.')}`},
  perder:c=>({txt:`O ${c.v.comp} cansou de esperar e retirou a proposta.`})},

veterano:{nome:'O ídolo quer voltar',quem:'Diretoria de futebol',prazo:2,cond:G=>janela(),m:['folha','compliance'],
  make(c){const G=S.g;c.v.n=nomeP();c.v.ovr=Math.min(86,Math.round(forca()+RI(6,10)));c.v.ida=RI(32,34);c.v.S=Math.round(salOf(c.v.ovr)*1.4/1000)*1000;c.v.L=r5(c.v.S*RI(3,5));c.hid.les=chance(.45)},
  intro:c=>`${esc(c.v.n)}, ${c.v.ida} anos, ídolo da última conquista, quer voltar do exterior. Pede <b>${mi(c.v.S)} por mês</b> e <b>${mi(c.v.L)} de luvas</b>. O técnico pediu, a torcida pede mais ainda.`,
  inv:[{k:'dm',q:'Pedir exames ao departamento médico',quem:'Departamento médico',h:2,a:c=>c.hid.les?'"Lesão crônica no joelho. Joga, no máximo, metade das partidas."':'"Exames limpos para a idade. Está inteiro."'},
       {k:'fin',q:'Pedir ao financeiro o impacto na folha',quem:'Financeiro',h:1,a:c=>`"A folha vai de ${mi(folhaM())} para ${mi(folhaM()+c.v.S)} por mês: ${Math.round((folhaM()+c.v.S)/recM()*100)}% da receita recorrente."`}],
  ops:c=>[{k:'con',t:'Contratar como ele pediu',d:'Luvas de '+mi(c.v.L),dis:c=>S.g.cx<c.v.L},{k:'pro',t:'Oferecer salário menor e bônus por jogo',d:'Ele pode recusar'},{k:'des',t:'Desistir',d:'Torcida −2'}],
  q(c,k){if(c.hid.les)return {con:0,pro:1,des:.8}[k];return {con:S.g.cx>c.v.L+folhaM()?1:.5,pro:.8,des:.4}[k]},
  run(c,k){const G=S.g;const add=sal=>{G.ele.push({id:'j'+(G.nid++),n:c.v.n,pos:'ATA',ida:c.v.ida,ovr:c.v.ovr,sal,fim:G.ano+1,base:false,les:c.hid.les,cron:c.hid.les,venda:false})};
    if(k==='des')return {txt:'Você agradeceu. Ele assinou com um rival.',e:ef({tor:-2})};
    if(k==='con'){G.cx-=c.v.L;G.st.desp+=c.v.L;add(c.v.S);return {txt:`${c.v.n} está de volta!`,e:ef({tor:6,ves:2})+' · −'+mi(c.v.L)}}
    if(chance(c.hid.les?.85:.5)){add(Math.round(c.v.S*.6/1000)*1000);return {txt:`Ele aceitou ${mi(c.v.S*.6)} por mês e bônus por jogo, sem luvas.`,e:ef({tor:4})}}
    return {txt:'Ele achou pouco e assinou com um rival.',e:ef({tor:-2})}},
  why:c=>c.hid.les?'O joelho dele não aguentava uma temporada inteira. Contrato por produtividade transferia o risco para quem conhecia a própria lesão.':'Ele estava inteiro: se o caixa aguentasse as luvas, contratar valia a pena. A proposta por produtividade era um meio-termo seguro.',
  perder:()=>({txt:'Ele cansou de esperar e assinou com um rival.',e:''})},

emprest:{nome:'Dinheiro para a folha',quem:'Financeiro',prazo:2,cond:G=>aperto(),m:['cet','antecip','juros'],
  make(c){const G=S.g,tv=tvM();c.v.P=r5(folhaM()*1.5);c.v.j=Math.round(R(.022,.034)*1000)/1000;c.v.d=Math.round(R(.1,.24)*100)/100;c.v.tv=tv;
    const pv=r=>[1,2,3,4].reduce((s,k)=>s+tv/Math.pow(1+r,k),0),alvo=tv*4*(1-c.v.d);let lo=0,hi=1;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(pv(m)>alvo)lo=m;else hi=m}c.v.ja=(lo+hi)/2},
  intro:c=>`A folha está chegando e o caixa não cobre. Duas portas: o <b>Banco Meridional</b> empresta ${mi(c.v.P)} a ${f1(c.v.j*100)}% ao mês em 12 parcelas; ou a emissora <b>antecipa quatro meses de cota de TV</b> (${mi(c.v.tv*4)}) com desconto de ${Math.round(c.v.d*100)}%.`,
  inv:[{k:'fin',q:'Pedir ao financeiro a taxa mensal equivalente de cada opção',quem:'Financeiro',h:2,a:c=>`"Banco: ${f1(c.v.j*100)}% ao mês, custo total de ${mi(parcela(c.v.P,c.v.j,12)*12-c.v.P)}. Antecipação: equivale a ${f1(c.v.ja*100)}% ao mês, custo de ${mi(c.v.tv*4*c.v.d)}, e quatro meses sem TV."`},
       {k:'flx',q:'Projetar o caixa dos próximos meses',quem:'Financeiro',h:1,a:c=>`"Sem a TV por quatro meses, a receita recorrente cai de ${mi(recM())} para ${mi(recM()-c.v.tv)} por mês. Com o banco, a parcela é de ${mi(parcela(c.v.P,c.v.j,12))}."`}],
  ops:c=>[{k:'ban',t:'Empréstimo no banco',d:mi(c.v.P)+' em 12x'},{k:'ant',t:'Antecipar a cota de TV',d:'+'+mi(c.v.tv*4*(1-c.v.d))+' agora'},{k:'seg',t:'Segurar os fornecedores e pagar o que der',d:'Crédito −8'}].filter(o=>o.k!=='ban'||!semBanco()),
  q(c,k){if(k==='seg')return .2;if(semBanco())return k==='ant'?1:.2;const b=c.v.j<=c.v.ja?'ban':'ant';return k===b?1:Math.abs(c.v.j-c.v.ja)<.004?.8:.4},
  run(c,k){const G=S.g;if(k==='seg')return {txt:'Os fornecedores ficaram sem receber. A notícia corre.',e:ef({cre:-8,con:-2})};
    if(k==='ban'){addDiv('Empréstimo da folha',c.v.P,c.v.j,parcela(c.v.P,c.v.j,12),'emp');G.cx+=c.v.P;return {txt:`Entraram ${mi(c.v.P)}. Parcela de ${mi(parcela(c.v.P,c.v.j,12))} a partir do próximo mês.`}}
    const v=c.v.tv*4*(1-c.v.d);G.cx+=v;G.antecip+=4;return {txt:`Entraram ${mi(v)}. As próximas quatro cotas de TV já estão gastas.`}},
  why:c=>semBanco()?`No desafio Sem banco, a antecipação era a única entrada de dinheiro. Ela custa o equivalente a ${f1(c.v.ja*100)}% ao mês e deixa quatro meses sem TV; segurar fornecedores parece grátis, mas custa crédito, que encarece tudo depois.`:`Comparando na mesma régua: banco a ${f1(c.v.j*100)}% ao mês contra antecipação equivalente a ${f1(c.v.ja*100)}% ao mês. A mais barata era <b>${c.v.j<=c.v.ja?'o banco':'a antecipação'}</b>. Segurar fornecedores parece grátis, mas custa crédito, que encarece tudo depois.`,
  perder:()=>({txt:'Sem decisão, nenhuma das ofertas ficou de pé.'})},

trabalhista:{nome:'Ex-jogador cobra na Justiça',quem:'Jurídico',prazo:3,m:['trab','valoresp'],
  make(c){c.v.n=nomeP();c.v.P=r5(RI(10,30)*1e5*sc());c.hid.forte=chance(.65)},
  intro:c=>`${esc(c.v.n)}, que jogou aqui na gestão passada, cobra <b>${mi(c.v.P)}</b> de salários e direitos atrasados. O advogado dele propõe conversar.`,
  inv:[{k:'jur',q:'Pedir parecer ao jurídico',quem:'Jurídico',h:2,a:c=>c.hid.forte?`"A chance de perdermos é alta. Uma condenação, com correção, pode passar de ${mi(c.v.P*1.4)}."`:'"Temos recibos assinados de quase tudo. A chance de ganharmos é boa."'},
       {k:'rh',q:'Conferir os recibos da época no RH',quem:'RH',h:1,a:c=>c.hid.forte?'"Faltam recibos de cinco meses. A gestão passada pagava parte por fora."':'"Está tudo assinado, mês a mês."'}],
  ops:c=>[{k:'aco',t:'Propor acordo: 60% em 10 parcelas sem juros',d:mi(c.v.P*.6)},{k:'lit',t:'Defender o clube na Justiça',d:'Decisão em alguns meses'},{k:'ign',t:'Deixar para lá',d:'Sem custo agora'}],
  q(c,k){return c.hid.forte?{aco:1,lit:.2,ign:0}[k]:{aco:.5,lit:1,ign:0}[k]},
  run(c,k){if(k==='aco'){addDiv('Acordo · '+c.v.n,r5(c.v.P*.6),0,r5(c.v.P*.06),'trab');return {txt:'Acordo fechado. Dez parcelas, sem surpresas.',e:ef({con:1})}}
    if(k==='lit'){fut(RI(10,16),'trabSent',{f:c.hid.forte,P:c.v.P*1.4,n:c.v.n});return {txt:'O jurídico apresentou a defesa. Agora é esperar.'}}
    fut(RI(6,10),'trabSent',{f:true,P:c.v.P*1.6,n:c.v.n,rev:1});return {txt:'O processo seguiu sem defesa do clube.'}},
  why:c=>c.hid.forte?`Os documentos eram fracos: o valor esperado da condenação passava de ${mi(c.v.P)}. Um acordo de ${mi(c.v.P*.6)} parcelado era barato.`:'Os recibos estavam em ordem: defender o clube era o certo, e o acordo pagaria por algo que o clube não devia.',
  perder:c=>{fut(RI(6,10),'trabSent',{f:true,P:c.v.P*1.6,n:c.v.n,rev:1});return {txt:'O prazo passou e o clube ficou sem defesa.'}}},

tecnico:{nome:'Técnico na corda bamba',quem:'Diretoria de futebol',prazo:1,cond:G=>G.res.length>=4&&G.res.slice(0,4).every(r=>r!=='v'),m:['multa','gov'],
  make(c){c.v.M=r5(S.g.tec.sal*RI(4,8));c.v.n=nomeP();c.hid.vest=chance(.5)},
  intro:c=>`Quatro jogos sem vencer. A torcida pede a cabeça de <b>${esc(S.g.tec.n)}</b>. A multa rescisória é de <b>${mi(c.v.M)}</b>. Há um técnico experiente livre no mercado, ${esc(c.v.n)}, que pediria o dobro do salário.`,
  inv:[{k:'cap',q:'Conversar com o capitão',quem:'Capitão',h:1,a:c=>c.hid.vest?'"O grupo fecha com ele. O problema é o departamento médico cheio."':'"Sinceramente? Ele perdeu o grupo. Ninguém escuta mais."'},
       {k:'dir',q:'Ouvir o diretor de futebol',quem:'Diretor de futebol',h:1,a:c=>c.hid.vest?'"Quatro titulares machucados. Quando voltarem, o time volta."':'"Os treinos estão sem intensidade. Tem jogador rindo das broncas."'}],
  ops:c=>[{k:'man',t:'Manter o técnico e dar respaldo público',d:'Sem custo'},{k:'int',t:'Demitir e efetivar o técnico do sub-20',d:'Multa de '+mi(c.v.M),dis:c=>S.g.cx<c.v.M},{k:'med',t:`Demitir e contratar ${c.v.n}`,d:'Multa + salário dobrado',dis:c=>S.g.cx<c.v.M}],
  q(c,k){if(c.hid.vest)return {man:1,int:.2,med:.3}[k];return {man:.1,int:aperto()?1:.7,med:S.g.cx>c.v.M+folhaM()*1.5?1:.5}[k]},
  run(c,k){const G=S.g;if(k==='man')return {txt:'Você bancou o técnico na coletiva.',e:c.hid.vest?ef({ves:6,tor:-2}):ef({ves:-8,tor:-3,tecq:-.5})};
    G.cx-=c.v.M;G.st.desp+=c.v.M;const old=G.tec.n;
    if(k==='int'){G.tec={n:nomeP(),q:1.6,sal:6e4,fim:G.ano+1};return {txt:`${old} foi demitido. O técnico do sub-20 assume.`,e:(c.hid.vest?ef({ves:-8}):ef({ves:6}))+' · −'+mi(c.v.M)}}
    G.tec={n:c.v.n,q:3.4,sal:Math.round(G.tec.sal*2.2/1000)*1000,fim:G.ano+1};return {txt:`${old} foi demitido. ${c.v.n} chega com moral.`,e:(c.hid.vest?ef({ves:-4,tor:4}):ef({ves:5,tor:5}))+' · −'+mi(c.v.M)}},
  why:c=>c.hid.vest?'O grupo estava com o técnico; o problema eram as lesões. Demitir custava a multa e o recomeço.':'O técnico tinha perdido o grupo. Trocar era necessário; a escolha entre interino e medalhão dependia do caixa.',
  perder:()=>({txt:'Sem decisão, o técnico seguiu, enfraquecido.',e:''})},

comissao:{nome:'Um reforço "com comissão"',quem:'Empresário',prazo:2,cond:G=>janela(),m:['conflito','gov'],
  make(c){c.v.emp=nomeP();c.v.n=nomeP();c.v.ida=RI(24,28);c.hid.bom=chance(.6);c.v.ovr=Math.round(forca()+(c.hid.bom?RI(3,6):RI(-6,-2)));c.v.F=r5(valOf(Math.round(forca()+4),c.v.ida)*1.1);c.v.C=r5(c.v.F*.1)||1e5;c.v.sal=salOf(Math.round(forca()+4))},
  intro:c=>`O empresário ${esc(c.v.emp)} oferece o meia ${esc(c.v.n)}, ${c.v.ida} anos: <b>${mi(c.v.F)}</b> de transferência. No fim do café, baixa a voz: "E tem <b>${mi(c.v.C)}</b> para o senhor${S.sx==='f'?'a':''}, por fora. Todo mundo faz."`,
  inv:[{k:'dir',q:'Pedir ao diretor de futebol para analisar os jogos completos',quem:'Diretor de futebol',h:2,a:c=>c.hid.bom?'"É bom jogador, de verdade. Melhoraria o time."':'"Os melhores momentos enganam. Nos jogos inteiros, ele some."'},
       {k:'jur',q:'Mandar a minuta do contrato para o jurídico',quem:'Jurídico',h:1,a:c=>`"A sua comissão de ${mi(c.v.C)} não aparece em lugar nenhum. O clube pagaria por dentro o que vai para o seu bolso por fora."`}],
  ops:c=>[{k:'ace',t:'Aceitar a comissão e contratar',d:'Ninguém vai saber?',dis:c=>S.g.cx<c.v.F},{k:'neg',t:'Recusar a comissão e negociar só o jogador',d:mi(c.v.F),dis:c=>S.g.cx<c.v.F},{k:'den',t:'Recusar e levar o caso ao Conselho de Ética',d:'Sem reforço'}],
  q(c,k){return {ace:0,neg:c.hid.bom?.7:.4,den:1}[k]},
  run(c,k){const G=S.g;const add=()=>{G.cx-=c.v.F;G.st.desp+=c.v.F;G.ele.push({id:'j'+(G.nid++),n:c.v.n,pos:'MEI',ida:c.v.ida,ovr:c.v.ovr,sal:c.v.sal,fim:G.ano+2,base:false,les:false,venda:false})};
    if(k==='den'){conq('etica');return {txt:'O Conselho de Ética abriu apuração sobre o empresário. Os conselheiros comentam a sua postura nos corredores.',e:ef({con:6,cre:3})}}
    add();if(k==='ace'){G.propina=1;fut(RI(8,20),'escandalo',{n:c.v.emp,C:c.v.C});return {txt:`${c.v.n} contratado. O envelope chegou na sexta.`}}
    return {txt:`${c.v.n} contratado pelo preço de tabela. O empresário saiu contrariado.`}},
  why:c=>`Comissão por fora é dinheiro do clube indo para o bolso do dirigente: quebra o dever de lealdade e, neste jogo, é causa de afastamento. ${c.hid.bom?'O jogador era bom, mas a forma importa.':'E o jogador era pior do que o vídeo mostrava.'} Levar ao Conselho protegia o clube e você.`,
  perder:()=>({txt:'O empresário levou o jogador para outro clube.'})},

organizada:{nome:'Pedido da torcida organizada',quem:'Torcida organizada',prazo:1,m:['gov','elastic'],
  make(c){c.v.C=r5(1.5e5*sc());c.hid.viol=chance(.4)},
  intro:c=>`Os líderes da organizada querem <b>2.000 ingressos de graça</b> e ônibus para o próximo jogo fora (custo de ${mi(c.v.C)}). "Senão, protesto no CT."`,
  inv:[{k:'seg',q:'Consultar a segurança do estádio',quem:'Segurança',h:1,a:c=>c.hid.viol?'"Esse grupo se envolveu em briga nos dois últimos clássicos. Ingresso sem cadastro é risco."':'"Este ano o grupo está tranquilo."'},
       {k:'soc',q:'Ouvir o conselho de sócios',quem:'Sócios',h:1,a:()=>'"O sócio paga ingresso. Se a organizada ganha de graça, por que eu pago?"'}],
  ops:c=>[{k:'ced',t:'Ceder ingressos e ônibus',d:'−'+mi(c.v.C)},{k:'neg',t:'Negar o pedido',d:'Risco de protesto'},{k:'cad',t:'Oferecer meia-entrada a quem fizer cadastro com foto',d:'Sem custo'}],
  q(c,k){return {ced:c.hid.viol?0:.4,neg:.5,cad:1}[k]},
  run(c,k){const G=S.g;if(k==='ced'){G.cx-=c.v.C;G.st.desp+=c.v.C;if(c.hid.viol)fut(2,'briga',{});return {txt:'Ingressos e ônibus liberados.',e:ef({tor:3,con:-3})+' · −'+mi(c.v.C)}}
    if(k==='neg'){if(chance(.5))fut(1,'protesto',{});return {txt:'Pedido negado.',e:ef({tor:-4})}}
    return {txt:'Cadastro aberto. Metade da organizada aderiu; a outra metade reclamou nas redes.',e:ef({tor:1,con:3,cre:1})}},
  why:c=>`Ingresso de graça sem identificação é custo e risco${c.hid.viol?' (este grupo tinha histórico de briga)':''}. O cadastro atende o torcedor, identifica quem vai ao estádio e não pesa no caixa.`,
  perder:()=>{if(chance(.5))fut(1,'protesto',{});return {txt:'Sem resposta, a organizada se sentiu ignorada.',e:ef({tor:-3})}}},

ct:{nome:'Reforma do CT e da base',quem:'Diretoria de futebol',prazo:3,cond:G=>G.baseLvl<3&&G.sem>=3,m:['fluxo','recorrente'],
  make(c){c.v.C=r5(RI(15,30)*1e5*sc())},
  intro:c=>`O alojamento da base tem goteira e o gramado do CT é um pasto. A reforma custa <b>${mi(c.v.C)}</b> à vista, ou 15% a mais em dez parcelas com a construtora. Base melhor revela jogadores melhores.`,
  inv:[{k:'fin',q:'Pedir ao financeiro o efeito no caixa',quem:'Financeiro',h:1,a:c=>`"Caixa de ${mi(S.g.cx)}, folha de ${mi(folhaM())}. ${S.g.cx>c.v.C+folhaM()*1.5?'À vista cabe com folga.':'À vista, a folha do mês fica descoberta.'}"`}],
  ops:c=>[{k:'vis',t:'Reformar à vista',d:'−'+mi(c.v.C),dis:c=>S.g.cx<c.v.C},{k:'par',t:'Reformar em 10 parcelas',d:mi(c.v.C*1.15)},{k:'adi',t:'Adiar',d:'Vestiário −2'}],
  q(c,k){const folga=S.g.cx>c.v.C+folhaM()*1.5;return {vis:folga?1:.2,par:folga?.7:1,adi:.5}[k]},
  run(c,k){const G=S.g;if(k==='adi')return {txt:'A reforma ficou para depois.',e:ef({ves:-2})};
    if(k==='vis'){G.cx-=c.v.C;G.st.desp+=c.v.C}else addDiv('Obra do CT',r5(c.v.C*1.15),0,r5(c.v.C*.115),'forn');G.baseLvl++;return {txt:'Obra contratada. Em alguns meses, a base terá estrutura de verdade.',e:ef({ves:4,tor:1})}},
  why:c=>`Investir na base é receita futura (vendas e jogadores baratos). A forma de pagar depende do fluxo de caixa: à vista só quando a folha continua coberta.`,
  perder:()=>({txt:'O orçamento venceu e a obra ficou para depois.'})},

greve:{nome:'Elenco ameaça não entrar em campo',quem:'Capitão',prazo:1,auto:1,m:['fluxo','folha'],
  make(c){const j=S.g.ele.filter(x=>!x.base).sort((a,b)=>b.sal-a.sal)[0];c.v.j=j&&j.id;c.v.n=j&&j.n;c.v.v=j?r5(valOf(j.ovr,j.ida)*.6):0},
  intro:c=>`Cinco semanas de salário atrasado. O capitão avisa: "Sem uma posição clara, o grupo não entra em campo no domingo."`,
  inv:[{k:'fin',q:'Pedir ao financeiro quando dá para pagar',quem:'Financeiro',h:1,a:()=>`"A próxima entrada de dinheiro é no início do mês. Hoje o caixa é de ${mi(S.g.cx)}."`}],
  ops:c=>[{k:'cro',t:'Reunião aberta e cronograma de pagamento por escrito',d:'Vestiário +8'},{k:'ame',t:'Ameaçar multar quem não jogar',d:'Vestiário −15'},{k:'ven',t:`Vender ${c.v.n||'o jogador mais caro'} às pressas para pagar`,d:mi(c.v.v),dis:c=>!c.v.j}],
  q(c,k){return {cro:1,ame:0,ven:.6}[k]},
  run(c,k){if(k==='cro')return {txt:'O grupo aceitou o cronograma. Agora é cumprir.',e:ef({ves:8,con:1})};if(k==='ame')return {txt:'O vestiário rachou de vez.',e:ef({ves:-15,con:-4,tor:-2})};
    vender(c.v.j,c.v.v,null);return {txt:`${c.v.n} vendido por ${mi(c.v.v)}, abaixo do valor.`,e:ef({ves:-2})}},
  why:()=>'Transparência e um cronograma realista seguram o grupo. Ameaça com salário atrasado não funciona; vender às pressas resolve, mas sai barato.',
  perder:()=>({txt:'Sem resposta, o time entrou em campo de braços cruzados.',e:''})}
};

/* consequências futuras: recebem os dados salvos e devolvem {t,txt,e} para o aviso */
const FUT={
  revenda(d){const G=S.g;d.t=(d.t||0)+1;if(d.t<3&&chance(.4)){fut(RI(20,40),'revenda',d);msg('Jurídico',`${d.n} ainda não foi revendido. A cláusula de revenda continua valendo.`);return null}
    const v=Math.round(valOf(Math.max(d.pot,60),d.ida+2)*R(.8,1.8)*REV_PCT/1e4)*1e4;G.cx+=v;G.st.rec+=v;G.st.vendas+=v;G.st.mov.push([G.abs,v]);return {t:'Revenda: dinheiro que volta',txt:`${d.n}, revelado pela nossa base, foi revendido. A cláusula de ${Math.round(REV_PCT*100)}% da revenda rende ${mi(v)} ao clube.`,e:'+'+mi(v)}},
  dirCom(d){const G=S.g;const e=ef({con:-8,tor:-4,cre:-3});return {t:'Comissão escondida num reforço',txt:`Uma reportagem mostra que, na compra de ${d.j}, ${mi(d.v)} do valor pago foram parar na conta de um empresário ligado a ${d.n}. O Conselho quer saber por que ninguém comparou o preço com o mercado nem pediu referências antes de contratar o diretor.`,e}},
  apostaIrreg(d){const G=S.g;G.pats=G.pats.filter(p=>p.id!==d.id);return {t:'Patrocinador proibido',txt:`A ${d.n} foi proibida de operar no Brasil. O contrato caiu, e a marca de uma empresa irregular estampou a nossa camisa por semanas.`,e:ef({con:-12,tor:-4,cre:-4})}},
  apostaCalote(d){const G=S.g,p=G.pats.find(x=>x.id===d.id);if(!p)return null;p.parado=1;return {t:'O patrocinador parou de pagar',txt:`A ${d.n} não depositou o mês. O comercial cobra; eles não atendem.`,e:ef({con:-4,cre:-2})}},
  trabSent(d){const G=S.g;if(!d.f){msg('Jurídico','Ganhamos a ação de '+d.n+'.');return {t:'Ação trabalhista',txt:`A Justiça deu razão ao clube na ação de ${d.n}.`,e:ef({con:3})}}
    const v=r5(d.P);addPz('Condenação · '+d.n,v,G.abs+4,'avulso');return {t:'Condenação',txt:`O clube foi condenado a pagar ${mi(v)} a ${d.n}${d.rev?', sem ter apresentado defesa':''}. O valor está na aba Prazos.`,e:ef({con:-4})}},
  escandalo(d){const G=S.g;if(!G.propina)return null;if(chance(.45)){G.propina=0;return null}
    return {t:'Escândalo',txt:`Um jornal publicou as mensagens do empresário ${d.n}: ${mi(d.C)} "por fora" para a presidência. O Conselho convocou reunião extraordinária.`,e:ef({con:-45,tor:-20,cre:-15})}},
  briga(){const G=S.g,v=r5(3e5*sc());addPz('Multa · briga de torcida',v,G.abs+3,'avulso');return {t:'Briga na arquibancada',txt:'Integrantes da organizada brigaram no jogo fora. O clube foi multado.',e:ef({con:-6,tor:-3})}},
  protesto(){return {t:'Protesto no CT',txt:'A organizada pichou o muro e cercou o ônibus do elenco.',e:ef({ves:-5,tor:-2})}}
};
