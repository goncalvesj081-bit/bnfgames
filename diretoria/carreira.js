/* ---------- Carreira do presidente: exigência que cresce com o clube e convites de outros clubes ----------
   Exigência: exigN() 0 normal, 1 clube grande (G4 na Série A), 2 campeão (taça grande nas 3 últimas temporadas),
   3 dinastia (3 ou mais taças grandes). Endurece as metas, faz a torcida cobrar posição, cobra o dinheiro parado
   (pop 'parado'), pede premiação depois de temporada vitoriosa (pop 'premio') e reforça os rivais.
   Convites: prestígio (prestigio) gera convites no fim da temporada (G.conv) e no fim do mandato.
   Aceitar (convAceita) fecha a passagem na galeria, guarda em S.carr e começa um mandato novo no outro clube,
   no mesmo mundo (S.mundo é lido por startMandato). */

/* taças grandes de uma temporada (Série A, Copa do Brasil, Libertadores/Sul-Americana, Mundial) */
function exigTit(r){return (r.campeao&&r.div==='A'?1:0)+(r.copaCamp===S.g.clube?1:0)+(r.contCamp?1:0)+(r.mund?1:0)}
function exigN(){const G=S.g;if(!G||!G.hist)return 0;const h=G.hist.slice(-3),t=h.reduce((s,r)=>s+exigTit(r),0),u=h[h.length-1];
  if(t>=3)return 3;if(t>=1)return 2;if(u&&u.div==='A'&&u.pos<=4&&meu().div==='A')return 1;return 0}
const EXIGT=[null,
  {n:'Clube grande',d:'A torcida espera o G4, e as metas do Conselho sobem.'},
  {n:'Campeão',d:'Depois de taça, a cobrança dobra: fora dos 3 primeiros a torcida pressiona, e meta perdida custa mais no Conselho.'},
  {n:'Dinastia',d:'Só título serve. O Conselho cobra uma taça por temporada, os rivais se reforçam para te alcançar e o elenco quer premiação.'}];
function vExig(){const n=exigN();if(!n)return '';const E=EXIGT[n];return `<div class="pb xs" style="border-top:1px solid var(--ln2)">Patamar do clube: <b>${E.n}</b>. <span class="mu">${E.d}</span></div>`}

/* metas mais duras conforme o patamar */
{const _mn=metasNovas;window.metasNovas=function(){const ms=_mn(),n=exigN();
  if(meu().div==='A'&&n>=1){const p=ms.find(m=>m.k==='pos'),alvo=[0,4,2,1][n];if(p&&p.max>alvo){p.max=alvo;p.txt=n===3?'Ser campeão brasileiro':n===2?'Terminar entre os 2 primeiros':'Terminar no G4'}}
  if(n>=3)ms.push({k:'tit',txt:'Ganhar pelo menos uma taça na temporada'});return ms}}
{const _mo=metaOk;window.metaOk=function(m){return m.k==='tit'?titTemp().length>0:_mo(m)}}
function titTemp(){const G=S.g,t=[];if(G.tab[meu().div]&&posMeu()===1&&G.sem>=SEMT()&&meu().div==='A')t.push('Brasileiro');if(G.copa&&G.copa.camp===G.clube)t.push('Copa do Brasil');
  if(G.cont&&G.cont.camp===1)t.push(CONT[G.cont.c].n);if(G.mund&&G.mund.ano===G.ano&&G.mund.camp===1)t.push('Mundial');return t}

/* toda semana: torcida cobra posição e o Conselho cobra o dinheiro parado */
function semanaExig(){const G=S.g,n=exigN();
  if(n>=2&&meu().div==='A'&&G.sem%4===0&&G.sem>=8&&G.tab.A&&G.tab.A[G.clube]&&G.tab.A[G.clube].j<38){const s=situ(),lim=n===3?1:3;
    if(s.pos>lim){ef({tor:-2,con:n===3?-2:-1});notic(5,`Torcida cobra: ${s.pos}º lugar é pouco para o ${meu().n}`,'Arquibancada')}}
  if(G.sem%8===4&&!G.pop.some(p=>p.k==='parado')){const par=G.cx+(G.apl?G.apl.v:0),r=recM();
    if(par>r*18&&(n>=1||par>r*36)){const x=Math.max(1e6,Math.round(par*.1/1e6)*1e6);G.pop.push({k:'parado',v:par,x,ch:null,r:'',e:''})}}}
