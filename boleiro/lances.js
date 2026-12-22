'use strict';
/* BOLEIRO · lances decisivos: em jogos importantes (final, mata-mata, copas continentais, clássicos e, às vezes,
   um jogo comum), antes de a partida ser jogada o jogo pergunta o que você faz num lance. A escolha fica em G.lance
   e o meuJogo resolve o lance na hora (lanceDo/lanceRes): a chance de dar certo depende das suas valências,
   da força, da moral e do que você fez na semana (vídeos do adversário, fisioterapia). Nenhuma opção é sempre a
   certa: a mais segura rende pouco, a mais ousada rende muito se der certo e cobra caro se der errado.
   O peso (imp) aumenta tudo em final, mata-mata e clássico. Histórico em G.lanceH. */
const LANCES=[
  {k:'pen',pos:p=>p!=='GOL',t:'Pênalti a favor',
   txt:L=>`Segundo tempo contra o ${L.advN}. O juiz marca pênalti para o seu time. O cobrador oficial é ${L.cob}, mas a bola está na sua mão e a torcida grita o seu nome.`,
   o:[{t:'Bater você mesmo',d:'Depende da sua finalização e do sangue-frio. Gol vira manchete; erro vira cobrança.',
       p:P=>.68+vaO('fin')*.012+(P.moral-60)*.002+(P.xf-70)*.004,ok:L=>({gol:1,ef:{fama:1.5,tor:2,moral:3},r:'Gol! Bola num canto, goleiro no outro.'}),no:L=>({ef:{tor:-2,moral:-4,tec:-1.5},r:'O goleiro adivinha o canto e defende. Silêncio na arquibancada.'})},
     {t:`Entregar para o cobrador oficial`,d:'Mais seguro para o time. O técnico e o grupo valorizam.',
       p:()=>.76,ok:L=>({golC:1,ef:{tec:2,ves:3},r:`${L.cob} converte e corre para te abraçar.`}),no:L=>({ef:{ves:1},r:`${L.cob} manda por cima. Ninguém te cobra: a decisão foi do grupo.`})},
     {t:'Cavadinha',d:'Se entrar, vira lenda. Se o goleiro ficar parado, vira meme.',
       p:P=>.5+vaO('tec')*.012+(P.xf-70)*.004,ok:L=>({gol:1,nota:.3,ef:{fama:3,tor:4,moral:4},r:'Cavadinha perfeita! O goleiro caiu sentado e o estádio veio abaixo.'}),no:L=>({ef:{tor:-5,tec:-4,moral:-6,fama:.5},r:'O goleiro ficou parado e pegou com uma mão. O vídeo já está em todo lugar.'})}]},
  {k:'cara',pos:p=>['ATA','MEI','LAT','VOL'].includes(p),t:'Cara a cara',
   txt:L=>`Contra-ataque rápido contra o ${L.advN}. Você sai sozinho na frente do goleiro, e ${L.cob} vem livre pela esquerda.`,
   o:[{t:'Chutar cruzado',d:'Conta a sua finalização.',p:P=>.42+vaO('fin')*.015+(P.xf-70)*.004,ok:L=>({gol:1,ef:{fama:1,tor:1.5},r:'Chute rasteiro, cruzado, no canto. Gol!'}),no:L=>({ef:{moral:-1},r:'O goleiro sai bem e fecha o ângulo.'})},
     {t:'Driblar o goleiro',d:'Conta a sua técnica. Mais bonito, mais difícil.',p:P=>.32+vaO('tec')*.015+(P.xf-70)*.004,ok:L=>({gol:1,nota:.3,ef:{fama:2,tor:2.5},r:'Corte seco no goleiro e gol de placa!'}),no:L=>({ef:{tor:-1,tec:-1},r:'O goleiro tira a bola do seu pé. O técnico abre os braços no banco.'})},
     {t:'Tocar para o companheiro',d:'A jogada mais provável de dar gol. O mérito é dividido.',p:()=>.62,ok:L=>({golC:1,ass:1,ef:{ves:3,tec:1.5},r:`Passe na medida e ${L.cob} só empurra. Assistência sua.`}),no:L=>({ef:{ves:1},r:`${L.cob} pega mal na bola e manda para fora.`})}]},
  {k:'falta',pos:p=>['ATA','MEI'].includes(p),t:'Falta na entrada da área',
   txt:L=>`Falta perigosa na meia-lua contra o ${L.advN}. ${L.cob} pede a bola, a barreira se arma.`,
   o:[{t:'Bater por cima da barreira',d:'Pouca chance, muita glória.',p:P=>.17+vaO('fin')*.01+vaO('tec')*.006,ok:L=>({gol:1,nota:.3,ef:{fama:2,tor:2.5},r:'Por cima da barreira, no ângulo. Golaço!'}),no:L=>({r:'Na barreira. Escanteio.'})},
     {t:`Rolar para ${'o companheiro'} chutar`,d:'Jogada ensaiada no treino.',p:()=>.15,ok:L=>({golC:1,ass:1,ef:{ves:2,tec:1},r:`Você rola e ${L.cob} enche o pé. Gol, com assistência sua.`}),no:L=>({r:'O chute sai fraco, nas mãos do goleiro.'})},
     {t:'Cruzar na área',d:'Aposta no jogo aéreo do time.',p:()=>.2,ok:L=>({golC:1,ass:1,ef:{tec:1.5},r:'Cruzamento na cabeça do zagueiro. Gol!'}),no:L=>({r:'A zaga afasta.'})}]},
  {k:'prov',pos:()=>true,t:'Provocação',
   txt:L=>`O ${L.advN} está nervoso. ${L.rival} pisa no seu pé e provoca baixinho: "Hoje você não joga nada".`,
   o:[{t:'Revidar com um empurrão',d:'A torcida adora atitude. O juiz pode não gostar.',
       roll:L=>{const r=Math.random();if(r<.35)return {vm:1,ef:{tec:-5,ves:-2,tor:1},r:'O juiz viu só o seu empurrão: cartão vermelho.',ok:0};if(r<.7)return {am:1,ef:{tor:2},r:'Empurra-empurra e amarelo para os dois.',ok:1};
         return {golC:chance(.5)?1:0,ef:{tor:3,fama:1},r:'Ele perde a cabeça, revida e é expulso. Seu time joga com um a mais.',ok:1}}},
     {t:'Ignorar e jogar',d:'Sangue-frio. O técnico percebe.',roll:L=>chance(.3)?{nota:.3,ef:{tec:2,fama:.5,moral:1},r:'Você responde com futebol: chapéu nele no lance seguinte.',ok:1}:{ef:{tec:2,moral:1},r:'Você segue o jogo. No banco, o técnico aprova com a cabeça.',ok:1}},
     {t:'Chamar o árbitro',d:'Pode dar amarelo para ele... ou para você, por reclamação.',roll:L=>chance(.55)?{ef:{tec:1},r:'O juiz conversa e dá amarelo para ele.',ok:1}:{am:1,ef:{tec:-1},r:'O juiz não gostou da reclamação: amarelo para você.',ok:0}}]},
  {k:'cans',pos:()=>true,t:'A coxa repuxa',
   txt:L=>`Numa arrancada contra o ${L.advN}, a coxa repuxa. O jogo está aberto e o banco espera o seu sinal.`,
   o:[{t:'Seguir em campo',d:'Você pode decidir o jogo, mas pode virar lesão.',roll:(L,P,m)=>{const rk=clamp(.32-vaO('fis')*.015-(S.g.acts.fisio?.08:0),.1,.45);if(chance(rk))return {les:1,sai:Math.min(90,m+4),ef:{moral:-2},r:'Na arrancada seguinte, a fisgada: você sai de maca.',ok:0};
       return chance(.4)?{golC:1,ass:1,ef:{tor:2,moral:2},r:'Você aguenta firme e ainda dá o passe para o gol.',ok:1}:{ef:{tor:1},r:'Você aguenta até o fim, mancando, mas sem piorar.',ok:1}}},
     {t:'Pedir substituição',d:'Seguro. O corpo agradece; o jogo segue sem você.',roll:(L,P,m)=>({sai:m,ef:{tec:1},r:'Você sai, faz gelo no banco e torce de lá.',ok:1})},
     {t:'Ficar mais dez minutos',d:'Meio-termo: risco menor, chance menor.',roll:(L,P,m)=>{const rk=clamp(.14-vaO('fis')*.008-(S.g.acts.fisio?.04:0),.04,.22);if(chance(rk))return {les:1,sai:Math.min(90,m+6),r:'A fisgada volta antes dos dez minutos. Você sai mancando.',ok:0};
       return chance(.2)?{golC:1,ass:1,sai:Math.min(90,m+10),ef:{tor:1.5},r:'Nos dez minutos que ficou, ainda deu o passe para o gol.',ok:1}:{sai:Math.min(90,m+10),r:'Você fica mais dez minutos e sai com a missão cumprida.',ok:1}}}]},
  {k:'gpen',pos:p=>p==='GOL',t:'Pênalti contra',
   txt:L=>`Pênalti para o ${L.advN}. O batedor ajeita a bola e olha para você.${L.dica?` Você viu os vídeos da semana: ele costuma bater no canto ${L.dica}.`:''}`,
   o:[{t:'Pular no canto esquerdo',d:'Escolha o canto.',side:'esquerdo'},{t:'Pular no canto direito',d:'Escolha o canto.',side:'direito'},{t:'Ficar no meio',d:'Quase ninguém bate no meio. Quase.',side:'meio'}]},
  {k:'ult',pos:p=>['ZAG','VOL','LAT'].includes(p),t:'Último lance',
   txt:L=>`Acréscimos, o ${L.advN} puxa o contra-ataque: dois contra você.`,
   o:[{t:'Falta tática',d:'Para a jogada com certeza. Amarelo garantido.',roll:L=>({am:1,ef:{tec:1},r:'Falta no meio-campo, amarelo e o perigo acabou.',ok:1})},
     {t:'Dar o bote',d:'Conta o seu tempo de bola (tático).',p:P=>.5+vaO('tat')*.02+(P.xf-70)*.004,ok:L=>({nota:.4,ef:{fama:1,tor:2},r:'Bote limpo, bola dominada e a torcida de pé.'}),no:L=>({golS:1,ef:{tor:-2,tec:-1},r:'Ele toca na hora certa e o atacante marca.'})},
     {t:'Recuar e fechar o passe',d:'Prudente: dá tempo para a defesa voltar.',p:()=>.68,ok:L=>({ef:{tec:.5},r:'Você fecha a linha do passe e o chute sai fraco.'}),no:L=>({golS:1,ef:{tor:-1},r:'Ele chuta mesmo assim e acerta o canto.'})}]}];
