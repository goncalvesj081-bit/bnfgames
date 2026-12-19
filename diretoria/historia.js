'use strict';
/* DIRETORIA · história: diário da presidência, ídolos e despedidas, assédio pelo craque.
   Diário: G.diario = [{id, abs, ano, sem, t:'d'|'c'|'f', txt, r?, orig?}] (mais novo primeiro, até 400).
     'd' é uma decisão, 'c' a consequência de uma decisão (orig = id da decisão), 'f' um fato marcante.
     DEC guarda a decisão em curso durante um act(): fut() a anota em orig, e quando a consequência
     chega (FUT), o aviso diz de qual decisão ela veio. As decisões são registradas por regDec(), que
     embrulha as funções de decisão dos outros arquivos (este arquivo carrega depois deles).
   Ídolos: j.temps (temporadas no clube), j.idS (pontos), j.idolo (ano em que virou). G.idolos guarda a lista,
     com st 'ativo', 'vendido', 'saiu' ou 'aposentado'. Ídolo que se aposenta abre o pop 'desp' na temporada seguinte.
   Assédio: na janela, um clube maior ou de fora quer o melhor jogador (pop 'ass'). O fato escondido é a vontade
     dele (vo: 0 quer ficar, 1 dividido, 2 quer ir). Conversar com ele revela; o empresário sempre diz que ele quer ir. */
var DEC=null,AUTOF=0;

/* ---------- diário ---------- */
function diarioAdd(t,txt,x){const G=S.g;G.diario=G.diario||[];const e=Object.assign({id:'d'+(G.nid++),abs:G.abs,ano:G.ano,sem:G.sem,t,txt},x||{});G.diario.unshift(e);if(G.diario.length>400)G.diario.length=400;return e}
function decisao(txt){const e=diarioAdd('d',txt);DEC=e.id;return e}
const fato=txt=>diarioAdd('f',txt);
const decAch=id=>id&&(S.g.diario||[]).find(e=>e.id===id);
const decRot=e=>`${e.txt} (semana ${e.sem} de ${e.ano})`;
/* chamado no endWeek para cada consequência que vence */
function futDispara(f){const G=S.g;DEC=f.orig||null;const r=FUT[f.k]&&FUT[f.k](f.d);DEC=null;if(!r)return;const o=decAch(f.orig);
  G.pop.push({k:'info',t:r.t,txt:r.txt,e:r.e,orig:o?decRot(o):null});diarioAdd('c',r.t+': '+r.txt,{e:r.e||'',orig:o?o.id:null})}
/* registra uma decisão em volta da função original; ok() diz se ela aconteceu de fato (senão o registro sai) */
function regDec(nome,txt,ok,res){const f=window[nome];if(typeof f!=='function')return;
  window[nome]=function(...a){let t=null;try{t=txt(...a)}catch(e){t=null}if(!t)return f.apply(this,a);const G=S.g,e=decisao(t);
    const r=f.apply(this,a);let feito=true;try{feito=!ok||ok(...a)}catch(x){}if(!feito){G.diario=G.diario.filter(x=>x!==e);if(DEC===e.id)DEC=null}else if(res){try{const rr=res(...a);if(rr)e.r=rr}catch(x){}}return r}}
