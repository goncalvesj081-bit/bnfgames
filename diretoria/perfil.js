'use strict';
/* DIRETORIA · perfil do presidente e identidade de cada clube.
   Perfil (S.perf, fora do G: vale para a carreira inteira): orig (formação), temp (temperamento), lema, cor do avatar,
   nasc (ano de nascimento), fav (nome do clube do coração), oa/ta (ano da última troca de formação/temperamento).
   Identidade (idClube): calculada pelo nome do clube com hashS, sem sorteio e sem nada no save: cultura, organizada,
   imprensa local, jornalista, conselheiro decano e semana do aniversário. Nomes de pessoas, grupos e veículos são fictícios.
   Formação, temperamento e cultura multiplicam os efeitos das escolhas (coletiva, eventos e agenda) por pmul(). */

/* ---------- perfil do presidente ---------- */
const ORIG={
  emp:{n:'Empresário',d:'Fala a língua do mercado: Crédito sobe mais nas suas escolhas, e a camisa vale 8% mais para os patrocinadores.',m:{cre:[1.25,1]}},
  exj:{n:'Ex-jogador',d:'O vestiário te respeita: Vestiário sobe mais nas suas escolhas.',m:{ves:[1.25,1]}},
  adv:{n:'Advogado',d:'Conhece o estatuto de cor: Conselho sobe mais nas suas escolhas.',m:{con:[1.25,1]}},
  tor:{n:'Torcedor de arquibancada',d:'Veio da geral: Torcida sobe mais nas suas escolhas.',m:{tor:[1.25,1]}},
  eco:{n:'Economista',d:'Sabe fazer conta: a aplicação rende 10% a mais, e Crédito sobe um pouco mais.',m:{cre:[1.1,1]}},
  jor:{n:'Jornalista',d:'Sabe lidar com microfone: dar coletiva toda semana cansa menos a imprensa.',m:{}}};
const TEMPR={
  ser:{n:'Sereno',d:'Pensa antes de falar. Perdas no Conselho e no Vestiário doem menos; a arquibancada acha morno.',m:{con:[1,.8],ves:[1,.8],tor:[.9,1]}},
  exp:{n:'Explosivo',d:'Bate na mesa. A Torcida sobe mais; o Conselho cai mais.',m:{tor:[1.25,1],con:[1,1.25]}},
  dip:{n:'Diplomata',d:'Costura acordos. Conselho e Crédito sobem mais; a Torcida sobe menos.',m:{con:[1.15,1],cre:[1.15,1],tor:[.9,1]}},
  sho:{n:'Showman',d:'Vive para a câmera. A Torcida sobe mais; o Crédito cai mais.',m:{tor:[1.2,1],cre:[1,1.2]}}};
const LEMAS=['Clube grande paga em dia.','Primeiro a casa, depois a taça.','A camisa pesa: quem veste, honra.','Sem base, sem futuro.',
  'Transparência em tudo, até no placar.','Ganhar, ganhar e ganhar.','O torcedor é o dono do clube.','Um passo de cada vez.'];
const PCORES=['#1F6F5C','#2F5DA8','#8E3B46','#B5651D','#5B4B8A','#3A3A3A','#0E7C86','#A23E8C'];
const PF=()=>S.perf||{};
const pIdade=()=>{const p=PF();return p.nasc?(S.g?S.g.ano:2027)-p.nasc:null};
const pTrat=()=>S.sx==='f'?'a senhora':'o senhor';
const pFav=()=>{const f=PF().fav;return f&&S.g?S.g.clubs.find(c=>c.n===f):null};
function perfSet(v){const i=String(v).indexOf(':'),k=v.slice(0,i),x=v.slice(i+1),P=S.perf=S.perf||{},ano=S.g?S.g.ano:2027;
  if(k==='nome'){const n=x.trim().slice(0,40);if(n.length>=2){S.nome=n;toast('Nome atualizado.')}return}
  if(k==='sx'){S.sx=x==='f'?'f':'m';return}
  if(k==='idade'){const a=clamp((pIdade()||48)+(+x),28,85);P.nasc=ano-a;return}
  if(k==='orig'&&ORIG[x]){if(P.orig===x)return;if(P.orig&&P.oa===ano){toast('A formação só pode mudar uma vez por temporada.');return}if(P.orig)P.oa=ano;P.orig=x;return}
  if(k==='temp'&&TEMPR[x]){if(P.temp===x)return;if(P.temp&&P.ta===ano){toast('O temperamento só pode mudar uma vez por temporada.');return}if(P.temp)P.ta=ano;P.temp=x;return}
  if(k==='lema'){P.lema=+x;return}
  if(k==='cor'){P.cor=+x;return}
  if(k==='fav'){P.fav=x||null;return}}

/* multiplicadores: ganho e perda separados; só nas escolhas do presidente (PMUL ligado) */
let PMUL=0;
function pmul(o){if(!o||!S.g)return o;const P=PF(),I=idClube(meu()),ms=[P.orig&&ORIG[P.orig]&&ORIG[P.orig].m,P.temp&&TEMPR[P.temp]&&TEMPR[P.temp].m,CULT[I.cul].m],r=Object.assign({},o),fav=pFav();
  ['con','tor','ves','cre'].forEach(k=>{const v=o[k];if(!v)return;let f=1;ms.forEach(m=>{if(m&&m[k])f*=m[k][v>0?0:1]});if(k==='tor'&&v>0&&fav&&fav.id===S.g.clube)f*=1.1;
    const n=Math.round(v*f);r[k]=n===0?Math.sign(v):n});return r}
{const _ef=ef;ef=function(o){return _ef(PMUL&&o?pmul(o):o)}}
['entChoose','evChoose','acao'].forEach(n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){PMUL++;try{return f.apply(this,arguments)}finally{PMUL--}}});
{const _e=entrevista;entrevista=function(){_e();const p=S.g.pop[0];if(p&&p.k==='entrev'){if(PF().orig==='jor'&&p.f<1)p.f=Math.min(1,p.f+.25);
  const I=idClube(meu());p.qs.forEach(q=>{const h=hashS(S.g.abs+q.id);if(q.id==='jornal')q.rep=I.imp[1+h%2];else if(h%2===0)q.rep=I.imp[h%I.imp.length]})}}}
{const _a=aplMes;aplMes=function(){const G=S.g,A=G.apl,v0=A?A.v:0;_a();if(PF().orig==='eco'&&A&&A.um>0&&A.v>v0){const x=Math.round(A.um*.1);A.v+=x;A.ren+=x;A.um+=x;if(G.abs<A.car)A.rl=(A.rl||0)+x;G.st.rec+=x;G.st.mov.push([G.abs,x])}}}
{const _n=newGame;newGame=function(){_n();const st=UI.setup;S.perf={orig:st.orig||null,temp:st.temp||null,nasc:2027-48,cor:hashS(S.nome)%PCORES.length};save()}}

/* ---------- identidade do clube ---------- */
const CULT={
  massa:{n:'Clube de massa',d:'A arquibancada manda. Tudo o que você faz vira manchete, para o bem e para o mal: a Torcida sobe e cai mais.',m:{tor:[1.25,1.25]}},
  trad:{n:'Clube de tradição',d:'Conselho antigo, cheio de ex-presidentes, que desconfia de novidade: o Conselho sobe e cai mais.',m:{con:[1.2,1.2]}},
  form:{n:'Clube formador',d:'A base é o orgulho da casa, e o vestiário valoriza quem cuida dela: o Vestiário sobe mais.',m:{ves:[1.2,1]}},
  inter:{n:'Clube do interior',d:'Todo mundo se conhece. O prefeito é conselheiro e o patrocinador é o vizinho: Crédito e Conselho sobem mais.',m:{cre:[1.2,1],con:[1.1,1]}},
  emerg:{n:'Clube emergente',d:'Quer crescer rápido, e os conselheiros são empresários impacientes: o Crédito sobe mais, e o Conselho cai mais.',m:{cre:[1.1,1],con:[1,1.2]}}};
