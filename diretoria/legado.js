'use strict';
/* DIRETORIA · legado: manchetes da semana, modo desafio, recordes, ambições, Mundial de Clubes e galeria de presidentes.
   Manchetes: fatos da semana em G.jw (notic) + jogos da semana; jornalSemana() escolhe 3 e guarda em G.jorn.
   Desafio: S.desafio na candidatura, G.desaf = {k, div0, ok}; avaliado no fim da 3ª temporada do 1º mandato.
   Recordes: G.rec (venda, pub, gol, seq, sa, crias). Ambições: AMB, cumpridas em G.amb {k: ano}.
   Mundial: G.mund, para o campeão da Libertadores, nas semanas 39 (semifinal) e 40 (final), formato do jogo.
   Galeria de presidentes: chave própria HALL_KEY, fora do save. */

/* ---------- manchetes ---------- */
function notic(p,t,s){const G=S.g;if(!G)return;G.jw=G.jw||[];G.jw.push({p,t,s:s||''})}
const naC=c=>(/^Mundial/.test(c)?'no ':'na ')+c;
function manchJogo(p){const me=meu().n,adv=p.ext?p.ext.n:cl(p.adv).n,comp=p.comp||DIVS[p.div].n,d=p.nos-p.eles,sc=`${p.nos} x ${p.eles}`,s=p.st||p.rot||'';
  if(/campeão/i.test(p.st||'')&&p.r==='v'&&!/vice/i.test(p.st||''))return {p:10,t:`É CAMPEÃO! ${me} conquista ${/Mundial/.test(comp)?'o':'a'} ${comp}`,s};
  if(p.agg)return p.agg.pas?{p:8,t:`${me} elimina o ${adv} e segue vivo ${naC(comp)}`,s:`Agregado ${p.agg.nos} x ${p.agg.eles}`}:{p:8,t:`Fora: ${me} cai diante do ${adv} ${naC(comp)}`,s:`Agregado ${p.agg.nos} x ${p.agg.eles}`};
  if(p.cla)return p.r==='v'?{p:9,t:`O clássico é do ${me}: ${sc} no ${adv}`,s}:p.r==='d'?{p:9,t:`${adv} vence o clássico, e a torcida cobra a diretoria`,s:sc}:{p:7,t:`Clássico termina empatado: ${sc}`,s};
  if(d>=3)return {p:8,t:pick([`${me} atropela o ${adv}: ${sc}`,`Goleada: ${me} ${p.nos}, ${adv} ${p.eles}`]),s};
  if(d<=-3)return {p:8,t:pick([`Vexame: ${me} leva ${p.eles} do ${adv}`,`${adv} goleia o ${me}, e a crise bate à porta`]),s};
  if(p.r==='v')return {p:5,t:pick([`${me} vence o ${adv} por ${p.nos} a ${p.eles}`,`Vitória: ${me} bate o ${adv}`,`${me} supera o ${adv} (${sc})`]),s};
  if(p.r==='e')return {p:4,t:pick([`Empate em ${p.nos} a ${p.eles} com o ${adv}`,`${me} e ${adv} ficam no ${sc}`]),s};
  return {p:5,t:pick([`${me} perde para o ${adv} (${sc})`,`Derrota: ${adv} ${p.eles}, ${me} ${p.nos}`]),s}}
