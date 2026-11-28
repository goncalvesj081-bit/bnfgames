'use strict';
/* SUITS · dados: carreira (perfis de cliente, conquistas, eventos de rotina, dicas)
   Scripts clássicos compartilham o escopo global (carregados em ordem pelo suits.html).
   Mapa do código e regras: CLAUDE.md na raiz do repositório. */

/* ---------- perfis de cliente: mudam a paciência e o tom ---------- */
const PERFIS={
  ansioso:{n:'Ansios',pac:1.6,d:'liga muito e quer notícia toda semana'},
  desconfiado:{n:'Desconfiad',pac:1.2,d:'quer entender cada passo antes de confiar'},
  pratico:{n:'Prátic',pac:.7,d:'quer resultado e não gosta de enrolação'},
  emotivo:{n:'Emotiv',pac:1,d:'vive o processo como uma ferida aberta'}
};
const perfilTxt=c=>{const P=PERFIS[c.perfil||'pratico'];return P.n+(c.cli.f?'a':'o')+': '+P.d};

/* ---------- conquistas ---------- */
const CONQ=[
  {id:'primeiro',n:'Primeiro processo',d:'Encerrou o primeiro caso da carreira.'},
  {id:'vitoria',n:'Primeira vitória',d:'Ganhou um processo por inteiro.'},
  {id:'acordo',n:'Bom acordo',d:'Fechou um acordo justo para o cliente.'},
  {id:'contradita',n:'Na hora certa',d:'Contraditou uma testemunha antes do compromisso.'},
  {id:'s385',n:'Ouvido atento',d:'Descobriu no atendimento a inscrição anterior que muda o caso.'},
  {id:'peca10',n:'Peça de manual',d:'Protocolou uma peça com nota 9,5 ou mais.'},
  {id:'embargos',n:'Nada passa',d:'Teve embargos de declaração acolhidos.'},
  {id:'prado3',n:'Freguês',d:'Venceu o Dr. Henrique Prado três vezes.'},
  {id:'vade50',n:'Rato de biblioteca',d:'Estudou 50 artigos do Vade Mecum.'},
  {id:'pontual',n:'Relógio suíço',d:'Seis meses sem perder nenhum prazo.'},
  {id:'indicacao',n:'Boca a boca',d:'Recebeu um cliente por indicação.'},
  {id:'recusa',n:'Saber dizer não',d:'Recusou, com orientação, um caso que não devia aceitar.'}
];
function conq(id){const G=S&&S.g;if(!G)return;G.achv=G.achv||{};if(G.achv[id])return;const C=CONQ.find(x=>x.id===id);if(!C)return;G.achv[id]=G.date;hist('Conquista: '+C.n);UI.toast='🏅 Conquista: '+C.n;clearTimeout(toast.h);toast.h=setTimeout(()=>{UI.toast=null;render()},3200);snd('bell')}

/* ---------- histórico de carreira ---------- */
function hist(t,c){const G=S.g;G.hist=G.hist||[];G.hist.unshift({d:G.date,t,c:c?c.id:null});G.hist=G.hist.slice(0,150);if(G.dia)G.dia.push(t)}

/* ---------- dicas da Dra. Marta no primeiro caso (tutorial jogando) ---------- */
const DICA={
  atend:'Ouça antes de prometer. Cliente quase nunca conta tudo de primeira: a pergunta certa vale mais que três genéricas.',
  aceite:'Nem todo caso deve ser aceito. Mas, se há fundamento, recusar é deixar alguém sem defesa.',
  estrat:'Honorário por escrito, procuração assinada e nada de prometer valor.',
  inicial:'Monte bloco a bloco. Cada bloco tem um artigo: abra o 📖 se tiver dúvida. Consultar não custa nada.',
  aguarda:'Processo também é espera. Use o tempo: o "Avançar" para quando algo acontecer.',
  conc:'Na conciliação, compare a proposta com o risco real do processo, não com o desejo do cliente.',
  pos:'Leia a sentença inteira antes de decidir. Omissão se ataca com embargos, em 5 dias.'
};

