'use strict';
/* BOLEIRO · relação com o técnico e com cada companheiro.
   Companheiro: t.rel (0-100, começa por hashS) e personalidade sem save (relPers: parceiro, líder, vaidoso, brincalhão,
   fechado). Amigo com 70+, desafeto com 30-. O melhor amigo de linha com 70+ vira parceiro em campo: mais gols e
   passes para você, e a dupla conta gols juntos (t.dup). Desafeto pesa no vestiário toda semana; concorrente vaidoso
   esfria quando você é titular no lugar dele. Técnico: temperamento escondido (tecTmp: orgulhoso, aberto, frio), que
   decide a melhor saída do evento tec_cobra e aparece no painel depois de revelado (G.tec.rv).
   Embrulha endWeek (relSemana), evChoose (briga mexe na relação) e a agenda (pescaria, conversa com o técnico). */
const RPERS={parc:{n:'Parceiro',d:'generoso: a relação sobe rápido',m:[1.4,.8]},lider:{n:'Líder',d:'pesa no vestiário, para o bem ou para o mal',m:[1,1]},
  vaid:{n:'Vaidoso',d:'não gosta de perder espaço',m:[.8,1.4]},brinc:{n:'Brincalhão',d:'leve, esquece briga rápido',m:[1.2,.7]},fech:{n:'Fechado',d:'demora a confiar',m:[.6,1]}};
const RPK=Object.keys(RPERS),TTMP=[['Orgulhoso','não aceita ser desafiado em público; responde a quem trabalha calado'],['Aberto','gosta de quem procura conversa'],['Frio','só muda de ideia vendo treino']];
const relPers=t=>RPK[hashS('p:'+t.id)%RPK.length];
const relOf=t=>t.rel!=null?t.rel:42+hashS('r:'+t.id)%20;
function relAdd(t,d){if(!t)return;const m=RPERS[relPers(t)].m;t.rel=Math.round(clamp(relOf(t)+d*(d>0?m[0]:m[1]),0,100)*10)/10}
const tecTmp=()=>S.g.tec?hashS(S.g.tec.n+':'+S.g.tec.ini)%3:1;
const relLinha=()=>temClube()&&!S.g.base?S.g.time.filter(t=>t.pos!=='GOL'):[];
function parceiro(){const L=relLinha().filter(t=>relOf(t)>=70);if(!L.length||S.p.pos==='GOL')return null;return L.sort((a,b)=>relOf(b)+b.o*.2-(relOf(a)+a.o*.2)||(a.id<b.id?-1:1))[0]}
const amigos=()=>temClube()&&!S.g.base?S.g.time.filter(t=>relOf(t)>=70):[];
const desafetos=()=>temClube()&&!S.g.base?S.g.time.filter(t=>relOf(t)<=30):[];
/* preferido do técnico na sua posição (sem sorteio) */
const tecFav=()=>{const G=S.g;if(!G.tec)return null;const r=rivaisPos();return r.length?r.slice().sort((a,b)=>hashS(G.tec.n+b.id)-hashS(G.tec.n+a.id))[0]:null};
/* dentro do meuJogo: parceiro dá o passe; quem recebe o seu passe gosta mais de você */
function relPasse(nm){const p=parceiro();return p&&chance(.4)?p:nm()}
function relGol(t,tp){if(!t||typeof t!=='object')return;relAdd(t,tp==='ass'?3:2);if(t===parceiro()){t.dup=(t.dup||0)+1}}
const relMult=()=>parceiro()?1.05:1;
/* toda semana */
function relSemana(){const G=S.g,P=S.p;if(!temClube()||G.base||!G.time.length)return;const ult=G.jogos[G.jogos.length-1],tit=ult&&ult.sem===G.sem&&ult.es==='tit';
  G.time.forEach(t=>{const r=relOf(t);if(tit&&t.pos===P.pos)relAdd(t,relPers(t)==='vaid'?-1.5:-.4);t.rel=Math.round((relOf(t)+(50-r)*.01)*10)/10});
  const ds=desafetos(),am=amigos(),pe=x=>relPers(x)==='lider'?2:1;const dv=am.reduce((s,t)=>s+.15*pe(t),0)-ds.reduce((s,t)=>s+.3*pe(t),0);if(dv)bump('ves',dv)}