const ORGP=['Brigada','Falange','Muralha','Batalhão','Coluna','Guarda','Barricada','Trincheira'];
function corNome(hex){const n=parseInt(String(hex).slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;
  if(l>.85&&d<.2)return 'branco';if(l<.16)return 'preto';if(d<.12)return 'cinza';
  let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360;
  if(h<15||h>=340)return l<.3?'grena':'vermelho';if(h<40)return 'laranja';if(h<70)return 'amarelo';if(h<170)return 'verde';if(h<260)return 'azul';if(h<300)return 'roxo';return 'grena'}
const CORF={branco:'Branca',preto:'Negra',cinza:'Cinza',vermelho:'Vermelha',grena:'Grená',laranja:'Laranja',amarelo:'Amarela',verde:'Verde',azul:'Azul',roxo:'Roxa'};
function corAdj(c){const a=corNome(c.c1),b=corNome(c.c2),s=[a,b].sort().join('+');
  return {'branco+preto':'Alvinegra','branco+verde':'Alviverde','branco+vermelho':'Alvirrubra','branco+azul':'Alviazul','preto+vermelho':'Rubro-Negra','grena+preto':'Rubro-Negra','azul+vermelho':'Rubro-Anil','amarelo+verde':'Auriverde','amarelo+preto':'Aurinegra'}[s]||CORF[a==='branco'&&b!=='branco'?b:a]}
const ID_C={};
function idClube(c){if(ID_C[c.n])return ID_C[c.n];const h=hashS(c.n+'#id'),h2=hashS(c.n+'#p'),por=c.por||2,adj=corAdj(c);
  const cul=por>=4?['massa','massa','trad'][h%3]:por===3?['trad','form','emerg','massa'][h%4]:['inter','inter','form','emerg'][h%4];
  const fem=h2%3===0,jn=(fem?NOMESF[h2%NOMESF.length]:NOMES[h2%NOMES.length])+' '+SOBRE[(h2>>>7)%SOBRE.length];
  const dn=NOMES[(h>>>9)%NOMES.length]+' '+SOBRE[(h>>>3)%SOBRE.length]+' '+SOBRE[(h>>>13)%SOBRE.length];
  const cid=c.cid||'cidade';
  return ID_C[c.n]={cul,adj,org:ORGP[h%ORGP.length]+' '+adj,tadj:'a torcida '+adj.toLowerCase(),
    imp:[`Tribuna Esportiva de ${cid}`,`Rádio Bola de ${cid}`,`Canal ${c.sg} na Veia`],
    jn,jnF:fem,jest:['corneta','chapa','invest'][(h2>>>3)%3],dec:dn,decA:30+(h>>>5)%25,aniv:3+(h>>>11)%30}}
const JEST={corneta:'crítico de tudo: corneta qualquer resultado',chapa:'amigo da diretoria: elogia mais do que devia',invest:'investigativo: vive pedindo contratos'};

/* ---------- telas ---------- */
function vPerfil(){const P=PF(),G=S.g,ed=UI.perfEd,cor=PCORES[P.cor||0],O=ORIG[P.orig],T=TEMPR[P.temp],id=pIdade(),fav=pFav();
  const temps=(S.carr||[]).reduce((s,x)=>s+(x.temps||0),0)+G.hist.length,tacas=(S.carr||[]).reduce((s,x)=>s+(x.tit||[]).length,0)+G.hist.reduce((s,r)=>s+(r.campeao?1:0)+(r.copaCamp===G.clube?1:0)+(r.contCamp?1:0)+(r.mund?1:0),0);
  let h=`<div class="pn pf" style="margin-bottom:14px"><h3>Perfil d${S.sx==='f'?'a':'o'} ${esc(PRES().toLowerCase())} <span><button class="btn sm sec" data-a="pfEd">${ed?'Fechar':'Editar perfil'}</button></span></h3>
  <div class="pfh"><div class="pfav" style="background:${cor}">${esc(S.nome.split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase())}</div><div class="t"><b>${esc(S.nome)}</b>
  <span>${esc(PRES())}${id?` · ${id} anos`:''}${O?' · '+esc(O.n):''}${T?' · '+esc(T.n.toLowerCase()):''}</span>${P.lema!=null?`<span class="pflema">"${esc(LEMAS[P.lema])}"</span>`:''}${fav?`<span class="xs mu">Clube do coração: ${esc(fav.n)}${fav.id===G.clube?' (você preside o seu clube do coração: a Torcida sobe 10% mais)':''}</span>`:''}</div></div>
  <div class="pfst"><div><b>${(S.carr||[]).length+1}</b><span>clube${(S.carr||[]).length?'s':''}</span></div><div><b>${temps}</b><span>temporadas</span></div><div><b>${tacas}</b><span>taças</span></div><div><b>${presTot()}</b><span>prestígio</span></div><div><b>${conqCarreira()}/${CONQ.length}</b><span>conquistas</span></div></div>`;
  if(!O||!T)h+=`<div class="alert wa" style="margin:0 14px 12px">Defina a formação e o temperamento: eles mudam o efeito das suas escolhas na coletiva, nos eventos e na agenda.</div>`;
  if(ed){const seg=(k,L,cur)=>`<div class="seg wrapseg">${L.map(([v,n])=>`<button class="${cur===v?'on':''}" data-a="pf" data-v="${k}:${v}">${esc(n)}</button>`).join('')}</div>`;
    h+=`<div class="pfed"><label class="lbl">Nome</label><input class="input" data-pf="nome" maxlength="40" value="${esc(S.nome)}"><p class="xs mu" style="margin:4px 0 0">Muda ao sair do campo.</p>
    <label class="lbl">Tratamento</label>${seg('sx',[['m','Presidente'],['f','Presidenta']],S.sx==='f'?'f':'m')}
    <label class="lbl">Idade</label><div class="row"><button class="btn sm sec" data-a="pf" data-v="idade:-1">−</button><b style="min-width:70px;text-align:center">${id||48} anos</b><button class="btn sm sec" data-a="pf" data-v="idade:1">+</button></div>
    <label class="lbl">Formação <span class="xs mu">(muda uma vez por temporada)</span></label>${seg('orig',Object.keys(ORIG).map(k=>[k,ORIG[k].n]),P.orig)}<p class="xs mu" style="margin:4px 0 0">${O?esc(O.d):'Escolha uma.'}</p>
    <label class="lbl">Temperamento <span class="xs mu">(muda uma vez por temporada)</span></label>${seg('temp',Object.keys(TEMPR).map(k=>[k,TEMPR[k].n]),P.temp)}<p class="xs mu" style="margin:4px 0 0">${T?esc(T.d):'Escolha um.'}</p>
    <label class="lbl">Lema</label>${seg('lema',LEMAS.map((l,i)=>[i,l]),P.lema)}
    <label class="lbl">Cor do avatar</label><div class="row">${PCORES.map((c,i)=>`<button class="pfcor ${(P.cor||0)===i?'on':''}" style="background:${c}" data-a="pf" data-v="cor:${i}" aria-label="cor ${i+1}"></button>`).join('')}</div>
    <label class="lbl">Clube do coração</label><select class="input" data-pf="fav"><option value="">Nenhum</option>${G.clubs.slice().sort((a,b)=>a.n.localeCompare(b.n)).map(c=>`<option ${P.fav===c.n?'selected':''}>${esc(c.n)}</option>`).join('')}</select>
    <p class="xs mu" style="margin:4px 0 0">Vira assunto na imprensa, e o jogo contra ele ganha um evento próprio.</p></div>`}
  return h+'</div>'}
function vIdent(){const c=meu(),I=idClube(c),C=CULT[I.cul],R=rivaisDe(S.g.clube).map(i=>cl(i).n);
  return `<div class="pn" style="margin-bottom:14px"><h3>Identidade do clube <span>${esc(C.n)}</span></h3>
  <div class="li"><div class="t"><b>${esc(C.n)}</b><span>${esc(C.d)}</span></div></div>
  <div class="li"><div class="t"><b>Torcida organizada: ${esc(I.org)}</b><span>${esc(I.tadj.charAt(0).toUpperCase()+I.tadj.slice(1))}${R.length?` · rival: ${esc(R.join(', '))}`:''} · aniversário do clube na semana ${I.aniv}</span></div></div>
  <div class="li"><div class="av">${face(I.jn)}</div><div class="t"><b>${esc(I.jn)} · ${esc(I.imp[0])}</b><span>Jornalista que cobre o clube, ${esc(JEST[I.jest])}</span></div></div>
  <div class="li"><div class="av">${face(I.dec)}</div><div class="t"><b>${esc(I.dec)}</b><span>Conselheiro decano, há ${I.decA} anos no Conselho</span></div></div>
  <p class="xs mu" style="margin:0;padding:8px 14px">Pessoas, organizada e veículos são fictícios. A imprensa local: ${esc(I.imp.join(', '))}.</p></div>`}

/* chegada a um clube: quem é quem */
function boasVindas(){const c=meu(),I=idClube(c),C=CULT[I.cul],R=rivaisDe(S.g.clube).map(i=>cl(i).n);
  S.g.pop.push({k:'info',t:`Bem-vind${S.sx==='f'?'a':'o'} ao ${c.n}`,txt:`${C.n}: ${C.d} A organizada é a ${I.org}. ${I.jn}, da ${I.imp[0]}, vai cobrir cada passo seu, e ${I.dec}, há ${I.decA} anos no Conselho, já pediu uma reunião.${R.length?` O rival: ${R[0]}.`:''} Os detalhes ficam na aba Clube.`});S.g.idOk=1}
{const _c=convAceita;convAceita=function(){const a=S.g.clube;_c.apply(this,arguments);if(S.g.clube!==a)boasVindas()}}
{const _p=postLoad;postLoad=function(){_p();if(S&&S.g&&S.phase==='car'&&!S.g.idOk&&S.g.pop)boasVindas()}}

/* ---------- coletiva: perguntas da pessoa e do lugar ---------- */
const ICL=()=>idClube(meu()),porOrig=k=>()=>PF().orig===k,porCul=k=>()=>ICL().cul===k;
ENTREV.push(
  {id:'chegada',cond:G=>(S.carr||[]).length>0&&G.hist.length===0&&G.abs<=10,t:G=>`${pTrat().charAt(0).toUpperCase()+pTrat().slice(1)} deixou o ${S.carr[S.carr.length-1].n} para vir ao ${meu().n}. Por quê?`,o:G=>[
    {t:`Vim por um projeto. O que fiz lá, quero fazer aqui, do jeito do ${meu().n}.`,ef:{con:2,tor:2},r:'Discurso de quem respeita o clube novo. Pegou bem.'},
    {t:'Aqui o dinheiro é maior.',ef:{tor:-3,cre:1},r:'Sincero demais: a torcida quer quem chegue por amor à camisa.'},
    {t:'Lá já estava tudo ganho.',ef:{tor:2,con:-2},r:'A arquibancada gostou da ambição. Os conselheiros acharam arrogante.'}]},
  {id:'coracao',cond:G=>{const f=pFav();return !!f&&f.id!==G.clube},t:()=>`É verdade que ${pTrat()} torce para o ${pFav().n}?`,o:G=>[
    {t:`Hoje eu torço para o ${meu().n}. É esta torcida que eu represento.`,ef:{tor:2},r:'Resposta de presidente. A torcida aceitou.'},
    {t:'Torço, sim, desde criança. Não vou mentir.',ef:{tor:-3,con:1},r:'Honesto, mas a frase virou meme na rede do rival.'},
    {t:'Não comento.',ef:{tor:-1},r:'Quem não nega...'}]},
  {id:'coracao2',cond:G=>{const f=pFav();return !!f&&f.id===G.clube},t:()=>`${pTrat().charAt(0).toUpperCase()+pTrat().slice(1)} preside o clube do coração. Isso pesa mais?`,o:()=>[
    {t:'Pesa, e por isso cobro mais de mim do que de qualquer um.',ef:{tor:2,con:1},r:'A torcida se reconheceu na resposta.'},
    {t:'Eu choro em todo gol, não tem jeito.',ef:{tor:3,con:-1},r:'A arquibancada adorou. O Conselho prefere presidente de cabeça fria.'},
    {t:'É só trabalho.',ef:{tor:-2},r:'Frio demais para quem é da casa.'}]},
  {id:'p_exj',cond:porOrig('exj'),t:G=>`${pTrat().charAt(0).toUpperCase()+pTrat().slice(1)} foi jogador. Vai palpitar na escalação do ${G.tec.n}?`,o:()=>[
    {t:`Não. Fui jogador; hoje sou ${PRES().toLowerCase()}. Escalação é do técnico.`,ef:{ves:3,con:1},r:'O técnico agradeceu em particular. O vestiário entendeu o recado.'},
    {t:'Dou minha opinião, sim. Entendo do assunto.',ef:{ves:-3,tor:1},r:'O técnico leu e se sentiu vigiado.'},
    {t:'Só quando ele pedir.',ef:{ves:1},r:'Meio-termo. Ninguém se incomodou.'}]},
  {id:'p_emp',cond:porOrig('emp'),t:()=>`As suas empresas fazem negócio com o clube?`,o:()=>[
    {t:'Nenhuma. Está no relatório do Conselho Fiscal, aberto a quem quiser.',ef:{con:3,cre:1},r:'Pergunta morta com documento. O Conselho gostou.'},
    {t:'Fazem, mas com preço de mercado.',ef:{con:-3},r:'"Preço de mercado" virou a manchete do dia seguinte.'},
    {t:'Isso é assunto privado.',ef:{con:-2,tor:-1},r:'Soou como quem tem algo a esconder.'}]},
  {id:'p_adv',cond:G=>PF().orig==='adv'&&G.res[0]==='d',t:()=>`${pTrat().charAt(0).toUpperCase()+pTrat().slice(1)} é advogad${S.sx==='f'?'a':'o'}. Vai brigar no tribunal esportivo pelos pontos?`,o:()=>[
    {t:'Só se houver base. Campeonato não se ganha no tapetão.',ef:{con:2,tor:1},r:'Resposta sóbria. Ninguém esperava menos de quem conhece o assunto.'},
    {t:'Vou até a última instância.',ef:{tor:2,con:-2},r:'A torcida gostou. O jurídico do clube suspirou.'},
    {t:'Não perco tempo com isso.',ef:{tor:-1},r:'A torcida esperava mais briga.'}]},
  {id:'p_tor',cond:porOrig('tor'),t:()=>`${pTrat().charAt(0).toUpperCase()+pTrat().slice(1)} veio da arquibancada. Ainda vai ao setor da organizada?`,o:G=>[
    {t:'Vou ao estádio como sempre fui, mas hoje respondo por todos os torcedores.',ef:{tor:2,con:1},r:'Equilíbrio entre a origem e o cargo.'},
    {t:`Vou, é a minha gente. A ${ICL().org} sabe disso.`,ef:{tor:3,con:-2},r:'A organizada fez faixa. O Conselho torceu o nariz.'},
    {t:'Agora assisto do camarote.',ef:{tor:-3},r:'"Esqueceu de onde veio", disse a arquibancada.'}]},
  {id:'p_eco',cond:porOrig('eco'),t:()=>'Economista na presidência: o clube virou planilha?',o:()=>[
    {t:'Planilha em dia é o que deixa o clube sonhar com título.',ef:{con:2,cre:1},r:'Boa frase. Os bancos gostaram, a torcida entendeu.'},
    {t:'Virou, e vai continuar assim.',ef:{tor:-2,cre:1},r:'Frase fria para quem quer paixão.'},
    {t:'Futebol não se mede em número.',ef:{cre:-1,tor:1},r:'Estranho, vindo de economista.'}]},
  {id:'p_jor',cond:porOrig('jor'),t:()=>`${pTrat().charAt(0).toUpperCase()+pTrat().slice(1)} era jornalista. Vai passar notícia para os ex-colegas?`,o:()=>[
    {t:'Notícia do clube sai pelo canal oficial, igual para todo mundo.',ef:{con:2},r:'Os colegas reclamaram; o Conselho aprovou.'},
    {t:'Uma ou outra, só entre amigos.',ef:{con:-2,tor:1},r:'Agora todo vazamento vai ser culpa sua.'},
    {t:'Jornalista bom não precisa de mim.',ef:{},r:'Risadas na sala. Nada mudou.'}]},
  {id:'lema',cond:G=>PF().lema!=null&&(G.hist.length>0||G.sem>=15),t:()=>`O seu lema é "${LEMAS[PF().lema]}". Está cumprindo?`,o:()=>[
    {t:'Estou, e os números estão abertos para quem quiser conferir.',ef:{con:2,tor:1},r:'Lema com prestação de contas. Pegou bem.'},
    {t:'Vou cumprir até o fim do mandato.',ef:{tor:1},r:'Promessa vaga, mas ninguém reclamou.'},
    {t:'Lema é lema; a realidade é outra.',ef:{con:-2,tor:-1},r:'A frase vai aparecer no próximo panfleto da oposição.'}]},
  {id:'c_massa',cond:G=>ICL().cul==='massa'&&derrotas(G)>=1,t:()=>`A ${ICL().org} foi ao CT cobrar o elenco depois da derrota. O clube vai proibir?`,o:()=>[
    {t:'Cobrar é direito; ameaçar, não. Recebemos uma comissão, com segurança, e conversamos.',ef:{ves:2,tor:1,con:1},r:'Conversa dura, sem violência. O elenco se sentiu protegido.'},
    {t:'Deixem entrar: o torcedor é o dono do clube.',ef:{tor:3,ves:-4},r:'Um jogador foi empurrado no estacionamento. O vestiário não perdoou.'},
    {t:'Vamos proibir e chamar a polícia.',ef:{tor:-4,ves:2},r:'Os jogadores gostaram. A organizada declarou guerra à diretoria.'}]},
  {id:'c_massa2',cond:porCul('massa'),t:()=>'Tudo o que se fala aqui vira manchete nacional. Cansa?',o:G=>[
    {t:`Faz parte. O ${meu().n} fala com o país inteiro, e eu falo por ele.`,ef:{tor:2},r:'Postura de clube grande. A torcida gostou.'},
    {t:'Cansa. Vou falar menos.',ef:{tor:-1,con:1},r:'O Conselho agradeceu o silêncio. A torcida sentiu falta.'},
    {t:'A imprensa daqui exagera tudo.',ef:{tor:1,con:-1},r:'A imprensa daqui exagerou essa frase também.'}]},
  {id:'c_trad',cond:porCul('trad'),t:()=>{const I=ICL();return `${I.dec}, conselheiro há ${I.decA} anos, diz que o clube está perdendo a identidade. Concorda?`},o:()=>[
    {t:'Respeito a história. Por isso a escuto antes de mudar qualquer coisa.',ef:{con:3},r:'O decano mandou um bilhete de agradecimento.'},
    {t:'O clube precisa se modernizar, goste ou não.',ef:{con:-3,cre:1,tor:1},r:'Os mais jovens aplaudiram. A velha guarda anotou o nome.'},
    {t:'Ele está há tempo demais no Conselho.',ef:{con:-4,tor:1},r:'Metade do Conselho é amiga dele há décadas.'}]},
  {id:'c_trad2',cond:porCul('trad'),t:()=>'O memorial do clube está fechado há meses. Vai reabrir?',o:()=>[
    {t:'Vai. História não se guarda em caixa de papelão.',ef:{con:2,tor:1},r:'Os ex-presidentes gostaram de ver as próprias fotos de volta à parede.'},
    {t:'Se alguém pagar a reforma.',ef:{con:-1,cre:1},r:'Pragmático, mas soou como pouco caso.'},
    {t:'Não é prioridade.',ef:{con:-2},r:'Clube de tradição não ouve isso calado.'}]},
  {id:'c_form',cond:porCul('form'),t:()=>'Quantos garotos da base sobem para o profissional este ano?',o:()=>[
    {t:'Os que estiverem prontos, nem um a mais. Subir cedo demais queima o garoto.',ef:{ves:2,con:1},r:'A comissão da base agradeceu o critério.'},
    {t:'Pelo menos cinco, pode anotar.',ef:{tor:2,ves:-2},r:'Os titulares leram e ficaram inseguros.'},
    {t:'Não penso na base agora.',ef:{tor:-2,con:-1},r:'Num clube formador, essa frase pesa.'}]},
  {id:'c_inter',cond:porCul('inter'),t:()=>`O prefeito de ${meu().cid} prometeu ajudar o clube. O ${meu().n} depende da prefeitura?`,o:()=>[
    {t:'Parceria é bem-vinda, com contrato e transparência. Depender, não.',ef:{con:2,cre:1},r:'Resposta que serve a qualquer prefeito, de qualquer partido.'},
    {t:'Depende, e agradeço muito ao prefeito.',ef:{cre:-1,con:-1,tor:1},r:'A oposição na Câmara Municipal guardou a frase.'},
    {t:'Política fica fora do clube.',ef:{},r:'Ninguém acreditou, mas também ninguém reclamou.'}]},
  {id:'c_inter2',cond:porCul('inter'),t:()=>`Em ${meu().cid} todo mundo conhece o presidente. Como é ser cobrado na padaria?`,o:()=>[
    {t:'É bom: quem cobra é porque se importa. Eu escuto todo mundo.',ef:{tor:2},r:'No dia seguinte, o padeiro mandou um recado de apoio.'},
    {t:'Mando falar com a assessoria.',ef:{tor:-1,con:1},r:'Na cidade, a frase pegou mal.'},
    {t:'Agora compro pão em outra cidade.',ef:{tor:-2},r:'Piada que ninguém achou graça.'}]},
  {id:'c_emerg',cond:porCul('emerg'),t:()=>'O clube quer ficar grande rápido demais?',o:()=>[
    {t:'Queremos crescer com o pé no chão: estrutura primeiro, taça depois.',ef:{con:2,cre:1},r:'Os conselheiros impacientes resmungaram, mas os bancos gostaram.'},
    {t:'Rápido é pouco: quero tudo agora.',ef:{tor:2,con:-1,cre:-1},r:'Frase de impacto. Agora cada tropeço vai ser cobrado em dobro.'},
    {t:'Quem não arrisca não cresce.',ef:{tor:1,cre:-1},r:'O mercado ouviu e subiu os preços.'}]},
  {id:'jornal',cond:()=>true,t:G=>{const I=ICL(),nv=!G.hist.length;return `${I.jn}, da ${I.imp[0]}, escreveu que ${pTrat()} ${nv?{corneta:'chegou "de paraquedas, sem conhecer o clube"',chapa:'é "a melhor contratação do clube no ano"',invest:'chegou "sem mostrar um plano de gestão"'}[I.jest]:{corneta:'é "um presidente de vitrine"',chapa:'é "o melhor presidente da história do clube"',invest:'é "quem esconde contratos"'}[I.jest]}. Quer responder?`},o:G=>{const j=ICL().jest,nv=!G.hist.length;
    return j==='corneta'?[{t:nv?'Cheguei agora, e por isso o convite: venha conhecer o CT e o plano de trabalho.':'Crítica faz parte. Fica o convite para conhecer o CT e ver o trabalho.',ef:{con:1,tor:1},r:'Ele foi ao CT. A coluna seguinte foi um pouco menos azeda.'},{t:'Ele nunca entendeu nada de futebol.',ef:{tor:1,con:-2},r:'A coluna seguinte foi inteira sobre você.'},{t:'Vou cortar a credencial dele.',ef:{tor:-2,con:-2},r:'Os outros jornalistas se uniram a ele.'}]
    :j==='chapa'?[{t:nv?'Agradeço, mas ainda não fiz nada. Me cobrem daqui a um ano.':'Agradeço, mas quem joga é o time. Elogio demais também atrapalha.',ef:{con:2},r:nv?'Humildade de quem acabou de chegar. Os conselheiros notaram.':'Humildade em público. Os conselheiros notaram.'},{t:nv?'Ele tem bom olho.':'Agradeço muito, ele tem razão!',ef:{tor:1,con:-1},r:'A oposição chamou o jornal de "diário oficial da diretoria".'},{t:'Ele está certo, e ainda foi modesto.',ef:{tor:-1,con:-2},r:'Ninguém gosta de presidente que se acha.'}]
    :[{t:nv?'O plano de gestão vai ao Conselho e ao portal de transparência ainda este mês.':'Os contratos estão no portal de transparência do clube. Pode consultar.',ef:{con:2,cre:2},r:nv?'O plano saiu no prazo. A reportagem seguinte foi sobre outro clube.':'Ele consultou. A reportagem seguinte foi sobre outro clube.'},{t:'Vou processar.',ef:{con:-2,tor:1},r:'O processo virou reportagem também.'},{t:'Sem comentários.',ef:{con:-2,cre:-1},r:'"Sem comentários" virou o título da matéria.'}]}},
  {id:'aniv',cond:G=>{const a=ICL().aniv;return G.sem===a||G.sem===a+1},t:()=>`O ${meu().n} faz aniversário esta semana. Vai ter festa?`,o:()=>[
    {t:'Vai: portões abertos e homenagem a quem fez a história do clube.',ef:{tor:3,con:1},r:'Ex-jogadores no gramado, arquibancada cheia, e foto para o memorial.'},
    {t:'Festa é com vitória.',ef:{tor:-1,ves:1},r:'O elenco entendeu o recado. A torcida queria festa.'},
    {t:'Não tem verba para isso.',ef:{tor:-2},r:'Aniversário sem bolo. A torcida não esqueceu.'}]},
  {id:'protesto',cond:G=>G.ind.tor<45,t:()=>`A ${ICL().org} promete protesto no próximo jogo. O que diz?`,o:()=>[
    {t:'Protesto pacífico é direito. Recebo uma comissão esta semana.',ef:{tor:2,con:1},r:'A faixa foi menor do que o prometido.'},
    {t:'Vamos reforçar a segurança.',ef:{con:1,tor:-1},r:'O protesto aconteceu, cercado de policiais.'},
    {t:'Quem protesta não é torcedor.',ef:{tor:-4},r:'O protesto dobrou de tamanho.'}]},
  {id:'lider',cond:G=>G.sem>=8&&situ().pos===1,t:()=>`O ${meu().n} é líder. A pressão aumenta?`,o:G=>[
    {t:`Liderança na semana ${G.sem} não dá taça. O trabalho continua igual.`,ef:{con:2,ves:1},r:'Pé no chão. O elenco gostou de não carregar promessa.'},
    {t:'Agora ninguém nos segura.',ef:{tor:3,con:-1,ves:-1},r:'Frase de capa. E de cobrança, se a liderança cair.'},
    {t:'Pressão é para quem está embaixo.',ef:{tor:1},r:'A torcida riu. Os rivais anotaram.'}]},
  {id:'z4',cond:G=>['A','B'].includes(meu().div)&&G.sem>=6&&situ().pos>=17,t:()=>'O time está na zona de rebaixamento. Qual é o plano?',o:()=>[
    {t:'Plano com o técnico: metas por rodada, e reforço só onde ele pedir.',ef:{con:2,ves:1},r:'Plano com começo, meio e fim. O Conselho respirou.'},
    {t:'Vamos trocar tudo.',ef:{tor:2,ves:-4},r:'O elenco inteiro se sentiu demitido.'},
    {t:'Ainda tem muito campeonato.',ef:{tor:-2},r:'A torcida já ouviu essa frase de outros presidentes.'}]},
  {id:'var',cond:G=>G.res[0]==='e'||G.res[0]==='d',t:()=>'O árbitro de vídeo anulou um gol nosso. O clube vai reclamar?',o:()=>[
    {t:'Vamos pedir o áudio da cabine pelos canais oficiais.',ef:{con:2},r:'Pedido formal. A federação respondeu em dois dias.'},
    {t:'Vou falar o que penso: foi roubo.',ef:{tor:3,con:-2},run:G=>{const m=Math.max(5000,Math.round(recM()*.015/1000)*1000);G.cx-=m;G.st.desp+=m;G.st.mov.push([G.abs,-m]);return 'multa de '+mi(m)},r:'A torcida vibrou. A multa chegou na sexta.'},
    {t:'Não vi o lance.',ef:{tor:-1},r:'Ninguém acreditou.'}]},
  {id:'apostas',cond:G=>G.abs%5===hashS(meu().n)%5,t:()=>'Uma casa de apostas quer patrocinar as categorias de base. O clube aceita?',o:()=>[
    {t:'Na base, não. Patrocínio de apostas em time de menores, o clube não aceita.',ef:{con:2,tor:1},r:'Postura elogiada até pela imprensa de fora.'},
    {t:'Vamos estudar a proposta.',ef:{},r:'Resposta neutra. O assunto voltou na semana seguinte.'},
    {t:'Aceita: dinheiro é dinheiro.',ef:{cre:1,con:-3,tor:-1},r:'Pais de atletas da base foram à sede reclamar.'}]},
  {id:'feminino',cond:G=>G.abs%4===hashS(meu().n+'f')%4,t:()=>'O clube vai investir no futebol feminino?',o:()=>[
    {t:'Vai, com orçamento próprio e metas, não só para cumprir tabela.',ef:{con:2,tor:2},r:'As atletas comemoraram nas redes.'},
    {t:'Quando sobrar dinheiro.',ef:{tor:-2,con:-1},r:'"Nunca sobra", respondeu a capitã.'},
    {t:'Não é prioridade.',ef:{tor:-3},r:'A frase rodou o país.'}]},
  {id:'calend',cond:G=>!!copaProx()||!!(G.cont&&!G.cont.out&&G.cont.camp==null),t:()=>'Jogo a cada três dias. O clube vai reclamar do calendário?',o:()=>[
    {t:'Vamos levar uma proposta junto com os outros clubes. Sozinho, ninguém muda o calendário.',ef:{con:2,ves:1},r:'Três clubes assinaram junto. A federação marcou reunião.'},
    {t:'Calendário é igual para todos.',ef:{ves:-1},r:'O preparador físico discordou, em silêncio.'},
    {t:'Vou ameaçar não entrar em campo.',ef:{tor:1,con:-4},r:'Ameaça que ninguém levou a sério, menos o Conselho.'}]});

/* ---------- eventos da semana com a cara do clube e do presidente ---------- */
EVT.push(
  {id:'id_mascote',t:'O mascote',txt:()=>`A fantasia do mascote do ${meu().n} está rasgada. O marketing quer um mascote novo, mais moderno; a torcida antiga quer o velho reformado.`,o:[
    {t:'Reformar o mascote de sempre',ef:{tor:2,con:1},run:G=>{const v=custoP(.002);G.cx-=v;G.st.desp+=v;return {e:'−'+mi(v)}},r:'O mascote voltou ao gramado e foi ovacionado.'},
    {t:'Lançar um mascote novo',ef:{tor:-2,cre:1},r:'As crianças gostaram. Os adultos, não.'},
    {t:'Deixar como está',ef:{tor:-1},r:'O mascote entrou em campo remendado com fita.'}]},
  {id:'id_camisa',t:'A terceira camisa',txt:()=>`A fornecedora quer uma terceira camisa numa cor que não tem nada a ver com o ${meu().n}. Diz que vende mais.`,o:[
    {t:'Fazer uma votação com a torcida entre três modelos nas cores do clube',ef:{tor:3,con:1},r:'Mais de 40 mil votos. A vencedora esgotou.'},
    {t:'Aceitar a cor nova',ef:{tor:-2,con:-1},run:G=>{const v=custoP(.006);G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);return {e:'+'+mi(v)}},r:'Vendeu, mas a arquibancada chamou de "camisa do rival".'},
    {t:'Recusar: o clube só joga com as suas cores',ef:{con:1},r:'A fornecedora engoliu. A tradição agradece.'}]},
  {id:'id_decano',cond:()=>ICL().cul==='trad',t:()=>`Pedido de ${ICL().dec}`,txt:()=>{const I=ICL();return `${I.dec}, há ${I.decA} anos no Conselho, quer dar à arquibancada principal o nome de um ex-presidente, amigo dele.`},o:[
    {t:'Propor o nome de um ídolo dos gramados, em votação do Conselho',ef:{con:2,tor:2},r:'O ídolo ganhou a votação. O decano aplaudiu de pé, meio contrariado.'},
    {t:'Aceitar o pedido',ef:{con:4,tor:-2},r:'O decano agora vota com você. A torcida nem sabia quem era o homenageado.'},
    {t:'Recusar',ef:{con:-3},r:'O decano saiu da sala sem se despedir.'}]},
  {id:'id_prefeito',cond:()=>ICL().cul==='inter',t:'O prefeito e o palanque',txt:()=>`O prefeito de ${meu().cid} oferece reformar a iluminação do estádio. Em troca, quer você no palanque dele na próxima eleição.`,o:[
    {t:'Recusar o palanque e propor um convênio formal, aprovado pelo Conselho',ef:{con:2,cre:1},r:'O convênio saiu, mais lento e mais limpo.'},
    {t:'Aceitar',ef:{con:-3,tor:-1},run:G=>{const v=custoP(.02);G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);return {e:'+'+mi(v)+' em obras pagas pela prefeitura'}},r:'Luz nova no estádio. E a foto no palanque correu a cidade.'},
    {t:'Recusar tudo',ef:{con:-1},r:'O prefeito não fala mais com você.'}]},
  {id:'id_peneira',cond:G=>ICL().cul==='form'&&G.ele.length<36,t:'A peneira gigante',txt:'A base quer fazer uma peneira aberta: três mil garotos num fim de semana. Precisa de estrutura e de gente.',o:[
    {t:'Fazer, com a comissão da base escolhendo',run:G=>{const v=custoP(.003);G.cx-=v;G.st.desp+=v;if(chance(.55)){const j=mkJog(nivelDiv()-8+(G.baseLvl||0)*2+R(-2,3),RI(15,17),pick(['MEI','ATA','LAT','ZAG','VOL']),true);G.ele.push(j);return {txt:`Entre três mil, um: ${j.n}, ${j.ida} anos, ${j.pos}. Já está na base.`,e:'−'+mi(v)+' · '+ef({ves:1,tor:1})}}return {txt:'Muito garoto bom, nenhum pronto para o clube.',e:'−'+mi(v)}},r:''},
    {t:'Agora não',ef:{ves:-1},r:'A comissão da base ficou decepcionada.'}]},
  {id:'id_aero',cond:G=>ICL().cul==='massa'&&derrotas(G)>=2,t:'O saguão do aeroporto',txt:()=>`Depois de duas derrotas, a ${ICL().org} marcou de esperar o elenco no aeroporto.`,o:[
    {t:'Trocar o voo e receber uma comissão da organizada no CT',ef:{ves:2,con:1,tor:-1},r:'Sem confusão. A conversa no CT foi dura, mas civilizada.'},
    {t:'Deixar o elenco passar pelo saguão',ef:{tor:2,ves:-4},r:'Empurrões e um celular quebrado. O vestiário ficou abalado.'},
    {t:'Pedir escolta policial',ef:{tor:-2,ves:1},r:'Passaram protegidos. A organizada prometeu revanche.'}]},
  {id:'id_medalhao',cond:G=>ICL().cul==='emerg'&&G.cx>0,t:'O medalhão do conselheiro',txt:'Um conselheiro empresário quer pagar do próprio bolso um atacante de 34 anos, "para dar peso ao elenco".',o:[
    {t:'Recusar: contratação passa pelo diretor de futebol',ef:{con:1,ves:1},r:'O conselheiro achou burocracia. O diretor agradeceu o respaldo.'},
    {t:'Aceitar o presente',run:G=>{const j=mkJog(nivelDiv()+4,34,'ATA');j.sal=Math.round(j.sal*.2/1000)*1000;j.fim=G.ano;G.ele.push(j);return {txt:`${j.n} chegou, com força ${j.ovr}. O conselheiro paga quase todo o salário até dezembro.`,e:ef({tor:3,ves:-2,con:1})}},r:''},
    {t:'Aceitar só com contrato de produtividade',ef:{tor:1,cre:1},r:'O conselheiro desistiu. Ninguém perdeu nada.'}]},
  {id:'id_hino',cond:()=>['trad','massa'].includes(ICL().cul),t:'O hino em outro ritmo',txt:'Um cantor famoso quer regravar o hino do clube em outro ritmo, para as redes sociais.',o:[
    {t:'Lançar como versão especial, sem mexer no hino oficial',ef:{tor:2,con:1},r:'Milhões de visualizações, e o hino oficial intacto.'},
    {t:'Adotar a versão nova como oficial',ef:{tor:-2,con:-4},r:'Os conselheiros mais antigos ameaçaram ir à Justiça.'},
    {t:'Recusar',ef:{con:1,tor:-1},r:'O cantor gravou o hino de outro clube.'}]},
  {id:'id_fav',cond:G=>{const f=pFav(),p=prox();return !!f&&f.id!==G.clube&&!!p&&p.adv===f.id},t:'O seu clube do coração',txt:()=>`Nesta semana, o ${meu().n} enfrenta o ${pFav().n}, o clube da sua infância. Um site publicou uma foto antiga sua com a camisa deles.`,o:[
    {t:'Ir ao jogo com a camisa do clube e cantar o hino',ef:{tor:3,con:-1},r:'A foto nova apagou a antiga.'},
    {t:'Dizer que hoje só existe um clube na sua vida',ef:{tor:2},r:'Bem recebido. Mas o site guardou a foto.'},
    {t:'Assumir a foto e pedir respeito',ef:{tor:-2,con:1},r:'Honesto. A arquibancada ficou desconfiada.'}]},
  {id:'id_influ',t:'O influenciador',txt:'Um influenciador com 8 milhões de seguidores quer gravar um vídeo dentro do vestiário antes do jogo.',o:[
    {t:'Liberar no CT, durante a semana, longe do vestiário',ef:{ves:1,tor:1},r:'Vídeo bom, concentração mantida.'},
    {t:'Liberar o vestiário',ef:{tor:3,ves:-3},r:'O vídeo bombou. O capitão reclamou com a comissão.'},
    {t:'Recusar',ef:{ves:1,tor:-1},r:'Ele foi gravar no rival.'}]},
  {id:'id_exj',cond:()=>PF().orig==='exj',t:'O jogo festivo',txt:'Seus ex-companheiros de time chamam você para um jogo festivo no fim de semana.',o:[
    {t:'Ir, e levar garotos da base para jogar junto',ef:{tor:2,ves:1},r:'Foto com os veteranos e os garotos. Rodou o país.'},
    {t:'Jogar os 90 minutos',ef:{tor:2,con:-1},r:'Você mancou na coletiva de segunda. O Conselho achou pouco presidencial.'},
    {t:'Recusar: agora é outra vida',ef:{tor:-1},r:'Os ex-companheiros entenderam. Mais ou menos.'}]},
  {id:'id_emp',cond:()=>PF().orig==='emp',t:'A lanchonete do estádio',txt:'Uma empresa de um sócio seu ganhou o contrato da lanchonete do estádio. A oposição descobriu.',o:[
    {t:'Cancelar e abrir concorrência pública',ef:{con:3},r:'A oposição perdeu o assunto.'},
    {t:'Manter: o preço era o menor',ef:{con:-4},r:'Pode até ser. Mas ninguém acreditou.'},
    {t:'Pedir que o sócio saia da empresa',ef:{con:-1},r:'Meia solução para meio escândalo.'}]});