function jornalSemana(){const G=S.g,its=(G.jw||[]).slice();
  G.pop.filter(p=>p.k==='jogo'&&p.rod===G.sem).forEach(p=>its.push(manchJogo(p)));
  const s=situ(),me=meu().n;if(G.sem%4===0||s.pos===1&&G.sem>5)its.push({p:s.pos===1?4:2,t:`${me}: ${s.txt}`,s:DIVS[meu().div].n});
  if(G.cx<0)its.push({p:7,t:`Caixa no vermelho: o ${me} já paga juros de cheque especial`,s:'Finanças'});
  if(G.opo&&G.opo.f>=60)its.push({p:6,t:`Oposição de ${G.opo.n} fala em afastar o presidente`,s:'Conselho'});
  if(G.desaf&&G.desaf.ok==null&&G.sem%8===0)its.push({p:3,t:`Desafio "${dN(G.desaf)}": ${desafTxt()}`,s:'Bastidores'});
  const fill=[{p:1,t:dividaT()?`Dívida do clube está em ${mi(dividaT())}`:`${me} segue sem dívidas`,s:'Finanças'},{p:1,t:`${G.soc.toLocaleString('pt-BR')} sócios em dia`,s:'Arquibancada'},{p:1,t:`Diretoria avalia o elenco para a sequência da temporada`,s:'Bastidores'}];
  for(const f of fill){if(its.length>=3)break;its.push(f)}
  const vis=new Set();G.jorn={ano:G.ano,sem:G.sem,its:its.map((x,i)=>Object.assign({i},x)).sort((a,b)=>b.p-a.p||a.i-b.i).filter(x=>!vis.has(x.t)&&vis.add(x.t)).slice(0,3).map(x=>({t:x.t,s:x.s,p:x.p}))};G.jw=[]}
function vJornal(){const J=S.g.jorn;if(!J||!J.its.length)return '';const [a,...rs]=J.its;
  return `<div class="pn jornal" style="margin-bottom:14px"><h3>O Apito <span>jornal fictício · ${J.ano}, semana ${J.sem}</span></h3><div class="pb"><div class="mch1">${esc(a.t)}</div>${a.s?`<div class="xs mu">${esc(a.s)}</div>`:''}${rs.map(x=>`<div class="mch2">${esc(x.t)}${x.s?` <span class="xs mu">· ${esc(x.s)}</span>`:''}</div>`).join('')}</div></div>`}

/* ---------- modo desafio ---------- */
const DESAF={
  real:{n:'Caso real',d:'O clube começa com a dívida que tem de verdade, nos balanços de 2025, e com a receita perto da real. Só para clubes com número publicado.',divs:['A','B','C'],
    obj:'Ao fim da 3ª temporada: dívida abaixo da meta do caso (de 60% a 90% da herdada, conforme o tamanho do buraco) e o clube na mesma divisão ou acima.',
    aplica(G){const X=realOf(meu());if(!X||!G.real)return;msg('Diretoria financeira',`Caso real: o ${meu().n} deve ${mi(G.real.dv)}${G.real.rc?' e teve receita de '+mi(G.real.rc)+' em 2025':''}. ${realFonte(X)} A divisão entre credores, os juros e as parcelas são do jogo. A meta é chegar ao fim da 3ª temporada devendo menos de ${mi(G.real.dv*G.real.pct)}.`)},
    ok:G=>!!G.real&&dividaT()<G.real.dv*G.real.pct&&DORD.indexOf(meu().div)<=DORD.indexOf(G.desaf.div0),
    prog:G=>`dívida ${mi(dividaT())} de ${mi(G.real.dv)} herdados · meta: abaixo de ${mi(G.real.dv*G.real.pct)}, sem cair de divisão`},
  crise:{n:'Terra arrasada',d:'Dívida 2,5 vezes maior, caixa zerado, a folha de fevereiro ainda em aberto, Conselho e torcida desconfiados e crédito quase nulo.',
    obj:'Ao fim da 3ª temporada: dívida menor que a herdada e nenhuma folha atrasada nessa temporada.',
    aplica(G){G.divs.forEach(d=>{d.saldo=Math.round(d.saldo*2.5/1e4)*1e4;d.parc=Math.round(d.parc*2.5/1e3)*1e3});G.cx=0;G.ind.con=35;G.ind.tor=35;G.ind.cre=15;
      G.st.divIni=dividaT();G.divIni=dividaT();addPz('Folha de fevereiro (em aberto)',folhaM(),G.abs+1,'folha')},
    ok:G=>dividaT()<G.divIni&&!(G.st.atrF||0),prog:G=>`dívida ${mi(dividaT())} (herdada ${mi(G.divIni)})${G.st.atrF?` · ${G.st.atrF} folha(s) atrasada(s) nesta temporada`:''}`},
  escada:{n:'Escalada',d:'Só para clubes das Séries C e D: o clube que hoje ninguém olha.',divs:['C','D'],
    obj:'Subir pelo menos duas divisões em 3 temporadas.',
    ok:G=>DORD.indexOf(G.desaf.div0)-DORD.indexOf(meu().div)>=2,okV:G=>DORD.indexOf(G.desaf.div0)-DORD.indexOf(meu().div)+(acessoGar()?1:0)>=2,prog:G=>{const n=DORD.indexOf(G.desaf.div0)-DORD.indexOf(meu().div),g=acessoGar();return `${Math.max(0,n+(g?1:0))} de 2 acessos${g?' (um garantido nesta temporada)':''} · hoje na ${DIVS[meu().div].n}`}},
  semBanco:{n:'Sem banco',d:'Nenhum banco empresta para o clube no mandato: nem pela aba Finanças, nem nas pautas.',
    obj:'Ao fim da 3ª temporada: dívida total menor que a metade da herdada.',
    ok:G=>dividaT()<G.divIni/2,prog:G=>`dívida ${mi(dividaT())} · meta: abaixo de ${mi(G.divIni/2)}`}};
