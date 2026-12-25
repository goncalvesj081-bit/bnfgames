/* Sala: o anfitrião guarda o estado (S), sorteia as bolas e confere os bingos; os outros
   recebem o estado inteiro a cada mudança. Se o anfitrião some, outro jogador assume; quando
   o dono da sala volta, o comando volta para ele. */
const VERSION='1.0.0';
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const SS={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}}};
const ALFA='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const novoCod=n=>Array.from({length:n},()=>ALFA[sorteia(ALFA.length)]).join('');
const limpaCod=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
const limpaNome=s=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,18);

/* Identidade: fica no aparelho, para quem fecha e reabre achar a mesma cartela. Outra aba
   aberta ao mesmo tempo ganha outra identidade. */
const meuId=(()=>{
  let id=SS.get('bingo_id');
  if(!id){const g=LS.get('bingo_id'),v=LS.get('bingo_vivo')||0;
    id=g&&Date.now()-v>70000?g:'j'+novoCod(10);if(!g)LS.set('bingo_id',id);SS.set('bingo_id',id)}
  if(LS.get('bingo_id')===id){const bate=()=>LS.set('bingo_vivo',Date.now());bate();setInterval(bate,5000);addEventListener('pagehide',()=>LS.set('bingo_vivo',0));addEventListener('pageshow',bate)}
  return id;
})();
const PREF=Object.assign({nome:'',auto:0,som:1,voz:null},LS.get('bingo_pref')||{});
const salvaPref=()=>LS.set('bingo_pref',PREF);

let S=null,R=null,COD='',JOG=[],ON=false;      /* estado, rede, código, presentes, conectado */
let tEntrou=0,tHost=0,tMandou=0,prox=0,sal=0,MARC={},pede=0,trava=0,recup=false;
const UI={tela:'capa',conf:'',qr:0,tab:0};
const souHost=()=>!!S&&S.host===meuId;
const nomeDe=id=>{const j=JOG.find(x=>x.id===id);return j?j.nome:S&&S.nomes[id]||'Jogador'};
const jogando=id=>!S||S.canta!==id;

const limpaCfg=(c,ant)=>{c=c||{};const tipo=+c.tipo===90?90:75,ks=Object.keys(PREMIOS[tipo]);
  let pr=ks.filter(k=>Array.isArray(c.pr)&&c.pr.includes(k));if(!pr.length)pr=['cheia'];
  return{tipo,pr,cart:Math.min(4,Math.max(1,+c.cart|0||1)),auto:[0,4,6,9].includes(+c.auto)?+c.auto:6}};
/* tudo o que chega da rede passa por aqui antes de virar estado */
function limpaSt(s){
  if(!s||typeof s!=='object'||s.cod!==COD)return null;
  const t=x=>String(x==null?'':x).replace(/[^\w-]/g,'').slice(0,20),i=x=>Math.max(0,Math.min(1e9,+x|0));
  const cfg=limpaCfg(s.cfg),obj=(o,f)=>{const r={};Object.keys(o&&typeof o==='object'?o:{}).slice(0,300).forEach(k=>{if(t(k))r[t(k)]=f(o[k])});return r};
  const bolas=[...new Set((Array.isArray(s.bolas)?s.bolas:[]).map(i))].filter(n=>n>0&&n<=cfg.tipo);
  return{cod:COD,ep:i(s.ep),v:i(s.v),host:t(s.host),dono:t(s.dono),canta:t(s.canta),rod:i(s.rod),fase:['lobby','jogo','fim'].includes(s.fase)?s.fase:'lobby',pausa:s.pausa?1:0,cfg,bolas,
    venc:(Array.isArray(s.venc)?s.venc:[]).slice(0,60).filter(v=>v&&PREMIOS[cfg.tipo][v.k]).map(v=>({k:v.k,id:t(v.id),nome:limpaNome(v.nome)||'Jogador',b:i(v.b),c:i(v.c)})),
    sal:obj(s.sal,i),nomes:obj(s.nomes,limpaNome),pontos:obj(s.pontos,i)};
}
const guarda=()=>{if(S)LS.set('bingo_sala',{t:Date.now(),s:S})};
const manda=()=>{tMandou=Date.now();if(R)R.manda('st',S)};
/* mudança feita pelo anfitrião */
function muda(f){if(!souHost())return;const a=S;S=JSON.parse(JSON.stringify(S));f(S);S.v++;manda();guarda();reage(a,S);render()}
const maisNovo=(a,b)=>a.ep!==b.ep?a.ep>b.ep:a.host===b.host?a.v>b.v:a.host<b.host;

function assume(){S.ep++;S.v++;S.host=meuId;prox=Date.now()+5000;manda();guarda();aviso(S.dono===meuId?'O comando da sala voltou para você.':'O anfitrião caiu. Você está no comando da sala.');render()}
function passa(id,dono){if(!souHost())return;S.ep++;S.v++;S.host=id;if(dono)S.dono=id;tHost=Date.now();manda();guarda();render()}

