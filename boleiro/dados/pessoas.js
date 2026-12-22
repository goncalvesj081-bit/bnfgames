'use strict';
/* BOLEIRO · dados: posições, estilos, técnicos, identidade dos clubes, marcas, prêmios e conquistas.
   Tudo fictício: pessoas, marcas, jornais e prêmios. */
const POS={GOL:{n:'Goleiro',num:1,d:'Pega pênalti, sai do gol e vive de defesas. Quase nunca marca.'},
  ZAG:{n:'Zagueiro',num:4,d:'Desarma, ganha no alto e às vezes faz gol de cabeça na bola parada.'},
  LAT:{n:'Lateral',num:2,d:'Corre o campo inteiro, defende e cruza: muita assistência.'},
  VOL:{n:'Volante',num:5,d:'Protege a defesa e organiza a saída. Muito cartão, pouco gol.'},
  MEI:{n:'Meia',num:10,d:'Pensa o jogo, dá o último passe e chega para finalizar.'},
  ATA:{n:'Atacante',num:9,d:'Vive de gol. Faz a festa e leva a culpa.'}};
const POSK=['GOL','ZAG','LAT','VOL','MEI','ATA'];
/* titulares por posição e tamanho do grupo de cada posição no elenco */
const VAGAS={GOL:1,ZAG:2,LAT:2,VOL:2,MEI:2,ATA:2},GRUPO={GOL:3,ZAG:4,LAT:4,VOL:4,MEI:4,ATA:4};
/* parcela dos gols e assistências do time que cabe a um titular da posição em 90 minutos */
const SHG={GOL:0,ZAG:.05,LAT:.045,VOL:.07,MEI:.15,ATA:.3},SHA={GOL:.01,ZAG:.03,LAT:.12,VOL:.08,MEI:.22,ATA:.12};
/* mudança de posição: vizinhas de cada posição */
const VIZ={GOL:[],ZAG:['VOL','LAT'],LAT:['ZAG','MEI'],VOL:['ZAG','MEI'],MEI:['VOL','ATA'],ATA:['MEI']};

/* estilo do jogador: treino preferido e pesos (g gol, a assistência, c cartão, l lesão, t torcida, f fama) */
const ESTJ={
  tec:{n:'Técnico',d:'Domínio, drible e passe. Cresce mais no treino de técnica e encanta a torcida.',tr:'tec',g:1.05,a:1.15,c:.8,l:1,t:1.1,f:1.1},
  fis:{n:'Físico',d:'Força e resistência. Cresce mais no físico, se machuca menos e perde menos forma.',tr:'fis',g:1,a:.95,c:1.1,l:.75,t:1,f:.95},
  rac:{n:'Raçudo',d:'Carrinho, grito e entrega. A torcida adora; o árbitro, nem tanto.',tr:'fis',g:1,a:.95,c:1.6,l:1.1,t:1.3,f:1},
  vel:{n:'Veloz',d:'Arranque e profundidade. Mais gols e assistências, mais lesões musculares.',tr:'fin',g:1.15,a:1.05,c:.9,l:1.25,t:1.05,f:1.05},
  cer:{n:'Cerebral',d:'Lê o jogo antes dos outros. Cresce mais no tático e conquista o técnico.',tr:'tat',g:.95,a:1.2,c:.8,l:.9,t:.95,f:1}};
/* foco de treino da semana */
const TREINO={tec:{n:'Técnica',d:'Passe, domínio e drible.'},fis:{n:'Físico',d:'Força e resistência: perde menos forma.'},tat:{n:'Tático',d:'Posicionamento: o técnico gosta.'},fin:{n:'Finalização',ng:'Reflexos',d:'Chute e conclusão (no goleiro, reflexos).'},leve:{n:'Leve',d:'Recupera forma e energia; quase não evolui.'}};

/* técnicos: estilo muda quem joga */
const TECEST={
  base:{n:'Aposta na base',d:'Dá chance aos jovens.'},
  med:{n:'Medalhão',d:'Confia nos experientes.'},
  disc:{n:'Disciplinador',d:'Cobra comportamento: festa descoberta custa caro.'},
  pai:{n:'Paizão',d:'Cuida do grupo; relação mais fácil de construir.'},
  tat:{n:'Estrategista',d:'Escala quem treina o tático.'}};

/* identidade de cada clube (sem save: sai do nome) */
const CULT={
  massa:{n:'Clube de massa',d:'Torcida enorme: o gol vira capa, o erro vira crise.'},
  trad:{n:'Clube de tradição',d:'Camisa pesada e torcida exigente com quem chega.'},
  form:{n:'Clube formador',d:'Vive de revelar e vender: jovem tem espaço.'},
  int:{n:'Clube do interior',d:'Cidade pequena, todo mundo se conhece. Ídolo vira vizinho.'},
  emer:{n:'Clube emergente',d:'Projeto novo e ambicioso, com pressa de crescer.'}};