const PARO=[{t:x=>`Liberar ${mi(x)} a mais para reforços na próxima janela`},{t:()=>'Anunciar um investimento em obras'},{t:()=>'Explicar que é reserva para o futuro do clube'}];
function paradoChoose(i){const G=S.g,p=G.pop[0];i=+i;if(!p||p.k!=='parado'||p.ch!=null||!PARO[i])return;p.ch=i;
  decisao(`Cobrança pelo dinheiro parado (${mi(p.v)}): ${PARO[i].t(p.x)}`);let e={};
  if(i===0){G.verbaX=(G.verbaX||0)+p.x;e={tor:3,con:1};const P=G.plan;if(P&&P.jid===janId()&&janela()){P.verba+=G.verbaX;G.verbaX=0;G.dirOrc='inv';p.r=`A verba desta janela subiu para ${mi(P.verba)}. O diretor já está atrás de nomes.`}else p.r='O valor entra na verba da próxima reunião de planejamento, antes da janela.'}
  else if(i===1){if(G.obra){e={tor:1};p.r='Já há uma obra em andamento. A torcida entendeu, mas queria novidade.'}
    else{e={tor:2};fut(12,'obraProm',{});p.r='Promessa feita. Comece uma obra na aba Clube nas próximas 12 semanas, ou a torcida vai cobrar.'}}
  else{G.parN=(G.parN||0)+1;const k=G.parN;e=k<=1?{tor:-3,con:2}:k===2?{tor:-5}:{tor:-7,con:-3};p.r=k<=1?'O Conselho gostou da prudência. A arquibancada, nem tanto.':k===2?'Segunda vez que o clube dá essa resposta. A paciência da torcida diminuiu.':'Ninguém aceita mais a desculpa: o clube rico que não investe vira piada nas rádios.'}
  p.e=ef(e);DEC=null;snd()}
Object.assign(FUT,{obraProm(){const G=S.g;if(G.obra||(G.obraH||0)>=G.abs-12)return null;return {t:'A obra prometida não saiu',txt:'O clube anunciou investimento em obras e nada começou. A torcida cobrou nas redes.',e:ef({tor:-4,con:-2})}}});
{const _io=iniciarObra;window.iniciarObra=function(...a){const r=_io.apply(this,a);if(S.g.obra)S.g.obraH=S.g.abs;return r}}

/* virada de temporada: premiação do elenco e rivais reforçados */
{const _nt=novaTemporada;window.novaTemporada=function(){const G=S.g,u=G.hist[G.hist.length-1];_nt();if(S.phase!=='car')return;const n=exigN();
  if(u&&(exigTit(u)||u.campeao||u.subiu)){const v=Math.max(2e5,Math.round(u.rec*(exigTit(u)?.04:.02)/1e5)*1e5);G.pop.push({k:'premio',v,why:u.campeao?`pelo título da ${DIVS[u.div].n}`:u.subiu?'pelo acesso':'pelas taças da temporada',ch:null,r:'',e:''})}
  if(n>=2){const rs=G.clubs.filter(c=>c.div===meu().div&&c.id!==G.clube).sort((a,b)=>b.f-a.f).slice(0,3);rs.forEach(c=>{c.f=Math.min(86,c.f+RI(1,3))});
    if(rs.length)msg('Diretoria de futebol',`Os rivais se mexeram para alcançar a gente: ${rs.map(c=>c.n).join(', ')} gastaram pesado no mercado.`)}
  if(G.verbaX)msg('Diretoria financeira',`Há ${mi(G.verbaX)} a mais reservados para reforços. Eles entram na verba da próxima reunião de planejamento.`)}}
{const _po=planOk;window.planOk=function(){const G=S.g;_po();if(G.verbaX&&G.plan){G.plan.verba+=G.verbaX;G.dirOrc='inv';msg('Diretoria financeira',`A verba extra de ${mi(G.verbaX)} foi somada: ${mi(G.plan.verba)} para esta janela.`);G.verbaX=0}}}
const PREMO=[{t:'Pagar a premiação inteira',k:1},{t:'Pagar metade',k:.5},{t:'Não pagar: o salário já é alto',k:0}];
function premioChoose(i){const G=S.g,p=G.pop[0];i=+i;if(!p||p.k!=='premio'||p.ch!=null||!PREMO[i])return;const v=Math.round(p.v*PREMO[i].k);if(v>G.cx){toast('Caixa insuficiente.');return}
  p.ch=i;decisao(`Premiação do elenco ${p.why}: ${PREMO[i].t.toLowerCase()}${v?' ('+mi(v)+')':''}`);G.cx-=v;G.st.desp+=v;if(v)G.st.mov.push([G.abs,-v]);
  const e=i===0?{ves:5,tor:1}:i===1?{ves:-1}:{ves:-7,tor:-1};p.r=i===0?'O vestiário comemorou. O grupo chega motivado para a nova temporada.':i===1?'Os jogadores aceitaram, mas os líderes do elenco reclamaram.':'O elenco se sentiu desvalorizado. Teve jogador falando em sair.';
  p.e=[ef(e),v?'−'+mi(v):''].filter(Boolean).join(' · ');DEC=null;snd(i===2?'ruim':'')}

