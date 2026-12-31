/* Modo Live nos jogos normais: um lugar fixo na tela para a câmera de quem joga, em qualquer jogo.
   S.cj: on ligado; p canto (te, td, be, bd); t tamanho (p, m, g); f fonte (1 câmera do aparelho, 0 só o espaço, para o OBS).
   A caixa fica fora do #app, para a imagem não piscar quando a tela é redesenhada. A imagem não sai do aparelho. */
const CJ={s:null,st:'',n:0,el:document.createElement('div')};
CJ.el.id='cjc';CJ.el.innerHTML='<video muted playsinline autoplay></video><button type="button"></button>';document.body.appendChild(CJ.el);
const CJM={pede:'Permita o uso da câmera no aviso do navegador.',nao:'A câmera está bloqueada. Libere no navegador e toque aqui.',sem:'Nenhuma câmera encontrada. Toque para tentar de novo.',uso:'A câmera está em uso por outro programa. Toque para tentar de novo.'};
const cjVale=()=>S.cj.on&&UI.v!=='live'&&UI.v!=='plat';
/* na partida contra o chat, a câmera vai para o lugar reservado na tela dela */
const cjVaga=()=>{const e=S.cj.on&&S.cj.f&&UI.v==='live'&&app.querySelector('aside .cam'),r=e&&e.getBoundingClientRect();return r&&r.width?r:null};
function cjPara(){CJ.n++;if(CJ.s)CJ.s.getTracks().forEach(t=>t.stop());CJ.s=null;CJ.st='';CJ.el.firstChild.srcObject=null}
async function cjLiga(){const n=++CJ.n,md=navigator.mediaDevices;CJ.st='pede';cjPinta();let s=null,e=null;
  try{if(!md||!md.getUserMedia)throw{name:'NotFoundError'};s=await md.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}}})}catch(x){e=x}
  if(n!==CJ.n){if(s)s.getTracks().forEach(t=>t.stop());return}
  if(s){CJ.s=s;CJ.st='ok';CJ.el.firstChild.srcObject=s;s.getVideoTracks()[0].onended=()=>{if(CJ.s===s){cjPara();CJ.st='uso';cjPinta()}}}
  else CJ.st=e.name==='NotAllowedError'?'nao':e.name==='NotReadableError'?'uso':'sem';cjPinta()}
function cjPinta(){const v=cjVale(),h=document.documentElement,e=CJ.el.style;h.className=h.className.replace(/\bcj\S*/g,'').trim();if(v)h.classList.add('cj','cj-'+S.cj.p[0],'cj-'+S.cj.p[1]+'l','cj-t'+S.cj.t);else app.style.zoom='';
  /* mede só depois de tirar as classes: elas empurram a página */const g=cjVaga();if(g)h.classList.add('cj-lv','cj-ve');e.left=g?g.left+'px':'';e.top=g?g.top+'px':'';e.width=g?g.width+'px':'';e.height=g?g.height+'px':'';e.right=e.bottom=g?'auto':'';
  CJ.el.classList.toggle('vid',CJ.st==='ok');const b=CJ.el.lastChild,t=(v||g)&&S.cj.f?CJM[CJ.st]||'':'';b.textContent=t;b.hidden=!t;b.disabled=CJ.st==='pede'}
/* no computador, com a câmera ligada, o jogo cresce ou encolhe para preencher a altura da tela sem rolagem.
   Dentro do mesmo jogo só encolhe, para nada pular quando aparece a explicação */
let cjZ=0,cjK=null;
function cjAjusta(){app.style.zoom='';if(!cjVale()||innerWidth<1000||!['jogo','passa','fim','fimp'].includes(UI.v))return;const m=app.querySelector('main'),k=UI.v==='jogo'&&!UI.como?J:UI.v+(UI.como?'c':'');if(!m)return;
  const z=Math.max(.6,Math.min(1.6,innerHeight/app.offsetHeight,app.offsetWidth/(m.offsetWidth+30)));if(k!==cjK){cjK=k;cjZ=z}else cjZ=Math.min(cjZ,z);app.style.zoom=cjZ.toFixed(3)}
addEventListener('resize',()=>{cjK=null;cjAjusta();cjPinta()});
/* chamada depois de cada desenho da tela */
function cjSinc(){const quer=(cjVale()||cjVaga())&&S.cj.f;if(quer&&!CJ.st)cjLiga();else if(!quer&&CJ.st)cjPara();cjPinta();cjAjusta()}
CJ.el.lastChild.onclick=()=>{cjPara();cjLiga()};
const cjSeg=(k,l)=>`<div class="seg" role="group">${l.map(([v,t])=>`<button data-a="cjOp" data-v="${k}:${v}" class="${String(S.cj[k])===String(v)?'on':''}" aria-pressed="${String(S.cj[k])===String(v)}">${t}</button>`).join('')}</div>`;
function vCj(){tema(HOME);const o=S.cj;return `${topo('Modo Live','home')}<main class="home cjt"><div><h1>Jogue com a sua câmera</h1><p>Escolha qualquer um dos 160 times e qualquer jogo: Jogo rápido, Campanha, Escalação, Mosaico e os outros. A câmera fica sempre no canto.</p></div>
  <div class="cpo"><b>Câmera</b>${cjSeg('f',[[1,'Mostrar a minha'],[0,'Só o espaço']])}<small>${o.f?'A imagem aparece só na sua tela. O jogo não grava nem envia.':'Para quem usa OBS ou outro programa e coloca a câmera por cima.'}</small></div>
  <div class="cpo"><b>Lugar</b><div class="tela" role="group" aria-label="Lugar da câmera">${[['te','Em cima, à esquerda'],['td','Em cima, à direita'],['be','Embaixo, à esquerda'],['bd','Embaixo, à direita']].map(([v,t])=>`<button data-a="cjOp" data-v="p:${v}" class="${o.p===v?'on':''}" aria-label="${t}" aria-pressed="${o.p===v}"></button>`).join('')}</div></div>
  <div class="cpo"><b>Tamanho</b>${cjSeg('t',[['p','Pequena'],['m','Média'],['g','Grande']])}</div>
  ${o.on?'<button class="bt" data-a="home">Escolher o jogo</button><button class="bt vazio" data-a="cjOn" data-v="0">Desligar a câmera</button>':'<button class="bt" data-a="cjOn" data-v="1">Ligar e escolher o jogo</button>'}
  <div class="jogos">${linha('aovivo','','raj','Jogar contra o chat','Uma partida à parte, com o time que você escolher. O público responde pela sala ou pela Twitch.','','lv0')}</div></main>${pe()}`}
Object.assign(AC_,{cj(){AC_.home();UI.v='cj';SOM.tap()},cjOp(v){const[k,x]=v.split(':');S.cj[k]=k==='f'?+x:x;salva();SOM.tap()},cjOn(v){S.cj.on=+v;salva();SOM.tap();if(+v)AC_.home()}});
if(/live/.test(location.hash)&&UI.v==='home'){AC_.cj();render()}else cjSinc();
