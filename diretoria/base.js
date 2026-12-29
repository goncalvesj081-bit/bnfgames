'use strict';
/* DIRETORIA · base: utilidades, versão, save, som, nomes, escudos e rostos
   Scripts clássicos compartilham o escopo global (carregados em ordem pelo diretoria.html).
   Mapa do código e regras: CLAUDE.md na raiz do repositório. */
const $=document.getElementById('app');
const DEV=/[#&]dev\b/.test(location.hash);
{const m=location.hash.match(/seed=(\d+)/);if(DEV&&m){let a=(+m[1])>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}}
const R=(a,b)=>a+Math.random()*(b-a);
const RI=(a,b)=>Math.floor(R(a,b+1));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const chance=p=>Math.random()<p;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=x=>(x<0?'−':'')+'R$ '+Math.abs(Math.round(x)).toLocaleString('pt-BR');
const tx=(v,G)=>typeof v==='function'?v(G):v;
const hashS=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
/* ordem embaralhada estável: nunca use sorteio em funções chamadas pelo render() */
const sord=(n,key)=>[...Array(n).keys()].sort((a,b)=>hashS(key+':'+a)-hashS(key+':'+b));
const poisson=l=>{let L=Math.exp(-l),k=0,p=1;do{k++;p*=Math.random()}while(p>L);return k-1};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const f1=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');

const mi=x=>{const a=Math.abs(x),sg=x<0?'−':'';return a>=1e9?sg+'R$ '+(a/1e9).toFixed(a>=1e10?1:2).replace('.',',')+' bi':a>=1e6?sg+'R$ '+(a/1e6).toFixed(a>=1e8?0:1).replace('.',',')+' mi':a>=1e3?sg+'R$ '+Math.round(a/1e3)+' mil':money(x)};
const VERSION='1.27.0',SAVE_VERSION=12,KEY='diretoria_v1';
const CHANGELOG=[
  {v:'1.27.0',d:'29/12/2026',t:'Jogo grande e situações novas',i:['Jogo grande: em clássico, mata-mata decisivo e última rodada que vale vaga, você vê o placar do intervalo e decide o que fazer. A escolha muda o segundo tempo.','Onze pautas novas, com fato escondido e consequência: show no estádio, venda do mando de campo, bloqueio de receitas, desconto à vista na dívida, empresário do garoto da base, invasão do sistema, cartão sob suspeita, comprador que não paga, documentário, material esportivo e denúncia interna.','Convocação para a seleção: jogador de alto nível pode ser chamado, desfalca o time na rodada e volta melhor, igual ou machucado.','Doze eventos novos, seis perguntas de coletiva, seis compromissos na agenda e duas conquistas.']},
  {v:'1.26.1',d:'29/12/2026',t:'Clássico de verdade',i:['A pauta do ingresso agora sai da tabela: mostra o clássico em casa das próximas semanas, com a semana do jogo, e o preço vale para aquela partida. Sem clássico à vista na posse, a pauta trata do próximo jogo em casa e não chama de clássico.','Clubes com rivais conhecidos não ganham mais um clássico inventado contra um vizinho qualquer. Entraram clássicos que faltavam, como Santos x São Paulo, Santos x Palmeiras e América-MG x Atlético-MG e Cruzeiro.','A previsão de público do clássico agora bate com o público do jogo.','Quem está com essa pauta aberta tem o adversário corrigido ao abrir o jogo.']},
  {v:'1.26.0',d:'29/12/2026',t:'Jogos salvos e casos reais',i:['Jogos salvos: seis espaços para guardar carreiras diferentes, abrir, salvar por cima ou apagar. O jogo atual continua salvando sozinho. O botão fica na capa, no menu, no topo do celular e na aba Clube.','Modo Caso real, na candidatura: 40 clubes começam com a dívida que têm nos balanços de 2025, como o Atlético-MG com R$ 2,66 bilhões e o Corinthians com R$ 2,76 bilhões.','No caso real, receita, folha e preços acompanham o tamanho do clube, e cada caso tem uma meta de dívida para o fim da 3ª temporada. A divisão entre credores, os juros e as parcelas são do jogo.','Começar uma nova carreira não apaga mais o mandato na hora: ele só é trocado quando você registra a candidatura.']},
  {v:'1.25.0',d:'21/12/2026',t:'Categorias de base',i:['A aba Elenco agora tem a parte Base: os garotos de 15 a 19 anos ficam lá, fora do profissional, com força, evolução na temporada e potencial provável.','Você decide quem sobe ao profissional (primeiro contrato de três temporadas), observa um garoto para estreitar o potencial (1 hora) ou dispensa.','Os garotos evoluem todo mês, mais rápido com a base melhor e com técnico formador. O coordenador avisa quando um está pronto. Aos 20 anos, quem tem nível sobe e o resto sai.','Turma nova a cada temporada, Torneio Nacional Sub-20 no meio do ano e eventos: proposta do exterior pela joia, alojamento e o pai que cobra chance.','A peneira e o olheiro da agenda mandam os garotos para a base. Com o elenco abaixo do mínimo, sobem primeiro os da base.']},
  {v:'1.24.1',d:'21/12/2026',t:'Elenco mínimo',i:['O elenco não fica mais abaixo de 18 jogadores: quando falta gente, a base sobe garotos nas posições mais carentes (inclusive num save que já esteja com menos).','Com o elenco no mínimo, não dá para vender nem pôr jogador à venda, e o diretor não traz propostas de venda.','Com menos de 22 jogadores, o diretor traz mais reforços por janela.']},
  {v:'1.24.0',d:'21/12/2026',t:'Jogos com vida, vestiário, rival e vida do presidente',i:['O resultado do jogo traz os lances: gols com minuto, autor e assistência, pênaltis, expulsões, o destaque e o melhor em campo, e a reação do jornalista, da organizada e do presidente rival.','Na aba Elenco, o Vestiário mostra quem manda lá dentro: capitão, craque, veterano e revelação, cada um com personalidade própria, e eventos com eles (aumento, briga, renovação, mentor).','Na aba Clube aparece o rival, com presidente fictício, estilo e retrospecto. Ele provoca, aposta, disputa reforços e assedia a sua revelação.','Vida pessoal na aba Clube, parte Presidente: energia e família, folga com a família na agenda, cansaço que tira horas, aniversário e a opção de se aposentar, com sucessor escolhido e um epílogo dos cinco anos seguintes.']},
  {v:'1.23.4',d:'21/12/2026',t:'Correção',i:['O título dos compromissos da agenda com nome de pessoa (almoço com o jornalista, café com o decano) aparecia como código.']},
  {v:'1.23.3',d:'21/12/2026',t:'Coletiva coerente',i:['Na primeira temporada num clube, o jornalista fala de quem acabou de chegar, e não mais de "melhor presidente da história".','A pergunta sobre a coluna do jornalista vem de outro veículo, e não dele mesmo.']},
  {v:'1.23.2',d:'21/12/2026',t:'Aba Clube organizada',i:['A aba Clube agora tem quatro partes: Clube (identidade, estádio, obras e temporadas), Presidente (perfil, carreira e conquistas), Galeria (troféus, recordes, ambições e ídolos) e Diário.','As ambições também são por clube: as cumpridas em clubes anteriores aparecem marcadas, e as de passagens antigas foram refeitas pelas taças.']},
  {v:'1.23.1',d:'21/12/2026',t:'Conquistas por clube',i:['As conquistas não zeram mais ao trocar de clube: cada clube guarda as suas, e a aba Clube mostra a carreira inteira ou um clube de cada vez.','"Leu o manual" é do presidente e vale em todos os clubes.','Passagens de versões antigas recuperam as conquistas que dá para refazer pelas taças e pelo legado.']},
  {v:'1.23.0',d:'21/12/2026',t:'Perfil e personalidade',i:['Perfil do presidente na aba Clube: nome, tratamento, idade, formação, temperamento, lema, cor do avatar e clube do coração. Formação e temperamento mudam o peso das suas escolhas.','Cada clube tem identidade própria: cultura (de massa, de tradição, formador, do interior ou emergente), torcida organizada, imprensa local, jornalista que cobre o clube e conselheiro decano.','Mais de 25 perguntas novas na coletiva, 12 eventos e 8 compromissos de agenda, muitos com a cara do clube e do presidente.','Despedida: botões de voltar, pausar e avançar, cartões mais lentos, e o voltar do celular recua um cartão. Despedidas antigas recuperam a divisão e a dívida do começo.']},
  {v:'1.22.2',d:'21/12/2026',t:'Despedida em capítulos',i:['A despedida agora junta o mosaico da torcida, a retrospectiva da passagem e a edição especial do jornal.']},
  {v:'1.22.1',d:'21/12/2026',t:'Despedida redesenhada',i:['A despedida do clube foi refeita em pixel art, com letras desenhadas à mão.','Na aba Clube, em Carreira do presidente, cada clube antigo tem o botão "Rever a despedida".']},
  {v:'1.22.0',d:'21/12/2026',t:'Fim de ciclo',i:['Na tela de fim de temporada, se nenhum clube fez convite, dá para anunciar o fim do ciclo: três clubes te procuram, e você pode aceitar um ou recusar todos e continuar.']},
  {v:'1.21.4',d:'21/12/2026',t:'A surpresa ficou mais bonita',i:['Ainda é surpresa. Mas agora em pixel art.']},
  {v:'1.21.3',d:'21/12/2026',t:'Uma surpresa',i:['Uma surpresa para quem deixa um clube pela porta da frente. Só vendo.']},
  {v:'1.21.2',d:'21/12/2026',t:'Torcida e estádio no legado',i:[
    'O clube que você deixa fica com a torcida, o estádio novo (uma obra em andamento é terminada), as obras, a base e os sócios.',
    'A torcida do clube antigo continua mudando: cresce com títulos e G4 e cai com rebaixamento. O estádio novo rende dinheiro e faz a força cair mais devagar.',
    'Se um dia você voltar a esse clube, encontra tudo o que deixou, inclusive o caixa que sobrou.']},
  {v:'1.21.1',d:'21/12/2026',t:'Bilhão e legado',i:[
    'Valores a partir de R$ 1 bilhão aparecem em "bi" (R$ 1,22 bi).',
    'Legado: ao aceitar um convite, o clube que você deixa fica com a força do elenco que você montou e vive do caixa e da aplicação que ficaram. A força cai devagar até o dinheiro acabar.',
    'Na Carreira do presidente (aba Clube), cada clube antigo mostra a divisão, a posição, a força e quanto ainda resta do caixa que você deixou.']},
  {v:'1.21.0',d:'21/12/2026',t:'Receita que acompanha o sucesso',i:[
    'O valor da camisa agora leva em conta o tamanho da torcida, os títulos recentes e a Libertadores, não só a divisão.',
    'Patrocínio master defasado: dá para pedir reajuste (2 h, uma vez por temporada). Se recusarem, dá para romper pagando três meses de multa e ouvir o mercado.',
    'O almoço com o patrocinador renova com reajuste ao valor de mercado, não mais nas mesmas condições.',
    'Premiação do Brasileiro pela colocação final, nas quatro séries (na Série A, de R$ 5 mi a R$ 48 mi; valores do jogo).',
    'Ingressos de R$ 100 e R$ 150, e aviso quando o estádio lota.']},
  {v:'1.20.0',d:'21/12/2026',t:'Tamanho da torcida',i:[
    'O clube tem um número de torcedores (estimativa do jogo), na aba Clube. Ele cresce com títulos, acessos, ídolos, estádio novo e clássicos, cai com rebaixamento e temporada sem conquistas, e varia um pouco todo mês com o humor da torcida.',
    'O porte da torcida passa a sair desse número: torcida maior traz mais público, sócios, cota de TV e patrocínios. A capacidade do estádio não muda sozinha: para isso há as obras e o estádio novo.',
    'Pesquisa anual nas manchetes e, na aba Análise, o gráfico da torcida com a variação de cada temporada e os motivos.',
    'Saves antigos: a torcida é calculada refazendo a conta das temporadas já jogadas.']},
  {v:'1.19.2',d:'21/12/2026',t:'Teto de sócios',i:[
    'Os sócios cresciam sem limite (um clube pequeno chegava a 2 milhões). Agora há um teto pelo porte da torcida, a divisão, o programa de sócios, o estádio novo e o patamar do clube, e o crescimento desacelera perto dele.',
    'Saves com sócios acima do teto voltam ao teto ao carregar.']},
  {v:'1.19.1',d:'21/12/2026',t:'Ambições conferidas toda semana',i:[
    'As ambições passam a ser conferidas toda semana, e não só no fim da temporada. Uma cria que chega a força 85 na virada do ano já conta (antes ficava "em aberto" até o fim da temporada seguinte).']},
  {v:'1.19.0',d:'19/12/2026',t:'Estádio novo',i:[
    'Estádio novo (aba Clube): estudo de viabilidade, escolha entre três terrenos (reformar o atual, terreno da prefeitura ou terreno comprado), com consulta à prefeitura sobre a licença.',
    'Financiamento com o caixa, com o banco de fomento ou com uma construtora parceira, e naming rights opcionais (luvas na assinatura e mensalidade por 10 temporadas).',
    'Obra de mais de uma temporada, com medições mensais na aba Prazos, aditivos, greve e embargo pela licença. Medição atrasada para a obra.',
    'Na inauguração: capacidade maior, mais público, camarotes, mais sócios e a festa de estreia.']},
  {v:'1.18.0',d:'19/12/2026',t:'Exigência e convites',i:[
    'Patamar do clube (Clube grande, Campeão, Dinastia): quanto mais você ganha, mais duras as metas do Conselho e mais cara a meta perdida. Na Dinastia, o Conselho cobra uma taça por temporada.',
    'A torcida cobra posição na Série A quando o clube está fora do topo, e os 3 rivais mais fortes da divisão se reforçam a cada temporada.',
    'Dinheiro parado vira cobrança: liberar verba extra para reforços, prometer obra ou segurar a reserva (cada vez pior com a torcida).',
    'Depois de temporada vitoriosa, o elenco pede premiação.',
    'Convites de outros clubes: com prestígio, clubes em crise, gigantes fora da elite e projetos de acesso chamam você no fim da temporada ou depois do fim do mandato. Aceitar leva a carreira para outro clube no mesmo mundo, e a passagem anterior vai para a galeria.',
    'Aba Clube: carreira do presidente, com cada clube e as taças.']},
  {v:'1.17.4',d:'19/12/2026',t:'Jogos da última semana',i:[
    'Os jogos da última semana (final do Mundial e outros) aparecem antes do resumo da temporada, em vez de serem pulados.',
    'Jogo único vencido no tempo normal não aparece mais como "decidido nos pênaltis".']},
  {v:'1.17.3',d:'19/12/2026',t:'Mundial no painel',i:[
    'O Mundial de Clubes aparece no Próximo jogo do Painel: adversário, semana, força e os resultados da semifinal e da final.']},
  {v:'1.17.2',d:'19/12/2026',t:'Aplicação mais clara e resgate parcial',i:[
    'A aplicação mostra o saldo já com o rendimento, quanto você aplicou e quanto rendeu no último mês.',
    'Dá para resgatar só uma parte. Antes da carência, perde-se só o rendimento ganho desde o último aporte, não o acumulado inteiro.']},
  {v:'1.17.1',d:'19/12/2026',t:'Assédio com revenda',i:[
    'No assédio pelo craque, nova opção: vender por 75% da oferta e ficar com 20% de uma revenda futura do jogador. O dinheiro da revenda chega meses depois e aparece ligado à decisão no diário.']},
  {v:'1.17.0',d:'18/12/2026',t:'Diário da presidência, ídolos e assédio',i:[
    'Diário da presidência (aba Clube): cada decisão importante fica registrada (pautas, eventos, diretor, reforços, vendas, patrocínio, técnico, empréstimos, obras, SAF, promessas) com o que veio dela.',
    'Consequências que chegam semanas depois agora dizem de onde vieram: "Por causa de: aprovou fulano sem exame médico, semana 4 de 2027". O fim de temporada mostra as decisões que voltaram.',
    'Ídolos: jogador que passa três temporadas ou mais entre os melhores do elenco, ajudando em acessos e títulos, vira ídolo (cria da base vira mais rápido). Vender um ídolo revolta a torcida; deixá-lo sair sem renovar também.',
    'Despedida: quando um ídolo pendura as chuteiras, você escolhe a homenagem (jogo de despedida, embaixador do clube ou só uma nota).',
    'Assédio pelo craque: na janela, um clube maior ou de fora quer o seu melhor jogador. Converse com ele para saber se quer ir (o empresário sempre diz que sim) e decida: vender, pedir mais, segurar com aumento ou recusar. Segurar quem quer ir tem preço.',
  ]},
  {v:'1.16.2',d:'18/12/2026',t:'Parcelas depois da amortização',i:[
    'Corrigido: depois de amortizar, as parcelas em aberto de uma dívida podiam somar mais que o saldo (três parcelas de R$ 330 mil para uma dívida de R$ 336 mil). Agora elas são cortadas até o saldo, e as que zeram somem.',
    'A parcela nova do mês desconta as parcelas que ainda estão em aberto da mesma dívida.',
    'Saves com esse problema são consertados ao abrir o jogo.',
  ]},
  {v:'1.16.1',d:'18/12/2026',t:'SAF: retirar da pauta',i:[
    'Na sabatina da SAF, o botão "Retirar da pauta" cancela a votação e recusa a proposta (Conselho −2).',
    'Levar a SAF ao Conselho agora pede um segundo toque de confirmação, para evitar clique sem querer.',
  ]},
  {v:'1.16.0',d:'18/12/2026',t:'Desafios em sequência',i:[
    'Quando um desafio termina, cumprido ou não, o painel oferece três novos no espírito da Escalada, montados a partir da divisão atual: Próximo degrau (subir uma divisão em 2 temporadas), Rumo à elite (chegar à Série A) e Subir no azul (subir e terminar sem dívida).',
    'Na Série A, os desafios viram No topo (entre os 4), Taça na mão (título) e Elite no azul (Série A sem dívida).',
    'Cada desafio cumprido vale Conselho +8 e torcida +5, e pode ser cumprido antes do prazo. Dá para dispensar e seguir sem desafio.',
  ]},
  {v:'1.15.5',d:'18/12/2026',t:'Clube sem dívida',i:[
    'Com a dívida zerada, o evento "O repórter da dívida" não aparece mais.',
    'Assembleia de contas, pedido de afastamento e debate têm perguntas próprias para o clube sem dívida (como manter assim, por que guardar dinheiro, obra sem dívida para pagar).',
    'Promessa de campanha sobre a dívida vira "seguir sem dívida" quando o clube não deve nada, e é cumprida se a dívida continuar zerada.',
    'A conquista "A dívida pela metade" não é mais dada a quem herdou o clube sem dívida.',
    'Proposta de SAF para clube sem dívida mostra "nenhuma" na dívida assumida.',
    'Desafio Escalada: o acesso já garantido na temporada (campeão ou classificado no mata-mata) conta no progresso e tira o aviso "em risco".',
  ]},
  {v:'1.15.4',d:'18/12/2026',t:'Fim do contrato no elenco pelo celular',i:[
    'A tabela de jogadores mostra até quando vai o contrato (coluna Até) também no celular, e dá para ordenar por ela.',
  ]},
  {v:'1.15.3',d:'18/12/2026',t:'Salário no elenco pelo celular',i:[
    'A tabela de jogadores mostra o salário mensal também no celular, e dá para ordenar por ele.',
    'No celular, títulos mais curtos (Id., Pot.) e o botão "Vender" para a tabela caber na tela.',
  ]},
  {v:'1.15.2',d:'18/12/2026',t:'Mais perguntas no rádio',i:[
    'O programa de rádio agora tem 9 perguntas (rival, técnico, dívida, reforços, preço do ingresso, arbitragem, base, ouvinte bravo e venda do craque) e não repete as que saíram nas últimas vezes.',
    'A pergunta da dívida só aparece com o clube devendo, e a dos reforços só com a janela aberta.',
  ]},
  {v:'1.15.1',d:'18/12/2026',t:'Abas no celular',i:[
    'No celular, a barra de abas e a de indicadores não voltam mais para o começo ao trocar de aba: ficam onde estavam, com a aba aberta sempre à vista.',
  ]},
  {v:'1.15.0',d:'18/12/2026',t:'Proposta de SAF e reunião de planejamento',i:[
    'Proposta de SAF: de vez em quando um grupo investidor quer comprar o futebol do clube. Ele aporta dinheiro em parcelas anuais e assume parte da dívida, em troca de uma participação, de metas e de dividendos.',
    'Dá para pedir uma auditoria e referências (o investidor pode não ter fôlego, pagar atrasado ou ser sólido), negociar o valor, recusar ou levar ao Conselho, que vota depois de uma sabatina com alternativas.',
    'SAF aprovada: dívidas mais caras quitadas, parcelas no início de cada temporada, meta do investidor e dividendo sobre o lucro. Investidor sem lastro pode romper o acordo e devolver parte da dívida.',
    'Reunião de planejamento antes de cada janela de transferências: o técnico diz o que precisa, em ordem, você define a verba e quem fecha as contratações (o diretor, dentro da verba, ou você, nome a nome).',
    'Com o diretor fechando, ele contrata sozinho as carências do técnico até a verba acabar e avisa cada contratação. A aba Elenco mostra quanto da verba já foi gasto.',
    'Manual: verbetes sobre SAF e amortização.',
  ]},
  {v:'1.14.0',d:'18/12/2026',t:'Manchetes, desafios, galeria e ambições',i:[
    'O Apito: três manchetes por semana no Painel, a partir do que aconteceu (jogos, clássicos, vendas, reforços, atrasos, Conselho, obras). Jornal fictício.',
    'Modo desafio na candidatura: Terra arrasada (dívida 2,5 vezes maior e folha em aberto), Escalada (subir duas divisões com clube da C ou da D) e Sem banco. Avaliado no fim do 1º mandato.',
    'Galeria do clube (aba Clube): sala de troféus, recordes da gestão (maior venda, público, goleada, sequência de vitórias, pontos) e crias da base vendidas.',
    'Ambições: 12 metas de longo prazo para quem já arrumou a casa (tetra, campanha invicta, 90 pontos, tríplice coroa, tri da América, Mundial, mar de sócios, venda do século e outras). Cada uma vale Conselho +5 e torcida +5.',
    'Mundial de Clubes para o campeão da Libertadores: semifinal na semana 39 e final na 40, em campo neutro, contra clubes fictícios (formato do jogo).',
    'Galeria de presidentes na capa e no fim do mandato, guardada no aparelho.',
    'Corrigido: no resumo da semana, o placar de jogo fora de casa aparecia invertido.']},
  {v:'1.13.0',d:'18/12/2026',t:'Amortizar e aplicar',i:[
    'Finanças: dá para amortizar parte de uma dívida, sem precisar quitar tudo. A parcela continua a mesma, e os juros do mês seguinte já caem.',
    'Aplicação financeira: rende 0,8% ao mês, com carência de 4 semanas (resgatar antes perde o rendimento). Rende menos que a dívida dos bancos: pagar dívida cara costuma valer mais.',
    'Dinheiro aplicado não paga a folha. Com folha atrasada e dinheiro aplicado, o Conselho cobra todo mês.',
    'Manual: "Amortizar ou aplicar".']},
  {v:'1.12.2',d:'18/12/2026',t:'Análise: filtros e semana atual',i:[
    'Os filtros da aba Análise agora são por temporada: "Temporada" mostra só a atual, "2 temporadas" a atual e a anterior, "Tudo" todo o histórico guardado.',
    'Os gráficos terminam na semana em curso ("agora"), com os mesmos valores dos cartões do topo.']},
  {v:'1.12.1',d:'18/12/2026',t:'Revenda corrigida',i:[
    'Cláusula de revenda: quando o jogador ainda não tinha sido revendido, o aviso dizia que a cláusula continuava valendo, mas ela sumia. Agora ela continua de fato e paga em até três tentativas.',
    'A aba Elenco lista as cláusulas de revenda em aberto.']},
  {v:'1.12.0',d:'18/12/2026',t:'Série B no formato real',i:[
    'Série B como a de 2027: 38 rodadas em turno e returno; sobem direto os 2 primeiros.',
    'Playoff de acesso: 3º x 6º e 4º x 5º, em ida e volta, com a volta na casa do mais bem colocado. Os dois vencedores também sobem. Empate no agregado: passa o mais bem colocado (a conferir).',
    'A temporada passa a ter 40 semanas (março a dezembro) para caber o playoff. Saves em andamento mudam na próxima temporada.']},
  {v:'1.11.0',d:'18/12/2026',t:'Série C no formato real',i:[
    'Série C como a de 2027: primeira fase em turno único; os 8 primeiros vão a dois quadrangulares (1º, 4º, 5º e 8º; 2º, 3º, 6º e 7º) em turno e returno.',
    'Sobem os 2 primeiros de cada quadrangular, e os líderes decidem o título numa final de ida e volta.',
    'Caem só os 2 últimos da primeira fase, enquanto a Série C cresce para 28 clubes. Depois disso, o jogo rebaixa 6 por temporada (a conferir).',
    'Tabela da Série C com a final, os quadrangulares e a primeira fase; metas do Conselho com a vaga no quadrangular.']},
  {v:'1.10.0',d:'18/12/2026',t:'Agenda viva e coletiva variada',i:[
    'Agenda da semana: além da reunião com o elenco e da coletiva, três compromissos que mudam toda semana, conforme a situação do clube. São 16 ao todo: olheiro no interior, treinos da base (potencial mais preciso), estudo do adversário, negociação com credor, torcida organizada, rádio, ação social, patrocinadores, prefeitura, departamento médico, auditoria, homenagem aos ídolos, conselheiros indecisos, treino aberto e conversa com um titular insatisfeito.',
    'Vários têm custo, risco ou uma escolha, e o resultado aparece num aviso.',
    'Coletiva: dez perguntas novas (clássico, Copa do Brasil, continental, obra, patrocínio, oposição, estilo do técnico, ingresso, lesões e base). A pergunta da folha atrasada também respeita um intervalo, de 4 semanas.',
  ]},
  {v:'1.9.0',d:'17/12/2026',t:'Clássicos, vendas, patrocínio, continentais e técnico',i:[
    'Clássicos: cada clube tem o seu rival (os clássicos conhecidos; sem par conhecido, o rival do mesmo estado). Clássico enche o estádio e mexe mais com a torcida; ganhar ou perder todos os clássicos da temporada pesa no Conselho.',
    'Vendas pelo diretor: na janela, ele traz as propostas pelos jogadores. Você aprova ou recusa. Pelas crias da base, dá para vender com 20% de uma revenda futura, recebendo menos agora.',
    'Patrocínio master negociado: três empresas, com valor, duração e bônus por acesso ou título. Dá para investigar a empresa e fazer uma contraproposta.',
    'Libertadores e Sul-Americana: do 1º ao 6º da Série A (e o campeão da Copa do Brasil) vão à Libertadores; do 7º ao 12º, à Sul-Americana. Grupo de quatro e mata-mata, com cotas e prêmios. Adversários estrangeiros fictícios.',
    'Técnico com perfil (equilibrado, aposta na base, ofensivo, retranqueiro ou motivador) e mercado de técnicos na aba Elenco.',
    'Entrevista coletiva não vira fábrica de pontos: a mesma pergunta só volta depois de 12 semanas, coletivas seguidas rendem cada vez menos (as perdas continuam inteiras) e as respostas aparecem em ordem embaralhada. A reunião com o elenco toda semana também rende menos.',
  ]},
  {v:'1.8.0',d:'17/12/2026',t:'Política no Conselho',i:[
    'Oposição com líder e força, que cresce quando o Conselho cai, o time perde ou o caixa fica negativo.',
    'Assembleia de prestação de contas no meio de cada temporada: três perguntas dos conselheiros, por alternativa, e a votação das contas.',
    'Pedido de afastamento: com o Conselho muito baixo e a oposição forte, você se defende em plenário. O afastamento precisa de dois terços dos votos.',
    'Campanha da reeleição nas últimas semanas do mandato: pesquisa de intenção de voto, visita a conselheiros, debate com o candidato da oposição e promessa de campanha, cobrada na temporada seguinte.',
    'O diretor de futebol varia a posição dos reforços: busca entre as posições mais carentes e não repete a de uma proposta que ainda espera a sua decisão.',
  ]},
  {v:'1.7.0',d:'17/12/2026',t:'Evolução da base',i:[
    'Aba Análise: gráfico da evolução de cada jogador revelado pela base, temporada a temporada, com a faixa de potencial provável e o nível da série.',
    'Os garotos continuam no gráfico depois dos 21 anos, enquanto estiverem no elenco. Em saves antigos, o histórico começa na temporada atual.',
  ]},
  {v:'1.6.0',d:'17/12/2026',t:'Potencial, ordenação e Análise',i:[
    'Jovens de até 23 anos têm um potencial escondido. O elenco mostra a faixa provável, que fica mais estreita com a base melhor e com um diretor de mais faro.',
    'Os reforços jovens trazidos pelo diretor também mostram o potencial provável.',
    'A tabela de jogadores ordena por qualquer coluna: toque no título da coluna (de novo inverte a ordem).',
    'Aba Análise: gráficos de caixa e dívida, indicadores, posição na tabela, receitas e despesas por mês, força do time contra o nível da série e força por posição. Cada gráfico tem a tabela com os números.',
  ]},
  {v:'1.5.0',d:'17/12/2026',t:'Copa do Brasil',i:[
    'Copa do Brasil no formato de 2027: 128 clubes, jogo único da 1ª à 4ª fase, ida e volta da 5ª fase à semifinal e final única.',
    'A Série A entra na 5ª fase; os campeões da Série C e da Série D entram na 3ª. Os jogos da copa são no meio da semana, além da rodada.',
    'Cada fase alcançada paga uma cota, e o título vale um prêmio grande. Cair para clube de série abaixo é zebra e custa torcida e Conselho.',
    'A copa aparece no Painel, na aba Tabela e no resumo da temporada.']},
  {v:'1.4.0',d:'17/12/2026',t:'Entrevista com escolhas e obras',i:[
    'Entrevista coletiva de verdade: três perguntas dos repórteres, conforme a fase do clube (salário atrasado, sequência de derrotas, arbitragem, dívida, janela, joia da base, meta do Conselho). Você responde escolhendo uma alternativa, sem escrever nada.',
    'Promessa feita na coletiva é cobrada: quem promete pagar a folha e não paga perde o vestiário.',
    'Obras e melhorias a qualquer momento, sem esperar pauta: centro de treinamento, categorias de base, departamento médico, estádio, programa de sócio-torcedor e loja. Três níveis cada, à vista ou em 10 parcelas.']},
  {v:'1.3.0',d:'17/12/2026',t:'Diretor de futebol',i:[
    'Você não contrata mais jogador direto: contrata o diretor de futebol, e ele traz os reforços para você aprovar ou vetar.',
    'Cada candidato tem faro (estrelas), estilo (garimpeiro, equilibrado ou medalhão) e salário. O caráter só aparece nas referências, que custam 2 horas.',
    'Você define o orçamento da janela: Economia, Equilíbrio ou Investir.',
    'Antes de aprovar, dá para pedir exame médico independente. Diretor que cobra comissão por fora infla o preço, e a conta chega semanas depois.',
    'Trocar ou demitir o diretor custa multa de três salários.',
    'Novo verbete no Manual: Delegar e controlar.']},
  {v:'1.2.0',d:'17/12/2026',t:'Série D com grupos e metas da temporada',i:[
    'A Série D agora tem os 96 clubes de 2027, em 16 grupos regionais de 6, como a competição real.',
    'Os 4 primeiros de cada grupo vão ao mata-mata de ida e volta, com pênaltis em caso de empate no agregado.',
    'Sobem 6: os semifinalistas e os 2 vencedores do playoff entre os eliminados nas quartas. Da Série C caem 6.',
    'Metas do Conselho: no início de cada temporada, uma meta esportiva e metas financeiras. Elas aparecem no Painel e contam para o Conselho e para a reeleição.',
    'Saves antigos continuam: a temporada em andamento termina no formato antigo e a próxima já começa com os grupos.']},
  {v:'1.1.0',d:'17/12/2026',t:'Clubes reais e quatro divisões',i:[
    'Clubes reais das Séries A, B, C e D, com a composição de 2027 (acessos e rebaixamentos de 2026); escudos genéricos, só com as cores',
    'Escolha qualquer clube de qualquer divisão: receita, folha, dívida, estádio e torcida variam com a divisão e o porte do clube',
    'Temporada de 38 semanas: Séries A e B em turno e returno; C e D em turno único, com meses sem jogo',
    'Sobem e caem quatro clubes entre cada divisão (formato simplificado)',
    'Tela cheia em todo o BNF GAMES',
    'Mandatos começados na versão 1.0.0 continuam com os clubes e o calendário antigos']},
  {v:'1.0.0',d:'17/12/2026',t:'Primeiro mandato',i:[
    'Eleição no Conselho Deliberativo, com perguntas sobre finanças e ética',
    'Pautas na sua mesa: investigue antes de decidir e veja as consequências semanas depois',
    'Patrocínio de casa de apostas, venda da joia da base, veterano caro, empréstimo ou antecipação da TV, ação trabalhista, preço do ingresso, técnico em crise, torcida organizada, reforma do CT',
    'Folha, parcelas e acordos com vencimento: atrasar tem preço',
    'Dívidas com juros mensais, renegociação com credores e crédito na praça',
    'Elenco, mercado da bola, contratos que vencem e três divisões com acesso e rebaixamento',
    'Manual do Dirigente, citado no feedback de cada decisão',
    'Mandato de três temporadas, reeleição, afastamento pelo Conselho e conquistas']}];
const ROADMAP=[
  {t:'Conselho com grupos',d:'Conselheiros com interesses próprios: resultado, finanças, tradição.'}];

/* ---------- save ---------- */
const store={mem:{},set(k,v){try{localStorage.setItem(k,v)}catch(e){this.mem[k]=v}},get(k){try{const r=localStorage.getItem(k);return r===null?(this.mem[k]||null):r}catch(e){return this.mem[k]||null}},del(k){try{localStorage.removeItem(k)}catch(e){}delete this.mem[k]}};
let S=null;
const UI={screen:'cover',tab:'painel',setup:{nome:'',sx:'m',clube:null,div:'B'},modal:null,toast:null,mute:store.get('diretoria_mute')==='1',tabDiv:null,open:null};
function save(){if(S){S.sv=SAVE_VERSION;store.set(KEY,JSON.stringify(S))}}
/* campo novo entra aqui, de forma aditiva, subindo SAVE_VERSION */
function migrate(s){if(!s)return s;s.sv=s.sv||1;
  if(s.sv<2&&s.g){/* 1.0.0: clubes fictícios em 3 divisões, temporada de 18 semanas */s.g.sems=18;s.g.clubs.forEach(c=>{if(!c.por)c.por=2;if(c.uf==null)c.uf=''});if(!s.g.fix.D){s.g.fix.D=[];s.g.tab.D={}}}
  if(s.g&&!s.g.sems)s.g.sems=38;
  if(s.sv<3&&s.g&&s.g.st&&s.g.st.atrF==null)s.g.st.atrF=0;
  if(s.sv<4&&s.g){s.g.props=s.g.props||[];s.g.dirOrc=s.g.dirOrc||'eq'}
  if(s.sv<5&&s.g){s.g.obras=s.g.obras||{};if(s.g.obra===undefined)s.g.obra=null;if(s.g.prom===undefined)s.g.prom=null}
  if(s.sv<6&&s.g&&s.g.copa===undefined)s.g.copa=null;
  if(s.sv<10&&s.g){const g=s.g;['vendP'].forEach(k=>{if(!g[k])g[k]=[]});['patOf','tecCand','cont','contProx'].forEach(k=>{if(g[k]===undefined)g[k]=null});if(g.tec&&!g.tec.est)g.tec.est='equil'}
  if(s.sv<9&&s.g){if(!s.g.consH)s.g.consH=[];if(s.g.camp===undefined)s.g.camp=null;if(s.g.promC===undefined)s.g.promC=null}
  if(s.sv<8&&s.g)(s.g.ele||[]).forEach(j=>{if(j.base&&!j.cria){j.cria=1;j.ev=[[s.g.ano,j.ovr]]}});
  if(s.sv<7&&s.g){if(!s.g.serie)s.g.serie=[];(s.g.ele||[]).forEach(j=>{if(j.pot===undefined&&j.ida<=23)j.pot=Math.min(92,j.ovr+(j.base?6:2)+hashS(String(j.id))%(j.base?12:7))})}
  if(s.sv<11){/* 1.24: vida do presidente */if(!s.vida)s.vida={en:80,fam:70}}
  if(s.sv<12){/* 1.25: categorias de base (G.bas é criado no postLoad) */if(s.g&&s.g.bas===undefined)s.g.bas=null}
  s.sv=SAVE_VERSION;return s}
function load(){try{const r=store.get(KEY);return r?migrate(JSON.parse(r)):null}catch(e){return null}}
function postLoad(){if(S&&S.g&&S.phase==='car'&&S.g.pautas&&S.g.fix)ingFix();if(S&&S.g&&S.g.clubs&&typeof torcIni==='function')torcIni();if(S&&S.g&&S.g.soc&&S.g.clubs&&S.g.soc>socMax())S.g.soc=socMax();if(S&&S.g&&S.g.divs&&S.g.pz&&typeof ajustaParc==='function')S.g.divs.forEach(d=>ajustaParc(d.id));if(S&&S.g&&S.phase==='car'&&!S.g.agenda)agendaNova();
  /* 1.14: taças continentais de saves antigos, para a galeria e as ambições */
  if(S&&S.g&&S.g.hist)S.g.hist.forEach(r=>{if(r.contCamp===undefined&&r.cont){const m=/^Campeão da (Libertadores|Sul-Americana)/.exec(r.cont);r.contCamp=m?(m[1]==='Libertadores'?'lib':'sul'):null}});if(S&&S.g&&!S.g.opo)S.g.opo=opoNova();if(S&&S.g&&!S.g.dir&&!S.g.cand)candDir();if(S&&S.g&&S.phase==='car'&&!S.g.metas)S.g.metas=metasNovas()}

/* ---------- som ---------- */
let AC=null;
function tone(f1,f2,dur,type,vol,delay){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const n=AC.currentTime+(delay||0),o=AC.createOscillator(),gn=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f1,n);o.frequency.linearRampToValueAtTime(f2,n+dur);gn.gain.setValueAtTime(vol||.05,n);gn.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(gn);gn.connect(AC.destination);o.start(n);o.stop(n+dur+.02)}catch(e){}}
function snd(t){if(UI.mute)return;
  if(t==='apito'){tone(2600,2500,.18,'square',.025);tone(2600,2500,.5,'square',.025,.25)}
  else if(t==='gol'){[523,659,784,1046].forEach((f,i)=>tone(f,f,.18,'triangle',.06,i*.1))}
  else if(t==='ruim'){tone(300,180,.35,'sawtooth',.03)}
  else if(t==='ok'){tone(660,880,.12,'sine',.05)}
  else tone(500,500,.05,'sine',.03)}

