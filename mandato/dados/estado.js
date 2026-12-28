'use strict';
/* MANDATO · conteúdo estadual: população, serviços, obras, projetos, promessas, pautas e eventos do deputado e do governador.
   Mesmo formato dos arquivos municipais; aqui {b} é uma região do estado. Carregado depois do eventos.js. */
/* população no Censo 2022 (IBGE, servicodados.ibge.gov.br, agregado 4714, variável 93) */
const UFPOP={RO:1581196,AC:830018,AM:3941613,RR:636707,PA:8120131,AP:733759,TO:1511460,MA:6776699,PI:3271199,CE:8794957,RN:3302729,PB:3974687,PE:9058931,AL:3127683,SE:2210004,BA:14141626,MG:20539989,ES:3833712,RJ:16055174,SP:44411238,PR:11444380,SC:7610361,RS:10882965,MS:2757013,MT:3658649,GO:7056495,DF:2817381};
const SVE={sau:{n:'Hospitais',s:'Secretaria de Saúde'},edu:{n:'Escolas',s:'Secretaria de Educação'},obr:{n:'Estradas',s:'Secretaria de Infraestrutura'},lim:{n:'Água e ambiente',s:'Secretaria de Meio Ambiente'},soc:{n:'Segurança',s:'Secretaria de Segurança'}};
/* obras com est:1 só aparecem no governo do estado */
Object.assign(OBRAS,{
  e_estr:{est:1,n:'Recuperação das estradas',c:.09,m:4,s:'obr',x:4,h:9},
  e_deleg:{est:1,n:'Delegacias 24 horas',c:.11,m:6,s:'soc',x:6,h:11},
  e_tec:{est:1,n:'Escolas técnicas',c:.18,m:9,s:'edu',x:7,h:15},
  e_agua:{est:1,n:'Adutora e tratamento de água',c:.27,m:11,s:'lim',x:9,h:17},
  e_hosp:{est:1,n:'Hospital regional',c:.38,m:15,s:'sau',x:13,h:20},
  e_dup:{est:1,n:'Duplicação de rodovia',c:.5,m:18,s:'obr',x:15,h:18}});
Object.assign(PROM,{
  g_sau:{c:'gov',t:'Fim da maca no corredor',d:'Terminar com Hospitais em 65 ou mais',ok:()=>S.c.sv.sau>=65},
  g_seg:{c:'gov',t:'Polícia na rua',d:'Terminar com Segurança em 65 ou mais',ok:()=>S.c.sv.soc>=65},
  g_obras:{c:'gov',t:'Seis obras entregues',d:'Entregar 6 obras no mandato',ok:G=>G.ent>=6},
  g_contas:{c:'gov',t:'Contas no azul',d:'Terminar com caixa positivo e folha dentro do limite',ok:()=>S.c.cx>=0&&S.c.fol<=limF()},
  g_mun:{c:'gov',t:'Governo que atende prefeito',d:'Fechar 8 convênios com prefeituras',ok:G=>(G.conv||0)>=8},
  g_trans:{c:'gov',t:'Contrato aberto na internet',d:'Aprovar o projeto na Assembleia',ok:G=>!!G.leis.g_trans},
  d_em:{c:'dep',t:'Emenda que vira obra',d:'Destinar 8 emendas',ok:G=>(G.emN||0)>=8},
  d_leis:{c:'dep',t:'Duas leis aprovadas',d:'Aprovar 2 projetos seus',ok:G=>Object.keys(G.leis).length>=2},
  d_reg:{c:'dep',t:'Mandato no estado inteiro',d:'Terminar com 45 ou mais em 4 regiões',ok:()=>S.c.bai.filter(b=>b.h>=45).length>=4},
  d_fisc:{c:'dep',t:'Olho no governo',d:'Concluir uma fiscalização',ok:G=>G.fisOk>=1}});
/* tg: lis agrada quem quer lisura; cor desagrada quem quer cargo; cau agrada quem tem causa */
const PROJG={
  g_trans:{t:'Contratos abertos na internet',d:'Todo contrato do estado publicado em um dia.',f:-2,tg:'lis',e:{img:8,cam:-3}},
  g_ref:{t:'Corte de cargos de confiança',d:'Baixa a folha em 4 pontos. Tem deputado contando nos dedos.',f:-14,tg:'cor',e:{fol:-4,cam:-5,img:4}},
  g_conc:{t:'Concessão das rodovias',d:'Estrada melhor, com pedágio.',f:-4,e:{obr:9,cx:.5,hum:-5}},
  g_pol:{t:'Concurso da polícia',d:'Repõe efetivo. A folha sobe 2 pontos.',f:10,e:{fol:2,soc:9,img:2}},
  g_int:{t:'Escola em tempo integral',d:'Almoço, reforço e oficina à tarde. Custa todo mês.',f:4,tg:'cau',e:{edu:9,hum:3,cus:1.3}},
  g_mun:{t:'Fundo dos municípios',d:'Repasse fixo para as prefeituras. Os prefeitos adoram.',f:12,e:{cus:1,hum:3,pref:10}},
  g_empr:{t:'Empréstimo para infraestrutura',d:'Entra dinheiro agora, e a parcela fica para você ou para o próximo.',f:0,e:{cx:1.6,div:1.9}},
  g_imp:{t:'Revisão de incentivos fiscais',d:'Acaba com desconto que ninguém sabe explicar. Os beneficiados sabem.',f:-12,e:{rec:4,art:-5,img:2}}};
