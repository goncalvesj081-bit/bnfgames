'use strict';
/* DIRETORIA · dados: política do clube durante o mandato.
   CONS.contas: assembleia de prestação de contas (meio de cada temporada).
   CONS.afast: defesa no pedido de afastamento.
   CONS.debate: debate da campanha de reeleição.
   Cada opção tem q (1 boa, 0 neutra, -1 ruim), r (reação do plenário) e ef (indicadores).
   Sem sorteio aqui: o texto depende só do estado do jogo. */
const CONSN=['Abreu','Teixeira','Monteiro','Salgado','Prates','Bastos','Quintela','Lobo','Furtado','Siqueira','Coutinho','Vilela'];
const CONS={
contas:[
  {id:'divida',cond:G=>true,t:G=>dividaT()>0?`A dívida total está em ${mi(dividaT())}. No começo da temporada era ${mi(G.st.divIni)}. O que o senhor fez com ela?`:G.st.divIni>0?`O clube começou a temporada devendo ${mi(G.st.divIni)} e hoje não deve nada. Como, e como garantir que não volte?`:'O clube não deve nada. Como o senhor garante que continue assim?',o:G=>dividaT()>0?[
    {t:`Mostro os números: ${dividaT()<G.st.divIni?'caiu, e explico parcela por parcela':'subiu, e explico por que e qual é o plano para os próximos meses'}.`,q:1,r:'O conselheiro anotou os números. Transparência com plano convence até quem vota contra.',ef:{con:2}},
    {t:'A dívida é herança da gestão anterior. Não é assunto meu.',q:-1,r:'Metade do plenário era da gestão anterior. O clima azedou.',ef:{con:-2}},
    {t:'Estamos trabalhando nisso.',q:0,r:'Resposta de quem não quer responder. Ninguém mudou de voto.'}]:[
    {t:'Mostro o caixa e a regra: só contrato o que a receita recorrente paga, sem empréstimo para folha.',q:1,r:'Regra clara e números na mesa. O Conselho aprovou com gosto.',ef:{con:2}},
    {t:'Agora que não devemos nada, dá para pegar empréstimo e investir pesado.',q:-1,r:'Os conselheiros mais velhos lembraram como a dívida começou da última vez.',ef:{con:-2}},
    {t:'Com o mesmo cuidado de sempre.',q:0,r:'Resposta curta. Passou sem barulho.'}]},
  {id:'folha',cond:G=>(G.st.atrF||0)>0||G.pz.some(z=>z.tp==='folha'&&z.atr),t:()=>'A folha atrasou nesta temporada. Como um clube atrasa salário e ainda contrata?',o:G=>[
    {t:'Reconheço o atraso, mostro o fluxo de caixa mês a mês e quando ele se normaliza.',q:1,r:'Admitir com números desarma a pergunta.',ef:{con:1}},
    {t:'Atraso de poucos dias não é atraso.',q:-1,r:'O conselheiro leu a carta do capitão em voz alta. Foi pior.',ef:{con:-2,ves:-1}},
    {t:'O mercado inteiro atrasa salário.',q:0,r:'Pode ser verdade, mas não é defesa.'}]},
  {id:'reforcos',cond:G=>(G.dir&&G.dir.aprov>0),t:G=>`O diretor de futebol trouxe reforços. Quem conferiu os valores e os exames antes de o senhor aprovar?`,o:G=>[
    {t:'Comparei com o valor de mercado e pedi exame independente quando havia dúvida. Os documentos estão à disposição.',q:1,r:'Processo documentado é a melhor resposta para quem desconfia.',ef:{con:2}},
    {t:'Confio no meu diretor. Ele é o especialista.',q:-1,r:'"Confiar não é controlar", disse o conselheiro. Muitos concordaram.',ef:{con:-1}},
    {t:'Cada caso foi diferente.',q:0,r:'Vago demais para convencer e para irritar.'}]},
  {id:'base',cond:G=>G.ele.some(j=>j.cria),t:G=>`O clube tem ${G.ele.filter(j=>j.cria).length} jogadores da base no elenco. Qual é o plano para eles?`,o:G=>[
    {t:'Minutos para os melhores, contrato longo para quem tem potencial e venda só com valor de mercado e parte da revenda.',q:1,r:'Plano claro para a base agrada a torcida e o Conselho.',ef:{con:1,tor:1}},
    {t:'Vender todos assim que aparecer proposta. Dinheiro em caixa é o que importa.',q:-1,r:'A ala tradicional do Conselho vaiou.',ef:{con:-2,tor:-2}},
    {t:'A base é assunto do treinador.',q:0,r:'Ninguém gostou nem desgostou.'}]},
  {id:'obras',cond:G=>!!G.obra||Object.keys(G.obras||{}).length>0,t:()=>dividaT()>0?'O clube gastou com obras. Por que obra antes de pagar dívida?':'O clube gastou com obras. Não era melhor guardar esse dinheiro ou pôr no time?',o:G=>[
    {t:'Obra que gera receita ou reduz custo paga a si mesma. Mostro o retorno esperado de cada uma.',q:1,r:'Argumento de investimento, com conta. Passou.',ef:{con:1}},
    {t:'Porque a torcida pediu.',q:-1,r:'Torcida não paga parcela, lembrou o conselheiro.',ef:{con:-1}},
    {t:'Foi uma decisão da diretoria.',q:0,r:'Correto, mas não responde ao "por quê".'}]},
  {id:'resultado',cond:G=>{const s=situ();return s.pos>Math.ceil(s.n/2)},t:()=>'O time está na metade de baixo da tabela. O senhor vai trocar o técnico ou o diretor?',o:G=>[
    {t:'Não troco por impulso. Analiso os números do elenco, falo com o técnico e decido com critério até o fim do mês.',q:1,r:'Calma com prazo convence mais do que cabeça cortada.',ef:{con:1}},
    {t:'Se perder o próximo jogo, demito todo mundo.',q:-1,r:'O vestiário soube da frase antes de o senhor sair do plenário.',ef:{ves:-3,con:-1}},
    {t:'A fase vai passar.',q:0,r:'Frase de torcedor, não de presidente.'}]},
  {id:'caixa',cond:G=>G.cx<0,t:()=>'O caixa está negativo e o clube paga cheque especial. Isso é gestão?',o:G=>[
    {t:'Não é o ideal. Mostro o plano: corte de custo, renegociação e qual receita entra em cada mês.',q:1,r:'Reconhecer e mostrar plano vale mais do que negar.',ef:{con:1}},
    {t:'É temporário, sempre foi assim no futebol.',q:-1,r:'"Sempre foi assim" é exatamente o que o Conselho quer mudar.',ef:{con:-2}},
    {t:'O banco vai entender.',q:0,r:'O banco cobra juros, não entende.'}]},
  {id:'transp',cond:G=>true,t:()=>'O senhor publica o balanço e os contratos do clube?',o:G=>[
    {t:'Publico o balanço, a dívida por credor e os contratos acima de um valor, com auditoria externa.',q:1,r:'Transparência é a palavra que o Conselho mais gosta de ouvir.',ef:{con:2,cre:1}},
    {t:'Contrato de futebol é sigiloso.',q:-1,r:'Parte é. Tudo, não. O plenário entendeu como esconder.',ef:{con:-2}},
    {t:'O balanço sai no prazo de sempre.',q:0,r:'O mínimo. Ninguém aplaudiu.'}]},
],
afast:[
  {id:'motivo',cond:G=>true,t:G=>dividaT()>0?`A oposição diz que o senhor levou o clube ao caos: Conselho em ${G.ind.con}, dívida de ${mi(dividaT())}. Por que deveria ficar?`:`A oposição diz que, mesmo sem dívida, o clube perdeu o rumo: Conselho em ${G.ind.con}. Por que o senhor deveria ficar?`,o:G=>[
    {t:'Assumo os erros, apresento um plano de 90 dias com metas e aceito ser cobrado por ele.',q:1,r:'Humildade com metas tira votos da oposição.',ef:{}},
    {t:'Isso é golpe da oposição, que nunca aceitou a derrota.',q:-1,r:'O discurso inflamou os seus aliados e empurrou os indecisos para o outro lado.',ef:{}},
    {t:'Fui eleito e vou cumprir o mandato.',q:0,r:'Legítimo, mas não convence quem está em dúvida.'}]},
  {id:'contas',cond:G=>true,t:()=>'O senhor abre as contas do clube para uma auditoria externa agora?',o:G=>[
    {t:'Abro hoje. Quem não deve não teme.',q:1,r:'A proposta de auditoria pegou a oposição de surpresa.',ef:{cre:1}},
    {t:'Não, isso atrapalha o dia a dia do clube.',q:-1,r:'Soou como quem tem o que esconder.',ef:{}},
    {t:'Depois do fim da temporada.',q:0,r:'Adiar não ajuda nem atrapalha muito.'}]},
  {id:'folha',cond:G=>G.pz.some(z=>z.tp==='folha'&&z.atr),t:()=>'Há salário atrasado neste momento. Como o senhor resolve?',o:G=>[
    {t:'Com data e fonte: digo de onde sai o dinheiro e em que semana o salário é pago.',q:1,r:'Resposta concreta sobre o tema mais sensível.',ef:{}},
    {t:'Os jogadores ganham muito, podem esperar.',q:-1,r:'A frase vai ser lembrada por anos.',ef:{ves:-4}},
    {t:'Estamos buscando receita.',q:0,r:'Ninguém mudou de voto.'}]},
  {id:'aliados',cond:G=>true,t:()=>'O senhor está negociando cargos para salvar o mandato?',o:G=>[
    {t:'Não. Converso com todos os grupos sobre o plano, e o plano é público.',q:1,r:'Negar com o plano na mão é a resposta mais segura.',ef:{}},
    {t:'Política é assim: quem me apoiar terá espaço.',q:-1,r:'Os indecisos não gostaram de ser tratados como moeda.',ef:{con:-2}},
    {t:'Não vou comentar.',q:0,r:'O silêncio foi lido de várias formas.'}]},
],
saf:[
  {id:'quem',cond:G=>!!G.safOf,t:G=>`Quem é o ${G.safOf.inv}? De onde vem esse dinheiro? O senhor investigou?`,o:G=>{const O=G.safOf;return [
    {t:O.inv1?'Mostro a auditoria independente, com o que ela achou, de bom e de ruim.':'Ainda não auditei, mas o grupo tem boa reputação no mercado.',q:O.inv1?1:-1,r:O.inv1?'Auditoria na mesa vale mais que discurso. O plenário respeitou.':'"Boa reputação" não é garantia. Os conselheiros torceram o nariz.',ef:{con:O.inv1?2:-2}},
    {t:'Confio no investidor. O resto é detalhe de advogado.',q:-1,r:'Confiança não é argumento. A oposição anotou.',ef:{con:-2}},
    {t:O.inv2?'Ouvi quem já negociou com eles e conto aqui o que ouvi.':'Vou buscar referências antes de assinar qualquer coisa.',q:0,r:'Prudente, mas o plenário queria mais do que isso.',ef:{}}]}},
  {id:'controle',cond:G=>!!G.safOf,t:G=>`Com ${Math.round(G.safOf.pct*100)}%, quem manda no futebol passa a ser o investidor. O que sobra para o clube?`,o:G=>[
    {t:'Fica tudo no contrato: metas por temporada, dividendos limitados, dívida assumida por escrito. Leio as cláusulas aqui.',q:1,r:'Contrato lido em plenário. Até a oposição ficou quieta.',ef:{con:2}},
    {t:'Na prática, o clube continua mandando. Isso é só papel.',q:-1,r:'Não é só papel, e o plenário sabe. Pegou mal.',ef:{con:-3}},
    {t:'Vamos ajustando com o tempo, conforme a relação andar.',q:0,r:'Resposta vaga para uma decisão desse tamanho.',ef:{}}]},
  {id:'porque',cond:G=>!!G.safOf,t:G=>'Por que vender o futebol agora?',o:G=>{const ap=dividaT()>recM()*10;return [
    {t:ap?`Porque a dívida passou de ${mi(dividaT())} e o clube sozinho não paga. O investidor assume ${mi(G.safOf.ass)}.`:'Porque o clube está em ordem e o investimento é para dar um salto, com metas claras.',q:ap?1:0,r:ap?'Conta clara: o plenário entendeu o tamanho do buraco.':'Argumento honesto. Mas clube em ordem vender o controle divide o plenário.',ef:{con:ap?2:0}},
    {t:'Porque dinheiro novo resolve tudo.',q:-1,r:'Dinheiro novo também acaba. O plenário não comprou.',ef:{con:-2}},
    {t:'Porque se não for agora, o investidor vai para outro clube.',q:0,r:'Pressa não é argumento, mas é verdade que propostas passam.',ef:{}}]}},
  {id:'torcida',cond:G=>!!G.safOf,t:G=>'A torcida vai aceitar ver o clube nas mãos de um fundo?',o:G=>[
    {t:`Explico em público: o clube fica com ${100-Math.round(G.safOf.pct*100)}%, a camisa, o nome e o voto nas decisões grandes.`,q:1,r:'Transparência com a torcida. Os conselheiros ligados às organizadas gostaram.',ef:{con:1,tor:1}},
    {t:'A torcida quer título. Contrato não interessa a ela.',q:-1,r:'Subestimar a torcida em plenário costuma custar caro.',ef:{con:-2,tor:-2}},
    {t:'Vamos ver como ela reage e conversamos depois.',q:0,r:'Esperar para ver não é plano.',ef:{}}]}],
debate:[
  {id:'legado',cond:G=>true,t:()=>'O candidato da oposição pergunta: o que o senhor entrega depois de três temporadas?',o:G=>{const h=G.hist.slice(-2),sub=h.filter(x=>x.subiu||x.campeao).length,dv=h.length?dividaT()<h[0].div0:false;return [
    {t:`Números: ${sub?sub+' acesso(s) ou título(s)':'o time competitivo'}, dívida ${dv?'menor':'sob controle'} e contas publicadas. E mostro o que falta.`,q:1,r:'Resposta objetiva, com o que deu certo e o que falta.',ef:{}},
    {t:'Entrego um clube muito melhor do que recebi. Todo mundo sabe.',q:0,r:'"Todo mundo sabe" não é número.'},
    {t:'A oposição destruiu o clube antes de mim.',q:-1,r:'Ataque sem dado. A plateia ficou em silêncio.',ef:{}}]}},
  {id:'divida',cond:G=>true,t:()=>dividaT()>0?'A oposição promete zerar a dívida em um ano. O senhor promete o quê?':'A oposição diz que o clube sem dívida guarda dinheiro em vez de investir no time. O senhor responde o quê?',o:G=>dividaT()>0?[
    {t:'Zerar em um ano é impossível sem vender o time inteiro. Prometo reduzir com metas por temporada e publicar a evolução.',q:1,r:'Desmontar a promessa fácil com conta convenceu os conselheiros mais velhos.',ef:{}},
    {t:'Prometo zerar em seis meses.',q:-1,r:'Promessa impossível. O Conselho já viu esse filme.',ef:{}},
    {t:'Vamos continuar o trabalho.',q:0,r:'Seguro, mas sem brilho.'}]:[
    {t:'Sem dívida, o clube investe com o próprio dinheiro e sem juros. Mostro quanto foi para o elenco, a base e as obras.',q:1,r:'Os números calaram a oposição. Clube em dia investindo virou o mote da campanha.',ef:{}},
    {t:'Prometo pegar empréstimo e gastar tudo no time.',q:-1,r:'O Conselho lembrou de onde veio a dívida que o senhor pagou.',ef:{}},
    {t:'Vamos continuar o trabalho.',q:0,r:'Seguro, mas sem brilho.'}]},
  {id:'base',cond:G=>G.ele.some(j=>j.cria),t:()=>'Qual é o futuro da base do clube?',o:G=>[
    {t:'Investir na estrutura, segurar as melhores joias e vender com parte da revenda.',q:1,r:'A torcida da arquibancada aplaudiu.',ef:{tor:1}},
    {t:'Vender quem tiver proposta para pagar as contas.',q:-1,r:'Sincero, mas impopular.',ef:{tor:-1}},
    {t:'A base continua como está.',q:0,r:'Ninguém se empolgou.'}]},
  {id:'escandalo',cond:G=>G.propina>0,t:()=>'Houve suspeita de dinheiro por fora na sua gestão. O que o senhor tem a dizer?',o:G=>[
    {t:'Abro todos os documentos e apoio qualquer investigação.',q:1,r:'Transparência foi a única saída possível.',ef:{}},
    {t:'É calúnia, e vou processar quem repetir.',q:-1,r:'Ameaçar processo no meio de um debate soa como medo.',ef:{}},
    {t:'Não vou responder a boato.',q:0,r:'A plateia ficou dividida.'}]},
  {id:'tecnico',cond:G=>true,t:()=>'O senhor manteria o técnico atual?',o:G=>[
    {t:'A decisão é por critério: resultado, evolução do elenco e orçamento. Hoje, os números dizem como está e eu mostro.',q:1,r:'Critério antes de nome. Bem recebido.',ef:{}},
    {t:'Demito no primeiro dia do novo mandato, para dar um choque.',q:-1,r:'O vestiário assistiu ao debate.',ef:{ves:-3}},
    {t:'Vamos conversar depois da eleição.',q:0,r:'Evitou o tema.'}]},
]};
/* promessas de campanha: cobradas no fim da primeira temporada do novo mandato */
const PROMC=[
  {k:'folha',t:'Folha em dia em todos os meses',d:'Nenhum atraso de salário na próxima temporada.'},
  {k:'divida',t:'Dívida menor no fim da próxima temporada',d:'Terminar devendo menos do que no começo.',t0:'Seguir sem dívida até o fim da próxima temporada',d0:'Terminar a próxima temporada sem dever nada.'},
  {k:'joia',t:'Não vender nenhuma cria da base',d:'Nenhum jogador revelado pela base vendido na próxima temporada.'},
  {k:'campo',t:'Brigar lá em cima',d:'Terminar a próxima temporada na primeira metade da tabela.'}];
/* texto da promessa conforme a situação: com o clube sem dívida, a de dívida vira manter zerada */
const promT=(x,zero)=>zero&&x.t0?x.t0:x.t,promD=(x,zero)=>zero&&x.d0?x.d0:x.d;