function vPopCar(p){
  if(p.k==='parado'){let b=`<p>O clube tem <b>${mi(p.v)}</b> entre caixa e aplicação. Conselheiros e torcedores organizados querem saber por que o dinheiro está parado enquanto os rivais se reforçam.</p>`;
    b+=p.ch==null?PARO.map((o,i)=>`<button class="opt" data-a="parC" data-v="${i}"><span class="k">${LET[i]}</span><span>${esc(o.t(p.x))}</span></button>`).join(''):`<p class="sm">Você: "${esc(PARO[p.ch].t(p.x))}"</p><div class="alert">${esc(p.r)}${p.e?`<br><b>${esc(p.e)}</b>`:''}</div>`;
    return {t:'Cobrança: dinheiro parado',b,f:p.ch==null?'':`<button class="btn" data-a="popOk">Continuar</button>`}}
  if(p.k==='premio'){const G=S.g;let b=`<p>Os líderes do elenco pedem a premiação ${esc(p.why)}: <b>${mi(p.v)}</b> divididos entre jogadores e comissão técnica.</p>`;
    b+=p.ch==null?PREMO.map((o,i)=>{const v=Math.round(p.v*o.k);return `<button class="opt" data-a="premC" data-v="${i}" ${v>G.cx?'disabled':''}><span class="k">${LET[i]}</span><span>${esc(o.t)}${v?' · '+mi(v):''}</span></button>`}).join(''):`<p class="sm">Você: "${esc(PREMO[p.ch].t)}"</p><div class="alert ${p.ch===0?'ok':p.ch===2?'er':''}">${esc(p.r)}${p.e?`<br><b>${esc(p.e)}</b>`:''}</div>`;
    return {t:'Premiação do elenco',b,f:p.ch==null?'':`<button class="btn" data-a="popOk">Continuar</button>`}}
  return {t:'',b:'',f:''}}

/* ---------- prestígio e convites ---------- */
function prestigio(G){G=G||S.g;return Math.max(0,G.hist.reduce((s,r)=>s+(r.campeao?(r.div==='A'?10:4):0)+(r.subiu?4:0)+(r.copaCamp===G.clube?6:0)+(r.contCamp?8:0)+(r.mund?10:0)-(r.caiu?8:0)+(r.metas||[]).filter(m=>m.ok).length,0))}
const presTot=()=>Math.round(prestigio()+(S.rep||0)*.5);
const CONVT={gig:'Gigante fora da elite: a torcida quer a volta à Série A',cri:'Na Série A, mas em baixa e com as contas apertadas',apo:'Projeto de acesso: clube médio que quer subir',cai:'Clube em crise: dívida alta e elenco desmontado'};
function convGera(fim,forca){const G=S.g,p=presTot();if(!forca&&(p<12||(!fim&&!chance(.55))))return null;const nq=forca?3:p>=40?3:p>=20?2:1,me=G.clube,us=new Set([me]),out=[];
  const forA=G.clubs.filter(c=>c.div==='A'),mA=avg(forA.map(c=>c.f));
  const cats=[['gig',c=>c.por>=4&&c.div!=='A'],['cri',c=>c.div==='A'&&c.por>=3&&c.f<mA],['apo',c=>(c.div==='C'||c.div==='B')&&c.por>=2],['cai',c=>c.por>=3&&c.div!=='A']];
  shuffle(cats.slice()).forEach(([k,f])=>{if(out.length>=nq)return;const cs=G.clubs.filter(c=>!us.has(c.id)&&f(c));if(!cs.length)return;const c=pick(cs);us.add(c.id);out.push({id:c.id,k,dvx:k==='cai'?1.5:k==='cri'?1.2:k==='gig'?1.1:.8})});
  return out.length?{ano:G.ano,l:out}:null}