/* ---------- eventos ---------- */
const ultNota=()=>{const j=S.g.jogos.filter(x=>x.on&&x.nota!=null).slice(-3);return j.length===3?j.reduce((s,x)=>s+x.nota,0)/3:null};
const relT=id=>S.g.time.find(t=>t.id===id);
EVT.push(
 {id:'tec_cobra',peso:1.4,cond:(G,P)=>temClube()&&!G.base&&!!G.tec&&ultNota()!=null&&ultNota()<6.3,mk:G=>({tmp:tecTmp(),n:G.tec.n}),t:()=>'O técnico te cobrou em público',
  txt:d=>`Na coletiva, ${d.n} disse que "${S.p.cam} precisa render muito mais do que está rendendo". A frase virou manchete.`,
  inv:[{k:'cap',t:'Perguntar ao capitão como o técnico reage',h:1,r:d=>['"Orgulhoso. Bater de frente em público é o fim; ele respeita quem responde trabalhando."','"Ele gosta de quem procura ele. Porta sempre aberta."','"Ele não liga para conversa. Só muda de ideia vendo treino."'][d.tmp]}],
  o:d=>[{t:'Procurar o técnico para conversar',run:d=>{S.g.tec.rv=1;return {txt:['Ele ouviu, mas achou que você veio se justificar.','Conversa franca. Ele explicou o que quer e terminou com um tapinha nas costas.','Ele ouviu em silêncio e disse: "Me mostra no campo".'][d.tmp],e:{tec:[2,9,1][d.tmp]}}}},
   {t:'Responder com treino: ficar depois do treino a semana toda',run:d=>({txt:['Ele viu. Na sexta, chamou você no canto e elogiou.','Ele gostou, mas esperava uma conversa.','Ele viu tudo. No coletivo, você voltou para o time.'][d.tmp],e:{tec:[7,3,8][d.tmp],en:-10}})},
   {t:'Rebater na imprensa',run:d=>({txt:d.tmp===0?'Ele não perdoa. Você vai para o banco por um bom tempo.':'A torcida gostou da personalidade. O técnico, nem tanto.',e:{tec:d.tmp===0?-16:-8,tor:3,fama:2}})},
   {t:'Ficar calado e seguir',run:()=>({txt:'A poeira baixa, mas nada muda.',e:{moral:-3}})}],
  ok:d=>d.tmp===1?0:1},
 {id:'tec_fav',peso:1.1,cond:(G,P)=>{if(!temClube()||G.base||!G.tec)return false;const f=tecFav(),x=expectEsc();return !!f&&!!x&&/Banco|Briga|Fora/.test(x.t)},
  mk:G=>{const f=tecFav();return {id:f.id,n:f.n,fav:f.o<S.p.xf?1:0}},t:()=>'O preferido do técnico',
  txt:d=>`${d.n} segue titular na sua posição. No vestiário, dizem que ele é o preferido de ${S.g.tec.n}.`,
  inv:[{k:'aux',t:'Perguntar ao auxiliar o que falta',h:1,r:d=>d.fav?`O auxiliar baixa a voz: "É confiança. Ele conhece o ${d.n} há anos. Ganhe ele no dia a dia."`:`"Não é preferência. Hoje o ${d.n} está melhor que você. Os números estão aí."`}],
  o:d=>[{t:'Treinar mais e esperar a chance',run:d=>({txt:d.fav?'O técnico repara no seu esforço. A vaga fica mais perto.':'Você diminui a distância. O técnico gosta da postura.',e:{tec:d.fav?6:4,en:-6}})},
   {t:'Pedir uma explicação ao técnico',run:d=>{S.g.tec.rv=1;return {txt:d.fav?'Ele admite que confia mais no outro, mas promete olhar você com atenção.':'Ele mostra os números. Você sai convencido e um pouco envergonhado.',e:{tec:d.fav?3:-1}}}},
   {t:'Reclamar com o diretor de futebol',run:()=>({txt:'O diretor contou ao técnico. Clima pesado.',e:{tec:-10,ves:-3}})},
   {t:`Provocar o concorrente no treino`,run:d=>{relAdd(relT(d.id),-20);return {txt:'O treino esquenta e o grupo não gosta.',e:{ves:-4,tec:-4}}}}],
  ok:()=>0},
 {id:'comp_garoto',peso:1,cond:(G,P)=>temClube()&&!G.base&&P.ida>=24&&G.time.some(t=>t.ida<=19),mk:G=>{const t=G.time.filter(x=>x.ida<=19).sort((a,b)=>a.id<b.id?-1:1)[0];return {id:t.id,n:t.n}},t:()=>'Um garoto pede conselho',
  txt:d=>`${d.n}, de ${relT(d.id)?relT(d.id).ida:18} anos, pergunta se pode treinar finalização com você depois do treino.`,
  o:d=>[{t:'Ficar depois do treino com ele a semana toda',run:d=>{relAdd(relT(d.id),20);return {txt:'O garoto não sai do seu lado. O grupo repara.',e:{ves:5,tec:2,en:-8}}}},
   {t:'Dar um conselho rápido',run:d=>{relAdd(relT(d.id),6);return {txt:'Ele agradece. Pouco, mas ajudou.',e:{ves:1}}}},
   {t:'Dizer que está sem tempo',run:d=>{relAdd(relT(d.id),-12);return {txt:'Ele baixa a cabeça. A história corre o vestiário.',e:{ves:-3}}}}],
  ok:()=>0},
 {id:'comp_prov',peso:1,cond:(G,P)=>temClube()&&!G.base&&rivaisPos().some(t=>relOf(t)<=38),mk:G=>{const t=rivaisPos().filter(x=>relOf(x)<=38)[0];return {id:t.id,n:t.n,real:hashS(t.id+':'+G.ano)%2}},t:()=>'Provocação do concorrente',
  txt:d=>`O perfil de ${d.n} curtiu um post de torcedor pedindo ele no seu lugar.`,
  inv:[{k:'red',t:'Descobrir quem cuida das redes dele',h:1,r:d=>d.real?'Foi ele mesmo, do celular dele.':'Foi a agência que cuida das redes dele. Ele nem viu.'}],
  o:d=>[{t:'Chamar para conversar',run:d=>{relAdd(relT(d.id),d.real?10:20);return {txt:d.real?'Conversa dura, mas ficou combinado: a briga é no treino.':'Ele nem sabia. Pediu desculpas e demitiu a agência.',e:{ves:2}}}},
   {t:'Ignorar',run:()=>({txt:'A internet esquece em dois dias.',e:{}})},
   {t:'Mandar uma indireta nas redes',run:d=>{relAdd(relT(d.id),-18);return {txt:'A indireta viraliza e o vestiário racha.',e:{fama:2,tec:-3,ves:-4}}}}],
  ok:d=>d.real?0:0},
 {id:'comp_sai',peso:.8,cond:(G,P)=>temClube()&&!G.base&&G.time.some(t=>relOf(t)>=75),mk:G=>{const t=G.time.filter(x=>relOf(x)>=75).sort((a,b)=>relOf(b)-relOf(a))[0];return {id:t.id,n:t.n,boa:hashS(t.id+':'+G.ano+':s')%2}},t:()=>'Um amigo pensa em sair',
  txt:d=>`${d.n} recebeu uma proposta de outro clube e pergunta o que você acha.`,
  inv:[{k:'emp',t:'Perguntar ao empresário dele sobre a proposta',h:1,r:d=>d.boa?'"É a proposta da vida dele: salário triplicado, clube sério."':'"Clube que atrasa salário. Ele está iludido."'}],
  o:d=>[{t:'Dizer para aceitar se for bom para ele',run:d=>{const t=relT(d.id);if(d.boa&&t){relAdd(t,8);relSai(t);return {txt:`${d.n} aceitou e foi embora agradecido. Vocês seguem amigos de longe.`,e:{ves:1}}}relAdd(t,-6);return {txt:'Ele foi e se arrependeu: o clube atrasou salário. Voltou de empréstimo meio sem graça.',e:{}}}},
   {t:'Pedir para ele ficar',run:d=>{const t=relT(d.id);if(d.boa){relAdd(t,-8);return {txt:'Ele ficou por você, mas a dúvida ficou no ar.',e:{ves:-1}}}relAdd(t,10);return {txt:'Ele ficou e depois soube que o clube atrasava salário. Agradeceu o conselho.',e:{ves:2}}}}],
  ok:d=>d.boa?0:1});
