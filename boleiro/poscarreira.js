'use strict';
/* BOLEIRO · pós-carreira: depois de pendurar as chuteiras, o jogador escolhe um caminho (técnico, comentarista,
   dirigente ou formador de base) e vive seis anos de decisões. Cada ano tem um dilema com três saídas (segura, média,
   ousada); a chance aparece na tela e o sorteio é feito na hora da escolha (act), nunca no render. O nível sobe ou
   desce conforme o resultado; no fim, o título do pós-carreira vai para a galeria. Estado em G.pos
   (k caminho, nv nível, pts, ano, ord ordem dos dilemas, cap capítulo, lg diário, fim). */
const POSC={
 tec:{n:'Técnico',ic:'📋',d:'Começa como auxiliar e tenta chegar à seleção.',
  niv:['Auxiliar no sub-20','Técnico do sub-20','Técnico na Série C','Técnico na Série B','Técnico na Série A','Técnico da seleção'],
  ini:L=>L.pts>950?2:L.pts>550||L.idolos?1:0,bon:L=>L.sel.j>=20?.04:0,
  ev:[
   {t:'O garoto e o veterano',txt:'Seu time vive de um centroavante de 34 anos. Um garoto de 18 treina melhor do que ele há semanas.',o:[
     {t:'Mantém o veterano e põe o garoto aos poucos',p:.85,up:0,pts:2,ok:'O vestiário confia em você. O garoto entra nos segundos tempos e cresce sem pressão.',no:'O veterano se machuca e o garoto entra sem ritmo. O ano é morno.'},
     {t:'Faz um rodízio entre os dois',p:.6,up:1,pts:4,ok:'Os dois rendem e o time briga em cima. A diretoria repara em você.',no:'Ninguém pega ritmo. A torcida pede um titular de verdade.',dn:0},
     {t:'Aposta no garoto como titular',p:.4,up:2,pts:7,ok:'O garoto explode, é vendido por uma fortuna e o seu nome corre o país.',no:'O garoto sente o peso, o time cai de rendimento e você perde o emprego.',dn:-1}]},
   {t:'Proposta no meio do ano',txt:'Um clube maior liga em junho. Seu time está em quarto e o elenco confia em você.',o:[
     {t:'Fica e termina o trabalho',p:.8,up:0,pts:3,ok:'O time termina no G-4. Você sai no fim do ano pela porta da frente.',no:'O time desaba no segundo turno. Ficar não salvou o ano.'},
     {t:'Pede uma multa alta para sair',p:.6,up:1,pts:4,ok:'O clube grande paga. Você chega valorizado.',no:'O clube grande desiste e o seu elenco descobre a conversa.',dn:0},
     {t:'Aceita na hora',p:.45,up:2,pts:5,ok:'No clube maior, o time encaixa logo. Foi a decisão certa.',no:'O elenco novo não compra a sua ideia e você cai em três meses.',dn:-1}]},
   {t:'O esquema',txt:'O time sofre gols demais. A imprensa cobra uma mudança.',o:[
     {t:'Fecha a defesa e joga no contra-ataque',p:.8,up:0,pts:2,ok:'O time fica sólido. Feio, mas eficiente.',no:'O time não sofre, mas também não faz. Empates demais.'},
     {t:'Ajusta só a marcação no meio',p:.6,up:1,pts:4,ok:'Pequeno ajuste, grande efeito. O time engrena.',no:'A mudança não pega e o time segue vazado.',dn:0},
     {t:'Muda tudo: linha alta e pressão',p:.4,up:2,pts:7,ok:'O time vira sensação. Todo mundo quer jogar contra você só para estudar.',no:'O time toma goleadas em sequência. Demitido.',dn:-1}]},
   {t:'A final',txt:'Final de campeonato. Seu melhor jogador está com uma lesão leve e quer jogar.',o:[
     {t:'Poupa e entra com o reserva',p:.75,up:0,pts:3,ok:'O reserva joga a partida da vida e o título vem.',no:'Sem o craque, o time perde a final, mas o jogador agradece depois.'},
     {t:'Deixa ele no banco para entrar no fim',p:.55,up:1,pts:5,ok:'Ele entra aos 30 do segundo tempo e decide. Campeão!',no:'Ele entra, sente a coxa e sai. Vice.',dn:0},
     {t:'Escala de titular',p:.4,up:2,pts:8,ok:'Ele joga no sacrifício e faz o gol do título. Você vira lenda no clube.',no:'Ele se machuca aos 10 minutos e o time desmorona. A culpa cai em você.',dn:-1}]},
   {t:'O presidente',txt:'O presidente quer escalar um jogador do empresário amigo dele.',o:[
     {t:'Escala nos jogos menores',p:.8,up:0,pts:1,ok:'Você mantém o emprego e o jogador some sozinho.',no:'O presidente percebe a manobra e a relação esfria.'},
     {t:'Explica em reunião por que não',p:.6,up:0,pts:4,ok:'O presidente recua. O elenco sabe que você não se dobra.',no:'O presidente não gosta e espera o primeiro tropeço.',dn:0},
     {t:'Ameaça sair se ele insistir',p:.45,up:2,pts:5,ok:'A torcida fica do seu lado e o presidente recua em público.',no:'O presidente aceita a sua saída. Você fica sem clube.',dn:-1}]},
   {t:'Curso de licença',txt:'Abrem vagas para a licença mais alta de treinador, com aulas no exterior.',o:[
     {t:'Faz o curso à distância, sem parar',p:.85,up:0,pts:2,ok:'Licença no bolso, sem perder o emprego.',no:'Você se divide demais e o time sente.'},
     {t:'Tira três meses para estudar fora',p:.6,up:1,pts:4,ok:'Você volta com ideias novas e um clube melhor te contrata.',no:'Volta e o mercado esqueceu de você por um tempo.',dn:0},
     {t:'Estágio num gigante europeu',p:.45,up:2,pts:6,ok:'O estágio vira manchete e abre portas grandes no Brasil.',no:'O estágio vira só foto. Você perde a temporada.',dn:-1}]}]},
 com:{n:'Comentarista',ic:'🎙️',d:'Do rádio local à transmissão da Copa do Mundo.',
  niv:['Comentarista de rádio local','Comentarista de TV regional','Comentarista de TV aberta','Comentarista principal da emissora','Voz da Copa do Mundo','Ícone da TV esportiva'],
  ini:L=>L.sel.j>=20?2:L.pts>550?1:0,bon:L=>L.sel.titM?.06:0,
  ev:[
   {t:'Crítica ao ex-clube',txt:'Seu ex-clube joga mal e o colega de bancada pede a sua opinião ao vivo.',o:[
     {t:'Critica com respeito',p:.85,up:0,pts:2,ok:'Análise equilibrada. Os dois lados elogiam.',no:'Pareceu morno demais. O chefe pede mais personalidade.'},
     {t:'Explica o problema com a prancheta',p:.6,up:1,pts:4,ok:'O quadro vira o momento mais visto da semana.',no:'Ficou técnico demais e a audiência caiu.',dn:0},
     {t:'Detona sem dó',p:.4,up:2,pts:6,ok:'O vídeo viraliza. Você vira a voz sincera da TV.',no:'A torcida do ex-clube faz campanha contra você e a emissora te tira do ar.',dn:-1}]},
   {t:'Bordão',txt:'A produção quer que você crie um bordão para os gols.',o:[
     {t:'Fica no seu jeito, sem bordão',p:.85,up:0,pts:2,ok:'Sobriedade também tem público.',no:'A emissora acha você apagado.'},
     {t:'Testa um bordão discreto',p:.6,up:1,pts:4,ok:'O bordão pega na rua. Criança repete no recreio.',no:'Ninguém lembra do bordão.',dn:0},
     {t:'Bordão gritado e exagerado',p:.4,up:2,pts:6,ok:'Vira meme carinhoso e marca registrada.',no:'Vira meme do jeito errado e você perde o horário.',dn:-1}]},
   {t:'Furo de reportagem',txt:'Um ex-companheiro te conta, em off, que o técnico da seleção vai sair.',o:[
     {t:'Guarda a informação',p:.9,up:0,pts:2,ok:'A fonte confia ainda mais em você.',no:'Outro canal dá a notícia e o chefe pergunta por que você não sabia.'},
     {t:'Diz que ouviu rumores, sem nomes',p:.6,up:1,pts:4,ok:'A notícia se confirma e você ganha credibilidade.',no:'A notícia não se confirma e você fica com fama de chutador.',dn:0},
     {t:'Dá o furo com todas as letras',p:.4,up:2,pts:7,ok:'Furo do ano. Todo mundo cita você.',no:'A fonte nega e você perde amigos e espaço na TV.',dn:-1}]},
   {t:'Proposta da concorrente',txt:'Uma emissora rival oferece o dobro, mas no horário da madrugada.',o:[
     {t:'Fica onde está',p:.85,up:0,pts:2,ok:'A sua emissora valoriza a lealdade.',no:'A sua emissora não reajusta e você fica estagnado.'},
     {t:'Usa a proposta para renegociar',p:.6,up:1,pts:4,ok:'Aumento e horário melhor.',no:'O chefe não gosta da pressão e te tira de jogos grandes.',dn:0},
     {t:'Aceita e aposta no novo canal',p:.4,up:2,pts:5,ok:'A madrugada vira fenômeno e você sobe para o horário nobre.',no:'O canal novo não decola.',dn:-1}]},
   {t:'Transmissão da final',txt:'Você comenta a final. No intervalo, o narrador passa mal.',o:[
     {t:'Pede para o repórter assumir',p:.85,up:0,pts:2,ok:'Transmissão segura até o fim.',no:'O repórter se atrapalha e a transmissão vira piada.'},
     {t:'Narra e comenta ao mesmo tempo',p:.55,up:1,pts:5,ok:'Você segura a transmissão sozinho e é aplaudido.',no:'Falta fôlego e você erra o nome de quem fez o gol do título.',dn:0},
     {t:'Chama um ex-craque da arquibancada para ajudar',p:.4,up:2,pts:7,ok:'A dupla improvisada vira a transmissão mais lembrada do ano.',no:'O convidado fala palavrão ao vivo. Problema com a direção.',dn:-1}]},
   {t:'Livro ou documentário',txt:'Uma editora quer a sua biografia; uma plataforma quer um documentário.',o:[
     {t:'Nenhum dos dois por agora',p:.9,up:0,pts:1,ok:'Foco total no trabalho da TV.',no:'Outro ex-jogador lança o dele e ocupa o espaço.'},
     {t:'Livro com um jornalista',p:.6,up:1,pts:4,ok:'Lista dos mais vendidos.',no:'O livro passa despercebido.',dn:0},
     {t:'Documentário sem filtro',p:.4,up:2,pts:6,ok:'Sucesso de público. Você vira personagem nacional.',no:'Revelações polêmicas te afastam de antigos colegas.',dn:-1}]}]},
 dir:{n:'Dirigente',ic:'🏛️',d:'Da gerência da base à presidência de um clube.',
  niv:['Gerente da base','Diretor de futebol de clube pequeno','Diretor de futebol na Série A','Executivo de futebol de clube grande','Presidente de clube','Presidente campeão'],
  ini:L=>L.idolos?1:0,bon:L=>L.patr>=2e7?.04:0,
  ev:[
   {t:'Folha atrasada',txt:'O clube atrasou dois meses de salário. O elenco ameaça não entrar em campo.',o:[
     {t:'Negocia parcelas com o elenco',p:.85,up:0,pts:2,ok:'O elenco aceita e o time joga.',no:'Alguns jogadores pedem para sair na janela.'},
     {t:'Vende um titular para pagar tudo',p:.6,up:1,pts:4,ok:'Contas em dia e o time segue competitivo.',no:'Sem o titular, o time cai de rendimento.',dn:0},
     {t:'Antecipa cota de TV do ano que vem',p:.4,up:2,pts:5,ok:'Paga tudo e ainda reforça o time. O Conselho aplaude.',no:'No ano seguinte falta dinheiro e a crise volta pior.',dn:-1}]},
   {t:'O técnico',txt:'Três derrotas seguidas e a torcida pede a cabeça do técnico.',o:[
     {t:'Banca o técnico',p:.75,up:0,pts:3,ok:'O time reage e o técnico vira o ano.',no:'Mais duas derrotas e a pressão cai em você.'},
     {t:'Dá mais três jogos de prazo',p:.6,up:0,pts:3,ok:'O time ganha os três. Crise superada.',no:'Você demite tarde demais.',dn:0},
     {t:'Demite e traz um técnico estrangeiro',p:.4,up:2,pts:6,ok:'O estrangeiro revoluciona o time.',no:'O estrangeiro não se adapta e a multa pesa no caixa.',dn:-1}]},
   {t:'Empresário amigo',txt:'Um empresário oferece um atacante com comissão alta, mas números bons.',o:[
     {t:'Recusa',p:.85,up:0,pts:2,ok:'Você ganha fama de dirigente sério.',no:'O atacante faz sucesso no rival.'},
     {t:'Pede exames e um contrato por produtividade',p:.6,up:1,pts:4,ok:'Negócio bem feito: ele rende e custa pouco.',no:'O empresário some e o jogador vai para outro lugar.',dn:0},
     {t:'Fecha na hora',p:.4,up:2,pts:5,ok:'Ele vira artilheiro do campeonato.',no:'Ele chega lesionado e a comissão vira escândalo.',dn:-1}]},
   {t:'Base ou mercado',txt:'Sobra verba para uma coisa: reforçar o elenco ou reformar o CT da base.',o:[
     {t:'Divide entre os dois',p:.85,up:0,pts:2,ok:'Pouco de cada, sem crise.',no:'Nem um nem outro mudou o time.'},
     {t:'Reforma o CT da base',p:.6,up:1,pts:5,ok:'Em dois anos, a base revela três titulares.',no:'O time principal sofre sem reforços.',dn:0},
     {t:'Traz um medalhão',p:.45,up:2,pts:5,ok:'O medalhão lota o estádio e o time briga por título.',no:'O medalhão passa mais tempo no departamento médico.',dn:-1}]},
   {t:'Eleição',txt:'Um grupo de conselheiros quer você como candidato a presidente.',o:[
     {t:'Apoia outro candidato',p:.85,up:0,pts:2,ok:'O seu candidato vence e você segue forte no clube.',no:'O seu candidato perde e você fica de fora.'},
     {t:'Sai como vice numa chapa forte',p:.6,up:1,pts:4,ok:'Vitória. Você assume a gestão do futebol.',no:'A chapa perde por poucos votos.',dn:0},
     {t:'Lança candidatura própria',p:.4,up:2,pts:6,ok:'O ídolo vira presidente. A torcida enche a sede no dia da posse.',no:'Derrota pesada e o grupo vencedor te afasta.',dn:-1}]},
   {t:'A grande final',txt:'O clube chega a uma final. A torcida quer ingresso barato; o caixa precisa da renda.',o:[
     {t:'Preço médio',p:.85,up:0,pts:2,ok:'Casa cheia e caixa respirando.',no:'Nem a torcida nem o caixa ficam satisfeitos.'},
     {t:'Ingresso popular no setor atrás do gol',p:.6,up:1,pts:4,ok:'Festa histórica e título. Você vira querido.',no:'A renda não cobre as premiações.',dn:0},
     {t:'Preço alto e prêmio gordo ao elenco',p:.4,up:2,pts:6,ok:'O elenco morde e o título vem.',no:'Estádio vazio e derrota. A conta chega.',dn:-1}]}]},
 form:{n:'Formador de base',ic:'⚽',d:'Uma escolinha no bairro que pode virar celeiro de craques.',
  niv:['Escolinha no bairro','Escolinha com três núcleos','Centro de formação','Clube formador','Revelou craque da seleção','Referência nacional em base'],
  ini:L=>L.patr>=2e7?1:0,bon:L=>L.idolos?.03:0,
  ev:[
   {t:'O menino talentoso',txt:'Um menino de 12 anos é o melhor da escolinha. Um clube grande quer levar já.',o:[
     {t:'Deixa ele ficar até os 14',p:.8,up:0,pts:3,ok:'Ele cresce com calma e a família confia em você.',no:'Outro clube leva o menino sem pagar nada.'},
     {t:'Faz parceria com o clube',p:.6,up:1,pts:4,ok:'A parceria rende estrutura e percentual na venda.',no:'O clube não cumpre a parte dele.',dn:0},
     {t:'Leva ele para testes na Europa',p:.4,up:2,pts:6,ok:'Ele é aprovado num gigante e a escolinha vira notícia.',no:'O menino não se adapta e volta. A família culpa você.',dn:-1}]},
   {t:'Mensalidade',txt:'Os custos subiram. Metade dos alunos é de família pobre.',o:[
     {t:'Mantém o preço e corta gastos',p:.85,up:0,pts:2,ok:'Ninguém sai. Aperto, mas com dignidade.',no:'Faltam bolas e coletes.'},
     {t:'Cria bolsas pagas por patrocinador',p:.6,up:1,pts:4,ok:'Uma marca local banca as bolsas e a escolinha cresce.',no:'O patrocinador desiste no meio do ano.',dn:0},
     {t:'Abre turmas caras para pagar as gratuitas',p:.45,up:2,pts:5,ok:'O modelo dá certo e vira exemplo na cidade.',no:'As turmas caras não enchem.',dn:-1}]},
   {t:'Campeonato estadual sub-15',txt:'Sua turma tem chance no estadual, mas o campo de treino é ruim.',o:[
     {t:'Joga com o que tem',p:.8,up:0,pts:2,ok:'Campanha digna.',no:'Eliminação na primeira fase.'},
     {t:'Aluga um campo melhor por três meses',p:.6,up:1,pts:4,ok:'A turma chega à final e olheiros aparecem.',no:'O aluguel pesa e o time cai nas quartas.',dn:0},
     {t:'Inscreve a turma numa copa nacional',p:.4,up:2,pts:6,ok:'Título nacional. A escolinha vira referência.',no:'Goleadas e despesas altas.',dn:-1}]},
   {t:'Metodologia',txt:'Um preparador estrangeiro oferece um método novo de treino.',o:[
     {t:'Mantém o seu método',p:.85,up:0,pts:2,ok:'O que funciona não se mexe.',no:'Os alunos ficam para trás dos de outras escolinhas.'},
     {t:'Testa numa turma só',p:.6,up:1,pts:4,ok:'A turma do teste evolui e o método se espalha.',no:'A turma do teste não evolui.',dn:0},
     {t:'Muda tudo de uma vez',p:.4,up:2,pts:6,ok:'Revolução: os alunos voam.',no:'Os treinadores não se adaptam e metade sai.',dn:-1}]},
   {t:'Empresário na porta',txt:'Um empresário quer contrato com os seus cinco melhores alunos.',o:[
     {t:'Proíbe empresário na escolinha',p:.85,up:0,pts:3,ok:'As famílias confiam mais em você.',no:'Os pais assinam por fora.'},
     {t:'Exige que as famílias tenham advogado',p:.6,up:1,pts:4,ok:'Contratos justos e um aluno vai para um clube grande.',no:'O empresário desiste e leva os alunos para outra escolinha.',dn:0},
     {t:'Faz parceria com ele',p:.4,up:2,pts:5,ok:'Dois alunos vão para a Europa e você recebe percentual.',no:'O empresário some com um dos meninos. Escândalo.',dn:-1}]},
   {t:'A grande revelação',txt:'Um ex-aluno seu é convocado para a seleção sub-17 e a imprensa quer falar com você.',o:[
     {t:'Fala pouco e deixa o garoto brilhar',p:.85,up:0,pts:3,ok:'Discrição que todo mundo admira.',no:'Ninguém lembra de onde ele saiu.'},
     {t:'Leva a imprensa para conhecer a escolinha',p:.6,up:1,pts:5,ok:'Matéria nacional e fila de matrícula.',no:'A matéria foca só no garoto.',dn:0},
     {t:'Lança uma rede de escolinhas com o nome dele',p:.4,up:2,pts:6,ok:'A rede abre em cinco estados.',no:'A família do garoto não autoriza e vira briga pública.',dn:-1}]}]}};