const PROJD={
  d_exame:{t:'Prazo máximo para exame',d:'Sessenta dias, ou o estado paga na rede particular.',f:2,tg:'cau',e:{hum:5,img:4}},
  d_mulher:{t:'Delegacia da mulher 24 horas',d:'Plantão nas cidades-polo.',f:8,tg:'cau',e:{hum:4,img:4}},
  d_titulo:{t:'Título de cidadão para um empresário',d:'Passa em dois minutos. A foto dura mais.',f:22,e:{art:5,img:-5}},
  d_aux:{t:'Corte do auxílio dos deputados',d:'Popular na rua, veneno no plenário.',f:-20,tg:'lis',e:{img:9,con:6,cam:-8}},
  d_agri:{t:'Merenda da agricultura familiar',d:'Escola compra de quem planta perto.',f:10,e:{hum:4,con:2}},
  d_voto:{t:'Fim da votação secreta',d:'Cada voto com nome. Alguns preferiam sem.',f:-8,tg:'lis',e:{img:7,con:4,cam:-3}},
  d_onib:{t:'Passe livre para estudante técnico',d:'Ônibus entre cidades para quem estuda longe.',f:6,e:{hum:4,con:3}}};
const COM={
  sau:{n:'Saúde',d:'Projeto da área passa mais fácil e a sua imagem sobe aos poucos.'},
  orc:{n:'Orçamento',d:'Uma emenda a mais por ano. Todo mundo quer falar com você.'},
  etica:{n:'Ética e fiscalização',d:'Fiscalizar rende mais. Os colegas ficam mais frios.'},
  seg:{n:'Segurança',d:'Câmera, microfone e notícia toda semana: mais conhecimento.'}};
/* pedidos dos prefeitos ao governador: [texto, serviço] */
const PEDP=[['Ambulância e reforma do pronto-socorro','sau'],['Transporte escolar para a zona rural','edu'],['Ponte de concreto no lugar da de madeira','obr'],['Perfuração de poços','lim'],['Base da polícia na entrada da cidade','soc'],['Máquinas para estrada de terra','obr'],['Creche parada desde o governo anterior','edu'],['Aterro sanitário entre três cidades','lim']];

Object.assign(CONQ,{dep:['Casa do povo','Assuma como deputado'],gov:['O palácio','Assuma o governo do estado'],quatro:['Escada inteira','Passe pelos quatro cargos'],vila:['Do bairro ao palácio','Chegue ao governo tendo começado como vereador'],conven:['Amigo de prefeito','Feche 12 convênios num mandato'],salto:['Salto no escuro','Vença uma eleição saindo no meio do mandato']});

