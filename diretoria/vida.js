'use strict';
/* DIRETORIA · vida: jogos com lances, vestiário com nomes, rival com rosto e a vida do presidente.
   Tudo que é sorteado acontece no endWeek ou numa ação; as telas só leem o que ficou guardado.
   Jogo: o pop 'jogo' ganha p.lc (lances, destaque, melhor em campo, reações). Gols pelo clube em j.g; artilharia em G.artT.
   Vestiário: G.vest {cap,cra,vet,rev} = ids do elenco; personalidade fixa por hashS(id+papel).
   Rival: rivalId(), presidente fictício rivPres(); G.rivH retrospecto; G.rivBet aposta do clássico.
   Vida: S.vida {en energia, fam família} vale para a carreira; folga em ACOES; aposentadoria com sucessor e epílogo em G.epi. */

/* ---------- vestiário ---------- */
const PAPEL={cap:'Capitão',cra:'Craque do time',vet:'Veterano',rev:'Revelação'};
const PERS={cap:[['líder','cobra o grupo e segura o vestiário nas derrotas'],['calado','dá o exemplo no treino, mas não fala']],
  cra:[['vaidoso','sabe que é o melhor e quer ser tratado assim'],['profissional','primeiro a chegar, último a sair']],
  vet:[['mentor','adotou os garotos da base'],['resmungão','reclama de tudo, principalmente do banco']],
  rev:[['humilde','pergunta, ouve e treina dobrado'],['deslumbrado','descobriu as redes sociais e o carro importado']]};
const jg=id=>S.g.ele.find(j=>j.id===id);
const persDe=(j,r)=>PERS[r][hashS(j.id+r)%2];
function vestAtualiza(){const G=S.g;if(!G||!G.ele||!G.ele.length)return;const V=G.vest=G.vest||{},E=G.ele,top=E.slice().sort((a,b)=>b.ovr-a.ovr||String(a.id).localeCompare(String(b.id)));
  if(!jg(V.cra))V.cra=top[0].id;
  if(!jg(V.cap)){const c=top.find(j=>j.id!==V.cra&&j.ida>=26)||top.find(j=>j.id!==V.cra)||top[0];V.cap=c.id}
  if(!jg(V.vet)){const v=E.filter(j=>j.ida>=30&&j.id!==V.cap&&j.id!==V.cra).sort((a,b)=>b.ida-a.ida||b.ovr-a.ovr)[0];V.vet=v?v.id:null}
  if(!jg(V.rev)){const r=E.filter(j=>j.ida<=21).sort((a,b)=>(b.cria?3:0)+b.ovr-((a.cria?3:0)+a.ovr))[0];V.rev=r?r.id:null}}
const VJ=k=>{vestAtualiza();const id=S.g.vest[k];return id?jg(id):null};
const VP=(k,p)=>{const j=VJ(k);return !!j&&persDe(j,k)[0]===p};
function vVest(){vestAtualiza();const G=S.g,A=G.artT&&G.artT.ano===G.ano?G.artT.g:{},art=Object.entries(A).sort((a,b)=>b[1]-a[1])[0],aj=art&&jg(art[0]);
  return `<div class="pn" style="margin-bottom:14px"><h3>Vestiário <span>quem manda lá dentro</span></h3>${['cap','cra','vet','rev'].map(k=>{const j=VJ(k);if(!j)return '';const p=persDe(j,k);
    return `<div class="li"><div class="av">${face(j.n)}</div><div class="t"><b>${esc(PAPEL[k])}: ${esc(j.n)}</b><span>${j.pos} · ${j.ida} anos · força ${j.ovr}${j.g?` · ${j.g} gol${j.g>1?'s':''} pelo clube`:''}<br><i>${esc(p[0].charAt(0).toUpperCase()+p[0].slice(1))}</i>: ${esc(p[1])}.</span></div></div>`}).join('')}
  ${aj?`<p class="sm" style="margin:0;padding:10px 14px">Artilheiro da temporada: <b>${esc(aj.n)}</b>, ${art[1]} gol${art[1]>1?'s':''}.</p>`:''}</div>`}

/* ---------- rival ---------- */
function rivalId(){const G=S.g,R=rivaisDe(G.clube);if(R.length)return R[0];const c=meu(),L=G.clubs.filter(x=>x.id!==c.id),
    uf=L.filter(x=>x.uf&&x.uf===c.uf).sort((a,b)=>Math.abs(DORD.indexOf(a.div)-DORD.indexOf(c.div))-Math.abs(DORD.indexOf(b.div)-DORD.indexOf(c.div))||hashS(a.n+c.n)-hashS(b.n+c.n));
  return (uf[0]||L.filter(x=>x.div===c.div).sort((a,b)=>hashS(a.n+c.n)-hashS(b.n+c.n))[0]).id}