const temD=()=>!!S.g.dir;
regDec('decidir',(c,k)=>{const T=PAUTA[c.k];if(c.res)return null;const o=T.ops(c).find(x=>x.k===k);return o?`${T.nome}: ${o.t}`:null},c=>!!c.res,c=>c.res&&c.res.txt);
regDec('perderPauta',c=>`Deixou passar o prazo: ${PAUTA[c.k].nome}`,null,c=>c.res&&c.res.txt);
regDec('evChoose',i=>{const p=S.g.pop[0],e=p&&EVT.find(x=>x.id===p.id);if(!e||p.ch!=null)return null;const os=typeof e.o==='function'?e.o(S.g):e.o;return os[i]?`${typeof e.t==='function'?e.t(S.g):e.t}: ${os[i].t}`:null},()=>S.g.pop[0]&&S.g.pop[0].ch!=null,()=>S.g.pop[0]&&S.g.pop[0].r);
regDec('contratarDir',id=>{const c=(S.g.cand||[]).find(x=>x.id===id);return c?`Contratou ${c.n} como diretor de futebol, ${c.ref?'depois de ouvir as referências':'sem pedir referências'}`:null},()=>temD());
regDec('aprovarProp',id=>{const G=S.g,p=(G.props||[]).find(x=>x.id===id);if(!p||!janela())return null;const D=G.dir;
  return `${AUTOF?`${D?D.n:'O diretor'} fechou`:'Aprovou'} ${p.n} (${p.pos}, força ${p.ovr}${p.fee?', '+mi(p.fee):', sem custo'})${p.exame?', com exame médico':', sem exame médico'}${D&&!AUTOF?`, trazido por ${D.n}${D.ref?'':' (diretor contratado sem referências)'}`:''}`},id=>!(S.g.props||[]).some(x=>x.id===id));
{const f=window.planAuto;if(f)window.planAuto=function(...a){AUTOF=1;try{return f.apply(this,a)}finally{AUTOF=0}}}
regDec('vendAprov',(id,rev)=>{const G=S.g,p=(G.vendP||[]).find(x=>x.id===id),j=p&&G.ele.find(x=>x.id===p.j);return j?`Vendeu ${j.n} (${j.pos}, força ${j.ovr}) ao ${p.cl>=0&&cl(p.cl)?cl(p.cl).n:'exterior'}${rev&&p.rev?', com cláusula de revenda':''}`:null},id=>!(S.g.vendP||[]).some(x=>x.id===id));
regDec('patAceita',id=>{const o=S.g.patOf&&S.g.patOf.os.find(x=>x.id===id);return o?`Fechou o patrocínio master com ${o.n}`:null},()=>!S.g.patOf);
regDec('contrataTec',id=>{const c=(S.g.tecCand||[]).find(x=>x.id===id);return c?`Contratou o técnico ${c.n}`:null},id=>!(S.g.tecCand||[]).some(x=>x.id===id));
let EMP0=0;regDec('emprestimo',v=>{EMP0=S.g.cx;return `Pegou ${mi(+v)} emprestado no banco`},()=>S.g.cx>EMP0);
regDec('quitar',id=>{const d=S.g.divs.find(x=>x.id===id);return d&&d.saldo>0&&S.g.cx>=d.saldo?`Quitou a dívida com ${d.n} (${mi(d.saldo)})`:null});
regDec('iniciarObra',(k,parc)=>OBRAS[k]&&!S.g.obra?`Começou a obra: ${OBRAS[k].n}${parc?' (parcelada)':' (à vista)'}`:null,()=>!!S.g.obra);
regDec('safAprova',()=>{const O=S.g.safOf;return O?`SAF aprovada: ${Math.round(O.pct*100)}% do futebol para o ${O.inv}${O.inv1?', depois da auditoria':', sem auditoria'}`:null});
regDec('safRecusa',()=>S.g.safOf?`Recusou a proposta de SAF do ${S.g.safOf.inv}`:null);
regDec('safRetira',()=>S.g.safOf?`Retirou da pauta a SAF do ${S.g.safOf.inv}`:null);
regDec('campProm',k=>{const C=S.g.camp,x=PROMC.find(y=>y.k===k);return C&&!C.prom&&x?`Prometeu na campanha: ${promT(x,dividaT()===0)}`:null},()=>!!(S.g.camp&&S.g.camp.prom));
regDec('planOk',()=>{const p=S.g.pop[0];return p&&p.k==='plan'?`Reunião de planejamento: verba de ${mi(p.verba)} para a janela, ${p.auto?'o diretor fecha sozinho':'cada nome passa pela presidência'}`:null});
regDec('desafNovo',i=>{const o=desafOpcoes()[+i];return o&&S.g.desaf&&S.g.desaf.ok!=null?`Aceitou o desafio ${o.n}: ${o.obj}`:null});
regDec('entChoose',i=>{const G=S.g,p=G.pop[0];if(!p||p.k!=='entrev'||p.ch!=null)return null;const q=ENTREV.find(x=>x.id===p.qs[p.i].id),o=q&&q.o(G)[+i];return o&&o.prom?`Prometeu na coletiva: ${o.t}`:null});