const lanceDef=k=>LANCES.find(x=>x.k===k);
/* importância do jogo (sem sorteio) */
function lanceImp(j){const G=S.g;if(/· Final/.test(j.rot))return 2;if(/Mundial|Intercontinental/.test(j.rot))return 1.6;if(/Semifinal|Quartas|Oitavas|volta|Copa do Brasil/.test(j.rot))return 1.5;
  if(/Libertadores|Sul-Americana|Champions/.test(j.rot))return 1.3;if(rivaisDe(G.clube).includes(j.adv))return 1.4;return 1}
/* oferta: no começo do endWeek, antes de qualquer jogo da semana */
function lanceOferta(){const G=S.g,P=S.p;if(G.lance&&G.lance.ano===G.ano&&G.lance.sem===G.sem)return false;
  if(G.base||!temClube()||P.les>0||P.susp>0||G.pun>0||(G.sel.conv&&SEL_W.includes(G.sem)))return false;
  const js=proxJogos().filter(j=>j.sem===G.sem&&j.adv!=null&&j.adv!=='BRA'&&!/Sub-20|Seleção/.test(j.rot));if(!js.length)return false;
  const j=js.map(x=>Object.assign({imp:lanceImp(x)},x)).sort((a,b)=>b.imp-a.imp)[0];
  const pr=j.imp>=2?.95:j.imp>=1.5?.55:j.imp>=1.3?.45:.08;if(j.imp<2&&G.abs-(G.lanceU||-99)<3)return false;if(!chance(pr))return false;
  const ops=LANCES.filter(l=>l.pos(P.pos)),L=pick(ops),t=(G.time||[]).filter(x=>x.pos!=='GOL'&&x.pos!==P.pos).sort((a,b)=>b.o-a.o)[0];
  const dica=L.k==='gpen'&&G.acts.video?(hashS(j.adv+':'+G.ano)%2?'direito':'esquerdo'):null;
  G.lance={ano:G.ano,sem:G.sem,abs:G.abs,adv:j.adv,advN:cl(j.adv).n,rot:j.rot,imp:j.imp,k:L.k,cob:t?t.n:'o camisa 9',rival:cl(j.adv).ext||cl(j.adv).cont?nomeX():nomeP(),dica,ch:null};
  G.lanceU=G.abs;G.pop.push({k:'lance'});return true}