const semBanco=()=>!!(S&&S.g&&S.g.desaf&&S.g.desaf.k==='semBanco'&&S.g.desaf.ok==null);
function desafAplica(){const G=S.g,k=S.desafio;if(!k||!DESAF[k])return;G.desaf={k,div0:meu().div,ok:null};if(DESAF[k].aplica)DESAF[k].aplica(G);
  msg('Secretaria do Conselho',`Modo desafio: ${DESAF[k].n}. ${DESAF[k].obj}`)}
const desafTxt=()=>{const G=S.g,X=G.desaf;return X.k==='nv'?nvProg(X):DESAF[X.k].prog(G)};
function desafAvalia(res){const G=S.g,X=G.desaf;if(!X||X.ok!=null)return;
  if(X.k==='nv'){const ok=nvOk(X,res);if(!ok&&G.ano<X.ate)return;X.ok=ok}else{if(G.mand!==1||G.temp<3)return;X.ok=!!DESAF[X.k].ok(G)}
  X.ano=G.ano;res.desaf={n:dN(X),obj:dObj(X),ok:X.ok};(G.desafH=G.desafH||[]).push({n:dN(X),ok:X.ok,ano:G.ano});if(X.ok){conq('desafio');ef({con:8,tor:5})}}
/* desafios em sequência: depois de cumprir ou falhar, o presidente escolhe um novo, no espírito da Escalada.
   G.desaf = {k:'nv', n, obj, alvo (índice em DORD a alcançar), pos (posição máxima na Série A), semDiv, ano0, ate, ok} */
const dN=X=>X.n||DESAF[X.k].n,dObj=X=>X.obj||DESAF[X.k].obj;
function nvOk(X,res){const G=S.g,hs=G.hist.concat(res?[res]:[]).filter(r=>r.ano>=X.ano0);
  return (X.alvo==null||DORD.indexOf(meu().div)<=X.alvo)&&(!X.semDiv||dividaT()===0)&&(X.pos==null||hs.some(r=>r.div==='A'&&r.pos<=X.pos))}
function desafOpcoes(){const G=S.g,i=DORD.indexOf(meu().div),a0=G.sem<=10?G.ano:G.ano+1,dv=n=>DIVS[DORD[n]].n,o=[];
  const mk=(n,anos,f,txt)=>{const ate=a0+anos-1;o.push(Object.assign({k:'nv',n,ano0:a0,ate,obj:txt(ate)},f))};
  if(i>0)mk('Próximo degrau',2,{alvo:i-1},a=>`Chegar à ${dv(i-1)} até o fim de ${a}.`);
  if(i>1)mk('Rumo à elite',i*2,{alvo:0},a=>`Chegar à Série A até o fim de ${a}.`);
  if(i>0)mk('Subir no azul',3,{alvo:i-1,semDiv:1},a=>`Chegar à ${dv(i-1)} até o fim de ${a} e terminar o prazo sem dívida.`);
  if(i===0){mk('No topo',2,{alvo:0,pos:4},a=>`Terminar uma Série A entre os 4 primeiros até ${a}.`);mk('Taça na mão',3,{alvo:0,pos:1},a=>`Ser campeão da Série A até ${a}.`);
    mk('Elite no azul',2,{alvo:0,semDiv:1},a=>`Estar na Série A e sem dívida no fim de ${a}.`)}
  return o}