const ORGA=['Legião','Esquadrão','Muralha','Avalanche','Trovão','Tropa','Batalhão','Maré','Furacão','Guarnição'];
const ORGB=['da Geral','do Povo','Independente','Unida','da Arquibancada','Alvorada','do Bairro','Raiz'];
const JORNL=['Tribuna Esportiva','Voz da Arquibancada','Correio do Gramado','Rádio Bola Cheia','Diário do Apito','Folha da Torcida','Jornal da Resenha','Canal Lance Livre'];
/* jornal nacional fictício das manchetes */
const GAZETA='Gazeta da Bola';
/* marcas fictícias de patrocínio pessoal */
const MARCAS=[
  {n:'Passo Firme',tp:'chuteiras',v:1},{n:'Kroma Sport',tp:'material esportivo',v:1.3},{n:'Raio Energético',tp:'bebida energética',v:.8},
  {n:'TopBet365x',tp:'casa de apostas',v:2.2,ap:1},{n:'VitaCorpo',tp:'suplementos',v:.7},{n:'Celular Nuvem',tp:'telefonia',v:1.2},
  {n:'Barbearia Navalha',tp:'barbearias',v:.4},{n:'Banco Ágil',tp:'banco digital',v:1.5},{n:'LanceCerto',tp:'casa de apostas',v:2,ap:1},
  {n:'Relógios Áurea',tp:'relógios',v:1.4},{n:'GameZone',tp:'videogames',v:.9},{n:'Moda Arquibancada',tp:'roupas',v:.8}];

/* conquistas (ids nunca mudam) */
const CONQ={
  lib:['Campeão da América','Venceu a Copa Libertadores.'],
  sula:['Campeão da Sul-Americana','Venceu a Copa Sul-Americana.'],
  ucl:['Campeão da Europa','Venceu a Champions League.'],
  mundcl:['Campeão mundial de clubes','Venceu o Mundial de Clubes ou a Copa Intercontinental.'],
  estreia:['Estreia','Jogou a primeira partida como profissional.'],
  gol1:['Primeiro gol','Marcou o primeiro gol como profissional.'],
  hat:['Hat-trick','Três gols no mesmo jogo.'],
  muralha:['Muralha','Eleito o melhor goleiro de uma liga.'],
  xerife:['Xerife','Eleito o melhor defensor de uma liga.'],
  j100:['100 jogos','Cem partidas como profissional.'],
  j300:['300 jogos','Trezentas partidas como profissional.'],
  g50:['50 gols','Cinquenta gols como profissional.'],
  g100:['100 gols','Cem gols como profissional.'],
  ass50:['Garçom','Cinquenta assistências na carreira.'],
  tit1:['Primeira taça','Ganhou o primeiro título.'],
  bras:['Campeão brasileiro','Ganhou a Série A.'],
  copa:['Copa do Brasil','Ganhou a Copa do Brasil.'],
  acesso:['Acesso','Subiu de divisão com o clube.'],
  exterior:['Passaporte','Jogou no exterior.'],
  ing:['Liga inglesa','Jogou na Inglaterra.'],
  conv:['Amarelinha','Convocado para a seleção principal.'],
  convb:['Seleção de base','Convocado para a seleção de base.'],
  golsel:['Gol pela seleção','Marcou pela seleção principal.'],
  mundial:['Campeão do mundo','Ganhou a Copa do Mundo.'],
  sub20:['Mundial sub-20','Ganhou o Mundial sub-20.'],
  artilheiro:['Artilheiro','Terminou uma liga como artilheiro.'],
  craque:['Craque do campeonato','Ganhou o prêmio de craque da liga.'],
  estrela:['Estrela Mundial','Ganhou o Troféu Estrela Mundial.'],
  idolo:['Ídolo','Virou ídolo de um clube.'],
  capitao:['Capitão','Recebeu a braçadeira.'],
  recorde:['Recordista','Passou um recorde histórico do clube ou da seleção.'],
  milhao:['Primeiro milhão','Patrimônio de R$ 1 milhão.'],
  dezmi:['Independência','Patrimônio de R$ 10 milhões.'],
  casa:['Casa da família','Deu uma casa para a família.'],
  volta:['Volta por cima','Voltou de uma lesão grave e fez gol.'],
  bandeira:['Bandeira','Dez temporadas no mesmo clube.'],
  veterano:['Veterano','Jogou como profissional aos 38 anos.'],
  limpo:['Fair play','Uma temporada inteira (20+ jogos) sem cartão.']};
/* prêmios fictícios de fim de temporada (Gazeta da Bola) */
const PREM={art:'Artilheiro',craque:'Craque do campeonato',sel:'Seleção do campeonato',rev:'Revelação',estrela:'Troféu Estrela Mundial',estrela3:'Top 3 do Troféu Estrela Mundial',galera:'Craque da Galera',gk:'Melhor goleiro',df:'Melhor defensor'};
