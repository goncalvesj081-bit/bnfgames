'use strict';
/* MANDATO · origens, partidos (todos fictícios), secretarias, obras, promessas e conquistas */
const ORIG={
  lider:{n:'Líder de bairro',d:'Presidiu a associação de moradores. A rua conhece você; o gabinete, não.',e:{hum:7,con:4,art:-4},din:6000},
  prof:{n:'Professor da rede',nf:'Professora da rede',d:'Metade da cidade já foi seu aluno ou é pai de um.',e:{img:8,con:3},din:9000,sv:'edu'},
  radio:{n:'Radialista',d:'Todo mundo conhece a sua voz, e lembra do que ela já disse.',e:{con:16,img:-4},din:12000},
  medico:{n:'Médico do posto',nf:'Médica do posto',d:'Atendeu famílias inteiras. Falta aprender a fazer política.',e:{img:10,con:4,art:-8},din:40000,sv:'sau'},
  com:{n:'Comerciante',d:'Sabe fechar caixa e tem dinheiro para começar.',e:{art:4},din:60000},
  herd:{n:'Família política',d:'O sobrenome abre portas. E traz as dívidas do avô.',e:{con:14,art:12,img:-10},din:50000,fav:'O padrinho da família'}};
const PART={
  praca:{n:'Praça',d:'Forte nos bairros. Ganha mais nas caminhadas.',c:'#C2553A'},
  ponte:{n:'Ponte',d:'Vive de conversa. Aliança e Câmara ficam mais fáceis.',c:'#2F6DB0'},
  farol:{n:'Farol',d:'Cobra transparência. Denúncia e fiscalização rendem mais.',c:'#C79A1E'},
  ancora:{n:'Âncora',d:'Contas em dia. A folha e a dívida pesam um pouco menos.',c:'#3C5A73'},
  raiz:{n:'Raiz',d:'Tradição e família. Começa mais conhecido.',c:'#4B7F45'},
  semente:{n:'Semente',d:'Educação e juventude. Imagem melhor e redes mais fortes.',c:'#7A4E9A'}};
const SVM={sau:{n:'Saúde',s:'Secretaria de Saúde'},edu:{n:'Educação',s:'Secretaria de Educação'},obr:{n:'Ruas e obras',s:'Secretaria de Obras'},lim:{n:'Limpeza e ambiente',s:'Secretaria de Serviços Urbanos'},soc:{n:'Assistência e lazer',s:'Secretaria de Assistência Social'}};
/* SV aponta para os serviços da cidade ou do estado (setEsc, em estado.js) */
let SV=SVM;
const SVK=Object.keys(SVM);
/* c: custo em receitas mensais; m: meses de obra; s: serviço que melhora; h: humor do bairro na entrega */
const OBRAS={
  tapa:{n:'Operação tapa-buraco',c:.18,m:2,s:'obr',x:3,h:7},
  luz:{n:'Iluminação de LED',c:.3,m:3,s:'lim',x:3,h:9},
  praca:{n:'Praça com quadra',c:.4,m:5,s:'soc',x:5,h:12},
  creche:{n:'Creche nova',c:.95,m:9,s:'edu',x:7,h:17},
  ubs:{n:'Posto de saúde',c:.95,m:9,s:'sau',x:7,h:18},
  dren:{n:'Drenagem contra enchente',c:1.2,m:10,s:'obr',x:9,h:19},
  hosp:{n:'Ampliação do hospital',c:2.2,m:16,s:'sau',x:15,h:12}};
/* k 'pref' | 'ver'; ok(G) confere no balanço */
const PROM={
  sau:{c:'pref',t:'Posto com médico todo dia',d:'Terminar com Saúde em 65 ou mais',ok:()=>S.c.sv.sau>=65},
  edu:{c:'pref',t:'Escola que ensina',d:'Terminar com Educação em 65 ou mais',ok:()=>S.c.sv.edu>=65},
  obras:{c:'pref',t:'Quatro obras entregues',d:'Entregar 4 obras no mandato',ok:G=>G.ent>=4},
  contas:{c:'pref',t:'Contas no azul',d:'Terminar com caixa positivo e folha dentro do limite',ok:()=>S.c.cx>=0&&S.c.fol<=LIM_FOLHA},
  trans:{c:'pref',t:'Portal da transparência',d:'Aprovar o projeto na Câmara',ok:G=>!!G.leis.trans},
  emp:{c:'pref',t:'Emprego na cidade',d:'Aprovar o incentivo a empresas na Câmara',ok:G=>!!G.leis.incen},
  leis:{c:'ver',t:'Duas leis aprovadas',d:'Aprovar 2 projetos seus',ok:G=>Object.keys(G.leis).length>=2},
  rua:{c:'ver',t:'Gabinete na rua',d:'Fazer 12 atendimentos nos bairros',ok:G=>G.at>=12},
  fisc:{c:'ver',t:'Olho no prefeito',d:'Concluir uma fiscalização',ok:G=>G.fisOk>=1},
  casa:{c:'ver',t:'Não esquecer de onde veio',d:'Terminar com 60 ou mais no seu bairro',ok:()=>S.c.bai[S.p.b].h>=60}};
