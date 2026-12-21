'use strict';
/* DIRETORIA · dados: agenda da semana.
   Fixos (ACOES, em motor.js): reunião com o elenco e entrevista coletiva.
   AGP: compromissos que mudam toda semana (agendaNova sorteia 3 entre os que cabem na situação).
   Cada um: k, t, d (texto curto), h (horas), custo(G) opcional, cond(G), uma(temporada) opcional e run(G) -> {txt,e}.
   Os que pedem escolha abrem um evento de EVT marcado com ag:1 (fora do sorteio de eventos da semana).
   Empresas, pessoas e valores são fictícios. */
const custoP=f=>Math.max(5000,Math.round(recM()*f/1000)*1000);
const AGP=[
  {k:'olheiro',t:'Mandar um olheiro ao interior',d:'Procurar garotos em times amadores. Às vezes não acha ninguém.',h:2,custo:()=>custoP(.004),cond:G=>G.ele.length<34,
    run:G=>{if(chance(.38+.05*(G.baseLvl||0))){const j=mkJog(nivelDiv()-9+(G.baseLvl||0)*2+R(-2,4),RI(16,17),pick(['MEI','ATA','LAT','ZAG','VOL','GOL']),true);G.ele.push(j);const f=potFaixa(j);return {txt:`O olheiro achou ${j.n}, ${j.ida} anos, ${j.pos}. Já está na base${f?`, com potencial provável ${f[0]}–${f[1]}`:''}.`,e:ef({tor:1})}}return {txt:'Muita estrada, muito campo de terra e nenhum garoto acima da média desta vez.'}}},
  {k:'obsBase',t:'Assistir aos treinos da base',d:'Ver de perto um garoto: a faixa de potencial dele fica mais precisa.',h:2,cond:G=>G.ele.some(j=>j.pot&&!j.obs),
    run:G=>{const j=G.ele.filter(x=>x.pot&&!x.obs).sort((a,b)=>b.pot-a.pot||String(a.id).localeCompare(String(b.id)))[0];j.obs=1;const f=potFaixa(j);return {txt:`Você passou a manhã vendo ${j.n} treinar. A comissão da base estima teto entre ${f[0]} e ${f[1]}.`,e:ef({ves:1})}}},
  {k:'estudo',t:'Estudar o próximo adversário',d:'Reunião de análise com a comissão. Força +1,5 só no jogo desta semana.',h:2,cond:G=>!!prox(),
    run:G=>{G.estudo=G.abs;return {txt:`A comissão mostrou os vídeos do ${cl(prox().adv).n}. O plano de jogo está pronto.`,e:'força +1,5 nesta rodada'}}},
  {k:'credor',t:'Sentar com o maior credor',d:'Tentar baixar os juros da dívida mais cara. Pode não dar em nada.',h:3,uma:1,cond:G=>G.divs.some(d=>d.saldo>0&&d.j>0),
    run:G=>{const d=G.divs.filter(x=>x.saldo>0&&x.j>0).sort((a,b)=>b.j-a.j)[0];if(chance(.3+G.ind.cre/150)){d.j=Math.round(d.j*.8*10000)/10000;return {txt:`${d.n}: juros reduzidos para ${f1(d.j*100)}% ao mês.`,e:ef({cre:2})}}return {txt:`${d.n}: o credor ouviu, tomou o café e não mudou nada.`,e:ef({cre:-1})}}},
  {k:'organizada',t:'Receber a torcida organizada',d:'Eles têm pedidos. Você decide o que responder.',h:2,cond:()=>true,run:G=>{G.pop.unshift({k:'ev',id:'ag_org'});return {}}},
  {k:'radio',t:'Programa de rádio esportivo',d:'Uma hora no ar com o radialista mais ouvido da cidade.',h:1,cond:()=>true,run:G=>{G.pop.unshift({k:'ev',id:radioPerg(G)});return {}}},
  {k:'social',t:'Ação social do clube',d:'Escolinha gratuita no bairro, com jogadores do elenco.',h:2,custo:()=>custoP(.003),cond:()=>true,
    run:G=>{const n=Math.round(G.soc*.01+50);G.soc+=n;return {txt:`A ação lotou a quadra do bairro. ${n} novos sócios-torcedores na semana.`,e:ef({tor:2,ves:1})}}},
  {k:'patroc',t:'Visitar empresas da cidade',d:'Chance de fechar um patrocínio de manga.',h:3,cond:()=>true,
    run:G=>{if(chance(.2+G.ind.tor/400)){const v=Math.max(2000,Math.round(R(4,12)*(DIVS[meu().div].pat*(.6+.2*porMeu())/5e5))*1e4);G.pats.push({n:pick(['Auto Center Avenida','Farmácias Saúde+','Faculdade Horizonte','Padaria Trigo de Ouro','Ótica Visão Clara'])+' (manga)',v,fim:G.abs+38});return {txt:'Fechou um patrocínio de manga.',e:'+'+mi(v)+'/mês'}}return {txt:'Muito cafezinho e nenhuma assinatura. Desta vez.'}}},
  {k:'almoco',t:'Almoço com o patrocinador master',d:'Relacionamento: pode render renovação antecipada.',h:2,uma:1,cond:G=>G.pats.some(p=>(p.master||/\(master\)/.test(p.n))&&!p.parado),
    run:G=>{const p=G.pats.find(x=>(x.master||/\(master\)/.test(x.n))&&!x.parado);if(chance(.45)){p.fim+=38;const nv=Math.max(p.v,Math.round(patMerc()*.9/1e4)*1e4),up=nv>p.v;p.v=nv;return {txt:`${p.n.replace(' (master)','')} renovou por mais uma temporada${up?', com reajuste para '+mi(nv)+' por mês':', nas mesmas condições'}.`,e:ef({cre:1})}}return {txt:'Almoço simpático. Pediram mais ações com a torcida antes de falar em renovação.'}}},
  {k:'prefeitura',t:'Reunião na prefeitura',d:'Negociar taxas e o custo dos jogos em casa.',h:3,uma:1,cond:()=>true,
    run:G=>{if(chance(.35)){const v=Math.round(G.opex*.05/1000)*1000;G.opex-=v;return {txt:`Acordo fechado: o custo operacional cai ${mi(v)} por semana.`,e:ef({con:1})}}return {txt:'A prefeitura prometeu estudar o pedido.'}}},
  {k:'medico',t:'Visitar o departamento médico',d:'Acompanhar a recuperação dos lesionados.',h:1,cond:G=>G.ele.some(j=>j.les),
    run:G=>{const j=G.ele.filter(x=>x.les).sort((a,b)=>(a.cron?1:0)-(b.cron?1:0))[0];if(!j.cron&&chance(.5)){j.les=false;return {txt:`${j.n} foi liberado antes do previsto.`,e:ef({ves:2})}}return {txt:`${j.n} ainda precisa de tempo${j.cron?': a lesão é crônica':''}. O grupo gostou da visita.`,e:ef({ves:1})}}},
  {k:'auditoria',t:'Auditoria interna nas compras',d:'Conferir notas e contratos de fornecedores.',h:3,uma:1,custo:()=>custoP(.006),cond:()=>true,
    run:G=>{if(chance(.3)){const v=custoP(.02);G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);return {txt:`A auditoria achou cobranças em duplicidade de um fornecedor. ${mi(v)} voltam ao caixa, e o contrato foi revisto.`,e:ef({con:3,cre:1})+' · +'+mi(v)}}return {txt:'Tudo em ordem. O relatório vai para o Conselho.',e:ef({con:1,cre:1})}}},
  {k:'idolos',t:'Homenagem aos ídolos do clube',d:'Ex-jogadores no estádio antes do jogo em casa.',h:1,uma:1,cond:G=>{const p=prox();return !!p&&p.casa},
    run:G=>({txt:'Os ídolos deram a volta olímpica antes do jogo. O estádio veio abaixo.',e:ef({tor:4,ves:1})})},
  {k:'cafe',t:'Café com conselheiros indecisos',d:'Política interna: votos para a próxima assembleia.',h:2,cond:()=>true,
    run:G=>{if(G.opo)G.opo.f=Math.max(0,G.opo.f-3);return {txt:'Conversa franca sobre as contas e os planos.',e:ef({con:2})+' · oposição −3'}}},
  {k:'treino',t:'Treino aberto à torcida',d:'A torcida no CT. Anima, mas treino cheio tem risco.',h:2,cond:()=>true,
    run:G=>{let t='O CT lotou e o elenco treinou com a arquibancada cantando.';if(chance(.15)){const j=pick(G.ele.filter(x=>!x.les));if(j){j.les=true;t+=` No fim, ${j.n} sentiu a coxa.`}}return {txt:t,e:ef({tor:3})}}},
  {k:'estrela',t:'Conversa com um titular insatisfeito',d:'Ele quer mais minutos e um aumento.',h:1,cond:G=>G.ind.ves<50,run:G=>{G.pop.unshift({k:'ev',id:'ag_estrela'});return {}}}];
