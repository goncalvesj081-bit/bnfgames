'use strict';
/* DIRETORIA · dados: clubes reais (nomes e cores; escudos genéricos, sem reproduzir distintivos)
   Composição das Séries A, B e C de 2027 conforme acessos e rebaixamentos de 2026 (Wikipédia).
   Série D: 20 clubes da edição de 2026 (a competição real tem mais de 60, com fase de grupos).
   f = força do elenco no jogo (estimativa do jogo); p = porte da torcida, de 1 a 5 (estimativa do jogo). */
const CLUBES=[
  /* Série A 2027 */
  ['Flamengo','FLA','Rio de Janeiro','RJ','#C4161C','#111111','A',80,5],['Palmeiras','PAL','São Paulo','SP','#006437','#FFFFFF','A',80,5],
  ['Cruzeiro','CRU','Belo Horizonte','MG','#003A8C','#FFFFFF','A',77,5],['Fluminense','FLU','Rio de Janeiro','RJ','#7A0026','#00613C','A',75,4],
  ['Corinthians','COR','São Paulo','SP','#111111','#FFFFFF','A',74,5],['São Paulo','SAO','São Paulo','SP','#FFFFFF','#D7141A','A',74,5],
  ['Atlético-MG','CAM','Belo Horizonte','MG','#111111','#FFFFFF','A',74,5],['Bahia','BAH','Salvador','BA','#0057A8','#E30613','A',73,4],
  ['Athletico-PR','CAP','Curitiba','PR','#C8102E','#111111','A',73,4],['Grêmio','GRE','Porto Alegre','RS','#0D80BF','#111111','A',73,5],
  ['Red Bull Bragantino','RBB','Bragança Paulista','SP','#FFFFFF','#D2003C','A',72,2],['Vasco','VAS','Rio de Janeiro','RJ','#111111','#FFFFFF','A',71,5],
  ['Santos','SAN','Santos','SP','#FFFFFF','#111111','A',71,4],['Mirassol','MIR','Mirassol','SP','#FFD700','#006B3F','A',70,1],
  ['Fortaleza','FOR','Fortaleza','CE','#0033A0','#E30613','A',70,4],['Vitória','VIT','Salvador','BA','#E30613','#111111','A',69,3],
  ['Coritiba','CFC','Curitiba','PR','#00693E','#FFFFFF','A',69,3],['Juventude','JUV','Caxias do Sul','RS','#009B3A','#FFFFFF','A',68,2],
  ['Novorizontino','NOV','Novo Horizonte','SP','#FFD200','#111111','A',68,1],['Vila Nova','VNO','Goiânia','GO','#E30613','#FFFFFF','A',67,2],
  /* Série B 2027 */
  ['Internacional','INT','Porto Alegre','RS','#E30613','#FFFFFF','B',69,5],['Botafogo','BOT','Rio de Janeiro','RJ','#111111','#FFFFFF','B',68,4],
  ['Sport','SPT','Recife','PE','#E30613','#111111','B',66,4],['Ceará','CEA','Fortaleza','CE','#111111','#FFFFFF','B',66,4],
  ['Goiás','GOI','Goiânia','GO','#006B3F','#FFFFFF','B',65,3],['Remo','REM','Belém','PA','#001E62','#FFFFFF','B',65,3],
  ['Chapecoense','CHA','Chapecó','SC','#00843D','#FFFFFF','B',64,2],['Cuiabá','CUI','Cuiabá','MT','#FFD100','#00843D','B',64,2],
  ['Criciúma','CRI','Criciúma','SC','#FFD200','#111111','B',64,2],['Atlético-GO','ACG','Goiânia','GO','#E30613','#111111','B',64,2],
  ['CRB','CRB','Maceió','AL','#E30613','#FFFFFF','B',63,2],['Náutico','NAU','Recife','PE','#E30613','#FFFFFF','B',62,3],
  ['Santa Cruz','STC','Recife','PE','#111111','#E30613','B',62,4],['Operário-PR','OPE','Ponta Grossa','PR','#111111','#FFFFFF','B',62,2],
  ['Botafogo-SP','BFC','Ribeirão Preto','SP','#E30613','#111111','B',61,1],['Athletic','ATH','São João del-Rei','MG','#111111','#FFFFFF','B',61,1],
  ['São Bernardo','SBC','São Bernardo do Campo','SP','#FFD200','#111111','B',61,1],['Ferroviária','AFE','Araraquara','SP','#7B1E2E','#FFFFFF','B',60,1],
  ['Maringá','MGA','Maringá','PR','#111111','#FFFFFF','B',60,1],['Inter de Limeira','INL','Limeira','SP','#111111','#FFFFFF','B',60,1],
  /* Série C 2027 (24 clubes) */
  ['Avaí','AVA','Florianópolis','SC','#0057A8','#FFFFFF','C',60,2],['América-MG','AME','Belo Horizonte','MG','#00843D','#111111','C',60,2],
  ['Paysandu','PAY','Belém','PA','#4FA8E0','#FFFFFF','C',59,3],['Ponte Preta','PON','Campinas','SP','#111111','#FFFFFF','C',59,2],
  ['Londrina','LEC','Londrina','PR','#4FA8E0','#FFFFFF','C',58,1],['Guarani','GUA','Campinas','SP','#00843D','#FFFFFF','C',58,2],
  ['Figueirense','FIG','Florianópolis','SC','#111111','#FFFFFF','C',57,2],['Botafogo-PB','BPB','João Pessoa','PB','#111111','#FFFFFF','C',57,1],
  ['Brusque','BRU','Brusque','SC','#E30613','#FFD200','C',57,1],['Amazonas','AMZ','Manaus','AM','#FFD200','#111111','C',57,1],
  ['Volta Redonda','VRE','Volta Redonda','RJ','#FFD200','#111111','C',56,1],['Ypiranga','YPI','Erechim','RS','#00843D','#FFD200','C',56,1],
  ['Caxias','CAX','Caxias do Sul','RS','#7B1E2E','#FFFFFF','C',56,1],['Ituano','ITU','Itu','SP','#E30613','#111111','C',56,1],
  ['ABC','ABC','Natal','RN','#111111','#FFFFFF','C',55,2],['Floresta','FLO','Fortaleza','CE','#00843D','#FFFFFF','C',55,1],
  ['Anápolis','ANA','Anápolis','GO','#E30613','#FFFFFF','C',55,1],['Maranhão','MAC','São Luís','MA','#0057A8','#E30613','C',55,1],
  ['Barra','BAR','Balneário Camboriú','SC','#0057A8','#FFFFFF','C',55,1],['Uberlândia','UEC','Uberlândia','MG','#00843D','#FFFFFF','C',55,1],
  ['ASA','ASA','Arapiraca','AL','#111111','#FFFFFF','C',55,1],['Gama','GAM','Gama','DF','#00843D','#FFFFFF','C',54,1],
  ['Goiatuba','GTB','Goiatuba','GO','#0057A8','#FFFFFF','C',53,1],['Nacional-AM','NAC','Manaus','AM','#0057A8','#FFFFFF','C',53,1],
  /* Série D (20 clubes da edição de 2026, formato simplificado) */
  ['CSA','CSA','Maceió','AL','#0057A8','#FFFFFF','D',54,2],['Portuguesa','POR','São Paulo','SP','#E30613','#00843D','D',53,2],
  ['Sampaio Corrêa','SAM','São Luís','MA','#FFD200','#00843D','D',53,2],['Confiança','CON','Aracaju','SE','#0057A8','#FFFFFF','D',52,1],
  ['Itabaiana','ITA','Itabaiana','SE','#0057A8','#FFFFFF','D',52,1],['Joinville','JEC','Joinville','SC','#E30613','#111111','D',52,2],
  ['Tombense','TOM','Tombos','MG','#E30613','#FFFFFF','D',52,1],['Brasil de Pelotas','BRP','Pelotas','RS','#E30613','#111111','D',51,1],
  ['XV de Piracicaba','XVP','Piracicaba','SP','#111111','#FFFFFF','D',51,1],['Treze','TRE','Campina Grande','PB','#111111','#FFFFFF','D',51,1],
  ['America','AMR','Rio de Janeiro','RJ','#E30613','#FFFFFF','D',50,1],['Brasiliense','BSE','Taguatinga','DF','#FFD200','#00843D','D',50,1],
  ['Manaus','MAN','Manaus','AM','#00843D','#111111','D',50,1],['América-RN','AMN','Natal','RN','#E30613','#FFFFFF','D',50,1],
  ['Ferroviário','FCE','Fortaleza','CE','#111111','#E30613','D',50,1],['Água Santa','AGS','Diadema','SP','#0057A8','#FFFFFF','D',50,1],
  ['Tuna Luso','TUN','Belém','PA','#00843D','#FFFFFF','D',49,1],['Moto Club','MOT','São Luís','MA','#E30613','#111111','D',49,1],
  ['Velo Clube','VEL','Rio Claro','SP','#00843D','#FFFFFF','D',49,1],['Operário-MS','OPM','Campo Grande','MS','#111111','#FFFFFF','D',49,1]
].map((c,i)=>({id:i,n:c[0],sg:c[1],cid:c[2],uf:c[3],c1:c[4],c2:c[5],div:c[6],f:c[7],por:c[8]}));
/* receitas mensais de referência por divisão (valores do jogo, fictícios); turnos: 2 = turno e returno */
const DIVS={
  A:{n:'Série A',tv:6e6,pat:1.8e6,soc:1.3,pub:1.4,salK:1.5,turnos:2,dica:'Elenco caro, dívida grande e cobrança por título.'},
  B:{n:'Série B',tv:1.5e6,pat:4e5,soc:1,pub:1,salK:1,turnos:2,dica:'A briga é pelo acesso; a cota de TV não paga tudo.'},
  C:{n:'Série C',tv:3e5,pat:1e5,soc:.6,pub:.6,salK:.55,turnos:1,dica:'Turno único: meses sem jogo e sem bilheteria.'},
  D:{n:'Série D',tv:6e4,pat:3e4,soc:.35,pub:.35,salK:.3,turnos:1,dica:'Orçamento mínimo. Cada real conta.'}};
const DORD=['A','B','C','D'];
const SOBE=4; /* sobem e caem 4 entre cada divisão (simplificação do jogo) */
const PORTE=['pequena','média','grande','muito grande','gigante'];
const SOCB=[1500,4000,10000,25000,60000],PUBB=[2500,5000,9000,16000,28000],CAPS=[10000,18000,30000,45000,65000];
const ESTRANG=['Benfica','Porto','Sporting','Ajax','Feyenoord','Sevilla','Villarreal','Lyon','Monaco','Al-Hilal','Al-Ahli','Zenit'];
const EMPRESAS=['BetPrime','GolBet','SorteMax','ApostaJá','Bet10','LanceCerto'];