/* ---------- agenda com a cara do clube ---------- */
AGP.push(
  {k:'decano',t:()=>`Café com ${ICL().dec}`,d:()=>`O conselheiro decano, há ${ICL().decA} anos no Conselho, conta como o clube funciona de verdade.`,h:1,uma:1,cond:()=>true,
    run:G=>{const I=ICL();return {txt:`Duas horas de histórias. ${I.dec} saiu dizendo que você "escuta, ao contrário dos outros".`,e:ef({con:I.cul==='trad'?4:2})}}},
  {k:'jornalista',t:()=>`Almoço com ${ICL().jn}`,d:()=>`${ICL().jnF?'A jornalista':'O jornalista'} da ${ICL().imp[0]} que cobre o clube.`,h:2,uma:1,cond:()=>true,
    run:G=>{const I=ICL();if(I.jest==='corneta')return chance(.5)?{txt:'A coluna seguinte foi quase simpática. Quase.',e:ef({tor:1,con:1})}:{txt:'Ele comeu, agradeceu e escreveu que o almoço era "tentativa de comprar a imprensa".',e:ef({con:-1})};
      if(I.jest==='invest')return dividaT()===0||G.ind.cre>=60?{txt:'Você mostrou os contratos. A reportagem seguinte elogiou a gestão.',e:ef({cre:2,con:1})}:{txt:'Saiu com mais perguntas do que entrou.',e:ef({cre:-1})};
      return {txt:'Almoço tranquilo. No dia seguinte, uma página inteira de elogios.',e:ef({con:1,tor:1})}}},
  {k:'memorial',t:'Visitar o memorial do clube',d:'Uma tarde entre taças antigas e fotos de quem veio antes.',h:1,uma:1,cond:()=>true,
    run:G=>({txt:`Você posou ao lado da primeira taça do ${meu().n}. A foto rodou entre os conselheiros.`,e:ef({con:ICL().cul==='trad'?3:1,tor:1})})},
  {k:'peneira',t:'Peneira na periferia',d:'Três horas num campo de várzea com a comissão da base.',h:3,custo:()=>custoP(.003),cond:G=>ICL().cul==='form'&&G.ele.length<36,
    run:G=>{if(chance(.45)){const j=mkJog(nivelDiv()-9+(G.baseLvl||0)*2+R(-2,4),RI(15,17),pick(['MEI','ATA','LAT','ZAG','VOL','GOL']),true);G.ele.push(j);return {txt:`Achado: ${j.n}, ${j.ida} anos, ${j.pos}. Já assinou com a base.`,e:ef({ves:1,tor:1})}}return {txt:'Muito talento, nenhum pronto. A comissão volta no mês que vem.',e:''}}},
  {k:'prefeitura',t:()=>`Audiência na prefeitura de ${meu().cid}`,d:'Pedir apoio para as obras do entorno do estádio.',h:2,uma:1,cond:()=>ICL().cul==='inter',
    run:G=>{if(chance(.5)){const v=custoP(.015);G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);return {txt:'Convênio assinado: a prefeitura paga o asfalto e a iluminação do entorno.',e:'+'+mi(v)+' · '+ef({con:1})}}return {txt:'O prefeito prometeu estudar. Na prefeitura, estudar demora.',e:''}}},
  {k:'live',t:'Live nas redes do clube',d:'Uma hora respondendo a torcida, ao vivo, sem roteiro.',h:1,cond:G=>ICL().cul==='massa'||G.ind.tor<60,
    run:G=>chance(.2)?{txt:'Uma piada sua sobre o rival foi cortada e viralizou do pior jeito.',e:ef({tor:-2,con:-1})}:{txt:'Milhares ao vivo. As perguntas mais duras você respondeu com número.',e:ef({tor:2})}},
  {k:'empresarios',t:()=>`Jantar com empresários de ${meu().cid}`,d:'Vender placas no estádio e cotas pontuais de patrocínio.',h:2,uma:1,cond:()=>true,
    run:G=>{const v=custoP(ICL().cul==='inter'?.02:.012);G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);return {txt:'Três empresas compraram placas e uma cota de jogo.',e:'+'+mi(v)+' · '+ef({cre:1})}}},
  {k:'rachao',t:'Jogar o rachão com o elenco',d:'Uma hora de bola com os jogadores, no fim do treino.',h:1,cond:()=>PF().orig==='exj',
    run:G=>({txt:'Você ainda tem a canhota. O elenco riu, e riu junto com você.',e:ef({ves:2})})});