function desafNovo(i){const G=S.g,X=G.desaf;if(!X||X.ok==null)return;const o=desafOpcoes()[+i];if(!o)return;
  G.desaf=Object.assign({div0:meu().div,ok:null},o);msg('Secretaria do Conselho',`Novo desafio: ${o.n}. ${o.obj}`);notic(3,`Presidente do ${meu().n} assume novo desafio: ${o.n}`,'Bastidores');snd('ok')}
function nvProg(X){const G=S.g,i=DORD.indexOf(meu().div),g=acessoGar(),p=[`hoje na ${DIVS[meu().div].n}${g?' (acesso garantido nesta temporada)':''}`];
  if(X.semDiv)p.push('dívida '+mi(dividaT()));if(X.pos!=null){const b=G.hist.filter(r=>r.ano>=X.ano0&&r.div==='A').map(r=>r.pos);if(b.length)p.push('melhor posição: '+Math.min(...b)+'º')}
  p.push('prazo: fim de '+X.ate);return p.join(' · ')}
function nvBadge(X){const G=S.g,i=DORD.indexOf(meu().div)-(acessoGar()?1:0),falta=X.alvo==null?0:Math.max(0,i-X.alvo),resta=X.ate-G.ano+1;
  if(falta>resta)return ['em risco','er'];if(falta===0&&X.pos==null&&!X.semDiv)return ['no caminho','ok'];return ['em andamento','']}
function vDesaf(){const G=S.g,X=G.desaf;if(!X||X.fechado)return '';
  if(X.ok!=null){const os=desafOpcoes();return `<div class="pn" style="margin-bottom:14px"><h3>Desafio: ${esc(dN(X))} <span>${X.ok?'cumprido em '+X.ano:'não cumprido em '+X.ano}</span></h3><div class="li"><div class="t"><b>${esc(dObj(X))}</b><span>${X.ok?'Missão cumprida. Que tal o próximo degrau?':'Não deu desta vez. A escalada continua: escolha um novo desafio.'}</span></div>${bd(X.ok?'cumprido':'falhou',X.ok?'ok':'er')}</div>
    ${os.map((o,i)=>`<div class="li"><div class="t"><b>${esc(o.n)}</b><span>${esc(o.obj)}</span></div><button class="btn sm" data-a="desafN" data-v="${i}">Aceitar</button></div>`).join('')}
    <div class="li"><div class="t"><span>Cumprir um desafio vale Conselho +8 e torcida +5.</span></div><button class="btn sm sec" data-a="desafX">Sem novo desafio</button></div></div>`}
  if(X.k==='nv'){const [bt,bc]=nvBadge(X);return `<div class="pn" style="margin-bottom:14px"><h3>Desafio: ${esc(X.n)} <span>até o fim de ${X.ate}</span></h3><div class="li"><div class="t"><b>${esc(X.obj)}</b><span>${esc(nvProg(X))}</span></div>${bd(bt,bc)}</div></div>`}
  const D=DESAF[X.k];const okL=(D.okV||D.ok)(G);
  return `<div class="pn" style="margin-bottom:14px"><h3>Desafio: ${esc(D.n)} <span>até o fim da 3ª temporada</span></h3><div class="li"><div class="t"><b>${esc(D.obj)}</b><span>${esc(D.prog(G))}</span></div>${bd(okL?'no caminho':'em risco',okL?'ok':'er')}</div></div>`}

