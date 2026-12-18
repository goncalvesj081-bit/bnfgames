'use strict';
/* DIRETORIA · dados: clubes reais (nomes e cores; escudos genéricos, sem reproduzir distintivos)
   Composição das Séries A, B e C de 2027 conforme acessos e rebaixamentos de 2026 (Wikipédia).
   Série D: os 96 participantes de 2027 (Wikipédia); cores do uniforme aproximadas nos clubes menores.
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
  /* Série D 2027 (96 clubes, lista oficial de participantes; grupos sorteados por região no jogo) */
  ['Santa Cruz-AC','SCA','Rio Branco','AC','#E30613','#FFFFFF','D',46,1],['Rio Branco-AC','RBA','Rio Branco','AC','#E30613','#FFFFFF','D',47,1],
  ['Humaitá','HUM','Porto Acre','AC','#660000','#FFFFFF','D',45,1],['CSA','CSA','Maceió','AL','#0033A0','#FFFFFF','D',54,2],
  ['Murici','MUR','Murici','AL','#008800','#FFFFFF','D',46,1],['Santos-AP','SAP','Macapá','AP','#FFFFFF','#111111','D',45,1],
  ['São José-AP','SJA','Macapá','AP','#FFFFFF','#E30613','D',44,1],['Trem','TRM','Macapá','AP','#E30613','#111111','D',46,1],
  ['Manaus','MAN','Manaus','AM','#005128','#FFFFFF','D',50,1],['Manauara','MNA','Manaus','AM','#FF6600','#FFFFFF','D',49,1],
  ['Jacuipense','JAC','Riachão do Jacuípe','BA','#650D18','#FFFFFF','D',49,1],['Juazeirense','JUA','Juazeiro','BA','#FFDD00','#E30613','D',49,1],
  ['Jequié','JEQ','Jequié','BA','#000080','#FFF000','D',46,1],['Ferroviário','FCE','Fortaleza','CE','#111111','#E30613','D',51,1],
  ['Iguatu','IGU','Iguatu','CE','#0000C0','#FFFFFF','D',48,1],['Horizonte','HOR','Horizonte','CE','#000080','#FFFF00','D',47,1],
  ['Maracanã-CE','MRC','Maracanaú','CE','#6CACE4','#FFFFFF','D',48,1],['Porto Vitória','PVI','Serra','ES','#006633','#FFFFFF','D',47,1],
  ['Rio Branco-ES','RBE','Venda Nova do Imigrante','ES','#006F00','#E30613','D',46,1],['Sobradinho','SOB','Sobradinho','DF','#111111','#FFFFFF','D',45,1],
  ['Ceilândia','CEI','Ceilândia','DF','#FFFFFF','#111111','D',47,1],['Capital','CPT','Paranoá','DF','#111111','#FFFFFF','D',48,1],
  ['Brasiliense','BSE','Taguatinga','DF','#FFD100','#00843D','D',50,1],['Anapolina','ANP','Anápolis','GO','#E30613','#FFFFFF','D',48,1],
  ['Agro','AGR','Ouvidor','GO','#FF6600','#FFFFFF','D',46,1],['Jataiense','JAT','Jataí','GO','#2E8B57','#FFFFFF','D',45,1],
  ['CRAC','CRC','Catalão','GO','#FFFFFF','#0079FF','D',47,1],['Aparecidense','APA','Aparecida de Goiânia','GO','#0D2450','#FFFFFF','D',50,1],
  ['IAPE','IAP','São Luís','MA','#FFF200','#111111','D',46,1],['Sampaio Corrêa','SAM','São Luís','MA','#FFD200','#00843D','D',53,2],
  ['Imperatriz','IMP','Imperatriz','MA','#E30613','#FFFFFF','D',47,1],['Moto Club','MOT','São Luís','MA','#E30613','#111111','D',49,1],
  ['Mixto','MIX','Cuiabá','MT','#111111','#FFFFFF','D',47,1],['Luverdense','LUV','Lucas do Rio Verde','MT','#00843D','#FFFFFF','D',49,1],
  ['Operário-MS','OPM','Campo Grande','MS','#111111','#FFFFFF','D',49,1],['Bataguassu','BTG','Bataguassu','MS','#111111','#FFFFFF','D',44,1],
  ['Ivinhema','IVI','Ivinhema','MS','#0033CC','#FFFFFF','D',46,1],['Pouso Alegre','POU','Pouso Alegre','MG','#E30613','#111111','D',47,1],
  ['North','NOR','Montes Claros','MG','#111111','#FFFFFF','D',46,1],['URT','URT','Patos de Minas','MG','#0000BB','#FFFFFF','D',47,1],
  ['Betim','BET','Betim','MG','#002288','#FFFFFF','D',47,1],['Tombense','TOM','Tombos','MG','#E30613','#FFFFFF','D',52,1],
  ['Cametá','CMT','Cametá','PA','#E30613','#03663A','D',46,1],['Castanhal','CST','Castanhal','PA','#111111','#FFFFFF','D',46,1],
  ['Águia de Marabá','AGM','Marabá','PA','#0000D0','#FFFFFF','D',48,1],['Tuna Luso','TUN','Belém','PA','#00843D','#FFFFFF','D',49,1],
  ['Sousa','SOU','Sousa','PB','#005833','#FFFFFF','D',48,1],['Campinense','CPN','Campina Grande','PB','#E30613','#111111','D',51,1],
  ['Serra Branca','SBR','Campina Grande','PB','#FFFFFF','#00843D','D',45,1],['Treze','TRE','Campina Grande','PB','#111111','#FFFFFF','D',51,1],
  ['São Joseense','SJO','São José dos Pinhais','PR','#0829FB','#FFFFFF','D',46,1],['Azuriz','AZU','Marmeleiro','PR','#122C7D','#FFFFFF','D',48,1],
  ['Foz do Iguaçu','FOZ','Foz do Iguaçu','PR','#0033FF','#FFFFFF','D',46,1],['Cianorte','CIA','Cianorte','PR','#1C52BD','#FFFFFF','D',48,1],
  ['FC Cascavel','CAS','Cascavel','PR','#FFE800','#111111','D',49,1],['Retrô','RET','Camaragibe','PE','#FFDD00','#111111','D',50,1],
  ['Decisão','DEC','Goiana','PE','#000066','#FFFFFF','D',46,1],['Maguary','MAG','Bonito','PE','#0000BB','#FFFFFF','D',46,1],
  ['Piauí','PIA','Teresina','PI','#0000DD','#FFFFFF','D',47,1],['Atlético-PI','ATP','Teresina','PI','#005040','#FFFFFF','D',46,1],
  ['Altos','ALT','Altos','PI','#FFFFFF','#00843D','D',48,1],['Fluminense-PI','FLP','Teresina','PI','#FFFFFF','#005D06','D',47,1],
  ['Madureira','MAD','Rio de Janeiro','RJ','#830000','#FFD200','D',49,1],['Bangu','BAN','Rio de Janeiro','RJ','#E30613','#FFFFFF','D',48,1],
  ['Boavista','BOA','Saquarema','RJ','#006633','#FFFFFF','D',48,1],['Portuguesa-RJ','PRJ','Rio de Janeiro','RJ','#005B00','#E30613','D',48,1],
  ['Nova Iguaçu','NIG','Nova Iguaçu','RJ','#FF6600','#FFFFFF','D',50,1],['América-RN','AMN','Natal','RN','#E30613','#FFFFFF','D',51,1],
  ['Potiguar','POT','Mossoró','RN','#E30613','#FFFFFF','D',46,1],['São Luiz','SLU','Ijuí','RS','#E30613','#FFFFFF','D',48,1],
  ['Novo Hamburgo','NHA','Novo Hamburgo','RS','#0079FF','#FFFFFF','D',48,1],['Gramadense','GRA','Gramado','RS','#061F7B','#FFFFFF','D',45,1],
  ['São José-RS','SJR','Porto Alegre','RS','#000050','#FFFFFF','D',48,1],['Brasil de Pelotas','BRP','Pelotas','RS','#E30613','#111111','D',51,1],
  ['Guarany de Bagé','GBA','Bagé','RS','#E30613','#FFFFFF','D',46,1],['Guaporé','GPO','Rolim de Moura','RO','#FF6600','#FFFFFF','D',46,1],
  ['Rondoniense','ROD','Porto Velho','RO','#0000DD','#FFFFFF','D',44,1],['Porto Velho','PVE','Porto Velho','RO','#FFFFFF','#0057A8','D',46,1],
  ['GAS','GAS','Boa Vista','RR','#FFEE00','#0057A8','D',45,1],['Baré','BRE','Boa Vista','RR','#E30613','#FFFFFF','D',45,1],
  ['Camboriú','CBU','Camboriú','SC','#FFFFFF','#E30613','D',46,1],['Santa Catarina','SCC','Rio do Sul','SC','#FF7000','#111111','D',47,1],
  ['Joinville','JEC','Joinville','SC','#E30613','#111111','D',52,2],['Marcílio Dias','MAR','Itajaí','SC','#E30613','#0057A8','D',48,1],
  ['Portuguesa','POR','São Paulo','SP','#E30613','#00843D','D',53,2],['Capivariano','CPV','Capivari','SP','#E30613','#FFFFFF','D',48,1],
  ['Primavera','PRI','Indaiatuba','SP','#FFFFFF','#7B1E2E','D',47,1],['São José-SP','SJS','São José dos Campos','SP','#0022FF','#FFFFFF','D',47,1],
  ['Velo Clube','VEL','Rio Claro','SP','#E30613','#FFFFFF','D',49,1],['XV de Piracicaba','XVP','Piracicaba','SP','#111111','#FFFFFF','D',51,1],
  ['Itabaiana','ITA','Itabaiana','SE','#0033CC','#FFFFFF','D',52,1],['Confiança','CON','Aracaju','SE','#0033CC','#FFFFFF','D',52,1],
  ['Sergipe','SER','Aracaju','SE','#E30613','#FFFFFF','D',48,1],['Desportiva Aracaju','DES','Aracaju','SE','#61F21B','#FFFFFF','D',45,1],
  ['Tocantinópolis','TCT','Tocantinópolis','TO','#005829','#FFFFFF','D',46,1],['União-TO','UNI','Araguaína','TO','#0000CA','#FFFFFF','D',45,1]
].map((c,i)=>({id:i,n:c[0],sg:c[1],cid:c[2],uf:c[3],c1:c[4],c2:c[5],div:c[6],f:c[7],por:c[8]}));
/* receitas mensais de referência por divisão (valores do jogo, fictícios); turnos: 2 = turno e returno */
const DIVS={
  A:{n:'Série A',tv:6e6,pat:1.8e6,soc:1.3,pub:1.4,salK:1.5,turnos:2,cai:4,jogos:19,dica:'Elenco caro, dívida grande e cobrança por título.'},
  B:{n:'Série B',tv:1.5e6,pat:4e5,soc:1,pub:1,salK:1,turnos:2,sobe:4,cai:4,jogos:19,pf:{diretos:2,cruz:[[2,5],[3,4]]},dica:'A briga é pelo acesso; a cota de TV não paga tudo.'},
  C:{n:'Série C',tv:3e5,pat:1e5,soc:.6,pub:.6,salK:.55,turnos:1,sobe:4,cai:2,jogos:12,qd:{passam:8,grupos:[[0,3,4,7],[1,2,5,6]],alvo:28,caiAlvo:6},dica:'Turno único na primeira fase; só os 8 primeiros seguem jogando (e com bilheteria) no quadrangular.'},
  D:{n:'Série D',tv:6e4,pat:3e4,soc:.35,pub:.35,salK:.3,turnos:1,sobe:6,jogos:6,grp:{tam:6,passam:4,ng:16},dica:'Orçamento mínimo. Cada real conta.'}};
const DORD=['A','B','C','D'];
const SOBE=4; /* padrão; cada série tem sobe/cai em DIVS */
/* ordem geográfica usada para montar os grupos regionais da Série D */
const UFGEO=['RR','AM','AC','RO','AP','PA','TO','MA','PI','CE','RN','PB','PE','AL','SE','BA','MT','MS','GO','DF','MG','ES','RJ','SP','PR','SC','RS'];
const FASES=['2ª fase','3ª fase','Oitavas de final','Quartas de final','Semifinal','Final'];
const PORTE=['pequena','média','grande','muito grande','gigante'];
const SOCB=[1500,4000,10000,25000,60000],PUBB=[2500,5000,9000,16000,28000],CAPS=[10000,18000,30000,45000,65000];
const ESTRANG=['Benfica','Porto','Sporting','Ajax','Feyenoord','Sevilla','Villarreal','Lyon','Monaco','Al-Hilal','Al-Ahli','Zenit'];
const EMPRESAS=['BetPrime','GolBet','SorteMax','ApostaJá','Bet10','LanceCerto'];
