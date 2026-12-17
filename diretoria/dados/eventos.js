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
  {id:'copa',n:'Copa do Brasil',d:'Ganhou a Copa do Brasil.'},
  {id:'liberta',n:'América',d:'Ganhou a Libertadores.'},
  {id:'sula',n:'Continental',d:'Ganhou a Sul-Americana.'},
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
/* Entrevista coletiva: perguntas conforme a situação do clube; o presidente responde por alternativa (sem texto livre). */
const REPORT=['Rádio Cidade','Jornal da Tarde','TV Esporte','Portal Arquibancada','Podcast Camisa 10','Agência Placar'];
const derrotas=G=>G.res.slice(0,3).filter(x=>x==='d').length,vitorias=G=>G.res.slice(0,3).filter(x=>x==='v').length;
const joiaBase=G=>G.ele.filter(j=>j.base).sort((a,b)=>b.ovr-a.ovr)[0];
const ENTREV=[
  {id:'folha',cond:G=>G.pz.some(z=>z.tp==='folha'&&z.atr),t:()=>'Os jogadores estão com salário atrasado. Quando o clube paga?',o:()=>[
    {t:'Admito o atraso. Pagamos até a semana que vem.',ef:{ves:4,con:1},prom:'folha',r:'O grupo gostou da franqueza. Agora a promessa está no jornal: se a folha não sair na semana que vem, a conta volta dobrada.'},
    {t:'Não há atraso nenhum.',ef:{ves:-5,cre:-3,con:-2},r:'O capitão desmentiu no dia seguinte. Mentir em público custa mais do que o atraso.'},
    {t:'Peço paciência ao grupo: estamos buscando receita.',ef:{ves:-1,con:1},r:'Ninguém se animou, mas também ninguém se sentiu enganado.'}]},
  {id:'tec',cond:G=>derrotas(G)>=2,t:G=>`Foram ${derrotas(G)} derrotas nos últimos três jogos. ${G.tec.n} está garantido no cargo?`,o:()=>[
    {t:'Está garantido até o fim da temporada.',ef:{ves:3,tor:-2},r:'O vestiário gostou do respaldo; parte da torcida, nem tanto.'},
    {t:'Vamos avaliar com calma, sem decidir no calor do resultado.',ef:{con:2},r:'Resposta de quem governa: o Conselho aprovou.'},
    {t:'Aqui ninguém está garantido.',ef:{tor:2,ves:-4},r:'A arquibancada aplaudiu. O técnico soube pela imprensa e não gostou.'}]},
  {id:'fase',cond:G=>vitorias(G)>=2,t:G=>`Boa sequência. Dá para sonhar ${meu().div==='A'?'com o título':'com o acesso'}?`,o:()=>[
    {t:'Pé no chão: é jogo a jogo.',ef:{con:2,ves:1},r:'Sem manchete, sem cobrança extra. O Conselho gosta de quem não promete o que não controla.'},
    {t:'Vamos brigar por tudo, pode escrever.',ef:{tor:4,con:-2},r:'A torcida comprou o sonho. O Conselho anotou a frase para cobrar depois.'},
    {t:'O mérito é do grupo e da comissão técnica.',ef:{ves:3,tor:1},r:'O elenco leu e gostou de ver o crédito com quem joga.'}]},
  {id:'arb',cond:G=>G.res[0]==='d',t:()=>'Na última derrota, a torcida reclamou muito da arbitragem. O senhor vai criticar o juiz?',o:G=>[
    {t:'Vou, e duro: fomos prejudicados.',ef:{tor:3,con:-2},run:G=>{const m=Math.max(5000,Math.round(recM()*.02/1000)*1000);G.cx-=m;G.st.desp+=m;G.st.mov.push([G.abs,-m]);return 'multa da federação de '+mi(m)},r:'A torcida adorou. A federação abriu processo, e a multa chegou na mesma semana.'},
    {t:'Não. Perdemos porque jogamos mal.',ef:{con:2,tor:-1,ves:1},r:'Doeu ouvir, mas o vestiário respeitou. Ninguém se esconde atrás do juiz.'},
    {t:'O jurídico vai analisar as imagens.',ef:{con:1},r:'Resposta segura: não acendeu nem apagou nada.'}]},
  {id:'divida',cond:()=>dividaT()>0,t:()=>`A oposição diz que a dívida passa de ${mi(Math.round(dividaT()*1.3/1e5)*1e5)}. Qual é o número real?`,o:()=>[
    {t:`Abro os números: ${mi(dividaT())}, com o plano de pagamento.`,ef:{cre:3,con:2,tor:-1},r:'Transparência: bancos e conselheiros gostaram. A torcida se assustou com o tamanho.'},
    {t:'Está tudo sob controle.',ef:{cre:-2,con:-1},r:'Ninguém acreditou. Banco desconta quem esconde número.'},
    {t:'Isso é herança da gestão anterior.',ef:{con:-3,tor:1},r:'Pode até ser verdade, mas metade do Conselho votou na gestão anterior.'}]},
  {id:'reforco',cond:()=>janela(),t:()=>'A janela está aberta. Vem reforço?',o:()=>[
    {t:'O diretor de futebol traz os nomes; eu só aprovo o que cabe no orçamento.',ef:{con:2,cre:1},r:'Discurso de gestão. O Conselho gostou; a torcida queria um nome.'},
    {t:'Vem um craque aí, podem esperar.',ef:{tor:4,con:-2,ves:-1},r:'Manchete garantida. Agora todo reforço que não for craque vai ser cobrado.'},
    {t:'O elenco atual tem a minha confiança.',ef:{ves:3,tor:-2},r:'O grupo se sentiu prestigiado. A torcida achou pouco.'}]},
  {id:'joia',cond:G=>{const j=joiaBase(G);return !!j&&j.ovr>=avg(G.ele.map(x=>x.ovr))-2},t:G=>`Dizem que clubes de fora estão de olho no ${joiaBase(G).n}, da base. Ele está à venda?`,o:()=>[
    {t:'Não está à venda.',ef:{tor:3,ves:1},r:'A torcida gostou. O mercado entendeu que vai ter de pagar caro.'},
    {t:'Aqui todo mundo tem preço.',ef:{tor:-3,cre:1},r:'Os bancos acharam realista; a arquibancada, não.'},
    {t:'Só por uma proposta que mude o clube de patamar.',ef:{con:2},r:'Resposta equilibrada: deixa a porta aberta sem desvalorizar o jogador.'}]},
  {id:'meta',cond:G=>!!(G.metas&&G.metas.length),t:G=>`A meta do Conselho para a temporada é: ${G.metas[0].txt.charAt(0).toLowerCase()+G.metas[0].txt.slice(1)}. É realista?`,o:()=>[
    {t:'É realista, e o trabalho é para isso.',ef:{con:2},r:'O Conselho gostou de ver a meta assumida em público.'},
    {t:'É pouco: vamos além disso.',ef:{tor:3,con:-1},r:'A torcida animou. O Conselho subiu a régua na cabeça.'},
    {t:'É difícil, com o dinheiro que temos.',ef:{con:-2,cre:1},r:'Franco, mas soou como desculpa antecipada.'}]},
  {id:'torcida',cond:()=>true,t:()=>'Algum recado para a torcida?',o:()=>[
    {t:'Lotem o estádio no próximo jogo em casa.',ef:{tor:3},r:'Convite feito. A torcida respondeu bem.'},
    {t:'Obrigado pelo apoio. Peço paciência.',ef:{tor:1,con:1},r:'Morno, mas sem risco.'},
    {t:'A torcida precisa apoiar mais e cobrar menos.',ef:{tor:-3,ves:2},r:'O elenco gostou da defesa. A arquibancada não perdoou.'}]}];