Object.assign(PAUTA,{
/* ---------- governador ---------- */
g_hosp:{c:'gov',t:'O hospital sem anestesista',pz:2,
  x:'O hospital regional de {b} suspendeu as cirurgias. A organização que administra a unidade diz que o estado atrasou o repasse.',
  inv:[{q:'Conferir os repasses com a Fazenda',h:1,a:['Dois meses atrasados. A culpa é nossa, {governador}.','Está tudo pago, até adiantado.']},{q:'Mandar uma equipe ao hospital',h:2,a:['Médicos sem salário e diretor sem dormir.','Metade dos médicos da escala não existe. O diretor foi embora mais cedo.']}],
  o:[{t:'Quitar os repasses e assinar um calendário',q:[1,-1],e:[{cx:-.05,sau:5,bai:8},{cx:-.05,sau:-2,img:-5}],r:['As cirurgias voltaram na quinta. O diretor dormiu.','O dinheiro entrou, e as cirurgias não voltaram. O diretor trocou de carro.']},{t:'Intervir no hospital e auditar os contratos',q:[-1,1],e:[{sau:-5,bai:-5},{sau:6,bai:8,img:5}],r:['Trocou quem trabalhava sem receber. A fila dobrou.','A escala fantasma acabou, e sobrou dinheiro para a anestesia.']},{t:'Transferir os pacientes para outra região',q:[0,0],e:[{cx:-.02,bai:-2},{cx:-.02,bai:-2}],r:['Resolveu para quem conseguiu viajar.','Resolveu para quem conseguiu viajar. O contrato ruim continuou.']}],
  w:['O estado devia mesmo, e o hospital fazia milagre.','A escala tinha médicos que não existiam.']},
g_greve:{c:'gov',t:'A polícia ameaça parar',pz:1,
  x:'Um grupo de policiais anuncia paralisação para sexta. O comandante garante que "é meia dúzia de gatos-pingados".',
  inv:[{q:'Ouvir os sargentos dos batalhões',h:2,a:['"É muita gente, {governador}. Tem colega fazendo bico para comer."','"São doze, e o líder deles é candidato no ano que vem."']}],
  o:[{t:'Abrir negociação com proposta por escrito',q:[1,-1],e:[{fol:1,soc:5,img:3},{fol:1.4,soc:-1,img:-3}],r:['Assembleia lotada, proposta aprovada, viatura na rua.','Doze pessoas ganharam um aumento para todos e um palanque para o líder.']},{t:'Manter a escala e chamar o comando à responsabilidade',q:[-1,1],e:[{soc:-9,hum:-5},{soc:4,img:3}],r:['Na sexta, quarenta batalhões de portão fechado.','Os doze desistiram na quinta à noite.']},{t:'Pedir reforço federal por precaução',q:[0,0],e:[{cx:-.025,soc:1},{cx:-.025,img:-1}],r:['A tropa segurou o fim de semana. O problema continuou na segunda.','Tanque na rua por causa de doze pessoas.']}],
  w:['A insatisfação era grande e justa.','Era palanque de um futuro candidato.']},
g_barra:{c:'gov',t:'A barragem de {b}',pz:2,
  x:'A mineradora {e} jura que a barragem está segura e mostra um laudo novinho. Três mil pessoas moram logo abaixo.',
  inv:[{q:'Pedir um laudo independente à universidade',h:3,a:['"Está dentro da margem. Mantenham o monitoramento."','"O sensor mais importante está desligado há cinco meses."']}],
  o:[{t:'Parar a operação e retirar as famílias',q:[-1,1],e:[{rec:-1,bai:-8,cx:-.04},{cx:-.04,bai:10,img:9}],r:['Mil empregos parados e famílias em hotel, sem motivo.','A barragem cedeu na semana seguinte, sobre casas vazias.']},{t:'Manter a operação com fiscalização semanal',q:[1,-1],e:[{lim:3,img:2},{fut:['barragem',2]}],r:['Sensor novo, fiscal toda terça e sirene testada.','O fiscal foi. O sensor continuou desligado.']},{t:'Exigir obra de reforço em 90 dias',q:[0,0],e:[{lim:1},{img:1,fut:['barragem',5]}],r:['A empresa fez, reclamando do custo.','A empresa assinou o prazo. O barro não leu.']}],
  w:['A barragem estava dentro da margem de segurança.','O principal sensor estava desligado.']},
g_incent:{c:'gov',t:'A montadora quer desconto',pz:3,
  x:'Uma montadora promete quatro mil vagas em {b} se ficar dez anos sem pagar imposto. O estado vizinho já ofereceu quinze.',
  inv:[{q:'Ligar para o governador vizinho',h:1,a:['"Ofereci mesmo. Se você não fechar, eu fecho."','"Eu? Eles nem me procuraram."']},{q:'Ver o que a empresa cumpriu em outros estados',h:2,a:['Contratou até mais do que prometeu.','Ficou oito anos, pegou o desconto e fechou.']}],
  o:[{t:'Dar o desconto inteiro',q:[0,-1],e:[{rec:-1,hum:4,fut:['empregos',10]},{rec:-2,con:3,fut:['montadora',20]}],r:['Caro, mas as contratações começaram.','Festa, discurso e uma conta de dez anos.']},{t:'Dar desconto por vaga criada, com multa',q:[1,1],e:[{hum:3,img:3,fut:['empregos',10]},{img:4,hum:1}],r:['Fecharam. Cada carteira assinada vale um pedaço do desconto.','Fizeram careta e aceitaram um terço do pedido. Era blefe.']},{t:'Recusar',q:[-1,0],e:[{hum:-4,img:-2},{img:2}],r:['A fábrica foi para o vizinho. O vizinho mandou foto.','Ninguém ofereceu nada em lugar nenhum. Eles voltaram pedindo menos.']}],
  w:['A concorrência do vizinho era real.','A disputa era blefe, e o histórico, ruim.']},
g_presid:{c:'gov',t:'O presídio de {b}',pz:2,
  x:'O diretor do presídio de {b} pede transferência urgente de vinte presos. "Se ficarem, {governador}, vira." Não quis dizer mais nada por telefone.',
  inv:[{q:'Mandar a inteligência verificar',h:2,a:['Confirmado: há um plano para domingo, dia de visita.','Os vinte são justamente os que denunciaram o diretor por cobrar pela comida.']}],
  o:[{t:'Autorizar a transferência hoje',q:[1,-1],e:[{soc:5,img:3},{soc:-3,img:-6}],r:['O domingo de visita teve bolo e nenhuma sirene.','Os denunciantes sumiram do mapa. A denúncia, não.']},{t:'Afastar o diretor e ouvir os presos',q:[-1,1],e:[{soc:-7,hum:-3},{soc:5,img:6}],r:['Trocou o comando na véspera do motim.','A cobrança pela comida acabou, e o clima lá dentro também mudou.']},{t:'Reforçar a guarda e esperar',q:[0,0],e:[{cx:-.015,soc:1},{cx:-.015}],r:['Segurou por um triz.','Reforço à toa. O diretor seguiu cobrando.']}],
  w:['O plano de fuga existia.','O diretor queria se livrar de quem o denunciou.']},
g_seca:{c:'gov',t:'Carro-pipa em {b}',pz:2,
  x:'Falta água em {b}. A Defesa Civil pede {v} para carros-pipa, "em caráter emergencial", com a {e}, que já está pronta para rodar.',
  inv:[{q:'Ver o nível dos reservatórios',h:1,a:['Seco. A régua está no barro.','Metade cheio. O problema é uma bomba quebrada há dois meses.']}],
  o:[{t:'Liberar os carros-pipa',q:[1,-1],e:[{cx:-.05,bai:9,lim:3},{cx:-.06,bai:1,img:-5}],r:['Água na torneira, não. Na caixa, sim. A região respirou.','Caminhão passando na frente de um reservatório meio cheio. Alguém filmou.']},{t:'Consertar a rede e as bombas',q:[-1,1],e:[{cx:-.025,bai:-7},{cx:-.015,lim:7,bai:9,img:4}],r:['Bomba nova, puxando barro.','Uma peça de R$ 40 mil devolveu a água a trinta mil pessoas.']},{t:'Pedir ajuda ao governo federal',q:[0,0],e:[{art:2,bai:-2},{art:1,bai:-3}],r:['Veio, três semanas depois.','Mandaram um técnico. Ele perguntou da bomba.']}],
  w:['O reservatório estava seco de verdade.','Era só uma bomba quebrada.']},
g_aliado:{c:'gov',t:'Um aliado na mira',pz:2,
  x:'Uma reportagem acusa {n}, líder do governo na {casa}, de receber dinheiro de empreiteira. Ele jura inocência e pede que você apareça ao lado dele.',
  inv:[{q:'Ler o processo, não a reportagem',h:2,a:['O nome é de um homônimo. O jornal errou de pessoa.','São onze depósitos, com data e agência.']}],
  o:[{t:'Aparecer ao lado dele',q:[1,-1],e:[{cam:8,img:3,art:4},{cam:3,img:-11}],r:['O jornal publicou a correção. Ele nunca vai esquecer quem apareceu.','A foto de vocês dois ilustrou a segunda reportagem. E a terceira.']},{t:'Tirar da liderança até o fim da apuração',q:[-1,1],e:[{cam:-7,art:-3},{img:6,cam:-2}],r:['Era inocente. A bancada inteira anotou como você trata os seus.','Doeu na base. Um mês depois, todos disseram que sempre foram a favor.']},{t:'Dizer que confia na Justiça',q:[0,0],e:[{img:-1},{img:-2}],r:['Frase de sempre, efeito de sempre.','Frase de sempre, efeito de sempre.']}],
  w:['O jornal confundiu dois homens com o mesmo nome.','Os depósitos existiam.']},
g_escola:{c:'gov',t:'Fechar três escolas',pz:3,
  x:'A Secretaria de Educação quer fechar três escolas rurais em {b}. "Estão quase vazias. A economia paga um laboratório."',
  inv:[{q:'Visitar uma delas sem avisar',h:2,a:['Uma professora, quatro alunos e um ônibus que já passa na porta para a escola da cidade.','Sala cheia. O sistema só não registra os alunos porque a internet não chega lá.']}],
  o:[{t:'Fechar e garantir o transporte',q:[1,-1],e:[{edu:5,cx:.03,bai:-1},{edu:-5,bai:-10,img:-4}],r:['Os quatro alunos ganharam laboratório e time de futsal.','Duzentas crianças acordando às quatro da manhã.']},{t:'Manter e levar internet',q:[0,1],e:[{cx:-.015,bai:3},{cx:-.01,edu:6,bai:9,img:3}],r:['Internet ótima, para quatro alunos.','Os alunos apareceram no sistema. Eram 212.']},{t:'Deixar o próximo governo decidir',q:[-1,-1],e:[{edu:-3,img:-2},{edu:-3,img:-2}],r:['A dúvida fechou as escolas sozinha.','Metade das famílias se mudou por não saber.']}],
  w:['As escolas estavam vazias mesmo.','Os alunos só não apareciam no sistema.']},
g_fed:{c:'gov',t:'Brasília oferece um acordo',pz:3,
  x:'O governo federal propõe aliviar a dívida do estado. Em troca, regras duras por alguns anos. O secretário da Fazenda quer assinar de olhos fechados.',
  inv:[{q:'Abrir os olhos e ler os anexos',h:2,a:['As regras são duras, mas a dívida cai de verdade.','No anexo 9: nenhum concurso e nenhum reajuste, nem para repor policial morto.']}],
  o:[{t:'Assinar',q:[1,-1],e:[{div:-1.1,img:2},{div:-.7,soc:-6,edu:-5,cam:-3}],r:['A dívida encolheu e o estado voltou a respirar.','A dívida caiu. A tropa e as escolas também.']},{t:'Recusar',q:[-1,0],e:[{div:.3,art:-2},{art:1}],r:['Os juros continuaram correndo, de tênis novo.','Escapou do anexo 9 e ficou com a conta.']},{t:'Assinar só com o anexo revisado',q:[0,1],e:[{div:-.7,en:-5},{div:-.7,art:4,img:3,en:-5}],r:['Demorou seis meses por uma revisão que nem precisava.','Brasília piscou primeiro. Segurança e saúde ficaram fora da regra.']}],
  w:['O acordo era bom como estava.','Um anexo proibia repor até policial e professor.']},
g_palac:{c:'gov',t:'Reforma do palácio',pz:3,
  x:'O teto do palácio está com infiltração. O orçamento da {e} é de {v}. "Inclui a adega, {governador}."',
  inv:[{q:'Subir no telhado com um mestre de obras',h:1,a:['"Se chover forte, desaba na sala das visitas escolares."','"É uma telha. Troco hoje, por duzentos reais."']}],
  o:[{t:'Fazer só a obra do telhado, sem adega',q:[1,0],e:[{cx:-.015,img:2},{cx:-.015}],r:['Telhado novo, escola visitando, nenhuma manchete.','Pagou um telhado inteiro por causa de uma telha.']},{t:'Mandar trocar a telha e cancelar o resto',q:[-1,1],e:[{img:-5,fut:['teto',4]},{img:6}],r:['A telha ficou ótima. A viga embaixo dela, não.','Duzentos reais e uma foto do recibo. Rendeu mais que propaganda.']},{t:'Aprovar o orçamento completo',q:[-1,-1],e:[{cx:-.075,img:-9},{cx:-.075,img:-10}],r:['A palavra "adega" ficou um mês nos assuntos do momento.','A palavra "adega" ficou um mês nos assuntos do momento.']}],
  w:['A estrutura do telhado estava condenada.','Era uma telha quebrada.']},
/* ---------- deputado ---------- */
d_cpi:{c:'dep',t:'Assinar a CPI',pz:1,
  x:'Falta uma assinatura para abrir a CPI dos contratos do governo de {pref}. O autor, {n}, diz ter "provas de estarrecer".',
  inv:[{q:'Pedir para ver as provas antes',h:2,a:['Um recorte de jornal e um áudio de WhatsApp do cunhado.','Extratos, contratos e um servidor disposto a falar.']}],
  o:[{t:'Assinar',q:[-1,1],e:[{con:4,img:-5,cam:-3},{con:7,img:7}],r:['A CPI durou seis meses e concluiu que o cunhado fala demais.','O depoimento do servidor parou o estado numa quarta-feira.']},{t:'Não assinar e explicar por quê',q:[1,-1],e:[{img:4,art:3},{img:-6}],r:['"Quando houver prova, eu assino." Envelheceu bem.','As provas saíram no jornal no domingo. A sua explicação também.']},{t:'Sumir até a votação passar',q:[-1,-1],e:[{img:-4,art:-2},{img:-5,art:-2}],r:['Acharam você no restaurante da {casa}.','Acharam você no restaurante da {casa}.']}],
  w:['Não havia prova nenhuma.','As provas eram sólidas.']},
d_santa:{c:'dep',t:'A Santa Casa pede socorro',pz:2,
  x:'A Santa Casa de {b} fecha a maternidade em trinta dias se não vier ajuda. A provedora, {f}, chorou na sua sala.',
  inv:[{q:'Olhar o balanço da instituição',h:2,a:['Contas simples e honestas. O governo é que paga menos do que o parto custa.','A maternidade dá lucro. O dinheiro some no aluguel de um prédio da família da provedora.']}],
  o:[{t:'Juntar deputados e cobrar reajuste da tabela',q:[1,-1],e:[{bai:9,img:5,art:3},{bai:-3,img:-4}],r:['Doze deputados na porta da secretaria. O reajuste saiu.','O reajuste saiu, e o aluguel subiu no mesmo mês.']},{t:'Propor ajuda com troca da diretoria',q:[-1,1],e:[{bai:-6},{bai:9,img:6}],r:['Você pediu a cabeça da pessoa que segurava o hospital sozinha.','Diretoria nova, aluguel cancelado, berçário cheio.']},{t:'Fazer um discurso emocionado',q:[0,0],e:[{con:4,bai:-2},{con:4,bai:-2}],r:['O plenário aplaudiu de pé. A conta de luz não.','O plenário aplaudiu de pé. O senhorio também.']}],
  w:['O repasse era menor que o custo de cada parto.','A família da provedora lucrava com o aluguel.']},
d_lobby:{c:'dep',t:'O almoço do setor',pz:2,
  x:'Uma associação de empresas convida você para um almoço sobre "segurança dos produtos". Na sobremesa, entregam um projeto de lei pronto, com o seu nome.',
  inv:[{q:'Pedir a um consultor da {casa} que leia o texto',h:2,a:['"É bom. Obriga a avisar o que tem no rótulo."','"No artigo 7, proíbe o concorrente menor de vender."']}],
  o:[{t:'Apresentar o projeto, dizendo de onde veio',q:[1,-1],e:[{img:4,con:3,art:3},{img:-7,con:2}],r:['Contou quem escreveu e por que concordava. Ninguém tinha feito isso antes.','Você contou de onde veio. Não contou o que fazia. O pequeno comerciante contou.']},{t:'Reescrever com quem seria afetado',q:[0,1],e:[{en:-5,img:2},{en:-5,img:6,art:2}],r:['Ficou quase igual, com três meses a mais.','O artigo 7 sumiu e a feira inteira apareceu para agradecer.']},{t:'Assinar e aceitar o apoio de campanha',q:[-1,-1],e:[{din:40000,img:-5,fav:'A associação do almoço'},{din:40000,img:-8,fav:'A associação do almoço'}],r:['O projeto até era bom. O recibo, não.','A sobremesa saiu cara para os pequenos.']}],
  w:['O texto protegia o consumidor.','Um artigo eliminava os concorrentes menores.']},
d_prefpede:{c:'dep',t:'O prefeito de {b} quer exclusividade',pz:2,
  x:'O prefeito {n} promete os votos de {b} se você levar para lá todas as emendas do ano. "A cidade está comigo, {deputado}."',
  inv:[{q:'Fazer uma pesquisa pequena na cidade',h:1,a:['68% aprovam o prefeito. Ele elege até poste.','Ele tem 14% e uma investigação batendo na porta.']}],
  o:[{t:'Fechar um acordo público, com metas',q:[1,-1],e:[{bai:10,art:4},{bai:-6,img:-4}],r:['Acordo na praça, com lista de obras. A cidade anotou o seu nome.','Você subiu no palanque de quem a cidade queria ver descer.']},{t:'Dividir entre todas as regiões',q:[0,1],e:[{hum:2,bai:-3},{hum:3,img:3}],r:['Justo. E o prefeito foi procurar outro deputado.','O prefeito foi afastado em maio. As suas emendas, não.']},{t:'Falar direto com os moradores',q:[0,0],e:[{bai:4,en:-6},{bai:5,en:-6}],r:['Reunião boa, prefeito emburrado.','Descobriu que ninguém ali gostava dele.']}],
  w:['O prefeito era popular de verdade.','O prefeito não elegia nem síndico.']},
d_urgen:{c:'dep',t:'Votação de urgência às 23h',pz:1,
  x:'O governo pôs um projeto de 200 páginas em votação às 23h. O líder diz: "é só ajuste técnico, vota aí que a gente vai embora".',
  inv:[{q:'Pedir vinte minutos e ler com a equipe',h:2,a:['É técnico mesmo. Corrige datas e número de artigo.','Na página 141, a previdência dos professores muda de regra.']}],
  o:[{t:'Votar a favor',q:[1,-1],e:[{cam:4,art:3},{img:-8,hum:-3}],r:['Todo mundo dormiu antes da uma.','De manhã havia dois mil professores na porta, com o seu nome no cartaz.']},{t:'Obstruir e expor a página',q:[-1,1],e:[{cam:-6,img:-1,en:-8},{img:8,con:7,en:-8}],r:['Até as três da manhã, para corrigir uma vírgula.','A leitura ao vivo da página 141 teve mais audiência que a novela.']},{t:'Ir embora antes da votação',q:[-1,-1],e:[{img:-4},{img:-6}],r:['O painel registrou a ausência.','O painel registrou a ausência, e os professores também.']}],
  w:['Era mesmo um ajuste técnico.','A página 141 mexia na previdência dos professores.']},
d_viagem:{c:'dep',t:'Missão oficial na Europa',pz:3,
  x:'Convite para uma "missão de estudos" de dez dias em três países. A {casa} paga. O programa cabe em meia página.',
  inv:[{q:'Ligar para os anfitriões',h:1,a:['Visitas marcadas a hospitais e escolas, com ata e tradutor.','"Missão? Aqui consta um passeio de barco."']}],
  o:[{t:'Ir e publicar relatório e gastos',q:[1,-1],e:[{art:6,img:3,en:-8},{img:-8,en:6}],r:['Voltou com um modelo de triagem que três hospitais já copiaram.','O relatório tinha uma foto do barco.']},{t:'Recusar e contar o preço',q:[0,1],e:[{img:2,cam:-3},{img:7,con:4,cam:-3}],r:['Aplauso fácil. A visita teria sido útil.','O passeio de barco virou meme. Os colegas não riram.']},{t:'Participar por vídeo',q:[0,0],e:[{art:2},{img:1}],r:['A conexão caiu duas vezes, mas valeu.','Ninguém atendeu do outro lado. Estavam no barco.']}],
  w:['A missão era séria.','A missão era turismo.']},
d_boato:{c:'dep',t:'A denúncia contra um colega',pz:2,
  x:'{f}, ex-assessora do deputado {n}, conta que ele fica com parte dos salários do gabinete. Pede que você leve isso adiante.',
  inv:[{q:'Pedir os comprovantes e checar as datas',h:2,a:['Ela saiu um ano antes das datas que cita. Alguém ditou a história.','Transferências todo dia 5, sempre da mesma conta.']}],
  o:[{t:'Representar na comissão de ética',q:[-1,1],e:[{cam:-7,img:-5},{img:7,con:4,cam:-3}],r:['A história caiu em uma tarde. O seu nome ficou nela.','O processo andou. No plenário, uns três colegas pararam de sorrir.']},{t:'Orientar que ela procure o Ministério Público',q:[1,0],e:[{img:3,art:2},{img:2}],r:['O promotor viu as datas e arquivou. Você ficou fora da armadilha.','Andou devagar, mas andou. Sem o seu nome.']},{t:'Avisar o colega em segredo',q:[-1,-1],e:[{art:2,img:-4},{img:-7,fav:'O deputado {n}',fut:['servidora',3]}],r:['Ele agradeceu. Ela contou para todo mundo.','Ele agradeceu. Muito.']}],
  w:['A denúncia tinha sido montada.','Os repasses estavam nos extratos.']}});