function recebe(ev,d){
  if(ev==='st'){
    const n=limpaSt(d);if(!n||!n.host)return;
    if(!S||recup||maisNovo(n,S)){
      const a=S,era=souHost();S=n;recup=false;tHost=Date.now();
      if(souHost()&&!era){prox=Date.now()+5000;if(a)aviso('Você está no comando da sala.')}
      guarda();carregaMarc();reage(a,S);render();
    }else if(n.host===S.host&&n.ep===S.ep)tHost=Date.now();
    else if(souHost()&&maisNovo(S,n)){if(n.host===S.dono&&S.dono!==meuId)passa(S.dono);else manda()}
  }else if(ev==='oi'){
    if(!souHost()||recup)return;
    if(d.id===S.dono&&d.id!==meuId)passa(S.dono);else manda();
  }else if(ev==='bingo'){if(souHost())confere(String(d.id||''),limpaNome(d.nome))}
  else if(ev==='nao'){
    if(d.id===meuId)negado();else aviso(`${limpaNome(d.nome)||'Alguém'} gritou bingo, mas não tinha.`);
  }else if(ev==='rx'){const e=REACOES[+d.i];if(e)voa(e,limpaNome(d.nome))}
}
const premiosAbertos=s=>s.cfg.pr.filter(k=>!s.venc.some(v=>v.k===k));
const cartelasDe=(id,s=S)=>{const x=s.fase==='lobby'?(id===meuId?sal:(JOG.find(j=>j.id===id)||{}).sal|0):s.sal[id]|0;return seq(0,s.cfg.cart-1).map(i=>cartela(s.cod,s.rod,id,i,x,s.cfg.tipo))};

/* anfitrião confere: vale prêmio aberto, ou empate na mesma bola */
function confere(id,nome){
  if(!S||S.fase==='lobby'||!id||S.canta===id)return;
  const set=new Set(S.bolas),b=S.bolas.length,cs=cartelasDe(id),ganhos=[];
  S.cfg.pr.forEach(k=>{
    const vs=S.venc.filter(v=>v.k===k);if(vs.some(v=>v.id===id)||(vs.length&&vs[0].b!==b)||(S.fase==='fim'&&!vs.length))return;
    const c=cs.findIndex(g=>faltam(g,S.cfg.tipo,k,set)===0);if(c>=0)ganhos.push({k,id,nome:nome||nomeDe(id),b,c});
  });
  if(!ganhos.length){
    /* já premiado nesta mesma bola: pedido repetido, não é alarme falso */
    if(S.venc.some(v=>v.id===id&&v.b===b)){manda();return}
    if(id===meuId)negado();else R.manda('nao',{id,nome:nome||nomeDe(id)});
    if(id!==meuId)aviso(`${nome||nomeDe(id)} gritou bingo, mas não tinha.`);else R.manda('nao',{id,nome});
    return;
  }
  prox=Date.now()+8000;
  muda(s=>{s.venc.push(...ganhos);s.pontos[id]=(s.pontos[id]||0)+ganhos.length;s.nomes[id]=ganhos[0].nome;
    if(!premiosAbertos(s).length||ganhos.some(g=>g.k==='cheia'))s.fase='fim'});
}
function sorteiaBola(){
  if(!souHost()||S.fase!=='jogo')return;
  const tem=new Set(S.bolas),r=seq(1,S.cfg.tipo).filter(n=>!tem.has(n));if(!r.length)return;
  prox=Date.now()+S.cfg.auto*1000;muda(s=>s.bolas.push(r[sorteia(r.length)]));
}
function comeca(){
  if(!souHost()||S.fase!=='lobby')return;prox=Date.now()+3500;
  muda(s=>{s.fase='jogo';s.bolas=[];s.venc=[];s.pausa=0;s.sal={};JOG.forEach(j=>{s.sal[j.id]=j.sal|0;s.nomes[j.id]=j.nome});s.sal[meuId]=sal});
}
function novaRodada(){muda(s=>{s.fase='lobby';s.rod++;s.bolas=[];s.venc=[];s.pausa=0;s.sal={}})}
function bingo(){
  if(!S||S.fase==='lobby'||Date.now()<trava||pede)return;
  if(souHost()){confere(meuId,PREF.nome);return}
  pede=Date.now();R.manda('bingo',{id:meuId,nome:PREF.nome});render();
}
function negado(){pede=0;trava=Date.now()+8000;aviso('Ainda não fechou. Confira a cartela; o botão volta em 8 segundos.');som('nao');setTimeout(render,8050);render()}

/* marcação da cartela: só no aparelho do jogador */
const chMarc=()=>S?S.cod+S.rod:'';
function carregaMarc(){const k=chMarc();if(MARC.k===k)return;const m=LS.get('bingo_marc');MARC=m&&m.k===k&&Array.isArray(m.n)?m:{k,n:[]}}
const marcados=()=>new Set(PREF.auto?S.bolas:MARC.n.filter(n=>S.bolas.includes(n)));
function marca(n){
  if(S.fase==='lobby')return;
  if(!S.bolas.includes(n)){aviso(`O ${n} ainda não saiu.`);return}
  if(PREF.auto)return;
  const i=MARC.n.indexOf(n);i<0?MARC.n.push(n):MARC.n.splice(i,1);LS.set('bingo_marc',MARC);som('marca');render();
}