const POS_ANOS=6;
function posBon(){const G=S.g,L=G.leg,C=POSC[G.pos.k];return C.bon(L)+clamp((L.pts-300)/4000,-.05,.08)}
function posChance(o){return clamp(o.p+posBon(),.05,.95)}
function posInicia(k){const G=S.g,L=G.leg,C=POSC[k];G.pos={k,nv:C.ini(L),pts:0,ano:L.fim+1,ord:shuffle(C.ev.map((e,i)=>i)),cap:0,lg:[],fim:0,res:null};save()}
function posEscolhe(i){const G=S.g,P=G.pos,C=POSC[P.k],E=C.ev[P.ord[P.cap]],o=E.o[i],ok=chance(posChance(o)),dn=o.dn==null?0:o.dn;
  const nv0=P.nv;P.nv=clamp(P.nv+(ok?o.up:dn),0,C.niv.length-1);P.pts+=ok?o.pts:Math.max(0,Math.round(o.pts/4));
  P.lg.push({ano:P.ano,t:E.t,o:o.t,ok:ok?1:0,r:ok?o.ok:o.no,nv:P.nv,sub:P.nv>nv0?1:P.nv<nv0?-1:0});P.res=P.lg.length-1;P.cap++;P.ano++;
  if(P.cap>=POS_ANOS)posFecha();save()}