const RIVE={provocador:'provocador: adora uma frase de efeito contra você',cartola:'cartola de terno: fala em "projeto" e em "patamar"',boleiro:'ex-boleiro, simpático, mas não perde uma'};
function rivPres(){const c=cl(rivalId()),h=hashS(c.n+'#rp'),f=h%4===0;return {c,n:(f?NOMESF[h%NOMESF.length]:NOMES[(h>>>3)%NOMES.length])+' '+SOBRE[(h>>>8)%SOBRE.length],f,est:['provocador','cartola','boleiro'][(h>>>5)%3]}}
const ehRival=adv=>adv!=null&&adv>=0&&adv===rivalId();
function vRival(){const R=rivPres(),H=S.g.rivH||{v:0,e:0,d:0};
  return `<div class="pn" style="margin-bottom:14px"><h3>O rival <span>${esc(R.c.n)}</span></h3><div class="li"><div class="av">${escudo(R.c,30)}</div><div class="t"><b>${esc(R.c.n)} · ${DIVS[R.c.div].n}</b><span>Na sua gestão: ${H.v} vitória${H.v===1?'':'s'}, ${H.e} empate${H.e===1?'':'s'} e ${H.d} derrota${H.d===1?'':'s'}</span></div></div>
  <div class="li"><div class="av">${face(R.n)}</div><div class="t"><b>${R.f?'A presidenta':'O presidente'}: ${esc(R.n)}</b><span>${esc(RIVE[R.est].charAt(0).toUpperCase()+RIVE[R.est].slice(1))}.</span></div></div></div>`}

/* ---------- jogos com lances ---------- */
const PESO_G={ATA:6,MEI:3,VOL:1.2,LAT:1,ZAG:.8,GOL:0},PESO_A={MEI:4,ATA:2,LAT:2,VOL:1.5,ZAG:.5,GOL:.1};
function sorteiaJ(L,w){const t=L.reduce((s,j)=>s+w(j),0);if(t<=0)return pick(L);let x=R(0,t);for(const j of L){x-=w(j);if(x<=0)return j}return L[L.length-1]}
const advNome=(n,i)=>{const h=hashS(n+'#j'+i);return NOMES[h%NOMES.length]+' '+SOBRE[(h>>>6)%SOBRE.length]};
const JREA={corneta:{v:['Ganhou, mas jogando assim não vai longe.','Vitória que esconde os problemas.'],e:['Empate com cara de derrota.','Ponto que não serve para nada.'],d:['Vexame. A conta é da diretoria.','Time sem alma, diretoria sem rumo.']},
  chapa:{v:['Atuação de gala. O projeto está dando certo.','É disso que a torcida gosta.'],e:['Um ponto que vale muito na tabela.','O empate mostra um time competitivo.'],d:['Tropeço normal; o trabalho é sólido.','Ninguém ganha todas. Confiança mantida.']},
  invest:{v:['Boa vitória. Agora queremos ver os números do clube.','Três pontos. E o balanço, quando sai?'],e:['Empate. E o contrato do patrocínio, quando sai?','Jogo morno, como as respostas da diretoria.'],d:['Derrota em campo; fora dele, ainda faltam respostas.','Quem responde pela derrota?']}};