/* fim de ciclo: o presidente anuncia que sai ao fim da temporada e o mercado responde com três convites */
function convCiclo(){const G=S.g;if(G.conv||S.phase!=='temp')return;if(!UI.cicloConf){UI.cicloConf=1;return}UI.cicloConf=0;
  G.conv=convGera(true,true);G.ciclo=G.ano;if(G.conv){notic(8,`${S.nome} anuncia o fim do ciclo no ${meu().n}`,'Bastidores');snd()}}
function vCiclo(){const G=S.g;if(G.conv||S.phase!=='temp')return '';const on=UI.cicloConf;
  return `<div class="pn" style="margin-bottom:14px"><h3>Fim de ciclo</h3><div class="pb"><p class="sm" style="margin:0 0 10px">Nenhum clube fez convite nesta temporada. Se você sente que o trabalho no ${esc(meu().n)} está feito, pode anunciar a saída: o mercado fica sabendo e três clubes vão te procurar. Dá para recusar todos e continuar.</p>
  <button class="btn sm ${on?'':'sec'}" data-a="ciclo">${on?'Confirmar: anunciar o fim do ciclo':'Anunciar o fim do ciclo'}</button></div></div>`}
function vConv(fim){const G=S.g,C=G.conv;if(!C||!C.l.length)return '';
  return `<div class="pn" style="margin-bottom:14px"><h3>Convites de outros clubes <span>prestígio ${presTot()}</span></h3><div class="pb sm" style="padding-bottom:0">${fim?'O seu nome continua no mercado. ':G.ciclo===G.ano?'Você anunciou o fim do ciclo, e eles responderam. ':''}Aceitar encerra a passagem pelo ${esc(meu().n)} (ela vai para a galeria) e começa um mandato novo no outro clube, na temporada ${G.ano+1}. O caixa e o elenco ficam no clube atual; o seu prestígio vai junto e ajuda no Conselho e no banco.</div>
  ${C.l.map(o=>{const c=cl(o.id),on=UI.convConf===o.id;return `<div class="li"><div class="av">${escudo(c,30)}</div><div class="t"><b>${esc(c.n)} · ${DIVS[c.div].n}</b><span>${esc(CONVT[o.k])} · dívida ${o.dvx>=1.4?'muito alta':o.dvx>=1.1?'alta':'média'}</span></div><button class="btn sm ${on?'':'sec'}" data-a="convA" data-v="${o.id}">${on?'Confirmar a mudança':'Aceitar'}</button></div>`}).join('')}</div>`}
/* legado: o clube que você deixou vive do caixa e do elenco que ficaram, e a força cai devagar até o dinheiro acabar */
const LEG_GASTO=c=>Math.max(8e7,c.leg.cx*.15);
const legAr=c=>c.leg&&c.leg.arena&&c.leg.arena.pr<=S.g.ano?c.leg.arena:null;
{const _ft=fimTemporada;window.fimTemporada=function(){const G0=S.g,pre={};G0.clubs.forEach(c=>{if(c.leg&&c.id!==G0.clube){const o=classif(c.div);pre[c.id]={d:c.div,p:o.indexOf(c.id)+1}}});
  _ft();const G=S.g;G.clubs.forEach(c=>{const P=pre[c.id];if(!P)return;const L=c.leg,ar=legAr(c);
    /* torcida: cresce com título e G4, cai com rebaixamento; estádio novo segura a queda */
    if(L.torc){const cai=DORD.indexOf(c.div)>DORD.indexOf(P.d),g=P.p===1?(P.d==='A'?.04:.02):cai?-.05:P.d==='A'&&P.p<=4?.01:ar?0:-.005;L.torc=Math.round(L.torc*(1+g)/1e3)*1e3}
    if(ar&&ar.pr===G.ano)notic(6,`${c.n} inaugura o ${ar.nome}, obra começada por ${L.n}`,'Estádio');
    if(L.cx<=0)return;
    const piso=Math.round(L.f-(ar?.5:.7)*(G.ano-L.ano));c.f=Math.min(90,Math.max(c.f,piso));L.cx=Math.max(0,L.cx-LEG_GASTO(c)+(ar?2e7:0));
    if(L.cx<=0)notic(4,`${c.n} gastou o último real do caixa deixado por ${L.n}`,'Mercado')})}}