/* ---------- conquistas por clube ----------
   G.conq vale para o clube atual. Ao trocar de clube, as dele vão para S.conqH[nome do clube] = {id: ano}.
   A carreira é a união de todas. 'manual' é do presidente: vale em todo clube depois de lido.
   Saves anteriores à 1.23.1 não guardaram as do clube antigo: conqRecon refaz pelo que S.carr ainda tem (taças e legado). */
const CQ_PRES=['manual'];
function conqArq(){const G=S.g;if(!G)return;const n=meu().n,H=S.conqH=S.conqH||{},o=H[n]=H[n]||{};Object.keys(G.conq||{}).forEach(k=>{if(o[k]==null)o[k]=G.ano})}
function conqRecon(x){const D=x.ad||{},t=x.tit||[],has=re=>t.some(s=>re.test(s)),r={},a=x.a1;
  if(has(/^Série A /))r.titulo=a;if(has(/^Série [BC] /))r.campeao=a;if(has(/^Copa do Brasil /))r.copa=a;if(has(/^Libertadores /))r.liberta=a;if(has(/^Sul-Americana /))r.sula=a;if(has(/^Mundial/))r.mundial=a;
  const d0=D.d0,d1=D.d1||(S.g.clubs[x.id]||{}).div;if(has(/^Série [BCD] /)||(d0&&d1&&DORD.indexOf(d1)<DORD.indexOf(d0)))r.acesso=a;if(d1==='A'&&d0&&d0!=='A')r.elite=a;
  if((x.temps||0)>3)r.reeleito=a;if(D.dv0>0&&!D.dv){r.quitou=a;r.metade=a}if(D.ar)r.arena=a;return r}