function lances(p){const G=S.g,T=G.ele.filter(j=>!j.les&&!foraJ(j)).sort((a,b)=>b.ovr-a.ovr).slice(0,11),adv=p.ext?p.ext:cl(p.adv),an=adv.n,ev=[];
  const ms=new Set(),M=meioDe(p),mn=(i,n)=>{let m;do m=!M||i==null?RI(1,90):i<n?RI(1,45):RI(46,90);while(ms.has(m));ms.add(m);return m};
  for(let i=0;i<p.nos;i++){const j=sorteiaJ(T,x=>(PESO_G[x.pos]||1)*Math.pow(x.ovr/70,2)),pen=chance(.1),a=!pen&&chance(.6)?sorteiaJ(T.filter(x=>x!==j),x=>PESO_A[x.pos]||1):null;
    ev.push({m:mn(i,M&&M.a),t:'g',id:j.id,n:j.n,pen:pen?1:0,a:a?a.n:null});j.g=(j.g||0)+1;const A=G.artT=G.artT&&G.artT.ano===G.ano?G.artT:{ano:G.ano,g:{}};A.g[j.id]=(A.g[j.id]||0)+1}
  for(let i=0;i<p.eles;i++)ev.push({m:mn(i,M&&M.b),t:'gc',n:advNome(an,RI(0,2)),pen:chance(.1)?1:0});
  if(chance(.07)){const j=pick(T.filter(x=>x.pos!=='GOL'));ev.push({m:RI(30,88),t:'v',n:j.n})}
  if(chance(.07))ev.push({m:RI(30,88),t:'vc',n:advNome(an,RI(3,8))});
  ev.sort((a,b)=>a.m-b.m);const gl=ev.filter(e=>e.t==='g'||e.t==='gc');if(gl.length&&chance(.12)){const u=gl[gl.length-1];if(u.m>=85)u.m=90,u.ac=RI(1,5)}
  const nos=ev.filter(e=>e.t==='g'),cnt={};nos.forEach(e=>cnt[e.id]=(cnt[e.id]||0)+1);const hat=Object.entries(cnt).find(([,n])=>n>=3),gk=T.find(j=>j.pos==='GOL'),V=G.vest||{};
  let dest='';const ult=gl[gl.length-1],mm=e=>e.m+(e.ac?'+'+e.ac:'')+"'";
  if(hat){const j=jg(hat[0]);dest=`Noite de ${j.n}: ${hat[1]} gols${j.cria?', ele que é cria da base':''}.`}
  else if(p.r==='v'&&ult&&ult.t==='g'&&ult.m>=85&&p.nos-p.eles===1)dest=`${ult.n} decidiu aos ${mm(ult)}.`
  else if(p.r==='d'&&ev.some(e=>e.t==='v'))dest=`A expulsão de ${ev.find(e=>e.t==='v').n} mudou o jogo.`
  else if(p.nos+p.eles===0)dest=gk?`Jogo truncado. ${gk.n} fez a defesa da partida no fim.`:'Jogo truncado, poucas chances.'
  else if(nos.some(e=>(jg(e.id)||{}).cria))dest=`Cria da base, ${nos.find(e=>(jg(e.id)||{}).cria).n} marcou e correu para a torcida.`
  else if(Math.abs(p.nos-p.eles)>=3)dest=p.r==='v'?`Atropelo: ${p.nos} a ${p.eles} e olé na arquibancada.`:`Noite para esquecer: ${p.eles} a ${p.nos} para o ${an}.`
  else if(nos.some(e=>e.id===V.cap))dest=`O capitão ${nos.find(e=>e.id===V.cap).n} deixou o dele.`;
  let mel;if(p.r==='d'){const g=ev.filter(e=>e.t==='gc');mel=g.length?`${g[0].n} (${an})`:`${advNome(an,9)} (${an})`}
  else{const b=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];mel=b?jg(b[0]).n:gk?gk.n:T[0].n}
  const I=idClube(meu()),re=[];re.push({q:`${I.jn}, ${I.imp[0]}`,t:pick(JREA[I.jest][p.r])});
  if(p.r==='d'&&(I.cul==='massa'||derrotas(G)>=2))re.push({q:I.org,t:pick(['Faixa no alambrado: "Raça ou rua".','Protesto na saída do estádio. O ônibus esperou meia hora.','Silêncio na arquibancada nos últimos minutos. Pior que vaia.'])});
  if(p.r==='v'&&I.cul==='massa'&&chance(.4))re.push({q:I.org,t:pick(['A festa continuou do lado de fora.','Mosaico no fim do jogo, com o nome do time.'])});
  if(!p.ext&&ehRival(p.adv)){const R=rivPres(),H=G.rivH=G.rivH||{v:0,e:0,d:0};H[p.r]++;
    const L={provocador:{v:'"Foi sorte. No returno a gente conversa."',e:'"Saíram de campo comemorando empate. Diz muito."',d:'"Freguês é freguês."'},cartola:{v:'"Resultado pontual. O nosso projeto é de longo prazo."',e:'"Resultado justo entre dois grandes projetos."',d:'"Vitória do nosso planejamento."'},boleiro:{v:'"Ganharam bem. Parabéns, e até o próximo."',e:'"Clássico bom de ver. Ninguém mereceu perder."',d:'"Hoje deu a gente. Respeito sempre."'}}[R.est][p.r];
    re.push({q:`${R.n}, presidente do ${R.c.n}`,t:L});
    const B=G.rivBet;if(B&&B.adv===p.adv){G.rivBet=null;if(p.r==='v'){ef({tor:3,con:1});re.push({q:'A aposta',t:`O ${R.c.n} doou ${mi(B.v)} à instituição que você escolheu. Torcida +3 · Conselho +1`})}
      else if(p.r==='d'){G.cx-=B.v;G.st.desp+=B.v;G.st.mov.push([G.abs,-B.v]);ef({tor:-2});re.push({q:'A aposta',t:`Você perdeu: o clube doou ${mi(B.v)} à instituição escolhida pelo rival. Torcida −2`})}
      else re.push({q:'A aposta',t:'Empate: ninguém paga. As duas instituições ganharam uma visita dos elencos.'})}}
  return {ev,dest,mel,re}}
function jogoLances(p){const L=p.lc;if(!L)return '';const nm=p.ext?p.ext.n:cl(p.adv).n,mm=e=>e.m+(e.ac?'+'+e.ac:'')+"'";
  return `<div class="lc">${L.ev.length?`<div class="lcev">${L.ev.map(e=>`<div class="${e.t==='g'||e.t==='v'?'nos':'eles'}"><b>${mm(e)}</b> ${e.t==='g'||e.t==='gc'?'⚽':'🟥'} ${esc(e.n)}${e.t==='gc'||e.t==='vc'?` <span class="mu">(${esc(nm)})</span>`:''}${e.pen?' <span class="mu">de pênalti</span>':''}${e.a?` <span class="mu">· passe de ${esc(e.a)}</span>`:''}${e.t==='v'||e.t==='vc'?' <span class="mu">expulso</span>':''}</div>`).join('')}</div>`:''}
  ${L.dest?`<p class="sm lcd">${esc(L.dest)}</p>`:''}<p class="sm" style="margin:6px 0">Melhor em campo: <b>${esc(L.mel)}</b></p>
  ${L.re.map(r=>`<div class="lcr"><span class="xs mu">${esc(r.q)}</span><span class="sm">${esc(r.t)}</span></div>`).join('')}</div>`}