function vDiario(){const G=S.g,D=G.diario||[];const anos=[...new Set(D.map(e=>e.ano))];if(!anos.length)return `<div class="pn" style="margin-bottom:14px"><h3>Diário da presidência</h3><div class="empty">As decisões da presidência e o que veio delas aparecem aqui.</div></div>`;
  const a=anos.includes(UI.diaA)?UI.diaA:anos[0],soC=!!UI.diaC,cons=id=>D.filter(e=>e.t==='c'&&e.orig===id).reverse();
  const its=D.filter(e=>e.ano===a&&(e.t==='d'||e.t==='f'||(e.t==='c'&&!e.orig))).filter(e=>!soC||(e.t==='d'&&cons(e.id).length)).slice().reverse();
  const row=e=>{const cs=e.t==='d'?cons(e.id):[];return `<div class="li dia ${e.t}"><div class="t"><b>${e.t==='f'?'★ ':e.t==='c'?'⚠ ':''}${esc(e.txt)}</b><span>Semana ${e.sem}${e.r?' · '+esc(e.r):''}</span>${cs.map(c=>`<div class="dcons">→ ${c.ano!==e.ano?c.ano+', ':''}semana ${c.sem}: ${esc(c.txt)}${c.e?` <b>${esc(c.e)}</b>`:''}</div>`).join('')}</div></div>`};
  return `<div class="pn" style="margin-bottom:14px"><h3>Diário da presidência <span>decisões e o que veio delas</span></h3><div class="pb" style="padding-bottom:0"><div class="xs mu">Temporada</div><div><div class="seg">${anos.slice(0,8).map(y=>`<button class="${y===a?'on':''}" data-a="diaA" data-v="${y}">${y}</button>`).join('')}</div></div>
    <div class="xs mu" style="margin-top:8px">Mostrar</div><div><div class="seg"><button class="${soC?'':'on'}" data-a="diaC" data-v="0">Tudo</button><button class="${soC?'on':''}" data-a="diaC" data-v="1">Só decisões com consequência</button></div></div></div>
    ${its.length?its.map(row).join(''):'<div class="empty">Nada registrado com esse filtro.</div>'}</div>`}
/* fim de temporada: as consequências que chegaram nesta temporada e a decisão de onde vieram */
function diarioTemp(ano){const D=S.g.diario||[];return D.filter(e=>e.t==='c'&&e.ano===ano&&e.orig).map(c=>({c,o:decAch(c.orig)})).filter(x=>x.o).reverse()}
function vDiarioTemp(ano){const xs=diarioTemp(ano);if(!xs.length)return '';
  return `<div class="pn" style="margin-bottom:14px"><h3>Decisões que voltaram nesta temporada <span>diário completo na aba Clube</span></h3>${xs.slice(0,6).map(({c,o})=>`<div class="li"><div class="t"><b>${esc(c.txt.split(':')[0])}</b><span>por causa de: ${esc(decRot(o))}</span></div>${c.e?`<span class="xs">${esc(c.e)}</span>`:''}</div>`).join('')}</div>`}