function conqCarr(){const H=S.conqH=S.conqH||{};(S.carr||[]).forEach(x=>{if(!H[x.n]){if(typeof adeusFix==='function')adeusFix(x);H[x.n]=conqRecon(x);H[x.n]._r=1}})}
function conqPres(){const G=S.g;if(!G)return;if(Object.keys(S.man||{}).length>=MTOT&&!G.conq.manual)G.conq.manual=G.abs}
/* clube -> conquistas, na ordem da carreira, com o clube atual por último */
function conqMapa(){conqCarr();const H=S.conqH||{},L=[];(S.carr||[]).forEach(x=>{if(H[x.n]&&!L.some(l=>l.n===x.n))L.push({n:x.n,c:H[x.n]})});
  const cur=meu().n,i=L.findIndex(l=>l.n===cur),o=Object.assign({},i>=0?L[i].c:{});Object.keys(S.g.conq||{}).forEach(k=>o[k]=o[k]||S.g.ano);if(i>=0)L.splice(i,1);L.push({n:cur,c:o,at:1});return L}
const conqCarreira=()=>{const s=new Set();conqMapa().forEach(l=>Object.keys(l.c).forEach(k=>{if(k!=='_r')s.add(k)}));return s.size};
function vConq(){const L=conqMapa(),sel=UI.cqE&&L.some(l=>l.n===UI.cqE)?UI.cqE:'car',cur=L.find(l=>l.n===sel),manOk=Object.keys(S.man||{}).length>=MTOT,tem=id=>CQ_PRES.includes(id)?(manOk?[sel==='car'?'todos os clubes':sel]:[]):sel==='car'?L.filter(l=>l.c[id]!=null).map(l=>l.n):cur.c[id]!=null?[cur.n]:[],
    n=CONQ.filter(q=>tem(q.id).length).length,rec=cur&&cur.c._r;
  return `<div class="pn" style="margin-bottom:14px"><h3>Conquistas <span>${n}/${CONQ.length}</span></h3>
  <div class="pb" style="padding-bottom:0"><div class="seg wrapseg"><button class="${sel==='car'?'on':''}" data-a="cqE" data-v="car">Carreira</button>${L.map(l=>`<button class="${sel===l.n?'on':''}" data-a="cqE" data-v="${esc(l.n)}">${esc(l.n)}${l.at?' (atual)':''}</button>`).join('')}</div>
  ${rec?'<p class="xs mu" style="margin:8px 0 0">Esta passagem é de uma versão antiga, que não guardava as conquistas do clube: o jogo refez pelas taças e pelo legado. As que dependem do dia a dia (decisões, folha em dia, vendas) ficaram de fora.</p>':''}</div>
  <div class="pb cq">${CONQ.map(q=>{const w=tem(q.id);return `<div class="${w.length?'on':''}"><b>${w.length?'🏆 ':''}${esc(q.n)}</b><br>${esc(q.d)}${sel==='car'&&w.length&&L.length>1?`<br><span class="xs mu">${esc(w.join(', '))}</span>`:''}</div>`}).join('')}</div></div>`}
{const _c=convAceita;convAceita=function(){const a=S.g.clube;if(S.g)conqArq();_c.apply(this,arguments);if(S.g.clube!==a)conqPres()}}
{const _p=postLoad;postLoad=function(){_p();if(S&&S.g&&S.g.conq){conqCarr();conqPres()}}}