/* ---------- recordes ---------- */
const recG=()=>{const G=S.g;G.rec=G.rec||{crias:[],sa:0,seq:null,venda:null,pub:null,gol:null};return G.rec};
function recJogos(){const G=S.g,R0=recG();G.pop.filter(p=>p.k==='jogo'&&p.rod===G.sem).forEach(p=>{const adv=p.ext?p.ext.n:cl(p.adv).n,comp=p.comp||DIVS[p.div].n;
  if(p.casa&&p.pub&&(!R0.pub||p.pub>R0.pub.v))R0.pub={v:p.pub,ano:G.ano,adv};
  const d=p.nos-p.eles;if(d>0&&(!R0.gol||d>R0.gol.nos-R0.gol.eles||d===R0.gol.nos-R0.gol.eles&&p.nos>R0.gol.nos))R0.gol={nos:p.nos,eles:p.eles,adv,ano:G.ano,comp};
  R0.sa=p.r==='v'?(R0.sa||0)+1:0;if(R0.sa&&(!R0.seq||R0.sa>R0.seq.v))R0.seq={v:R0.sa,ano:G.ano}})}
function recVenda(p,v,cid){const G=S.g,R0=recG(),para=cid==null||!cl(cid)?'exterior':cl(cid).n;if(!R0.venda||v>R0.venda.v)R0.venda={v,n:p.n,ano:G.ano,para};
  if(p.cria)R0.crias.push({n:p.n,v,ano:G.ano,ovr:p.ovr,para});
  notic(v>=3e7?9:v>=5e6?7:5,`${meu().n} vende ${p.n} ao ${para} por ${mi(v)}`,p.cria?'Cria da base':'Mercado')}

/* ---------- ambições (metas de longo prazo, para quem já arrumou a casa) ---------- */
const alvoSoc=()=>Math.max(2e4,SOCB[(meu().por||2)-1]*3);/* porte original: a meta não sobe junto com a torcida */
const titA=G=>G.hist.filter(r=>r.div==='A'&&r.campeao);
const AMB=[
  {k:'tetra',n:'Tetracampeão brasileiro',d:'Ganhar a Série A quatro vezes.',ok:G=>titA(G).length>=4,pr:G=>`${titA(G).length} de 4`},
  {k:'bi',n:'Bicampeão seguido',d:'Ganhar a Série A em duas temporadas seguidas.',ok:G=>titA(G).some(r=>titA(G).some(x=>x.ano===r.ano+1))},
  {k:'invicto',n:'Campanha invicta',d:'Terminar uma Série A sem nenhuma derrota.',ok:G=>G.hist.some(r=>r.div==='A'&&r.inv),pr:G=>{const m=Math.min(...G.hist.filter(r=>r.div==='A'&&r.der!=null).map(r=>r.der));return isFinite(m)?`melhor campanha: ${m} derrota(s)`:''}},
  {k:'pontos',n:'Máquina de pontos',d:'Fazer 90 pontos ou mais numa Série A.',ok:G=>G.hist.some(r=>r.div==='A'&&r.pts>=90),pr:G=>{const m=Math.max(0,...G.hist.filter(r=>r.div==='A').map(r=>r.pts||0));return m?`recorde: ${m} pontos`:''}},
  {k:'triplice',n:'Tríplice coroa',d:'Série A, Copa do Brasil e Libertadores na mesma temporada.',ok:G=>G.hist.some(r=>r.div==='A'&&r.campeao&&r.copaCamp===G.clube&&r.contCamp==='lib')},
  {k:'lib3',n:'Tri da América',d:'Ganhar a Libertadores três vezes.',ok:G=>G.hist.filter(r=>r.contCamp==='lib').length>=3,pr:G=>`${G.hist.filter(r=>r.contCamp==='lib').length} de 3`},
  {k:'mundo',n:'Campeão do mundo',d:'Ganhar o Mundial de Clubes do jogo.',ok:G=>G.hist.some(r=>r.mund)},
  {k:'socios',n:'Mar de sócios',d:'Chegar ao triplo dos sócios de um clube do mesmo porte (mínimo de 20 mil).',ok:G=>G.soc>=alvoSoc(),pr:G=>`${G.soc.toLocaleString('pt-BR')} de ${alvoSoc().toLocaleString('pt-BR')}`},
  {k:'craque',n:'Venda do século',d:'Vender um jogador por R$ 150 milhões ou mais.',ok:G=>!!(G.rec&&G.rec.venda&&G.rec.venda.v>=1.5e8),pr:G=>G.rec&&G.rec.venda?`maior venda: ${mi(G.rec.venda.v)}`:''},
  {k:'fabrica',n:'Fábrica de craques',d:'Vender cinco crias da base.',ok:G=>!!(G.rec&&G.rec.crias.length>=5),pr:G=>`${G.rec?G.rec.crias.length:0} de 5`},
  {k:'joia85',n:'Joia lapidada',d:'Ter uma cria da base com força 85 ou mais.',ok:G=>G.ele.some(j=>j.cria&&j.ovr>=85)||!!(G.rec&&G.rec.crias.some(c=>c.ovr>=85)),pr:G=>{const m=Math.max(0,...G.ele.filter(j=>j.cria).map(j=>j.ovr));return m?`melhor cria hoje: força ${m}`:''}},
  {k:'decada',n:'Uma década no cargo',d:'Completar dez temporadas como presidente do clube.',ok:G=>G.hist.length>=10,pr:G=>`${G.hist.length} de 10`}];