/* fatos marcantes da temporada, gravados no fim dela */
function temporadaFato(r){const m=meu().n;if(r.campeao)fato(`${m} campeão da ${DIVS[r.div].n} de ${r.ano}.`);else if(r.subiu)fato(`Acesso: ${m} sobe para a ${DIVS[r.novaDiv].n}.`);if(r.caiu)fato(`Rebaixamento: ${m} cai para a ${DIVS[r.novaDiv].n}.`);if(r.copaCamp===S.g.clube)fato(`${m} campeão da Copa do Brasil de ${r.ano}.`);if(r.contCamp)fato(`${m} campeão da ${r.contCamp} de ${r.ano}.`)}
/* ---------- ídolos ---------- */
function idolosTemp(res){const G=S.g,ord=G.ele.slice().sort((a,b)=>b.ovr-a.ovr),t5=ord.slice(0,5),t11=ord.slice(0,11),gl=res.subiu||res.campeao||res.copaCamp===G.clube||!!res.contCamp;
  G.ele.forEach(j=>{j.temps=(j.temps||0)+1;let p=t5.includes(j)?1:0;if(t11.includes(j)){if(j.cria)p++;if(gl)p++}j.idS=(j.idS||0)+p;
    if(!j.idolo&&j.temps>=3&&j.idS>=5){j.idolo=G.ano;(G.idolos=G.idolos||[]).push({id:j.id,n:j.n,pos:j.pos,cria:!!j.cria,ano:G.ano,st:'ativo'});ef({tor:2});
      notic(6,`${j.n} vira ídolo do ${meu().n}`,`${j.temps} temporadas no clube`);fato(`${j.n} (${j.pos}) virou ídolo da torcida, depois de ${j.temps} temporadas${j.cria?', revelado pela base':''}.`);
      msg('Torcida organizada',`${j.n} já é ídolo. Faixa com o nome dele no próximo jogo. Vender esse cara vai ter preço, presidente.`)}})}
const idoloSt=(id,st)=>{const x=(S.g.idolos||[]).find(y=>y.id===id);if(x){x.st=st;x.fim=S.g.ano}};
/* ídolo vendido: a torcida sente */
{const f=window.vender;if(f)window.vender=function(id,v,cid){const G=S.g,p=G.ele.find(x=>x.id===id),ido=p&&p.idolo;const r=f.apply(this,arguments);
  if(ido&&!G.ele.some(x=>x.id===id)){ef({tor:-8,ves:-3});idoloSt(id,'vendido');notic(8,`Torcida protesta contra a venda de ${p.n}`,'Ídolo vendido');fato(`O ídolo ${p.n} foi vendido por ${mi(v)}. Torcida −8, vestiário −3.`)}return r}}
/* aposentadoria e fim de contrato, chamados pelo motor */
function idoloAposenta(j){if(!j.idolo)return;idoloSt(j.id,'aposentado');(S.g.desp=S.g.desp||[]).push({n:j.n,pos:j.pos,cria:!!j.cria,temps:j.temps||0})}
function idoloSai(j){if(!j.idolo)return;idoloSt(j.id,'saiu');ef({tor:-5});notic(7,`${j.n} deixa o ${meu().n} sem renovação`,'Ídolo');fato(`O ídolo ${j.n} saiu ao fim do contrato, sem renovação. Torcida −5.`)}
function despAbre(){const G=S.g;(G.desp||[]).forEach(d=>G.pop.push({k:'desp',n:d.n,pos:d.pos,cria:d.cria,temps:d.temps,ch:null}));G.desp=[]}
const DESPO=[{t:'Jogo de despedida no estádio, casa cheia e renda para o clube',ef:{tor:6,ves:2},run:G=>{const v=Math.max(2e4,Math.round(recM()*.2/1e4)*1e4);G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);return '+'+mi(v)+' de renda'},r:'O estádio cantou o nome dele por noventa minutos. Ele chorou no círculo central.'},
  {t:'Convidar para ser embaixador do clube',ef:{tor:4,con:2},run:G=>{fut(RI(8,16),'embaix',{});return null},r:'Ele aceitou na hora. Vai representar o clube em eventos e nas categorias de base.'},
  {t:'Nota oficial no site, sem cerimônia',ef:{tor:-3},r:'A torcida esperava mais. Nas redes, o assunto foi a falta de homenagem.'}];
