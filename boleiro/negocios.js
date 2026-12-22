'use strict';
/* BOLEIRO · negócios da carreira (embrulha o mercado.js).
   - Proposta do arquirrival (pr.riv): paga mais, mas a torcida atual sabe na hora. Recusar vira festa; aceitar
     vira "traição" (a torcida nova comemora, e a volta ao estádio antigo tem vaia: FUT.vaiaEx).
   - Negociação pelo empresário: luvas maiores (propLuvas, pode fazer o clube desistir) e cláusula de rescisão
     (pr.cla: 'pad', 'baixa' (salário menor, sai fácil e chegam mais propostas) ou 'alta' (salário maior, propostas
     mais raras)). O contrato guarda em G.ctr.cla.
   - Volta para casa (pr.volta): a partir dos 32 anos, o clube que te revelou (a primeira passagem, a da peneira) pode
     chamar de volta. Aceitar dá festa, torcida em alta e a conquista 'casa'. */
const CLA={pad:{n:'Padrão',d:'Multa normal de mercado.',s:1,m:1},baixa:{n:'Baixa',d:'Salário 8% menor. Sair fica fácil e chegam mais propostas.',s:.92,m:.45},alta:{n:'Alta',d:'Salário 8% maior. Clubes desistem mais pela multa: menos propostas.',s:1.08,m:2}};
CONQ.casa=['Volta para casa','Voltou ao clube que te revelou.'];
CONQ.fiel=['Fiel','Recusou uma proposta do maior rival.'];
const formador=()=>{const p=(S.g.pass||[])[0];return p&&p.id<1000?p.id:null};
function negSemana(){const G=S.g,P=S.p;if(!temClube()||G.base||G.empr||!janela()||G.trfJ===janId())return;const c=meu(),jn=janId();
  /* arquirrival */
  if(G.rivJ!==jn&&P.fama>=22&&P.xf>=c.f-2&&!G.props.some(p=>p.riv)&&chance(.1)){G.rivJ=jn;
    const rv=rivaisDe(G.clube).map(id=>cl(id)).filter(x=>x&&x.id<1000&&x.f>=c.f-10).sort((a,b)=>b.f-a.f)[0];
    if(rv){const pr=propNova(false,rv);if(pr){pr.riv=1;pr.sal=Math.round(pr.sal*1.3/100)*100;pr.luv=Math.round(pr.luv*1.6/1e3)*1e3;pr.exp=G.abs+1;G.props.push(pr);bump('tor',-3);
      notic(8,`${rv.n} quer tirar ${P.cam} do ${c.n}`,'A proposta do rival vazou e a torcida já sabe.');
      G.pop.push({k:'info',t:'Proposta do rival',txt:`O ${rv.n}, maior rival do ${c.n}, fez uma proposta alta: ${mi(pr.sal)} por mês. A notícia vazou e a torcida do ${c.n} está de olho no que você vai fazer. Veja na aba Carreira.`,e:'Torcida −3 só pelo boato'})}}}
  /* volta para casa */
  const f=formador();if(f!=null&&f!==G.clube&&P.ida>=32&&G.volJ!==jn&&!G.props.some(p=>p.volta)&&chance(.3)){G.volJ=jn;const fc=cl(f);
    if(fc&&P.xf>=fc.f-12){const pr=propNova(false,fc);if(pr){pr.volta=1;pr.sal=Math.round(Math.min(pr.sal,salMerc(P.xf,fc.div))*.85/100)*100;pr.luv=Math.round(pr.luv*.5/1e3)*1e3;pr.papel=P.xf>=fc.f?'tit':'rod';pr.atr=0;G.props.push(pr);
      notic(7,`${fc.n} sonha com a volta de ${P.cam}`,'O clube que o revelou quer o filho de volta.');
      G.pop.push({k:'info',t:'O clube que te revelou chama',txt:`O ${fc.n}, onde tudo começou, quer você de volta. Salário menor que o de mercado, mas a torcida já prepara a festa. Veja na aba Carreira.`})}}}}
function propLuvas(id){const G=S.g,P=S.p,pr=G.props.find(p=>p.id===id);if(!pr||pr.luvP||!G.emp)return;pr.luvP=1;const c=cl(pr.cl),em=G.emp,pc=clamp(.4+em.rede*.08+(P.xf-c.f)*.03+(pr.riv?.15:0),.12,.85);
  if(chance(pc)){pr.luv=Math.round(pr.luv*1.5/1e3)*1e3;pr.luvR=`${em.n} arrancou mais: luvas de ${mi(pr.luv)}.`}
  else if(!pr.riv&&!pr.volta&&chance(.35)){G.props=G.props.filter(p=>p.id!==id);UI.open=null;toast(`O ${c.n} achou demais e retirou a oferta.`)}
  else pr.luvR=`O ${c.n} não sobe as luvas.`}