/* ---------- nomes ---------- */
const NOMES=['Lucas','Gabriel','Matheus','Pedro','Rafael','Thiago','Bruno','Felipe','Diego','Vinícius','Caio','Igor','Renan','Wesley','Everton','Douglas','Jefferson','Anderson','Rodrigo','Leandro','Marcos','Júlio','Ícaro','Davi','Samuel','Enzo','Kauã','Breno','Otávio','Henrique'];
const SOBRE=['Silva','Souza','Oliveira','Santos','Pereira','Lima','Carvalho','Ferreira','Rodrigues','Almeida','Nascimento','Araújo','Ribeiro','Barbosa','Cardoso','Teixeira','Moura','Correia','Batista','Freitas','Rocha','Dias','Monteiro','Mendes','Cavalcanti'];
const nomeP=()=>pick(NOMES)+' '+pick(SOBRE);
const NOMESF=['Ana','Beatriz','Camila','Daniela','Fernanda','Juliana','Larissa','Mariana','Patrícia','Renata','Simone','Tatiane'];
const nomeF=()=>pick(NOMESF)+' '+pick(SOBRE);

/* ---------- escudo e rosto (SVG) ---------- */
function escudo(c,sz){sz=sz||34;const sg=c.sg||(c.n.replace(/\b(FC|EC|SC|AC|Esporte Clube|Futebol Clube)\b/g,'').trim().split(/\s+/).filter(w=>w.length>2||/^[A-Z]/.test(w)).map(w=>w[0]).join('').slice(0,3)).toUpperCase();
  return `<svg class="esc" width="${sz}" height="${sz*1.15}" viewBox="0 0 40 46" aria-hidden="true"><path d="M3 4h34v18c0 12-8 18-17 22C11 40 3 34 3 22z" fill="${c.c1}" stroke="#0004" stroke-width="1.5"/><path d="M3 4h34v9H3z" fill="${c.c2}"/><text x="20" y="31" text-anchor="middle" font-size="${sg.length>2?10:12}" font-weight="800" font-family="Barlow Condensed,sans-serif" fill="${c.c2}">${esc(sg)}</text></svg>`}
function face(n,bg){const ini=String(n).split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();const hu=hashS(n)%360;
  return `<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="${bg||`hsl(${hu},28%,82%)`}"/><circle cx="20" cy="16" r="7" fill="hsl(${25+hashS(n+'p')%20},${30+hashS(n+'s')%25}%,${32+hashS(n+'l')%40}%)"/><path d="M7 36c2-8 8-11 13-11s11 3 13 11" fill="hsl(${hu},45%,35%)"/><text x="20" y="38.5" text-anchor="middle" font-size="7" font-weight="700" fill="#fff">${esc(ini)}</text></svg>`}