/* ---------- vida do presidente ---------- */
const VIDA=()=>S.vida=S.vida||{en:80,fam:70};
ACOES.push({k:'folga',t:'Folga com a família',h:2,d:()=>{const V=VIDA();return `Energia ${Math.round(V.en)} e família ${Math.round(V.fam)}, de 100. Uma tarde longe do clube recupera as duas.`},
  run:()=>{const V=VIDA(),a=Math.round(Math.min(14,100-V.en)),b=Math.round(Math.min(12,100-V.fam));V.en+=a;V.fam+=b;
    return {txt:pick(['Almoço de domingo numa terça. Ninguém falou de futebol.','Você foi buscar as crianças na escola. Elas acharam estranho.','Cinema, pipoca e o celular desligado por três horas.']),e:`Energia +${a} · Família +${b}`}}});
function vidaSemana(u){const V=VIDA(),G=S.g,id=pIdade()||48,f=1+Math.max(0,id-55)/20;
  V.en=clamp(V.en-u/HSEM*3*f+1.2,0,100);V.fam=clamp(V.fam-.8-(u>=HSEM?.7:0),0,100);
  if(V.en<15&&chance(.25)){V.en=45;G.h=0;ef({con:-2});G.pop.push({k:'info',t:'Problema de saúde',txt:`Pressão alta e uma noite no hospital. O médico mandou parar uma semana: você não tem horas nesta semana.${id>=65?' Na sua idade, ele foi mais duro do que de costume.':''}`,e:'Energia 45 · Conselho −2'});dia('Uma semana afastado por recomendação médica.')}
  else if(V.en<35){G.h=Math.max(0,G.h-2);dia('Cansaço: você rende menos nesta semana (2 horas a menos). Uma folga recupera a energia.')}
  const ani=G.sem===1+hashS(S.nome+'#ani')%SEMT();if(ani&&PF().nasc){G.pop.push({k:'info',t:`Você faz ${id} anos`,txt:pick(['O elenco cantou parabéns no vestiário, desafinado.','O decano mandou flores. A organizada, um bolo com o escudo.','A família fez uma festa surpresa. Você chegou duas horas atrasado.']),e:ef({ves:1})})}}
EVT.push(
  {id:'vd_fam',cond:()=>VIDA().fam<30,t:'A família cobra',txt:'Em casa, a cobrança subiu de tom: você não aparece para jantar há semanas e perdeu o aniversário de alguém importante.',o:[
    {t:'Tirar uma semana leve: só o essencial no clube',run:G=>{const V=VIDA();V.fam=Math.min(100,V.fam+35);V.en=Math.min(100,V.en+20);G.h=Math.min(G.h,4);return {txt:'Viagem curta, telefone desligado de noite. Você voltou outro.',e:'Família +35 · Energia +20 · 4 horas nesta semana'}},r:''},
    {t:'Prometer que vai melhorar',run:G=>{VIDA().fam+=6;return {txt:'Promessa aceita. Por enquanto.',e:'Família +6'}},r:''},
    {t:'Explicar que o clube precisa de você agora',run:G=>{const V=VIDA();V.fam=Math.max(0,V.fam-10);V.en=Math.max(0,V.en-5);return {txt:'A conversa terminou em silêncio. A noite foi longa.',e:'Família −10 · Energia −5'}},r:''}]},
  {id:'vd_med',cond:()=>(pIdade()||0)>=64&&VIDA().en<60,once:0,t:'O check-up',txt:()=>`Aos ${pIdade()} anos, o médico olha os exames e pede: desacelere.`,o:[
    {t:'Seguir o conselho: delegar mais e dormir melhor',run:G=>{VIDA().en+=20;return {txt:'Você delegou a rotina ao gerente executivo. O clube andou igual.',e:'Energia +20'}},r:''},
    {t:'Ignorar: o clube precisa de você',run:G=>{VIDA().en-=5;return {txt:'Você saiu do consultório direto para o CT.',e:'Energia −5'}},r:''}]});