function propCla(id,k){const pr=S.g.props.find(p=>p.id===id);if(!pr||!CLA[k])return;if(!pr.sal0)pr.sal0=pr.sal;pr.cla=k;pr.sal=Math.round(pr.sal0*CLA[k].s/100)*100}
FUT.vaiaEx=d=>{notic(6,`Vaias para ${S.p.cam} na volta ao estádio do ${d.cl}`,'A torcida antiga não esqueceu.');return {t:'A volta ao estádio antigo',txt:`No reencontro com o ${d.cl}, vaia do começo ao fim. Cada toque seu na bola foi xingado.`,e:{moral:-4,fama:1}}};
(function(){
  const ms=mercadoSemana;mercadoSemana=function(){const G=S.g,n0=G.props.length;const r=ms.apply(this,arguments);
    if(temClube()&&!G.base&&G.ctr&&G.ctr.cla&&janela()){const nov=G.props.slice(n0);
      if(G.ctr.cla==='alta')nov.forEach(p=>{if(chance(.45))G.props=G.props.filter(x=>x!==p)});
      if(G.ctr.cla==='baixa'&&G.trfJ!==janId()&&chance(.18)&&G.props.length<4){const pr=propNova(false);if(pr)G.props.push(pr)}}
    negSemana();return r};
  const rc=propRecusa;propRecusa=function(id){const G=S.g,pr=G.props.find(p=>p.id===id);const r=rc.apply(this,arguments);
    if(pr&&pr.riv&&temClube()){bump('tor',9);bump('fama',1);conq('fiel');notic(8,`${S.p.cam} recusa o ${cl(pr.cl).n}`,`"Meu lugar é aqui", diz o camisa ${S.p.num}.`);if(typeof momAdd==='function')momAdd(6,'fiel',`Recusou o rival ${cl(pr.cl).n}`,`A torcida do ${meu().n} cantou o seu nome.`)}return r};
  const tf=transferir;transferir=function(pr){const G=S.g,P=S.p,old=temClube()?meu():null;const r=tf.apply(this,arguments);const c=meu();
    G.ctr.cla=pr.cla||'pad';if(pr.cla&&pr.cla!=='pad')G.ctr.multa=Math.round(G.ctr.multa*CLA[pr.cla].m/1e4)*1e4;
    if(old&&!pr.volta&&(pr.riv||rivaisDe(old.id).includes(c.id))){P.tor=clamp(P.tor+8,0,100);fut(RI(6,14),'vaiaEx',{cl:old.n});if(typeof momAdd==='function')momAdd(6,'riv',`Trocou o ${old.n} pelo rival ${c.n}`,'A torcida antiga chamou de traição.')}
    if(pr.volta){conq('casa');P.tor=clamp(Math.max(P.tor,82),0,100);bump('moral',12);bump('fama',3);G.voltou=1;notic(9,`${P.cam} está de volta ao ${c.n}`,'Festa no aeroporto e estádio cheio na apresentação.');
      G.pop.push({k:'info',t:'De volta para casa',txt:`Aeroporto lotado, faixa com o seu nome e a camisa ${P.num} esperando no vestiário. O ${c.n} recebe de volta a cria que revelou.`,e:'Torcida em festa · moral +12'});
      if(typeof momAdd==='function')momAdd(8,'casa',`Voltou para o ${c.n}`,'O clube que te revelou te recebeu com festa.')}
    return r};
  const dp=depois;depois=function(L){const o=dp(L),p=L.pass;if(p.length>1&&p[p.length-1].id===p[0].id)o.unshift(`Encerrou a carreira no ${p[0].n}, o clube que o revelou.`);return o}})();
/* tela: quadro de negociação dentro da proposta */
function vNeg(pr){const G=S.g,c=cl(pr.cl),old=temClube()?meu():null;let h='';
  if(pr.riv&&old)h+=`<div class="alert er"><b>Proposta do maior rival.</b> A torcida do ${esc(old.n)} vai chamar de traição se você aceitar, e vai cantar o seu nome se você recusar.</div>`;
  if(pr.volta)h+=`<div class="alert ok"><b>É o clube que te revelou.</b> Salário abaixo do mercado, mas a volta para casa vale mais do que dinheiro.</div>`;
  h+=`<div class="pn"><h3>Negociar <span>antes de assinar</span></h3><div class="pb">
    <div class="kv"><span>Luvas maiores (pelo empresário)</span>${pr.luvP?`<b class="sm">${esc(pr.luvR||'')}</b>`:G.emp?`<button class="btn sm sec" data-a="prLuv" data-v="${pr.id}">Pedir +50%</button>`:'<span class="xs mu">precisa de empresário</span>'}</div>
    <div class="sub2" style="margin-top:8px">Cláusula de rescisão</div><div class="seg" style="margin:4px 0">${Object.keys(CLA).map(k=>`<button class="${(pr.cla||'pad')===k?'on':''}" data-a="prCla" data-v="${pr.id}:${k}">${CLA[k].n}</button>`).join('')}</div>
    <p class="xs mu" style="margin:2px 0 0">${esc(CLA[pr.cla||'pad'].d)}</p></div></div>`;return h}