/* ---------- ambições por clube: como as conquistas. S.ambH[nome] = {k: ano}; ambRecon refaz as de passagens antigas pelas taças ---------- */
function ambArq(){const G=S.g;if(!G)return;const n=meu().n,H=S.ambH=S.ambH||{},o=H[n]=H[n]||{};Object.keys(G.amb||{}).forEach(k=>{if(o[k]==null)o[k]=G.amb[k]})}
function ambRecon(x){const t=x.tit||[],yr=re=>t.filter(s=>re.test(s)).map(s=>+s.slice(-4)).sort((a,b)=>a-b),A=yr(/^Série A \d{4}$/),L=yr(/^Libertadores \d{4}$/),C=yr(/^Copa do Brasil \d{4}$/),M=yr(/^Mundial/),r={_r:1};
  if(A.length>=4)r.tetra=A[3];const bi=A.find(a=>A.includes(a-1));if(bi)r.bi=bi;const tr=A.find(a=>L.includes(a)&&C.includes(a));if(tr)r.triplice=tr;
  if(L.length>=3)r.lib3=L[2];if(M.length)r.mundo=M[0];if((x.temps||0)>=10)r.decada=x.a1;return r}
function ambCarr(){const H=S.ambH=S.ambH||{};(S.carr||[]).forEach(x=>{if(!H[x.n])H[x.n]=ambRecon(x)})}
function ambOutros(k){ambCarr();const cur=meu().n;return Object.entries(S.ambH||{}).filter(([n,o])=>n!==cur&&o[k]!=null).map(([n,o])=>`${n}, ${o[k]}`)}
const ambCarreira=()=>{ambCarr();const s=new Set(Object.keys(S.g.amb||{}));Object.values(S.ambH||{}).forEach(o=>Object.keys(o).forEach(k=>{if(k!=='_r')s.add(k)}));return s.size};
{const _c=convAceita;convAceita=function(){if(S.g)ambArq();return _c.apply(this,arguments)}}
{const _p=postLoad;postLoad=function(){_p();if(S&&S.g)ambCarr()}}