PAUTA.dossie.c='-';

Object.assign(FUT,{
  barragem:{t:'A barragem cedeu',x:'A barragem rompeu de madrugada. O país inteiro pergunta quem sabia do sensor desligado.',e:{img:-20,hum:-10,lim:-12,cx:-.2}},
  montadora:{t:'A montadora vai embora',x:'A montadora anunciou o fechamento da fábrica. O desconto que você deu ainda vale por mais alguns anos.',e:{img:-8,hum:-5}},
  teto:{t:'O teto do palácio caiu',x:'O teto da sala de visitas desabou numa noite de chuva. A única vítima foi um lustre de 1922.',e:{img:-6,cx:-.025}},
  convdesv:{t:'O convênio que ninguém viu',x:'O dinheiro do convênio foi pago, e a obra não existe. O prefeito que assinou com você está sendo investigado.',e:{img:-7,hum:-1}},
  emdesv:{t:'A emenda sumiu',x:'O instituto que recebeu a sua emenda fechou as portas. No endereço funciona um salão de festas.',e:{img:-9,con:2}}});

Object.assign(EVT,{
  g_onda:{c:[],t:'Uma semana violenta',x:'Três ataques em {b} numa semana. As escolas fecharam mais cedo e a imprensa montou acampamento no palácio.',
    o:[{t:'Ir à região, ouvir e mandar uma força de investigação',q:[1,1],e:{cx:-.025,soc:6,bai:4,img:2,en:-10},r:'As prisões vieram em dez dias, com prova e sem tiroteio.'},{t:'Prometer guerra na televisão',q:[-1,-1],e:{con:5,soc:-3,img:-5},r:'A frase foi forte. Os ataques continuaram.'},{t:'Trocar o comandante',q:[0,0],e:{soc:1,img:-1},r:'Nome novo na porta, mesma escala na rua.'}]},
  g_fila:{c:[],t:'A foto do corredor',x:'Uma foto do hospital de {b} correu o país: onze macas no corredor e uma avó sentada no chão.',
    o:[{t:'Abrir leitos de emergência e ir pessoalmente',q:[1,1],e:{cx:-.04,sau:6,bai:4,img:2,en:-8},r:'A avó ganhou um leito e deu entrevista. Foi dura e foi justa.'},{t:'Dizer que a foto é antiga',q:[-1,-1],e:{img:-10},r:'O relógio na parede da foto marcava aquele dia.'},{t:'Culpar o governo anterior',q:[-1,-1],e:{img:-5,art:-1},r:'Alguém fez a conta de quantos meses você já governa.'}]},
  g_marcha:{c:['gov'],t:'Marcha dos prefeitos',x:'Oitenta prefeitos ocupam o saguão do palácio com faixas e um trator. Querem o repasse atrasado.',
    o:[{t:'Descer, ouvir e publicar um calendário',q:[1,1],e:{cx:-.03,hum:2,pref:7,img:3},r:'O trator foi embora com a faixa trocada: "obrigado, e estamos de olho".'},{t:'Receber só os do seu partido',q:[-1,-1],e:{pref:-7,img:-4},r:'Os outros sessenta deram entrevista no saguão.'},{t:'Mandar um secretário',q:[0,0],e:{pref:-2},r:'Ele voltou sem voz e com uma lista de quatro páginas.'}]},
  g_heli:{c:['gov'],t:'O helicóptero do estado',x:'O casamento do seu primo é no litoral. O piloto pergunta a que horas {o} senhor{a} quer decolar.',
    o:[{t:'Ir de carro',q:[1,1],e:{en:-6,img:2},r:'Seis horas de estrada. Você achou quatro buracos e mandou tapar.'},{t:'Ir de helicóptero, "por segurança"',q:[-1,-1],e:{img:-9,en:4},r:'A foto do pouso saiu antes da foto dos noivos.'},{t:'Não ir ao casamento',q:[0,0],e:{en:-3},r:'O primo entendeu. A tia, não.'}]},
  g_secvaza:{c:['gov'],t:'Reunião vazada',x:'Um jornal publicou, palavra por palavra, a reunião secreta sobre cortes no orçamento.',
    o:[{t:'Publicar o documento inteiro e explicar',q:[1,1],e:{img:4,art:1},r:'O vazamento perdeu a graça. A discussão ficou séria.'},{t:'Caçar o culpado no palácio',q:[-1,-1],e:{img:-4,art:-4},r:'A caçada também vazou.'},{t:'Negar a reunião',q:[-1,-1],e:{img:-7},r:'O áudio saiu no dia seguinte.'}]},
  d_plen:{c:['dep'],t:'Bate-boca no plenário',x:'Um colega chama você de "deputad{o} de uma cidade só" na frente das câmeras.',
    o:[{t:'Ler a lista das regiões que você atende',q:[1,1],e:{img:3,con:3},r:'Leu sem levantar a voz. A lista era comprida.'},{t:'Devolver com um palavrão',q:[-1,-1],e:{con:6,img:-7},r:'O corte tem dois milhões de visualizações e um pedido na comissão de ética.'},{t:'Sair do plenário',q:[0,0],e:{img:-1},r:'Ele falou sozinho por mais dez minutos.'}]},
  d_estr:{c:['dep'],t:'Pneu furado às dez da noite',x:'Você está numa estrada de terra, a caminho de {b}. A reunião era às oito e o celular não pega.',
    o:[{t:'Pedir carona e chegar com barro até o joelho',q:[1,1],e:{bai:6,en:-9,con:2},r:'Quarenta pessoas ainda esperavam. Ninguém falou de outra coisa por um mês.'},{t:'Voltar e remarcar',q:[-1,-1],e:{bai:-5},r:'Tinham feito um bolo.'}]}});