function despChoose(i){const G=S.g,p=G.pop[0],o=DESPO[+i];if(!p||p.k!=='desp'||p.ch!=null||!o)return;decisao(`Despedida de ${p.n}: ${o.t}`);p.ch=+i;const x=o.run?o.run(G):null;p.r=o.r;p.e=[ef(o.ef),x].filter(Boolean).join(' · ');DEC=null}

/* ---------- assédio pelo craque ---------- */
const ASS_FORA=['um clube de Portugal','um clube da Arábia Saudita','um clube da MLS','um clube do Japão','um clube da Turquia','um clube do México'];
const ASS_O=[{t:'Vender pelo valor oferecido'},{t:'Pedir 30% a mais'},{t:'Segurar com aumento de 40% e contrato mais longo'},{t:'Recusar: ele não está à venda'},{t:'Vender por menos e ficar com parte de uma revenda futura'}];
const ASS_ORD=[0,4,1,2,3],assRev=p=>Math.round(p.v*REV_DESC/1e4)*1e4;
function assAlvo(){const G=S.g,j=G.ele.filter(x=>!x.les&&x.ida<=31).sort((a,b)=>b.ovr-a.ovr)[0];return j&&j.ovr>=nivelDiv()+4?j:null}
function semanaAss(){const G=S.g;if(!janela()||G.sem<2||G.assU===janId()||G.pop.some(p=>p.k==='ass'))return;const j=assAlvo();if(!j||!chance(.16))return;
  G.assU=janId();const di=DORD.indexOf(meu().div),mai=Object.keys(G.clubs).filter(id=>DORD.indexOf(G.clubs[id].div)<di&&+id!==G.clube);
  const cid=di>0&&mai.length&&chance(.6)?+pick(mai):null,fora=cid==null?pick(ASS_FORA):null,v=Math.round(valOf(j.ovr,j.ida)*R(1.2,1.7)/1e4)*1e4;
  const pr=j.idolo?[.45,.35]:[.2,.35],x=Math.random(),vo=x<pr[0]?0:x<pr[0]+pr[1]?1:2;
  G.pop.push({k:'ass',j:j.id,cl:cid,fora,v,vo,ij:0,ie:0,ch:null,r:'',e:''});notic(6,`${cid!=null?cl(cid).n:fora.replace('um clube','Clube')} quer ${j.n}`,'Mercado')}