/* ---------- eventos de rotina (sem resposta única: ganhos e custos) ---------- */
EVT.push(
{id:'marta_caso',cat:'rotina',tit:'Um processo delicado',who:()=>({n:MENTOR.n,f:true,r:'sócia do escritório'}),scene:()=>`A ${MENTOR.t} deixa uma pasta grossa na sua mesa. "Cliente antigo do escritório, processo travado e audiência em duas semanas. Quer pegar? Se der certo, é o seu nome que vai no relatório."`,opts:[
  {l:'Aceitar: é a chance de aparecer',ok:null,fb:'Mais trabalho agora e mais reputação depois. O estresse sobe.',fx:[['rep',3],['st',8]]},
  {l:'Recusar com franqueza: sua pauta está cheia',ok:null,fb:'A Marta entende. Reconhecer o limite também é cuidar dos prazos que você já tem.',fx:[['st',-2],['rep',-1]]},
  {l:'Aceitar e repassar ao estagiário, sem revisar',ok:0,fb:'O processo continua sob a sua responsabilidade. Delegar sem supervisão é o caminho mais curto para perder um prazo.',fx:[['rep',-2]]}]},
{id:'colega',cat:'colega',tit:'Uma mão para o colega',who:()=>{const f=chance(.5);return {n:pname(f),f,r:'colega de outro escritório'}},scene:w=>`${esc(first(w.n))}, colega de faculdade, liga nervos${w.f?'a':'o'}. "Tenho uma audiência de instrução amanhã e nunca fiz uma. Você me ajuda a preparar as perguntas? Umas duas horas."`,opts:[
  {l:'Ajudar: duas horas do seu dia',ok:null,custoH:2,fb:'Você perde duas horas, mas ganha um aliado. Rede de contatos também é carreira.',fx:[['rep',2]]},
  {l:'Mandar um roteiro rápido por mensagem',ok:null,custoH:.5,fb:'Ajuda pela metade, com custo pela metade.',fx:[['rep',1]]},
  {l:'Dizer que hoje não dá',ok:null,fb:'Seus prazos vêm primeiro. Ninguém pode te culpar, mas ninguém vai lembrar de você também.'}]},
{id:'proposta',cat:'oportunidade',tit:'Uma proposta',cond:G=>G.stats.closed>=2,who:()=>({n:RIVAL.n,f:false,r:'sócio da Prado & Leme'}),scene:()=>`Uma mensagem do ${RIVAL.t}: "Gostei do que vi no fórum. A ${RIVAL.firm} paga 40% a mais que a ${MENTOR.firm}. Pense com carinho."`,opts:[
  {l:'Recusar e contar à Dra. Marta',ok:null,fb:'A Marta não diz nada. No fim do mês, seu salário tem R$ 150 a mais por semana.',fx:[['rep',1]],set:G=>{G.salBonus=(G.salBonus||0)+150}},
  {l:'Usar a proposta para negociar um aumento',ok:null,fb:'Funcionou: R$ 250 a mais por semana. Mas a Marta ficou mais fria com você.',set:G=>{G.salBonus=(G.salBonus||0)+250;G.martaFria=1}},
  {l:'Recusar em silêncio',ok:null,fb:'Nada muda. O Prado anota o seu nome.'}]},
{id:'cliente_bravo',cat:'cliente',tit:'O cliente perdeu a paciência',cond:G=>casesOpen().some(c=>c.sat<40&&!['atend','aceite'].includes(c.fase)),who:()=>{const c=casesOpen().filter(c=>c.sat<40).sort((a,b)=>a.sat-b.sat)[0];return {n:c.cli.n,f:c.cli.f,r:'cliente',cid:c.id}},scene:w=>`${esc(first(w.n))} aparece sem marcar. "${DRF()}, eu não aguento mais. Ninguém me fala nada. Vou procurar outro advogado."`,opts:[
  {l:'Sentar, explicar onde o processo está e quais são os próximos passos',ok:1,fb:'Informação clara acalma mais que promessa. O cliente sai entendendo, mesmo sem novidade.',eff:c=>{c.sat=clamp(c.sat+18,0,100)},fx:[['cli',2]]},
  {l:'Prometer que tudo se resolve no mês que vem',ok:0,fb:'Você não controla a pauta do juiz. A promessa vira a próxima decepção.',eff:c=>{c.sat=clamp(c.sat+6,0,100);c.promise=1},fx:[['et',-1]]},
  {l:'Dizer que está tudo sob controle e encerrar a conversa',ok:0,fb:'O cliente percebe o descaso.',eff:c=>{c.sat=clamp(c.sat-8,0,100)},fx:[['cli',-2]]}]}
);