/* chamado pelo meuJogo: devolve o lance se a escolha vale para esta partida */
function lanceDo(cmp,es){const G=S.g,L=G.lance;if(!L||L.done||L.ch==null||L.ano!==G.ano||L.sem!==G.sem||cmp.tipo==='sel'||cmp.tipo==='sub20')return null;
  if(cmp.h!==L.adv&&cmp.a!==L.adv)return null;if(es.r==='fora')return null;if(es.r==='res'){es.r='tit'}L.done=1;return L}
/* resolve o lance: sorteio na hora do jogo, com a chance das valências; devolve o que muda no placar e nos números */
function lanceRes(L,on){const G=S.g,P=S.p,D=lanceDef(L.k),o=D.o[L.ch],m=RI(Math.max(on[0]+3,58),Math.min(on[1],88));let R;
  if(D.k==='gpen'){const lado=hashS(L.adv+':'+G.ano)%2?'direito':'esquerdo',out=lado==='direito'?'esquerdo':'direito',r=Math.random(),bate=r<.6?lado:r<.9?out:'meio';
    const sv=o.side===bate&&chance(clamp(.55+vaO('fin')*.015,.35,.8));R=sv?{ok:1,nota:.8,def:1,ef:{fama:1.5,tor:2.5,moral:3},r:`Ele bateu no ${bate==='meio'?'meio':'canto '+bate} e você pegou!`}:{ok:0,golS:1,ef:{moral:-1},r:o.side===bate?`Você foi no canto certo, mas a bola entrou colada na trave.`:`Ele bateu no ${bate==='meio'?'meio':'canto '+bate}. Você caiu do outro lado.`}}
  else if(o.roll)R=o.roll(L,P,m);
  else{const ok=chance(clamp(o.p(P),.08,.92));R=Object.assign({ok:ok?1:0},ok?o.ok(L):o.no(L))}
  const imp=L.imp;Object.keys(R.ef||{}).forEach(k=>bump(k,R.ef[k]*(R.ef[k]>0?imp:Math.min(imp,1.5))));
  G.lanceH=(G.lanceH||[]).concat({ano:G.ano,sem:G.sem,adv:L.advN,t:D.t,op:o.t,ok:R.ok,r:R.r}).slice(-40);
  if(imp>=1.5)notic(R.ok?7:6,R.ok?`${P.cam} decide no lance contra o ${L.advN}`:`Lance infeliz de ${P.cam} contra o ${L.advN}`,R.r);
  return {m,dn:(R.gol?1:0)+(R.golC?1:0),de:R.golS?1:0,g:R.gol?1:0,a:R.ass?1:0,am:R.am?1:0,vm:R.vm?1:0,les:R.les?1:0,sai:R.sai||0,nota:R.nota||0,def:R.def||0,
    dec:{t:D.t,op:o.t,r:R.r,ok:R.ok,m},lc:[{m,tp:R.ok?'dec':'decx',t:`${D.t}: ${o.t.toLowerCase()}. ${R.r}`}]}}