const assQuem=p=>p.cl!=null&&cl(p.cl)?'O '+cl(p.cl).n:p.fora.charAt(0).toUpperCase()+p.fora.slice(1);
const assQ=(p,i)=>(i===4&&(i=0),p.vo===0?(i===3?1:i===2?0:-1):p.vo===1?(i===1||i===2?1:0):(i===0||i===1?1:i===2?0:-1));
function assInv(k){const G=S.g,p=G.pop[0];if(!p||p.k!=='ass'||p.ch!=null)return;if((k==='j'&&p.ij)||(k==='e'&&p.ie))return;if(G.h<1){toast('Sem horas nesta semana.');return}G.h-=1;if(k==='j')p.ij=1;else p.ie=1;snd()}
const ASS_FALA=['"Presidente, eu sou feliz aqui. Se o clube quiser, eu fico."','"Não vou mentir: balancei. É muito dinheiro para a minha família."','"É o sonho da minha vida. Peço que o senhor me libere."'];
function assChoose(i){const G=S.g,p=G.pop[0];i=+i;if(!p||p.k!=='ass'||p.ch!=null||!ASS_O[i])return;const j=G.ele.find(x=>x.id===p.j);if(!j){G.pop.shift();return}
  decisao(`Assédio por ${j.n}: ${p.cl!=null&&cl(p.cl)?'o '+cl(p.cl).n:p.fora} ofereceu ${mi(p.v)}. ${ASS_O[i].t}${p.ij?'':' (sem conversar com ele)'}`);p.ch=i;let r='',e={},x='';const vo=p.vo,vend=v=>{vender(j.id,v,p.cl);x='+'+mi(v)};
  if(i===4){vend(assRev(p));fut(RI(30,70),'revenda',{n:j.n,pot:j.pot||j.ovr,ida:j.ida});r=`Venda fechada por ${mi(assRev(p))}, com ${Math.round(REV_PCT*100)}% de uma revenda futura de ${j.n} para o clube.`+(vo===0?' Ele saiu triste: queria ficar.':vo===2?' Ele agradeceu: era o sonho dele.':'');e=vo===0?{tor:-3,ves:-1}:vo===2?{ves:2}:{}}
  else if(i===0){vend(p.v);if(vo===0){e={tor:-3,ves:-1};r=`${j.n} saiu triste: ele queria ficar. O vestiário sentiu.`}else if(vo===2){e={ves:2};r=`${j.n} agradeceu: era o sonho dele. O grupo entendeu.`}else r=`Negócio fechado. ${j.n} se despediu do elenco no CT.`}
  else if(i===1){if(chance(vo===2?.7:.5)){const v=Math.round(p.v*1.3/1e4)*1e4;vend(v);r=`${assQuem(p)} topou pagar ${mi(v)}. Venda fechada.`;if(vo===0)e={tor:-2}}
    else{r=`${assQuem(p)} achou caro e retirou a proposta.`;if(vo===2){e={ves:-3};j.ovr=Math.max(40,j.ovr-2);r+=` ${j.n} ficou chateado: queria ir.`}}}
  else if(i===2){j.sal=Math.round(j.sal*1.4/1000)*1000;j.fim=Math.max(j.fim,G.ano+2);x=`salário de ${j.n} agora ${mi(j.sal)}/mês`;
    if(vo===0){e={tor:3,ves:1};r=`${j.n} renovou feliz. A torcida adorou ver o clube segurar o craque.`}else if(vo===1){e={ves:1};r=`${j.n} ficou satisfeito com a valorização e fica.`}else{e={ves:-1};j.ovr=Math.max(40,j.ovr-2);r=`${j.n} ficou pelo dinheiro, mas a cabeça está longe.`}}
  else{if(vo===0){e={tor:4,con:1};r=`${j.n} comemorou a recusa: ele queria ficar. A torcida também.`}else if(vo===1){e={ves:-2};j.ovr=Math.max(40,j.ovr-1);r=`${j.n} aceitou, mas sem sorriso.`}
    else{e={ves:-4};j.ovr=Math.max(40,j.ovr-3);fut(RI(4,9),'assForca',{id:j.id,n:j.n});r=`${j.n} não aceitou bem. Dizem que ele vai forçar a saída.`}}
  p.r=r;p.e=[ef(e),x].filter(Boolean).join(' · ');p.q=assQ(p,i);DEC=null;snd(p.q>0?'ok':p.q<0?'ruim':'')}
Object.assign(FUT,{
  assForca(d){const G=S.g,j=G.ele.find(x=>x.id===d.id);if(!j)return null;j.venda=true;return {t:'O craque forçou a saída',txt:`${d.n} faltou ao treino e deu entrevista dizendo que quer sair. Ele foi posto à venda.`,e:ef({ves:-4,tor:-2})}},
  embaix(){const G=S.g,v=Math.max(2e4,Math.round(recM()*.1/1e4)*1e4);G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);return {t:'O embaixador trouxe um patrocínio',txt:`O nosso embaixador fechou um patrocínio regional para as categorias de base.`,e:'+'+mi(v)}}});