/* vestiário: eventos */
const vn=k=>(VJ(k)||{}).n,vi=k=>(VJ(k)||{}).ida;
EVT.push(
  {id:'vs_aum',cond:()=>VP('cra','vaidoso'),t:()=>`${vn('cra')} quer aumento`,txt:()=>`${vn('cra')}, o craque do time, diz que é o melhor do elenco e não ganha como tal. O empresário já ligou duas vezes.`,o:[
    {t:'Renegociar com bônus por gol e por título, sem mexer muito no fixo',run:G=>{const j=VJ('cra');j.sal=Math.round(j.sal*1.12/1000)*1000;return {txt:'Ele assinou sorrindo: acha que vai bater todas as metas.',e:'Salário +12% · '+ef({ves:1})}},r:''},
    {t:'Dar o aumento pedido',run:G=>{const j=VJ('cra');j.sal=Math.round(j.sal*1.4/1000)*1000;return {txt:'Ele ficou feliz. Metade do vestiário ficou sabendo do valor.',e:'Salário +40% · '+ef({ves:-2,tor:1})}},r:''},
    {t:'Recusar: o contrato vale como está',ef:{ves:-3,con:1},r:'Ele treinou de cara fechada a semana inteira.'}]},
  {id:'vs_bra',cond:()=>VP('cra','vaidoso')&&S.g.vest.cap!==S.g.vest.cra,t:'A braçadeira',txt:()=>`${vn('cra')} quer ser o capitão no lugar de ${vn('cap')}.`,o:[
    {t:'Manter o capitão e conversar com os dois juntos',ef:{ves:2},r:'Conversa difícil, aperto de mão no fim. O grupo gostou.'},
    {t:'Trocar o capitão',run:G=>{const a=vn('cap');G.vest.cap=G.vest.cra;return {txt:`${a} entregou a braçadeira sem dizer nada. O silêncio dele disse muito.`,e:ef({ves:-3,tor:1})}},r:''},
    {t:'Deixar o técnico decidir',ef:{},r:'O técnico manteve o capitão. O craque achou que foi coisa sua.'}]},
  {id:'vs_sub',cond:G=>!!VJ('cra')&&G.res[0]!=='v',t:'Substituição polêmica',txt:()=>`${vn('cra')} saiu xingando na substituição. ${S.g.tec.n}, o técnico, quer punição.`,o:[
    {t:'Apoiar o técnico: multa prevista no regulamento interno',ef:{ves:1,con:1},r:'Multa paga, pedido de desculpas no vestiário. Autoridade do técnico preservada.'},
    {t:'Passar pano: o craque é o craque',ef:{ves:-3},r:'O técnico perdeu o grupo naquele dia.'},
    {t:'Afastar o jogador por uma semana',ef:{ves:-2,tor:-2,con:1},r:'A torcida não entendeu. O craque menos ainda.'}]},
  {id:'vs_cap',cond:()=>VP('cap','líder'),t:()=>`${vn('cap')} pede uma reunião`,txt:()=>`${vn('cap')}, o capitão, fala pelo grupo: querem premiação por metas da temporada.`,o:[
    {t:'Fechar uma premiação por metas, com valores definidos',ef:{ves:3,con:1},r:'Tabela de prêmios pendurada no vestiário. Todo mundo sabe o que precisa fazer.'},
    {t:'Prometer pensar no assunto',ef:{ves:-1},r:'"Pensar" foi traduzido no vestiário como "não".'},
    {t:'Negar: o salário está em dia',ef:{ves:-3,cre:1},r:'O capitão saiu calado, coisa rara nele.'}]},
  {id:'vs_cal',cond:G=>VP('cap','calado')&&derrotas(G)>=2,t:'O vestiário rachado',txt:()=>`Duas derrotas e o vestiário dividido. ${vn('cap')}, o capitão, não fala com ninguém.`,o:[
    {t:'Conversar com ele a sós',ef:{ves:2},r:'Ele falou pouco, mas no treino seguinte reuniu o grupo no meio do campo.'},
    {t:'Passar a braçadeira para outro líder do grupo',run:G=>{const n=G.vest.vet&&jg(G.vest.vet)?G.vest.vet:G.vest.cra;G.vest.cap=n;return {txt:'Troca feita. O antigo capitão aceitou sem drama.',e:ef({ves:1})}},r:''},
    {t:'Deixar passar',ef:{ves:-2},r:'O racha foi parar no jornal.'}]},
  {id:'vs_ren',cond:G=>{const j=VJ('vet');return !!j&&j.fim<=G.ano},t:()=>`${vn('vet')} quer renovar`,txt:()=>`${vn('vet')}, ${vi('vet')} anos, quer renovar por mais dois anos. O contrato acaba no fim da temporada.`,o:[
    {t:'Renovar por um ano, com salário menor',run:G=>{const j=VJ('vet');j.fim=G.ano+1;j.sal=Math.round(j.sal*.8/1000)*1000;return {txt:'Ele aceitou: "Um ano é o que eu preciso para provar."',e:ef({ves:2})}},r:''},
    {t:'Renovar por dois anos',run:G=>{const j=VJ('vet');j.fim=G.ano+2;return {txt:'Festa no vestiário. O departamento financeiro fez cara feia.',e:ef({ves:3,cre:-1})}},r:''},
    {t:'Não renovar, e convidar para a comissão técnica depois',ef:{ves:1,tor:1},r:'Ele pediu um tempo para pensar e, na semana seguinte, aceitou.'}]},
  {id:'vs_res',cond:()=>VP('vet','resmungão'),t:'Reclamação pública',txt:()=>`${vn('vet')} reclamou numa rádio de ficar no banco: "Aqui ninguém respeita quem tem história."`,o:[
    {t:'Conversa franca com ele e com o técnico',ef:{ves:1},r:'Ele pediu desculpas ao grupo. A rádio queria mais.'},
    {t:'Multa por falar fora do clube',ef:{ves:-1,con:1},r:'Regra é regra. Ele pagou e emburrou.'},
    {t:'Pedir ao técnico que o escale',ef:{ves:-2,tor:1},r:'O técnico escalou, contrariado. O titular que saiu não entendeu.'}]},
  {id:'vs_men',cond:()=>VP('vet','mentor')&&!!VJ('rev'),t:'Aula particular',txt:()=>`${vn('vet')} pede para treinar à parte com ${vn('rev')} depois dos treinos.`,o:[
    {t:'Liberar, com o acompanhamento da comissão',run:G=>{const j=VJ('rev');j.ovr=Math.min(92,j.ovr+1);return {txt:`${j.n} ganhou força: agora ${j.ovr}.`,e:ef({ves:1})}},r:''},
    {t:'Não: cada um no seu treino',ef:{ves:-1},r:'O veterano achou falta de confiança.'}]},
  {id:'vs_des',cond:()=>VP('rev','deslumbrado'),t:'O carro importado',txt:()=>`${vn('rev')}, ${vi('rev')} anos, chegou atrasado ao treino num carro importado e postou tudo.`,o:[
    {t:'Chamar a família e o empresário para uma conversa',ef:{ves:1,con:1},r:'A mãe dele foi mais dura que você. Ele chegou cedo no dia seguinte.'},
    {t:'Multar',ef:{ves:-1},r:'Ele pagou e postou uma indireta.'},
    {t:'Deixar: garoto é garoto',ef:{tor:-1},r:'O próximo atraso foi de uma hora.'}]},
  {id:'vs_hum',cond:()=>VP('rev','humilde')&&!!VJ('cra'),t:'O garoto e o craque',txt:()=>`${vn('rev')} pede para ficar depois do treino batendo falta com ${vn('cra')}.`,o:[
    {t:'Incentivar',run:G=>{const j=VJ('rev');j.ovr=Math.min(92,j.ovr+1);return {txt:`O craque adotou o garoto. ${j.n}: força ${j.ovr}.`,e:ef({ves:1})}},r:''},
    {t:'Pedir que poupe o craque',ef:{},r:'O garoto entendeu. O craque nem soube.'}]});