function ambCheck(){const G=S.g;G.amb=G.amb||{};const novas=AMB.filter(a=>!G.amb[a.k]&&a.ok(G));
  novas.forEach(a=>{G.amb[a.k]=G.ano;G.pop.push({k:'info',t:'Ambição cumprida: '+a.n,txt:a.d+' Fica na galeria do clube.',e:ef({con:5,tor:5})});notic(9,`${meu().n} entra para a história: ${a.n.toLowerCase()}`,'Galeria')})}

/* ---------- Mundial de Clubes (formato do jogo: semifinal e final em campo neutro, adversários fictícios) ---------- */
const MUNDS=[['Al-Waha Club','Arábia Saudita','#0B6E4F','#FFFFFF'],['Pacífico FC','México','#1A237E','#FFC107'],['Atlas Sahara','Marrocos','#B71C1C','#1B5E20'],['Kaigan Marines','Japão','#0D47A1','#FFFFFF']];
const MUNDF=[['Real Castilla Norte','Espanha','#FFFFFF','#5E35B1'],['Rhein Union','Alemanha','#C62828','#FFFFFF'],['Olympique Riviera','França','#0277BD','#FFFFFF'],['Northgate United','Inglaterra','#B71C1C','#212121'],['Sporting Ducale','Itália','#1B1B1B','#2E7D32']];
const MUND_P=[2e7,6e7];
function mundNova(){const G=S.g;if(SEMT()<40)return;const a=pick(MUNDS),b=pick(MUNDF);
  G.mund={ano:G.ano,f:0,camp:null,adv:[{n:a[0],pais:a[1],c1:a[2],c2:a[3],f:RI(70,76)},{n:b[0],pais:b[1],c1:b[2],c2:b[3],f:RI(82,87)}]};
  msg('Secretaria de futebol',`Campeão da América, o ${meu().n} vai ao Mundial de Clubes: semifinal na semana 39 contra o ${a[0]} (${a[1]}) e, se passar, final na semana 40.`)}