function relSai(t){const G=S.g,c=meu();const i=G.time.indexOf(t);if(i<0)return;const nv=novoComp(c,t.pos,'t'+RI(1e5,9e5));G.time.splice(i,1,nv);notic(5,`${t.n} deixa o ${c.n}`,`Chega ${nv.n} para a posição.`)}
/* ---------- agenda ---------- */
const amigoTop=()=>{const L=temClube()&&!S.g.base?S.g.time.filter(t=>relOf(t)>=55):[];return L.sort((a,b)=>relOf(b)-relOf(a)||(a.id<b.id?-1:1))[0]||null};
const desafTop=()=>desafetos().sort((a,b)=>relOf(a)-relOf(b)||(a.id<b.id?-1:1))[0]||null;
const tabelaCom=()=>parceiro()||relLinha().filter(t=>relOf(t)>=60).sort((a,b)=>relOf(b)-relOf(a)||(a.id<b.id?-1:1))[0]||null;
AGP.push(
 {k:'churras',t:G=>`Churrasco na casa de ${amigoTop()?amigoTop().n:'um amigo'}`,d:'Amizades no elenco e vestiário.',h:3,en:4,cond:(G,P)=>!!amigoTop(),run:(G,P)=>{const a=amigoTop();relAdd(a,6);shuffle(G.time.filter(t=>t!==a)).slice(0,3).forEach(t=>relAdd(t,3));return {txt:`Carne boa, pagode e resenha até tarde na casa de ${a.n}.`,e:{ves:4,moral:3}}}},
 {k:'paz',t:G=>`Conversar com ${desafTop()?desafTop().n:'um desafeto'}`,d:'Fazer as pazes com quem não fala com você.',h:1,en:1,cond:()=>!!desafTop(),run:(G,P)=>{const t=desafTop();relAdd(t,15);return {txt:relPers(t)==='fech'?`${t.n} ouviu de braços cruzados. Vai levar tempo.`:`${t.n} estendeu a mão. Página virada.`,e:{ves:2}}}},
 {k:'tabela',t:G=>`Treino de tabelas com ${tabelaCom()?tabelaCom().n:'um companheiro'}`,d:'Entrosamento: relação e técnica.',h:2,en:6,cond:(G,P)=>P.pos!=='GOL'&&!!tabelaCom(),run:(G,P)=>{const t=tabelaCom();relAdd(t,5);if(P.va){P.va.tec=clamp(P.va.tec+.25,-12,12)}return {txt:`Uma hora de tabelas com ${t.n}. Já se entendem no olhar.`,e:{}}}});
