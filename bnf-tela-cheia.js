/* ================================================================
   BNF GAMES — Tela cheia em todo o portal
   Inclua no final do <body>, junto dos outros scripts compartilhados:

   <script src="./bnf-tela-cheia.js"></script>

   - Mostra uma aba discreta no meio da borda direita para entrar e sair da tela cheia.
   - Lembra a escolha: o navegador sai da tela cheia a cada troca de página e só
     deixa voltar depois de um toque ou clique; então o primeiro toque na página
     seguinte já devolve a tela cheia.
   - No iPhone (o Safari não tem tela cheia), a aba explica como adicionar o
     BNF GAMES à tela de início, que abre sem a barra do navegador.
   - Sem atalho de teclado: o Tecla e outros jogos usam todas as letras.
================================================================= */
(function(){
  if(window.__bnfTelaCheia)return;window.__bnfTelaCheia=1;
  var KEY='bnf_tela_cheia',d=document,de=d.documentElement;
  var get=function(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}};
  var set=function(v){try{v?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY)}catch(e){}};
  var pode=!!(de.requestFullscreen||de.webkitRequestFullscreen);
  var ativo=function(){return !!(d.fullscreenElement||d.webkitFullscreenElement)};
  var app=(window.matchMedia&&(matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches))||navigator.standalone===true;
  var ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(app)return; /* aberto pela tela de início: já está sem a barra do navegador */
  if(!pode&&!ios)return;

  var entrar=function(){var f=de.requestFullscreen||de.webkitRequestFullscreen;try{var p=f.call(de,{navigationUI:'hide'});if(p&&p.catch)p.catch(function(){})}catch(e){}};
  var sair=function(){var f=d.exitFullscreen||d.webkitExitFullscreen;try{var p=f&&f.call(d);if(p&&p.catch)p.catch(function(){})}catch(e){}};

  var css=d.createElement('style');
  css.textContent='#bnf-tc{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:2147483000;width:30px;height:44px;border:0;border-radius:10px 0 0 10px;background:rgba(15,20,25,.62);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:.55;transition:opacity .2s,width .2s;padding:0;box-shadow:0 2px 10px rgba(0,0,0,.25);-webkit-tap-highlight-color:transparent}'+
    '#bnf-tc:hover,#bnf-tc:focus-visible{opacity:1;width:38px;outline:none}#bnf-tc svg{width:18px;height:18px}'+
    '#bnf-tc-dica{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px;font:15px/1.45 system-ui,-apple-system,sans-serif}'+
    '#bnf-tc-dica div{background:#fff;color:#111;border-radius:14px;padding:18px 18px 14px;max-width:420px;width:100%}#bnf-tc-dica b{display:block;font-size:17px;margin-bottom:6px}#bnf-tc-dica ol{margin:8px 0 12px;padding-left:20px}#bnf-tc-dica button{width:100%;padding:11px;border:0;border-radius:9px;background:#111;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}'+
    'html.bnf-tc-on #bnf-tc{opacity:.35}';
  d.head.appendChild(css);

  var ICON_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var ICON_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  var b=d.createElement('button');b.id='bnf-tc';b.type='button';

  var atualiza=function(){var on=ativo();b.innerHTML=on?ICON_OFF:ICON_ON;var t=on?'Sair da tela cheia':'Tela cheia';b.title=t;b.setAttribute('aria-label',t);de.classList.toggle('bnf-tc-on',on)};

  var dica=function(){if(d.getElementById('bnf-tc-dica'))return;var o=d.createElement('div');o.id='bnf-tc-dica';
    o.innerHTML='<div role="dialog" aria-label="Tela cheia no iPhone"><b>Tela cheia no iPhone</b>O Safari não deixa sites ocuparem a tela inteira. Para jogar sem a barra do navegador:<ol><li>Toque em <b style="display:inline;font-size:inherit">Compartilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b style="display:inline;font-size:inherit">Adicionar à Tela de Início</b>.</li><li>Abra o BNF GAMES pelo ícone criado.</li></ol><button type="button">Entendi</button></div>';
    o.addEventListener('click',function(e){if(e.target===o||e.target.tagName==='BUTTON')o.remove()});d.body.appendChild(o)};

  var alterna=function(){if(!pode){dica();return}if(ativo()){set(false);sair()}else{set(true);entrar()}};
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();alterna()});

  var saindo=false;window.addEventListener('pagehide',function(){saindo=true});
  var muda=function(){atualiza();if(!ativo()&&!saindo&&!d.hidden){/* saiu pelo Esc ou pelo botão: respeita a escolha */set(false)}};
  d.addEventListener('fullscreenchange',muda);d.addEventListener('webkitfullscreenchange',muda);

  /* voltar à tela cheia no primeiro toque da página seguinte */
  if(pode&&get()){var volta=function(e){if(e&&e.target&&e.target.closest&&e.target.closest('#bnf-tc'))return;d.removeEventListener('pointerdown',volta,true);d.removeEventListener('keydown',volta,true);if(get()&&!ativo())entrar()};
    d.addEventListener('pointerdown',volta,true);d.addEventListener('keydown',volta,true)}


  var monta=function(){atualiza();d.body.appendChild(b)};
  if(d.body)monta();else d.addEventListener('DOMContentLoaded',monta);
})();