function mundSitu(){const M=S.g.mund;if(!M)return '';return M.camp===1?'Campeão do Mundial de Clubes':M.camp===0?'Vice-campeão do Mundial de Clubes':M.out?'Eliminado na semifinal do Mundial':M.f===0?'Mundial: semifinal':'Mundial: final'}
/* linha do Mundial no painel: próximo jogo e resultados */
function mundLinha(){const G=S.g,M=G.mund;if(!M||M.ano!==G.ano)return '';const fim=M.camp!=null||M.out,o=fim?null:M.adv[M.f],w=fim?0:[39,40][M.f];
  const rs=(M.r||[]).map(x=>`${x.fase}: ${x.nos} x ${x.eles} ${esc(x.n)}${x.pen?(x.pas?' (venceu nos pênaltis)':' (perdeu nos pênaltis)'):''}`).join(' · ');
  return `<div class="pb sm" style="border-top:1px solid var(--ln2)">🌍 <b>Mundial de Clubes</b> · ${fim?esc(mundSitu()):''}${o?`${M.f===0?'semifinal':'final'}: ${w===G.sem?'nesta semana':'semana '+w} contra ${esc(o.n)} (${esc(o.pais)}, força ${o.f}), em campo neutro`:''}${rs?`<br><span class="xs mu">${rs}</span>`:''}</div>`}
function mundSemana(){const G=S.g,M=G.mund;if(!M||M.ano!==G.ano||M.camp!=null||M.out)return null;const w=[39,40][M.f];if(G.sem!==w)return null;
  const o=M.adv[M.f];let [nos,eles]=placarExt(false,o.f,true);const pen=nos===eles,pas=pen?chance(.5):nos>eles;
  const fase=M.f===0?'semifinal':'final',agg={nos,eles,pen,pas,unico:1};(M.r=M.r||[]).push({fase,n:o.n,pais:o.pais,nos,eles,pen,pas});
  if(pas){contPaga(MUND_P[M.f],`Mundial: prêmio da ${fase}`);if(M.f===1){M.camp=1;conq('mundial');ef({con:15,tor:15,ves:5})}else{M.f=1;ef({tor:3})}}
  else{if(M.f===1){M.camp=0;ef({tor:2})}else{M.out=1;ef({tor:-2})}}
  return {nos,eles,adv:o,casa:null,rot:`Mundial de Clubes · ${fase}`,st:mundSitu(),agg,comp:'Mundial de Clubes'}}

/* ---------- galeria de presidentes (fora do save da carreira) ---------- */
const HALL_KEY='diretoria_hall';
function hallLe(){try{return JSON.parse(store.get(HALL_KEY)||'[]')}catch(e){return []}}
function hallAdd(){const G=S.g;if(!G||G.hallOk)return;G.hallOk=1;const c=meu(),h=hallLe();
  h.unshift({nome:S.nome,pres:PRES(),clube:c.n,c1:c.c1,c2:c.c2,sg:c.sg,a0:G.hist.length?G.hist[0].ano:G.ano,a1:G.ano,temps:G.hist.length,tit:G.hist.filter(r=>r.campeao).length,
    ac:G.hist.filter(r=>r.subiu).length,div0:G.divIni,div1:dividaT(),amb:Object.keys(G.amb||{}).length,desaf:G.desaf?{n:dN(G.desaf),ok:!!G.desaf.ok}:null,mot:G.fimMot,d:Date.now()});
  store.set(HALL_KEY,JSON.stringify(h.slice(0,30)))}
function hallLista(h){return h.length?h.map(x=>`<div class="li"><div class="av">${escudo({n:x.clube,sg:x.sg,c1:x.c1,c2:x.c2},30)}</div><div class="t"><b>${esc(x.pres)} ${esc(x.nome)} · ${esc(x.clube)}</b><span>${x.a0}–${x.a1} · ${x.temps} temporada(s) · ${x.tit} título(s) · ${x.ac} acesso(s) · ${x.amb} ambição(ões) · dívida ${mi(x.div0)} → ${mi(x.div1)}${x.desaf?` · desafio ${esc(x.desaf.n)}: ${x.desaf.ok?'cumprido':'não cumprido'}`:''}</span></div></div>`).join(''):'<div class="empty">Nenhum mandato encerrado ainda.</div>'}
function vHall(){return `<div style="max-width:760px;margin:0 auto;padding:28px 16px 60px"><div class="ttl"><h1>Galeria de presidentes</h1><span class="sub">mandatos encerrados neste aparelho</span></div><div class="pn">${hallLista(hallLe())}</div><div style="height:12px"></div><button class="btn sec full" data-a="cover">Voltar</button></div>`}

