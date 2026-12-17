'use strict';
/* DIRETORIA · dados: eventos da semana (escolhas rápidas, sem fato escondido) e conquistas */
const EVT=[
  {id:'jornal',t:'O repórter da dívida',txt:'Um repórter pergunta, ao vivo, qual é o tamanho real da dívida do clube.',o:[
    {t:'Mostrar os números, com o plano de pagamento',ef:{con:3,cre:3,tor:-1},r:'A manchete foi dura, mas os conselheiros gostaram da transparência.'},
    {t:'"Está tudo sob controle"',ef:{con:-2},r:'Ninguém acreditou. A pergunta volta na próxima coletiva.'},
    {t:'Culpar a gestão anterior',ef:{tor:2,con:-3},r:'A torcida aplaudiu. Os conselheiros da antiga gestão, não.'}]},
  {id:'socio',t:'Campanha de sócio-torcedor',txt:'O marketing propõe uma campanha de sócio-torcedor com vídeo dos ídolos. Custa R$ 200 mil.',cond:G=>G.cx>4e5,o:[
    {t:'Fazer a campanha',run:G=>{const n=Math.round(R(600,2400)*(.5+G.ind.tor/100));G.cx-=2e5;G.st.desp+=2e5;G.soc+=n;return {txt:`${n.toLocaleString('pt-BR')} novos sócios. Cada um paga R$ 45 por mês.`,e:'−R$ 200 mil · Sócios +'+n.toLocaleString('pt-BR')}}},
    {t:'Agora não',r:'A campanha ficou para depois.'}]},
  {id:'balada',t:'Flagra na véspera',txt:'Um titular foi filmado numa festa às 3h da manhã, na véspera do jogo. O vídeo viralizou.',o:[
    {t:'Multar, conforme o regulamento interno',ef:{con:2,ves:-1},r:'Multa aplicada. O grupo entendeu o recado.'},
    {t:'Afastar do elenco por duas semanas',ef:{con:1,ves:-4,tor:1},r:'A torcida aprovou; o vestiário achou exagero.'},
    {t:'Passar pano: "é a vida dele"',ef:{ves:2,tor:-4,con:-2},r:'Os jogadores agradeceram. A torcida e o Conselho, não.'}]},
  {id:'sobrinho',t:'O sobrinho do conselheiro',txt:'Um conselheiro influente pede um cargo de gerente para o sobrinho, "que entende muito de futebol".',o:[
    {t:'Nomear',ef:{con:4,cre:-2},r:'O conselheiro agora vota com você. O sobrinho chega às 11h.'},
    {t:'Recusar e explicar que cargos passam por seleção',ef:{con:-3},r:'Ele saiu irritado. Mas a regra vale para todos.'}]},
  {id:'bicho',t:'O bicho do clássico',txt:'O elenco pede R$ 200 mil de prêmio se vencer o próximo jogo.',cond:G=>G.cx>3e5,o:[
    {t:'Prometer o prêmio',run:G=>{const v=chance(.45);if(v){G.cx-=2e5;G.st.desp+=2e5;G.ind.ves=clamp(G.ind.ves+8,0,100);return {txt:'Vitória! Prêmio pago, vestiário em festa.',e:'−R$ 200 mil · Vestiário +8'}}G.ind.ves=clamp(G.ind.ves+3,0,100);return {txt:'Não veio a vitória, mas o grupo gostou do gesto.',e:'Vestiário +3'}}},
    {t:'Negar: "salário em dia já é prêmio"',ef:{ves:-5},r:'O capitão saiu calado.'}]},
  {id:'gramado',t:'Temporal no estádio',txt:'Um temporal destruiu parte do gramado. A reforma custa R$ 300 mil.',cond:G=>G.cx>3e5,o:[
    {t:'Reformar já',ef:{cx:-3e5,ves:1},r:'Gramado novo em duas semanas.'},
    {t:'Remendar e seguir',ef:{ves:-3,tor:-1},r:'O time reclama do campo. A bola quica torta.'}]},
  {id:'social',t:'Projeto social no bairro',txt:'Uma ONG pede o estádio uma tarde por mês para uma escolinha de crianças da comunidade.',o:[
    {t:'Ceder o espaço',ef:{tor:4,con:1},r:'A foto das crianças no gramado rodou o país.'},
    {t:'Recusar: o gramado não aguenta',ef:{tor:-2},r:'A ONG foi para o clube rival.'}]},
  {id:'auditoria',t:'Auditoria independente',txt:'O Conselho Fiscal sugere contratar uma auditoria independente para as contas do ano. Custa R$ 150 mil.',once:1,o:[
    {t:'Contratar',ef:{cx:-1.5e5,con:5,cre:6},r:'Balanço auditado. Os bancos passaram a atender o telefone.'},
    {t:'Dispensar',ef:{con:-2},r:'"Quem não deve não teme", resmungou um conselheiro.'}]},
  {id:'redes',t:'Áudio vazado',txt:'Um áudio seu chamando um jogador de "pé de rato" vazou no grupo da torcida.',o:[
    {t:'Pedir desculpas ao jogador, em público',ef:{ves:3,tor:1,con:1},r:'O jogador aceitou. A internet esqueceu em dois dias.'},
    {t:'Dizer que o áudio é montagem',ef:{ves:-5,con:-3},r:'Não era montagem, e todo mundo sabia.'}]}
];
const CONQ=[
  {id:'quitou',n:'Uma a menos',d:'Quitou uma dívida inteira.'},
  {id:'emdia',n:'Tudo em dia',d:'Uma temporada sem nenhum vencimento atrasado.'},
  {id:'metade',n:'A dívida pela metade',d:'Reduziu a dívida total à metade do que herdou.'},
  {id:'acesso',n:'Acesso!',d:'Subiu de divisão.'},
  {id:'elite',n:'Entre os grandes',d:'Colocou o clube na Série A.'},
  {id:'campeao',n:'Taça na sala',d:'Ganhou a Série B ou a Série C.'},
  {id:'titulo',n:'Campeão nacional',d:'Ganhou a Série A.'},
  {id:'joia',n:'Venda de ouro',d:'Vendeu um jogador da base por R$ 10 mi ou mais.'},
  {id:'etica',n:'Mãos limpas',d:'Recusou a comissão por fora e levou o caso ao Conselho.'},
  {id:'reeleito',n:'Mais quatro anos... ou três',d:'Foi reeleito pelo Conselho.'},
  {id:'manual',n:'Leu o manual',d:'Leu todos os capítulos do Manual do Dirigente.'},
  {id:'certas',n:'Gestão de ponta',d:'Tomou 10 decisões certas em pautas.'}
];