/* projetos do prefeito: f = facilidade na Câmara; e = efeito ao aprovar */
const PROJ={
  trans:{t:'Portal da transparência',d:'Todo gasto publicado na internet. Aliado com rabo preso não gosta.',f:-2,e:{img:8,cam:-3}},
  reforma:{t:'Reforma administrativa',d:'Corta cargos e gratificações. Baixa a folha em 4 pontos.',f:-14,e:{fol:-4,cam:-5,img:3}},
  iptu:{t:'Atualização do IPTU',d:'Mais receita todo mês. Ninguém agradece imposto.',f:-12,e:{rec:4,hum:-6}},
  incen:{t:'Incentivo a empresas',d:'Terreno e desconto para quem gerar vaga.',f:6,e:{cx:-.15,fut:['empregos',8]}},
  empr:{t:'Empréstimo para obras',d:'Entra dinheiro agora, e a parcela fica para você ou para o próximo.',f:0,e:{cx:1.6,div:1.9}},
  tarifa:{t:'Ônibus mais barato',d:'A prefeitura banca parte da passagem.',f:8,e:{hum:6,cus:1.2}},
  conc:{t:'Concurso público',d:'Repõe médico, professor e agente. A folha sobe 2 pontos.',f:10,e:{fol:2,sau:5,edu:5,img:2}},
  agua:{t:'Plano de coleta seletiva',d:'Cooperativa de catadores e caminhão novo.',f:4,e:{cx:-.12,lim:7,hum:2}}};
/* projetos do vereador */
const VPROJ={
  farm:{t:'Remédio em casa para idosos',d:'Entrega mensal para quem não consegue ir ao posto.',f:6,e:{hum:5,img:3}},
  nome:{t:'Nome de rua para um aliado',d:'Passa fácil. O povo acha graça, e não no bom sentido.',f:22,e:{art:4,img:-4,con:2}},
  live:{t:'Sessões da Câmara ao vivo',d:'Quem falta aparece. Os colegas torcem o nariz.',f:-8,e:{img:7,con:4,cam:-3}},
  feira:{t:'Feira do produtor no bairro',d:'Rua fechada no domingo e renda para quem planta.',f:12,e:{hum:4,con:2}},
  diaria:{t:'Corte das diárias de viagem',d:'Popular na rua, veneno no plenário.',f:-20,e:{img:9,con:6,cam:-8}},
  creche:{t:'Lista da creche na internet',d:'Fila pública, sem fura-fila.',f:0,e:{img:5,hum:4}},
  cao:{t:'Castração gratuita de animais',d:'Mutirão mensal com a faculdade de veterinária.',f:14,e:{hum:3,img:2}},
  gastos:{t:'Teto para propaganda oficial',d:'O prefeito odeia. A imprensa também.',f:-10,e:{img:6,con:3}}};
const CONQ={
  eleito:['Diplomado','Vença a primeira eleição'],pref:['A chave da cidade','Assuma a prefeitura'],reel:['Mais quatro anos','Seja reeleito'],
  lava:['De lavada','Vença para prefeito ou governador com 60% ou mais'],prom:['Palavra dada','Cumpra todas as promessas de um mandato'],azul:['Contas no azul','Feche um mandato no Executivo com caixa positivo'],
  divida:['Nome limpo','Zere a dívida da prefeitura ou do estado'],obras:['Mestre de obras','Entregue 8 obras num mandato'],amado:['Unanimidade','Tenha 75 ou mais em todos os bairros ou regiões'],
  volta:['A volta','Vença uma eleição depois de uma derrota'],limpo:['Ficha na mesa','Termine a carreira sem nenhum favor aceito'],fiscal:['Pegou no flagra','Comprove uma irregularidade do governo'],
  resgate:['Do buraco ao asfalto','Seja reeleito começando direto num governo quebrado'],longa:['Vida pública','Complete 16 anos de carreira']};