/* reação a uma mudança de estado: som, voz e avisos (a mesma no anfitrião e nos outros) */
function reage(a,n){
  if(!a){return}
  if(a.rod!==n.rod||a.fase!==n.fase){pede=0;UI.conf='';if(n.fase==='lobby'){UI.pop=null;sal=0;R&&R.atualiza()}}
  if(n.fase==='jogo'&&a.fase==='lobby'){aviso('Valendo! Boa sorte.');toTop()}
  if(a.rod===n.rod&&n.bolas.length>a.bolas.length){UI.nova=1;canta(n.bolas[n.bolas.length-1],n.cfg.tipo)}
  if(a.rod===n.rod&&n.venc.length>a.venc.length){
    const nv=n.venc.slice(a.venc.length),meu=nv.some(v=>v.id===meuId);if(meu)pede=0;
    comemora(nv,meu,n);if(n.fase==='fim')toTop();
  }
}

function entra(cod,cria){
  sai(true);COD=cod;S=null;JOG=[];sal=0;ON=false;recup=false;tEntrou=Date.now();tHost=Date.now();UI.tela='sala';UI.criou=cria;
  const g=LS.get('bingo_sala');
  if(cria)S=limpaSt({cod,ep:1,v:1,host:meuId,dono:meuId,rod:1,fase:'lobby',cfg:{tipo:75,pr:['linha','cheia'],cart:1,auto:6}});
  else if(g&&g.s&&g.s.cod===cod&&Date.now()-g.t<432e5){S=limpaSt(g.s);recup=!!S}
  if(S){carregaMarc();if(cria)guarda()}
  SS.set('bingo_sala',cod);history.replaceState(null,'',location.pathname+'?sala='+cod+location.hash);
  R=Rede.entrar(cod,()=>({id:meuId,nome:PREF.nome,sal}),{
    msg:recebe,
    lista(l){const v={};JOG=l.map(j=>({id:String(j.id).replace(/[^\w-]/g,'').slice(0,20),nome:limpaNome(j.nome)||'Jogador',sal:Math.max(0,+j.sal|0)})).filter(j=>j.id&&!v[j.id]&&(v[j.id]=1)).slice(0,300);
      if(!v[meuId])JOG.unshift({id:meuId,nome:PREF.nome,sal});JOG.sort((a,b)=>a.id<b.id?-1:1);render()},
    estado(ok){const era=ON;ON=ok;if(ok&&!era){tEntrou=Date.now();if(souHost()&&!recup)manda();else R.manda('oi',{id:meuId})}render()}
  });
  acesa();render();toTop();
}
function sai(quieto){
  if(R){if(souHost()&&!recup){const o=JOG.find(j=>j.id!==meuId);if(o)passa(o.id,1)}const r=R;R=null;setTimeout(()=>r.sai(),150)}
  S=null;COD='';UI.tela='capa';if(quieto)return;
  LS.del('bingo_sala');SS.set('bingo_sala',null);history.replaceState(null,'',location.pathname+location.hash);render();toTop();
}

/* relógio da sala */
setInterval(()=>{
  if(!R)return;const a=Date.now();
  if(pede&&a-pede>4000){pede=0;aviso('O anfitrião não respondeu. Tente de novo.');render()}
  if(!ON)return;
  if(!S||recup){
    if(recup&&a-tEntrou>3000&&(S.host===meuId||S.dono===meuId)){recup=false;assume();return}
    if(recup&&a-tEntrou>20000){recup=false;tHost=a}
    if(a-(UI.oi||0)>3000){UI.oi=a;R.manda('oi',{id:meuId});if(!S)render()}
    return;
  }
  if(souHost()){
    if(a-tMandou>5000)manda();
    if(S.fase==='jogo'&&S.cfg.auto&&!S.pausa&&a>=prox&&S.bolas.length<S.cfg.tipo)sorteiaBola();
  }else{
    /* anfitrião sumido: no jogo espera pouco; na sala de espera, mais (ele pode estar mandando o link) */
    const vez=JOG.filter(j=>j.id!==S.host).findIndex(j=>j.id===meuId);
    if(a-tHost>(S.fase==='jogo'?16000:45000)+Math.max(0,vez)*4000){tHost=a;assume()}
    else if(a-tHost>7000&&!UI.semHost){UI.semHost=1;render()}else if(a-tHost<=7000&&UI.semHost){UI.semHost=0;render()}
  }
},250);
let trancaTela=null;
async function acesa(){try{if(navigator.wakeLock&&!document.hidden&&R)trancaTela=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden||!R)return;acesa();tHost=Date.now();R.acorda();if(S&&souHost()&&!recup)manda();else R.manda('oi',{id:meuId})});