['foto','vizinha','padrinho','cansaco','bar','irmao','tv'].forEach(k=>EVT[k].c.push('dep','gov'));EVT.fake.c.push('dep','gov');EVT.escola.c.push('dep','gov');

ENTREV.forEach(e=>{if(e.c.includes('ver')&&e.c.includes('pref'))e.c.push('dep','gov')});
ENTREV.push(
  {c:['gov'],t:'"Governador, quando acaba a fila do hospital?"',tf:'"Governadora, quando acaba a fila do hospital?"',o:[['Dizer o prazo de cada unidade e o que falta',{img:4,con:1}],['"Até o fim do ano, acaba tudo."',{con:3,hum:2,img:-4}],['"A culpa é da falta de verba federal."',{img:-3}]]},
  {c:['gov'],t:'"O senhor andaria a pé, à noite, na capital?"',tf:'"A senhora andaria a pé, à noite, na capital?"',o:[['"Em alguns lugares, não. É nesses que a gente está trabalhando."',{img:4,con:2}],['"Com certeza! Está tudo seguro."',{img:-5}],['"Eu ando de carro."',{img:-4,con:1}]]},
  {c:['dep'],t:'"Deputado, quanto custa o seu gabinete por mês?"',tf:'"Deputada, quanto custa o seu gabinete por mês?"',o:[['Dizer o valor e onde está publicado',{img:5,con:1}],['"Menos que o dos outros."',{con:2,img:-2}],['"Não tenho o número aqui."',{img:-4}]]},
  {c:['dep'],t:'"Por que suas emendas vão para essa região?"',o:[['Mostrar o critério e o mapa completo',{img:4,hum:1}],['"Porque foi lá que votaram em mim."',{con:2,img:-4}],['"Pergunte ao governo."',{img:-2}]]});
Object.assign(AGENDA,{
  prefs:{t:'Reunião com os prefeitos',d:'Melhora a relação com todos eles. Pesa na eleição.',h:2,en:8,c:['dep','gov'],uma:3,run:()=>({txt:'Cada um trouxe uma pasta. A mais fina tinha quarenta páginas.',e:{pref:5,art:1}})}});
['atende','radio','redes','cafe','estuda','casa'].forEach(k=>AGENDA[k].c.push('dep','gov'));['capital','obra'].forEach(k=>AGENDA[k].c.push('gov'));