/* programa de rádio: sorteia uma pergunta que não saiu nas últimas vezes */
function radioPerg(G){const ps=EVT.filter(e=>/^ag_radio/.test(e.id)&&(!e.cond||e.cond(G)));G.radH=G.radH||[];
  const nov=ps.filter(e=>!G.radH.includes(e.id)),e=pick(nov.length?nov:ps);G.radH=[e.id].concat(G.radH.filter(x=>x!==e.id)).slice(0,Math.max(1,Math.min(5,ps.length-2)));return e.id}
/* compromissos que pedem escolha: entram no EVT, mas fora do sorteio de eventos (ag:1) */
EVT.push(
  {id:'ag_org',ag:1,t:'A torcida organizada na sua sala',txt:'Os líderes da organizada querem ingressos de graça para a caravana do próximo jogo fora e um espaço fixo no estádio.',o:[
    {t:'Explicar o orçamento e oferecer desconto no sócio-torcedor, não ingresso de graça',ef:{tor:1,con:2},r:'Saíram resmungando, mas sem briga. O Conselho gostou da firmeza.'},
    {t:'Dar os ingressos e o espaço',ef:{tor:4,con:-3},run:G=>{const v=custoP(.003);G.cx-=v;G.st.desp+=v;return {e:'−'+mi(v)}},r:'A organizada fez festa. Os conselheiros perguntaram quem paga a conta.'},
    {t:'Recusar e encerrar a reunião',ef:{tor:-3,con:1},r:'No jogo seguinte, faixas contra a diretoria.'}]},
  {id:'ag_radio',ag:1,t:'No ar, ao vivo',txt:'O radialista abre o microfone: "Presidente, o ouvinte quer saber: e o rival, hein?"',o:[
    {t:'Falar do planejamento do clube, com números',ef:{con:2,cre:1},r:'Programa sem polêmica. Os ouvintes mais velhos elogiaram.'},
    {t:'Provocar o rival',ef:{tor:4,con:-1,ves:-1},r:'A provocação virou meme. O rival colou a frase no vestiário.'},
    {t:'Elogiar o elenco e pedir apoio',ef:{ves:2,tor:1},r:'Os jogadores ouviram no ônibus e gostaram.'}]},
  {id:'ag_radio2',ag:1,t:'No ar, ao vivo',txt:'"O técnico fica até o fim do ano, presidente? Sim ou não?"',o:[
    {t:'Bancar o técnico publicamente: o trabalho dele tem a confiança da diretoria',ef:{ves:2,con:1},r:'O vestiário ouviu e gostou. Agora a frase fica gravada se o time desandar.'},
    {t:'"Depende dos resultados"',ef:{ves:-3,con:1},r:'O técnico ouviu no carro. No treino do dia seguinte, o clima estava pesado.'},
    {t:'Fugir da pergunta e falar de outro assunto',ef:{tor:-1},r:'O radialista insistiu três vezes. Os ouvintes notaram.'}]},
  {id:'ag_radio3',ag:1,t:'No ar, ao vivo',cond:()=>dividaT()>0,txt:'"Quanto o clube deve hoje, presidente? Fala o número."',o:[
    {t:'Dar o número exato e explicar o plano para pagar',ef:{con:2,cre:2,tor:-1},r:'A torcida levou um susto com o valor, mas os bancos e o Conselho gostaram da transparência.'},
    {t:'Dizer que a situação "está sob controle", sem números',ef:{cre:-2,tor:1},r:'No dia seguinte, um jornal publicou o número. A frase voltou para assombrar.'},
    {t:'Culpar as gestões anteriores',ef:{tor:1,con:-2},r:'Parte do Conselho é dessas gestões. Não gostaram nem um pouco.'}]},
  {id:'ag_radio4',ag:1,t:'No ar, ao vivo',cond:()=>janela(),txt:'"A janela está aberta. Vem reforço de peso ou não vem?"',o:[
    {t:'Dizer que só vem quem couber no orçamento',ef:{con:2,cre:1},r:'Resposta sem brilho, mas coerente. O Conselho gostou.'},
    {t:'Prometer um nome de peso até o fim da janela',ef:{tor:4,con:-2,cre:-1},r:'A torcida foi à loucura. Os empresários ligaram no dia seguinte já pedindo mais.'},
    {t:'Dizer que o elenco atual é suficiente',ef:{ves:2,tor:-2},r:'Os jogadores gostaram da confiança. Parte da torcida, nem tanto.'}]},
  {id:'ag_radio5',ag:1,t:'No ar, ao vivo',txt:'"O ingresso está caro, presidente. O torcedor pobre não entra mais no estádio."',o:[
    {t:'Explicar os custos do jogo e mostrar os planos de sócio-torcedor',ef:{con:1,tor:1},r:'Nem todos concordaram, mas a explicação foi bem recebida.'},
    {t:'Anunciar na hora um setor popular com desconto no próximo jogo',ef:{tor:4,con:-1},run:G=>{const v=custoP(.002);G.cx-=v;G.st.desp+=v;return {e:'−'+mi(v)+' de bilheteria'}},r:'O setor esgotou em uma hora. O financeiro fez as contas do que deixou de entrar.'},
    {t:'Dizer que o preço está na média do mercado',ef:{tor:-2},r:'A frase repercutiu mal nas redes.'}]},
  {id:'ag_radio6',ag:1,t:'No ar, ao vivo',txt:'"A arbitragem anda prejudicando o time? O senhor vai reclamar?"',o:[
    {t:'Pedir critério igual para todos, sem atacar ninguém',ef:{con:1,cre:1},r:'Fala equilibrada. A federação anotou o tom respeitoso.'},
    {t:'Atacar a arbitragem e falar em perseguição',ef:{tor:3,con:-2,cre:-1},r:'A torcida adorou. A federação abriu um procedimento para ouvir o clube.'},
    {t:'Dizer que o time precisa errar menos antes de reclamar',ef:{con:2,ves:-2},r:'Os jogadores sentiram a cobrança pública.'}]},
  {id:'ag_radio7',ag:1,t:'No ar, ao vivo',txt:'"E a garotada da base, presidente? Vai ter chance?"',o:[
    {t:'Prometer oportunidades aos garotos que estiverem prontos',ef:{tor:2,ves:1},r:'Os pais dos garotos ligaram para agradecer. O técnico tomou nota.'},
    {t:'Dizer que base é investimento de longo prazo e pedir paciência',ef:{con:2},r:'Resposta de gestor. Os conselheiros gostaram.'},
    {t:'Dizer que agora a prioridade é resultado, não garoto',ef:{tor:-2,ves:1},r:'Os veteranos gostaram. A torcida, que adora cria da casa, não.'}]},
  {id:'ag_radio8',ag:1,t:'No ar, ao vivo',txt:'Um ouvinte entra ao vivo: "Presidente, o senhor é um incompetente!"',o:[
    {t:'Agradecer a crítica com calma e convidar o ouvinte para conhecer o CT',ef:{tor:2,con:2},r:'O ouvinte aceitou o convite. A resposta rodou as redes como exemplo de educação.'},
    {t:'Rebater no mesmo tom',ef:{tor:-3,con:-3},r:'O bate-boca virou o assunto da semana, e não pelos motivos certos.'},
    {t:'Deixar o radialista cortar a ligação',ef:{tor:-1},r:'A ligação caiu. Ficou a impressão de que o presidente fugiu.'}]},
  {id:'ag_radio9',ag:1,t:'No ar, ao vivo',txt:'"Presidente, o senhor pensa em vender o melhor jogador do time?"',o:[
    {t:'Dizer que ninguém é inegociável, mas que só sai por proposta justa',ef:{con:2,cre:1,tor:-1},r:'Resposta honesta. O mercado entendeu o recado.'},
    {t:'Jurar que ele não sai de jeito nenhum',ef:{tor:3,con:-1},r:'A torcida comemorou. Se uma proposta grande chegar, a frase vai pesar.'},
    {t:'Dizer que isso é com o diretor de futebol',ef:{ves:-1},r:'Soou como se o presidente não mandasse no próprio clube.'}]},
  {id:'ag_estrela',ag:1,t:'Um titular quer conversar',txt:'Um dos titulares diz que está insatisfeito: quer jogar mais e ganhar mais. O vestiário está atento.',o:[
    {t:'Ouvir, explicar que minutos são do técnico e que aumento só na renovação',ef:{ves:2,con:1},r:'Ele não saiu feliz, mas saiu respeitado. O grupo viu coerência.'},
    {t:'Dar o aumento agora para acalmar',ef:{ves:-2},run:G=>{const j=G.ele.slice().sort((a,b)=>b.ovr-a.ovr)[0];if(j){j.sal=Math.round(j.sal*1.2/1000)*1000;return {e:`salário de ${j.n} +20%`}}return null},r:'Ele ficou feliz. No dia seguinte, outros três pediram o mesmo.'},
    {t:'Mandar ele procurar outro clube',ef:{ves:-4,tor:-1},r:'A conversa vazou. O vestiário rachou.'}]});