/* rival: eventos */
const RP=()=>rivPres(),proxRival=()=>{const p=prox();return !!p&&ehRival(p.adv)};
EVT.push(
  {id:'rv_prov',cond:()=>proxRival(),t:()=>`${RP().n} provoca`,txt:()=>{const R=RP();return `${R.n}, ${R.f?'presidenta':'presidente'} do ${R.c.n}, na véspera do clássico: ${{provocador:`"O ${meu().n} é freguês. Domingo é só mais uma."`,cartola:`"Respeitamos o ${meu().n}, mas o nosso projeto é de outro patamar."`,boleiro:'"Clássico é festa. Que vença o melhor, e que o melhor seja o meu."'}[R.est]}`},o:[
    {t:'Responder com elegância: "Respeito, e a resposta vem em campo"',ef:{con:2,tor:1},r:'A frase foi elogiada até pela imprensa do rival.'},
    {t:'Devolver a provocação',ef:{tor:3,con:-1,ves:-1},r:'A troca de farpas encheu os programas da semana. O clássico ficou mais quente.'},
    {t:'Ignorar',ef:{tor:-1},r:'A torcida queria uma resposta.'}]},
  {id:'rv_apo',cond:G=>proxRival()&&!G.rivBet,t:'A aposta do clássico',txt:()=>`${RP().n} propõe uma aposta pública: quem perder o clássico doa ${mi(custoP(.004))} a uma instituição de caridade escolhida pelo vencedor.`,o:[
    {t:'Aceitar',run:G=>{G.rivBet={adv:rivalId(),v:custoP(.004)};return {txt:'Aposta selada em frente às câmeras.',e:ef({tor:1})}},r:''},
    {t:'Aceitar e dobrar o valor',run:G=>{G.rivBet={adv:rivalId(),v:custoP(.008)};return {txt:'O rival engoliu em seco e aceitou. A cidade inteira está falando disso.',e:ef({tor:2,con:-1})}},r:''},
    {t:'Recusar: clássico não é cassino',ef:{con:1,tor:-1},r:'O rival disse que você "fugiu". Pelo menos a frase era boa.'}]},
  {id:'rv_dis',cond:G=>janela()&&(G.props||[]).length>0,t:'Disputa pelo reforço',txt:G=>{const p=G.props[0];return `O ${RP().c.n} entrou na disputa por ${p.n} (${p.pos}), que o seu diretor trouxe. ${RP().n} oferece mais.`},o:[
    {t:'Cobrir a oferta do rival',run:G=>{const p=G.props[0];if(!p)return {txt:'O jogador já tinha decidido.'};p.fee=Math.round(p.fee*1.2/1e4)*1e4;p.sal=Math.round(p.sal*1.1/1000)*1000;return {txt:`${p.n} prefere vocês, mas agora custa ${mi(p.fee)}.`,e:'custo +20% · salário +10%'}},r:''},
    {t:'Manter a oferta e apostar na conversa',run:G=>{const p=G.props[0];if(!p)return {txt:'O jogador já tinha decidido.'};if(chance(.5))return {txt:`${p.n} ficou com vocês pelo mesmo preço: queria jogar no seu clube.`,e:ef({ves:1})};G.props=G.props.filter(x=>x!==p);return {txt:`${p.n} assinou com o ${RP().c.n}.`,e:ef({tor:-2})}},r:''},
    {t:'Desistir do jogador',run:G=>{const p=G.props[0];if(p)G.props=G.props.filter(x=>x!==p);return {txt:'O diretor vai atrás de outro nome.',e:ef({tor:-1})}},r:''}]},
  {id:'rv_ass',cond:()=>!!VJ('rev'),t:'Assédio do rival',txt:()=>`O ${RP().c.n} procurou ${vn('rev')} sem falar com o clube. O garoto ficou balançado.`,o:[
    {t:'Reclamar formalmente e renovar com o garoto',run:G=>{const j=VJ('rev');j.fim=Math.max(j.fim,G.ano+3);j.sal=Math.round(j.sal*1.3/1000)*1000;return {txt:`${j.n} renovou até ${j.fim}. O rival negou tudo.`,e:'Salário +30% · '+ef({ves:1,con:1})}},r:''},
    {t:'Deixar o mercado decidir',ef:{tor:-2},r:'O garoto ficou, mas a torcida achou pouco caso.'},
    {t:'Vender ao rival por uma proposta alta',run:G=>{const j=VJ('rev'),v=Math.round(valOf(j.ovr,j.ida)*1.3/1e5)*1e5;G.ele=G.ele.filter(x=>x!==j);G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);G.vest.rev=null;return {txt:`${j.n} foi para o rival por ${mi(v)}. A torcida não perdoa.`,e:'+'+mi(v)+' · '+ef({tor:-6,ves:-2})}},r:''}]});