/* ---------- galeria do clube (aba Clube) ---------- */
function trofeus(G){const t=[];G.hist.forEach(r=>{if(r.campeao)t.push({ano:r.ano,n:DIVS[r.div].n});if(r.copaCamp===G.clube)t.push({ano:r.ano,n:'Copa do Brasil'});if(r.contCamp)t.push({ano:r.ano,n:CONT[r.contCamp].n});if(r.mund)t.push({ano:r.ano,n:'Mundial de Clubes'})});return t}
function vGaleria(){const G=S.g,R0=recG(),T=trofeus(G),A=G.amb||{};
  const rec=[['Maior venda',R0.venda?`${mi(R0.venda.v)} · ${R0.venda.n} ao ${R0.venda.para} (${R0.venda.ano})`:'—'],['Maior público',R0.pub?`${R0.pub.v.toLocaleString('pt-BR')} pessoas contra o ${R0.pub.adv} (${R0.pub.ano})`:'—'],
    ['Maior goleada',R0.gol?`${R0.gol.nos} x ${R0.gol.eles} no ${R0.gol.adv}, ${R0.gol.comp} (${R0.gol.ano})`:'—'],['Mais vitórias seguidas',R0.seq?`${R0.seq.v} (${R0.seq.ano})`:'—'],
    ['Mais pontos numa temporada',(()=>{const r=G.hist.filter(x=>x.pts!=null).sort((a,b)=>b.pts-a.pts)[0];return r?`${r.pts} na ${DIVS[r.div].n} (${r.ano})`:'—'})()]];
  return `<div class="pn" style="margin-bottom:14px"><h3>Sala de troféus <span>${T.length} conquista(s) na sua gestão</span></h3><div class="pb">${T.length?`<div class="trof">${T.map(x=>`<div class="tr1"><span>🏆</span><b>${esc(x.n)}</b><span class="xs mu">${x.ano}</span></div>`).join('')}</div>`:'<span class="sm mu">Nenhuma taça ainda.</span>'}</div></div>
  <div class="grid2"><div class="pn"><h3>Recordes da gestão</h3><div class="pb">${rec.map(([k,v])=>`<div class="kv"><span>${k}</span><b style="text-align:right">${esc(v)}</b></div>`).join('')}</div></div>
  <div class="pn"><h3>Crias da base vendidas <span>${R0.crias.length}</span></h3><div class="pb">${R0.crias.length?R0.crias.slice().sort((a,b)=>b.v-a.v).slice(0,8).map(c=>`<div class="kv"><span>${esc(c.n)} <span class="xs mu">força ${c.ovr}, ${c.ano}</span></span><b>${mi(c.v)}</b></div>`).join(''):'<span class="sm mu">Nenhuma ainda.</span>'}</div></div></div><div style="height:14px"></div>
  <div class="pn" style="margin-bottom:14px"><h3>Ambições <span>${Object.keys(A).length} de ${AMB.length} neste clube${(S.carr||[]).length&&typeof ambCarreira==='function'?` · ${ambCarreira()} na carreira`:''}</span></h3><p class="xs mu" style="margin:0;padding:8px 14px 0">Cada clube tem as suas. Cada uma cumprida vale Conselho +5 e Torcida +5.</p>${AMB.map(a=>{const p=a.pr?a.pr(G):'',ou=typeof ambOutros==='function'?ambOutros(a.k):[];return `<div class="li"><div class="t"><b>${esc(a.n)}</b><span>${esc(a.d)}${p&&!A[a.k]?' · '+esc(p):''}</span>${ou.length?`<span class="xs" style="color:var(--ok)">🏆 Já cumprida: ${esc(ou.join(' · '))}</span>`:''}</div>${A[a.k]?bd('cumprida em '+A[a.k],'ok'):bd('em aberto','')}</div>`}).join('')}</div>`}