const legTxt=x=>{const G=S.g,c=x.id!=null?G.clubs[x.id]:G.clubs.find(k=>k.n===x.n);if(!c||c.id===G.clube)return '';const o=classif(c.div),p=o.indexOf(c.id)+1;
  const L=c.leg,ar=L&&L.arena;
  return ` · hoje: ${DIVS[c.div].n}${p?', '+p+'º':''}, força ${Math.round(c.f)}${L?L.cx>0?', ainda com '+mi(L.cx)+' do caixa que você deixou':', o caixa que você deixou acabou':''}${L&&L.torc?', torcida de '+torcC(L.torc):''}${ar?', '+ar.nome+(ar.pr>S.g.ano?' (pronto em '+ar.pr+')':''):''}`};
function vCarr(){const L=S.carr||[];if(!L.length)return '';
  return `<div class="pn" style="margin-bottom:14px"><h3>Carreira do presidente <span>${L.length+1} clube(s) · prestígio ${presTot()}</span></h3>${L.map((x,i)=>`<div class="li"><div class="av">${escudo(x,26)}</div><div class="t"><b>${esc(x.n)} · ${x.a0}–${x.a1}</b><span>${x.temps} temporada(s)${x.tit.length?' · '+x.tit.map(esc).join(', '):' · sem taças'}${esc(legTxt(x))}</span></div><button class="btn sm sec" data-a="adeusRe" data-v="${i}">Rever a despedida</button></div>`).join('')}<div class="li"><div class="av">${escudo(meu(),26)}</div><div class="t"><b>${esc(meu().n)} · ${S.g.hist.length?S.g.hist[0].ano:S.g.ano}–</b><span>mandato atual</span></div></div></div>`}
function convAceita(id){const old=S.g,C=old.conv,o=C&&C.l.find(x=>x.id===+id);if(!o)return;if(UI.convConf!==o.id){UI.convConf=o.id;return}UI.convConf=null;
  const c0=meu(),T=trofeus(old),AD=typeof adeusDados==='function'?adeusDados(old):null;if(!old.hallOk){old.fimMot='convite';hallAdd()}
  {const oc=old.clubs[old.clube],fo=Math.round(Math.min(90,forca()));oc.f=Math.max(oc.f,fo);const A=old.arena,ar=A&&A.f>=3?Object.assign(JSON.parse(JSON.stringify(A)),{f:4,pr:A.f===4?old.ano:old.ano+Math.max(1,Math.ceil((A.fim-old.abs)/40))}):null;
    oc.leg={f:oc.f,cx:Math.max(0,old.cx)+(old.apl?old.apl.v:0),ano:old.ano,n:S.nome,torc:old.torc||0,arena:ar,obras:JSON.parse(JSON.stringify(old.obras||{})),base:old.baseLvl||0,soc:old.soc||0}}
  S.carr=(S.carr||[]).concat([{ad:AD,id:old.clube,n:c0.n,sg:c0.sg,c1:c0.c1,c2:c0.c2,a0:old.hist.length?old.hist[0].ano:old.ano,a1:old.ano,temps:old.hist.length,tit:T.map(t=>t.n+' '+t.ano)}]);
  S.rep=(S.rep||0)+prestigio(old);const rep=S.rep;
  S.mundo={clubs:old.clubs,ano:old.ano+1,dvx:o.dvx};S.escolha=o.id;S.desafio=null;startMandato();delete S.mundo;
  const G=S.g,b=Math.min(20,Math.round(rep/4));G.ind.con=clamp(G.ind.con+b,0,100);G.ind.cre=clamp(G.ind.cre+Math.round(b/2),0,100);G.ind.tor=clamp(G.ind.tor+Math.round(b/2),0,100);
  G.ex=c0.n;msg('Conselho Deliberativo',`Bem-vindo ao ${meu().n}. A sua passagem pelo ${c0.n} pesou na escolha: você chega aclamado, sem eleição. Prestígio ajuda, mas aqui ninguém vive de passado.`);
  notic(9,`${meu().n} anuncia ${S.nome}, ex-presidente do ${c0.n}`,'Bastidores');agendaNova();UI.tab='painel';if(AD)adeusShow(AD,meu().n);else snd('apito')}
/* convites no fim do mandato (derrota, afastamento, renúncia) */
{const _fj=fimJogo;window.fimJogo=function(mot){const G=S.g;if(G&&!G.conv)G.conv=convGera(true);_fj(mot)}}
{const _ft=fimTemporada;window.fimTemporada=function(){_ft();const G=S.g;G.conv=S.phase==='temp'?convGera(false):null;UI.convConf=null}}
{const _nt2=novaTemporada;window.novaTemporada=function(){if(S.g)S.g.conv=null;_nt2()}}