/* pops novos (desenhados pelo vPop) */
function vPopHist(p){const G=S.g;
  if(p.k==='desp'){const b=`<p><b>${esc(p.n)}</b> (${p.pos}) pendurou as chuteiras depois de ${p.temps} temporadas no clube${p.cria?', desde a base':''}. A torcida quer saber como o clube vai se despedir do ídolo.</p>`+
      (p.ch==null?DESPO.map((o,i)=>`<button class="opt" data-a="despC" data-v="${i}"><span class="k">${LET[i]}</span><span>${esc(o.t)}</span></button>`).join(''):`<div class="alert ok">${esc(p.r)}${p.e?`<br><b>${esc(p.e)}</b>`:''}</div>`);
    return {t:'A despedida de um ídolo',b,f:p.ch==null?'':`<button class="btn" data-a="popOk">Continuar</button>`}}
  if(p.k==='ass'){const j=G.ele.find(x=>x.id===p.j);if(!j&&p.ch==null){G.pop.shift();return {t:'',b:'',f:''}}const n=j?j.n:'O jogador',quem=assQuem(p);
    let b=`<p>${esc(quem)} quer contratar <b>${esc(n)}</b>${j?` (${j.pos}, força ${j.ovr}, ${j.ida} anos${j.idolo?', ídolo da torcida':''}${j.cria?', cria da base':''})`:''} e oferece <b>${mi(p.v)}</b>.</p>`;
    if(j&&p.ch==null)b+=`<div class="kv"><span>Valor de mercado estimado</span><b>${mi(valOf(j.ovr,j.ida))}</b></div><div class="kv"><span>Salário e contrato</span><b>${mi(j.sal)}/mês · até ${j.fim}</b></div>`;
    if(p.ij)b+=`<div class="alert" style="margin:8px 0 0"><b>${esc(n)}:</b> ${esc(ASS_FALA[p.vo])}</div>`;
    if(p.ie)b+=`<div class="alert wa" style="margin:8px 0 0"><b>O empresário:</b> "Ele quer sair, presidente, e essa é a melhor proposta que vai aparecer." <span class="xs mu">(Empresário ganha comissão na venda.)</span></div>`;
    if(p.ch==null){b+=`<div class="row" style="margin:10px 0">${p.ij?'':`<button class="btn sm sec" data-a="assI" data-v="j">Conversar com ${esc(n.split(' ')[0])} · 1 h</button>`}${p.ie?'':`<button class="btn sm sec" data-a="assI" data-v="e">Ouvir o empresário · 1 h</button>`}</div>`;
      b+=ASS_ORD.map((i,k)=>`<button class="opt" data-a="assC" data-v="${i}" ${DEV&&assQ(p,i)===1?'data-ok':''}><span class="k">${LET[k]}</span><span>${i===4?`Vender por ${mi(assRev(p))} e ficar com ${Math.round(REV_PCT*100)}% de uma revenda futura`:esc(ASS_O[i].t)}${i===1?' ('+mi(Math.round(p.v*1.3/1e4)*1e4)+')':''}</span></button>`).join('')}
    else b+=`<p class="sm">Você: "${esc(ASS_O[p.ch].t)}"</p><div class="alert ${p.q>0?'ok':p.q<0?'er':''}">${esc(p.r)}${p.e?`<br><b>${esc(p.e)}</b>`:''}</div>`;
    return {t:'Assédio: '+quem.replace(/^O /,'')+' quer '+n,b,f:p.ch==null?'':`<button class="btn" data-a="popOk">Continuar</button>`}}
  return null}
function vIdolos(){const G=S.g,I=G.idolos||[];const st={ativo:'no elenco',vendido:'vendido',saiu:'saiu sem renovar',aposentado:'aposentado'};
  return `<div class="pn" style="margin-bottom:14px"><h3>Ídolos do clube <span>${I.length}</span></h3>${I.length?I.slice().reverse().map(x=>`<div class="li"><div class="av">${face(x.n)}</div><div class="t"><b>${esc(x.n)} · ${x.pos}</b><span>ídolo desde ${x.ano}${x.cria?' · cria da base':''}</span></div>${bd(st[x.st]||x.st,x.st==='ativo'?'ok':'')}</div>`).join(''):'<div class="empty">Jogador que passa três temporadas ou mais entre os melhores do elenco, e ajuda o clube a ganhar coisas, vira ídolo. Revelado pela base vira mais rápido.</div>'}</div>`}