/* coletiva: vestiário, rival e idade */
ENTREV.push(
  {id:'e_cra',cond:()=>VP('cra','vaidoso'),t:()=>`${vn('cra')} disse que é o dono do time. Concorda?`,o:()=>[
    {t:'O dono do time é o grupo. Ele é importante, como todos.',ef:{ves:2,con:1},r:'Recado dado sem humilhar ninguém.'},
    {t:'É o melhor jogador, ele pode falar.',ef:{ves:-2,tor:1},r:'O resto do elenco leu e não gostou.'},
    {t:'Ele que fale menos e jogue mais.',ef:{ves:-1,tor:2},r:'A torcida riu. O craque, não.'}]},
  {id:'e_rev',cond:()=>!!VJ('rev'),t:()=>`${vn('rev')}, ${vi('rev')} anos, já pode ser titular?`,o:()=>[
    {t:'Quem decide é o técnico. O garoto tem tempo e vai ter oportunidade.',ef:{ves:2,con:1},r:'Proteção ao garoto sem atropelar a comissão.'},
    {t:'Já é titular na minha cabeça.',ef:{tor:2,ves:-2},r:'O técnico soube pela imprensa quem é titular.'},
    {t:'Ainda é muito cedo.',ef:{tor:-1},r:'A torcida queria ver o garoto.'}]},
  {id:'e_riv',cond:G=>(G.rivH&&(G.rivH.v+G.rivH.d+G.rivH.e)>0)||proxRival(),t:()=>{const R=RP();return `${R.n}, do ${R.c.n}, disse que ${pTrat()} "não conhece a rivalidade". Responde?`},o:()=>[
    {t:'Rivalidade se respeita em campo. Fora dele, desejo sorte, menos no clássico.',ef:{con:2,tor:1},r:'Resposta de quem não precisa gritar.'},
    {t:'Que ele olhe o retrospecto antes de falar.',ef:{tor:3,con:-1},r:'O retrospecto virou manchete. O rival não gostou.'},
    {t:'Não falo do rival.',ef:{tor:-1},r:'A torcida esperava mais.'}]},
  {id:'e_ida',cond:()=>(pIdade()||0)>=65,t:()=>`Aos ${pIdade()} anos, ${pTrat()} pensa em parar?`,o:()=>[
    {t:'Penso em deixar o clube melhor do que encontrei. Quando chegar a hora, vou saber.',ef:{con:2},r:'Serenidade. O Conselho gostou.'},
    {t:'Parar? Estou só começando.',ef:{tor:2,con:-1},r:'A torcida riu junto. O Conselho começou a pensar na sucessão.'},
    {t:'Isso é pergunta que se faça?',ef:{tor:-1,con:-1},r:'O vídeo da resposta rodou mais que o jogo.'}]});

/* ---------- aposentadoria: escolher o sucessor e ver o epílogo ---------- */
const SUCP={cont:{n:'Continuísta',d:'mantém o seu plano, sem inventar'},gast:{n:'Ambicioso',d:'promete reforços caros e títulos rápidos'},aust:{n:'Austero',d:'corta custos e pensa no caixa'}};
function sucGera(){const G=S.g;G.suc=['cont','gast','aust'].map(k=>({k,n:nomeP(),ida:RI(42,66)}));UI.apoConf=null}
function aposenta(i){const G=S.g,s=(G.suc||[])[+i];if(!s)return;const c=meu(),f0=forca(),y0=G.ano,L=[];let d=c.div,pos=Math.max(1,posMeu()||1),cx=G.cx+(G.apl?G.apl.v:0),dv=dividaT(),tit=0;
  for(let y=1;y<=5;y++){const h=hashS(S.nome+c.n+s.k+y),r=(h%100)/100,mod=s.k==='cont'?0:s.k==='gast'?(y<=2?2.5:-3):(y<=2?-2:1.5),n=DIVS[d].n;
    pos=clamp(Math.round(pos-mod+(r-.5)*6),1,20);let t=`${y0+y} · ${n}, ${pos}º lugar.`;
    if(pos===1){tit++;t=`${y0+y} · Campeão da ${n}!`}
    if(pos<=2&&d!=='A'){d=DORD[DORD.indexOf(d)-1];t+=` Acesso à ${DIVS[d].n}.`;pos=13}else if(pos>=18&&d!=='D'){d=DORD[DORD.indexOf(d)+1];t+=` Rebaixado para a ${DIVS[d].n}.`;pos=6}
    if(s.k==='gast'){dv+=Math.round(cx*.08+5e6);cx=Math.max(0,cx*.75);if(y===3)t+=' As contas começaram a apertar.'}
    else if(s.k==='aust'){cx=cx*1.08+2e6;dv=Math.max(0,dv*.7);if(y===1)t+=' A torcida reclamou da falta de reforços.'}
    else{cx=cx*1.02;dv=Math.max(0,dv*.85)}
    L.push(t)}
  const lema=PF().lema!=null?LEMAS[PF().lema]:'Obrigado';
  L.push(`Na festa de aniversário do clube, em ${y0+5}, a ${idClube(c).org} estendeu uma faixa: "${lema.replace(/\.$/,'')}, ${S.nome}."`);
  G.epi={suc:s,L,cx:Math.round(cx),dv:Math.round(dv),tit,d};G.vSuc=1;fimJogo('aposentadoria');G.conv=null;save()}