function posFecha(){const G=S.g,P=G.pos,C=POSC[P.k],L=G.leg;P.fim=1;const tt=C.niv[P.nv];
  const h=hallGet(),r=h.find(x=>x.cam===L.cam&&x.ini===L.ini&&x.fim===L.fim);if(r){r.pc=`${C.n}: ${tt}`;store.set(HALL_KEY,JSON.stringify(h))}}
function vPos(){const G=S.g,L=G.leg,P=G.pos;
  if(!P)return `<div class="pn"><h3>Depois da bola <span>escolha o caminho: seis anos de decisões</span></h3><div class="pb">${Object.keys(POSC).map(k=>{const C=POSC[k];return `<button class="pick" data-a="posK" data-v="${k}"><div><b>${C.ic} ${esc(C.n)}</b><div class="xs mu">${esc(C.d)} Começa como: ${esc(C.niv[C.ini(L)])}.</div></div></button>`}).join('')}
    <p class="xs mu" style="margin-top:8px">O que você construiu em campo ajuda: pontuação de legado, seleção, ídolo e patrimônio aumentam as chances.</p></div></div>`;
  const C=POSC[P.k],nb=C.niv.length;let h=`<div class="pn"><h3>${C.ic} ${esc(C.n)} <span>${P.fim?'carreira encerrada':'ano '+(P.cap+1)+' de '+POS_ANOS+' · '+P.ano}</span></h3><div class="pb">
    <div class="kv"><span>Hoje</span><b>${esc(C.niv[P.nv])}</b></div><div class="bar"><div style="width:${Math.round(P.nv/(nb-1)*100)}%"></div></div>
    <div class="xs mu" style="margin-top:4px">${C.niv.map((n,i)=>i===P.nv?`<b>${esc(n)}</b>`:esc(n)).join(' → ')}</div></div>`;
  if(P.res!=null){const x=P.lg[P.res];h+=`<div class="alert ${x.ok?'ok':'wa'}" style="margin:8px 12px"><b>${esc(x.t)} · ${x.ano}</b><br>${esc(x.r)}${x.sub>0?' Você sobe: '+esc(C.niv[x.nv])+'.':x.sub<0?' Você desce: '+esc(C.niv[x.nv])+'.':''}</div>`}
  if(!P.fim){const E=C.ev[P.ord[P.cap]],rk=['seguro','médio','ousado'];
    h+=`<div class="pb"><div class="sub2">${esc(E.t)} · ${P.ano}</div><p class="sm">${esc(E.txt)}</p>${sord(E.o.map((o,i)=>i),'pos'+P.k+P.cap).map(i=>{const o=E.o[i];return `<button class="pick" data-a="posO" data-v="${i}"><div><b>${esc(o.t)}</b><div class="xs mu">${rk[i]} · ${Math.round(posChance(o)*100)}% de dar certo${o.up?' · se der certo, sobe '+o.up+(o.up>1?' níveis':' nível'):''}${o.dn<0?' · se der errado, desce':''}</div></div></button>`}).join('')}</div>`}
  else h+=`<div class="pb"><p><b>${esc(C.niv[P.nv])}.</b> ${P.nv>=nb-1?'O topo. Poucos ex-jogadores chegam tão longe fora de campo.':P.nv>=3?'Uma segunda carreira de respeito.':'Uma vida tranquila depois da bola.'}</p>${P.k==='dir'?'<p class="sm">Quer viver isso por dentro? <a href="./diretoria.html">Jogue o Diretoria</a>.</p>':''}<p class="xs mu">Registrado na galeria de carreiras.</p></div>`;
  if(P.lg.length)h+=`<div class="pb"><div class="sub2">Diário</div>${P.lg.slice().reverse().map(x=>`<div class="kv"><span>${x.ano} · ${esc(x.t)}: ${esc(x.o.toLowerCase())}</span><b>${x.ok?'deu certo':'deu errado'}</b></div>`).join('')}</div>`;
  return h+'</div>'}