function lanceChoose(i){const G=S.g,L=G.lance;if(!L||L.ch!=null)return;const D=lanceDef(L.k);if(!D.o[i])return;L.ch=i;G.pop=G.pop.filter(p=>p.k!=='lance');decisao(`${D.t} contra o ${L.advN}: ${D.o[i].t.toLowerCase()}`)}
function vLance(){const G=S.g,L=G.lance,D=lanceDef(L.k);const imp=L.imp>=2?'Final':L.imp>=1.5?'Jogo decisivo':L.imp>=1.4?'Clássico':L.imp>=1.3?'Copa continental':'';
  return {t:`Lance decisivo · ${L.advN}`,b:`<p class="sm mu">${esc(L.rot)}${imp?' · '+bd(imp,'go'):''}</p><p class="big">${esc(D.txt(L))}</p><p class="sm mu">O lance acontece durante o jogo. A chance de dar certo depende das suas valências, da força e da moral; ${L.imp>1?'num jogo desses, tudo vale mais.':'nenhuma opção é sempre a certa.'}</p>`+
    sord(D.o.length,'la'+L.abs+L.k).map((i,k)=>`<button class="opt" data-a="lanC" data-v="${i}"><span class="k">${LET[k]}</span><span><b>${esc(D.o[i].t)}</b><br><span class="sm mu">${esc(D.o[i].d)}</span></span></button>`).join('')}}
(function(){const ew=endWeek;endWeek=function(){const G=S.g;if(!G.pop.length&&lanceOferta())return;const r=ew.apply(this,arguments);if(G.lance&&!(G.lance.ano===G.ano&&G.lance.sem===G.sem))G.lance=null;return r}})();