(function(){
  const ew=endWeek;endWeek=function(){const r=ew.apply(this,arguments);if(S.g&&S.phase==='car')relSemana();return r};
  const ec=evChoose;evChoose=function(i){const G=S.g,p=G.pop[0],id=p&&p.k==='ev'&&p.ch==null?p.id:null,d=p&&p.d;const r=ec.apply(this,arguments);
    if(id==='briga'&&d&&d.id)relAdd(relT(d.id),[12,8,-8,-22][i]||0);return r};
  const pe=AGP.find(a=>a.k==='pescaria');if(pe){const r0=pe.run;pe.run=(G,P)=>{relAdd(capitao(),8);return r0(G,P)}}
  const tc=AGP.find(a=>a.k==='tecConv');if(tc){const r0=tc.run;tc.run=(G,P)=>{const r=r0(G,P)||{};if(G.tec&&!G.tec.rv){G.tec.rv=1;r.txt=(r.txt||'')+` Você percebe o jeito dele: ${TTMP[tecTmp()][0].toLowerCase()}.`}return r}}})();
/* ---------- tela (aba Clube) ---------- */
function relCls(r){return r>=70?'ok':r<=30?'er':''}
function vRel(){const G=S.g,P=S.p;if(!temClube()||G.base||!G.tec)return '';const T=G.tec,pa=parceiro(),am=amigos().filter(t=>t!==pa),ds=desafetos(),f=tecFav();
  const nm=t=>`<b>${esc(t.n)}</b> <span class="xs mu">${t.pos} · ${esc(RPERS[relPers(t)].n.toLowerCase())} · ${Math.round(relOf(t))}</span>`;
  return `<div class="pn"><h3>Relações <span>técnico e companheiros</span></h3><div class="pb">
    <div class="kv"><span>Técnico: <b>${esc(T.n)}</b> · ${esc(TECEST[T.est].n.toLowerCase())}</span><b>${Math.round(P.tec)}</b></div><div class="bar"><div style="width:${Math.round(P.tec)}%"></div></div>
    <p class="xs mu" style="margin:4px 0 8px">${T.rv?`Temperamento: <b>${TTMP[tecTmp()][0]}</b>, ${esc(TTMP[tecTmp()][1])}.`:'Temperamento: ainda não sabe. Converse com ele (agenda) para descobrir.'}${f?` Na sua posição, a confiança dele é em <b>${esc(f.n)}</b>.`:''}</p>
    <div class="sub2">Parceiro em campo</div>${pa?`<p class="sm" style="margin:2px 0">${nm(pa)} · ${pl(pa.dup||0,'gol')} da dupla</p><p class="xs mu" style="margin:0 0 6px">Com ele, você marca e dá passes um pouco mais, e ele procura você nos lances.</p>`:`<p class="xs mu" style="margin:2px 0 6px">${P.pos==='GOL'?'Goleiro não forma dupla de ataque, mas amigos no elenco ajudam o vestiário.':'Ninguém ainda. Chegue a 70 de relação com um companheiro de linha: tabelas, churrasco e passes para ele ajudam.'}</p>`}
    <div class="sub2">Amigos</div><p class="xs mu" style="margin:0 0 3px">Relação 70 ou mais: ajudam o vestiário.</p>${am.length?am.slice(0,6).map(t=>`<div class="sm">${nm(t)}</div>`).join(''):'<p class="xs mu" style="margin:2px 0">Nenhum ainda.</p>'}
    <div class="sub2">Desafetos</div><p class="xs mu" style="margin:0 0 3px">Relação 30 ou menos: pesam no vestiário toda semana.</p>${ds.length?ds.map(t=>`<div class="sm">${nm(t)}</div>`).join(''):'<p class="xs mu" style="margin:2px 0">Nenhum. Ótimo.</p>'}</div></div>`}
