'use strict';
/* DIRETORIA · dados: Manual do Dirigente (conceitos citados no feedback) e perguntas da eleição.
   São conceitos gerais de finanças e governança; o jogo não cita leis. */
const MAN={
  juros:{n:'Juros compostos',t:['Juros sobre juros: cada mês, a taxa incide sobre o saldo que já inclui os juros anteriores.','2% ao mês não são 24% ao ano: são cerca de 26,8% (1,02 elevado a 12).','Dívida que só rola, sem amortizar, cresce mais rápido do que parece.']},
  cet:{n:'Custo efetivo',t:['Compare empréstimos pela taxa mensal equivalente de cada um, com todas as tarifas e descontos.','Uma taxa "baixa" com prazo curto e uma "alta" com prazo longo só podem ser comparadas na mesma régua.']},
  antecip:{n:'Antecipação de receitas',t:['Receber hoje um dinheiro que só entraria no futuro, com um desconto (deságio).','Resolve o caixa agora, mas os meses antecipados chegam vazios. Antecipar de novo para tapar o buraco é a espiral clássica dos clubes endividados.']},
  fluxo:{n:'Fluxo de caixa',t:['O que importa é QUANDO o dinheiro entra e QUANDO a conta vence.','Um clube pode ter lucro no ano e atrasar a folha em março, se as receitas chegarem depois dos vencimentos.']},
  folha:{n:'Folha salarial',t:['O maior custo fixo do clube. Contratar é fácil; pagar todo mês, não.','Referência deste jogo: folha acima de 70% da receita recorrente aperta tudo o resto (dívida, estrutura, base). É uma régua do jogo, não uma norma.']},
  recorrente:{n:'Receita recorrente',t:['A que se repete: cota de TV, patrocínio, sócio-torcedor, bilheteria.','Venda de jogador e prêmio de copa são não recorrentes: ótimos para pagar dívida, perigosos para bancar custo fixo.']},
  direitos:{n:'Direitos federativos e econômicos',t:['Federativo: o vínculo do atleta com o clube, que permite inscrevê-lo e escalá-lo.','Econômico: o valor de uma futura venda, que pode ser dividido com empresários, investidores ou outros clubes.','Antes de comemorar uma proposta, pergunte: quanto dela é nosso?']},
  delega:{n:'Delegar e controlar',t:['Contratar um executivo não é entregar a chave: o presidente define o mandato (orçamento, perfil) e confere o trabalho.','Antes de contratar, referências: quem já trabalhou com a pessoa conta o que o currículo não mostra.','Ao aprovar um reforço, compare o preço com o mercado e, na dúvida, peça exame médico independente. Quem traz sempre do mesmo empresário merece pergunta.']},
  compliance:{n:'Due diligence',t:['Investigar um parceiro antes de assinar: se ele pode operar, se paga em dia, se tem processos.','Uma ligação para quem já fez negócio com ele vale mais do que uma apresentação bonita.']},
  garantia:{n:'Garantias',t:['Adiantamento, fiança, multa por atraso: formas de não depender só da boa vontade do outro lado.','Quem pretende pagar costuma aceitar garantia. Quem recusa já disse muito.']},
  conflito:{n:'Conflito de interesses',t:['O dirigente decide pelo clube, não por si nem por parentes.','Vantagem pessoal escondida num negócio do clube ("comissão por fora") quebra o dever de lealdade. Neste jogo, é causa de afastamento.','Havendo conflito: declarar, sair da decisão e documentar.']},
  valoresp:{n:'Valor esperado',t:['Probabilidade vezes valor. 70% de chance de pagar R$ 2 mi "valem" R$ 1,4 mi.','Um acordo abaixo do valor esperado, e que cabe no caixa, costuma ser bom negócio.']},
  trab:{n:'Passivo trabalhista',t:['Salário e direitos atrasados viram ações. Elas demoram, mas chegam corrigidas.','Com documentos fracos, o acordo dá previsibilidade; com documentos fortes, vale defender.']},
  elastic:{n:'Preço e demanda',t:['Receita de bilheteria = preço × público. Preço alto afasta gente; preço baixo pode encher e render mais.','Estádio cheio também empurra o time e aproxima a torcida.']},
  gov:{n:'Governança',t:['Decisões documentadas, Conselho informado, contas abertas.','Transparência custa algumas manchetes ruins hoje e compra crédito amanhã.']},
  credito:{n:'Crédito na praça',t:['Quem paga em dia consegue juros menores e prazos maiores.','Cada parcela atrasada encarece o próximo empréstimo.']},
  multa:{n:'Multa rescisória',t:['Romper um contrato antes do fim costuma custar a multa combinada nele.','Demitir técnico a cada crise sai caro duas vezes: na multa e no recomeço.']}
};
const MTOT=Object.keys(MAN).length;
const mlink=ks=>(ks||[]).map(k=>`<button class="rl" data-a="man" data-v="${k}">${esc(MAN[k].n)}</button>`).join(' ');

