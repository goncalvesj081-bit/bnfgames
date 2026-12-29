/* DIRETORIA · dados: casos reais (modo "Caso real").
   dv = dívida total em milhões de reais: painel da Anresf (agência de fair play financeiro ligada à CBF), balanços de 31/12/2025,
        como divulgado pela imprensa em outubro de 2026 (Terra, Band, NETVASCO, Folha PE). A agência revisou o painel; vale o valor revisado
        quando a reportagem o trazia. Os marcados com a:1 vêm da primeira versão. Outros levantamentos usam outro critério
        (a Sports Value, por exemplo, dá R$ 2,29 bilhões ao Atlético-MG).
   rc = receita total de 2025 em milhões (Sports Value, publicada em maio de 2026). Sem rc: o jogo estima.
   Só a dívida e a receita são reais. Credores, juros, parcelas, elenco e pessoas são do jogo. */
const REAL={
  'Corinthians':{dv:2760,rc:971},'Atlético-MG':{dv:2660,rc:670},'São Paulo':{dv:2450,rc:1085},'Botafogo':{dv:2010,rc:1388},'Palmeiras':{dv:1580,rc:1696},
  'Cruzeiro':{dv:1360,rc:677},'Internacional':{dv:1270,rc:655},'Flamengo':{dv:1260,rc:2089},'Santos':{dv:1230,rc:679},'Vasco':{dv:1100,rc:570},
  'Fluminense':{dv:1040,rc:1022},'Grêmio':{dv:936,rc:737},'Red Bull Bragantino':{dv:772,rc:637},'Vitória':{dv:408},'Bahia':{dv:407,rc:562},
  'Athletico-PR':{dv:405,rc:436},'Coritiba':{dv:185},'Chapecoense':{dv:174},'Remo':{dv:37},'Mirassol':{dv:11},
  'Sport':{dv:422},'Náutico':{dv:292},'Fortaleza':{dv:291,rc:303},'Avaí':{dv:266,a:1},'Ponte Preta':{dv:235,a:1},'Ceará':{dv:217,a:1},'América-MG':{dv:182,a:1},
  'Novorizontino':{dv:167,a:1},'Vila Nova':{dv:155,a:1},'Goiás':{dv:114,a:1},'Botafogo-SP':{dv:89,a:1},'São Bernardo':{dv:77,a:1},'Athletic':{dv:72,a:1},
  'Londrina':{dv:44,a:1},'Atlético-GO':{dv:42,a:1},'Cuiabá':{dv:40,a:1},'Criciúma':{dv:37},'Juventude':{dv:29},'Operário-PR':{dv:4.2,a:1},'CRB':{dv:.9}};
const realOf=c=>c&&REAL[c.n]||null;
/* Escala da economia do clube (G.ek multiplica TV, patrocínio e o que deriva deles: folha, preços, obras).
   Com rc, a receita mensal na Série A fica perto de 75% da receita real dividida pelos 10 meses do jogo (o resto são vendas de jogadores).
   Nenhum clube começa devendo mais de REAL_TETO meses de receita, para o caso ser jogável. */
const REAL_TETO=80;
function realK(c){const X=realOf(c);if(!X)return 1;const p=c.por,tp=D=>D.tv*(.7+.15*p)+D.pat*(.6+.2*p),sc0=D=>SOCB[p-1]*D.soc*45,A=DIVS.A,D=DIVS[c.div];
  const bil=PUBB[p-1]*A.pub*.75*50*1.9,k1=X.rc?(X.rc*1e6*.75/10-sc0(A)-bil)/tp(A):1,k2=(X.dv*1e6/REAL_TETO-sc0(D))/tp(D);
  return Math.round(Math.max(1,k1,k2)*100)/100}
/* juros e parcelas de dívida longa: quanto maior a dívida perto da receita, menores as taxas (senão nenhum clube pagaria) */
const realTx=r=>Math.min(1,Math.pow(12/r,.9));
const realPct=r=>r>60?.9:r>25?.85:.6; /* meta do caso: parte da dívida herdada que pode restar no fim da 3ª temporada */
function realDividas(c,rec){const G=S.g,X=realOf(c),DV=X.dv*1e6,r=DV/rec,f=realTx(r),r5=x=>Math.round(x/1e4)*1e4;
  /* o saldo entra sem os juros do primeiro mês, que o inicioMes soma na posse: a tela abre com o valor real */
  [['Bancos e investidores',.4,.019,.03,'banco'],['Impostos parcelados',.25,.006,.03,'fisc'],['Clubes e fornecedores',.2,.01,.08,'forn'],['Acordos trabalhistas antigos',.15,.005,.05,'trab']]
    .forEach(([n,p,j,q,tp])=>{const t=Math.round(j*f*1e4)/1e4;addDiv(n,r5(DV*p/(1+t)),t,r5(DV*p*q*f),tp)});
  G.real={dv:DV,rc:X.rc?X.rc*1e6:0,pct:realPct(r),ano:G.ano}}
const realFonte=X=>`Dívida: painel da Anresf, balanços de 31/12/2025${X.a?' (primeira versão divulgada)':''}. ${X.rc?'Receita de 2025: Sports Value.':'Receita: estimada pelo jogo.'}`;
const realLinha=X=>`dívida real ${mi(X.dv*1e6)}${X.rc?' · receita '+mi(X.rc*1e6):''}`;