function vEpi(){const E=S.g.epi;if(!E)return '';const P=SUCP[E.suc.k];
  return `<div class="convf" style="width:min(640px,100%);margin:0 0 22px;text-align:left;color:var(--tx)"><div class="pn"><h3>Os anos seguintes <span>${esc(E.suc.n)}, ${esc(P.n.toLowerCase())}</span></h3><div class="pb">${E.L.map(l=>`<p class="sm" style="margin:0 0 8px">${esc(l)}</p>`).join('')}
  <p class="xs mu" style="margin:8px 0 0">Cinco anos depois: ${E.tit} título${E.tit===1?'':'s'} com o sucessor, ${DIVS[E.d].n}, ${mi(E.cx)} em caixa e dívida de ${mi(E.dv)}. Estimativa do jogo.</p></div></div></div>`}
function vVida(){const V=VIDA(),G=S.g,id=pIdade(),barra=(v,lo)=>`<div class="bar ${v<lo?'lo':''}"><div style="width:${Math.round(v)}%"></div></div>`;
  let h=`<div class="pn" style="margin-bottom:14px"><h3>Vida pessoal <span>${id?id+' anos':''}</span></h3><div class="pb">
  <div class="kv"><span>Energia</span><b>${Math.round(V.en)}</b></div>${barra(V.en,35)}<div style="height:8px"></div><div class="kv"><span>Família</span><b>${Math.round(V.fam)}</b></div>${barra(V.fam,30)}
  <p class="xs mu" style="margin:10px 0 0">Trabalhar todas as horas cansa, e mais depois dos 55 anos. Com energia abaixo de 35 você perde 2 horas por semana; abaixo de 15, a saúde cobra. A família sente a sua ausência. A folga com a família fica na agenda.</p></div>`;
  if(S.phase==='car'||S.phase==='temp'){if(!G.suc)h+=`<div class="pb" style="padding-top:0"><button class="btn sm sec" data-a="apo">${UI.apoConf?'Toque de novo para se aposentar':'Aposentar-se'}</button><p class="xs mu" style="margin:6px 0 0">Encerra a carreira: você escolhe quem assume e vê como o clube segue nos anos seguintes.</p></div>`;
    else h+=`<h3 style="border-top:1px solid var(--ln2)">Quem assume o ${esc(meu().n)}? <span><button class="lnk sm" data-a="apoNao">Desistir</button></span></h3>${G.suc.map((s,i)=>`<div class="li"><div class="av">${face(s.n)}</div><div class="t"><b>${esc(s.n)}, ${s.ida} anos</b><span>${esc(SUCP[s.k].n)}: ${esc(SUCP[s.k].d)}.</span></div><button class="btn sm" data-a="apoSuc" data-v="${i}">Passar o cargo</button></div>`).join('')}`}
  return h+'</div>'}

/* ---------- ganchos ---------- */
{const _e=endWeek;endWeek=function(){const G=S.g;if(S.phase!=='car'||!G)return _e.apply(this,arguments);const u=HSEM-G.h;_e.apply(this,arguments);const H=S.g;if(!H||H!==G)return;
  vestAtualiza();H.pop.forEach(p=>{if(p.k==='jogo'&&!p.lc&&p.nos!=null){try{p.lc=lances(p)}catch(e){console.error(e)}}});if(S.phase==='car')vidaSemana(u)}}
{const _ft=fimTemporada;window.fimTemporada=function(){_ft.apply(this,arguments);const G=S.g;if(!G)return;vestAtualiza();
  if(VP('vet','mentor')&&VJ('rev')){const j=VJ('rev');j.ovr=Math.min(92,j.ovr+1);dia(`${vn('vet')} adotou ${j.n} na temporada: força +1.`)}}}

/* save com elenco abaixo do mínimo: completa já ao carregar */
{const _pl=postLoad;postLoad=function(){const r=_pl.apply(this,arguments);if(S.g&&S.g.ele&&(S.phase==='car'||S.phase==='temp')&&elencoCompleta())save();return r}}