/* Perguntas dos conselheiros na eleição. c = índice da certa (a exibição é embaralhada com sord) */
const QE=[
  {p:'Uma dívida de R$ 10 mi a 2% ao mês, sem nenhum pagamento, vira quanto em um ano?',o:['Cerca de R$ 12,7 mi','R$ 12,4 mi','R$ 10,2 mi','R$ 20 mi'],c:0,m:'juros',x:'Juros compostos: 10 × 1,02¹² ≈ 12,68. Os R$ 12,4 mi seriam juros simples.'},
  {p:'O clube vende um jogador por R$ 20 mi, mas tem 60% dos direitos econômicos. Quanto entra para o clube?',o:['R$ 12 mi','R$ 20 mi','R$ 8 mi','R$ 14 mi'],c:0,m:'direitos',x:'60% de R$ 20 mi = R$ 12 mi. O resto é de quem tem os outros 40%.'},
  {p:'Qual destas é uma receita recorrente?',o:['A cota mensal de TV','A venda de um jogador','O prêmio de uma copa','Um empréstimo bancário'],c:0,m:'recorrente',x:'TV se repete todo mês. Venda e prêmio são eventuais; empréstimo nem receita é.'},
  {p:'Receita recorrente de R$ 4 mi por mês e folha de R$ 3,6 mi. Qual o diagnóstico?',o:['A folha come 90% da receita: não sobra para dívida e estrutura','Saudável: a receita é maior que a folha','Ótimo: dá para contratar mais','Indiferente: o que importa é ganhar jogo'],c:0,m:'folha',x:'Sobram R$ 400 mil para todo o resto: dívida, estádio, CT, base.'},
  {p:'Um fornecedor oferece desconto se o contrato for fechado pela empresa do seu cunhado.',o:['Declarar o conflito, sair da decisão e exigir cotação de mercado','Fechar: desconto é desconto','Fechar sem contar a ninguém','Pedir uma parte do desconto para você'],c:0,m:'conflito',x:'Havendo conflito de interesses: declarar, sair da decisão e documentar.'},
  {p:'Antecipar R$ 4 mi de cotas de TV e receber R$ 3,4 mi hoje significa...',o:['Deságio de 15%: dinheiro agora, mas sem essas cotas nos próximos meses','Lucro de R$ 600 mil','Um empréstimo sem custo','Que a TV vai pagar R$ 4 mi a mais'],c:0,m:'antecip',x:'Paga-se R$ 600 mil (15%) para receber antes, e os meses antecipados chegam vazios.'},
  {p:'O clube fechou o ano com lucro, mas atrasou a folha de março. Como?',o:['O dinheiro entrou depois que as contas venceram: problema de fluxo de caixa','É impossível: lucro significa dinheiro em caixa','Erro de contabilidade, certamente','O lucro foi gasto com a folha'],c:0,m:'fluxo',x:'Lucro é do ano inteiro; salário vence todo mês. O que importa é o quando.'},
  {p:'Há 70% de chance de o clube perder um processo de R$ 2 mi. O autor aceita acordo de R$ 1 mi. Faz sentido?',o:['Sim: o valor esperado do processo é R$ 1,4 mi','Não: ainda há 30% de chance de não pagar nada','Não: acordo é admitir culpa','Só se for à vista'],c:0,m:'valoresp',x:'0,7 × 2 = 1,4. Pagar 1 para eliminar um risco que vale 1,4 é bom negócio, se couber no caixa.'}
];
