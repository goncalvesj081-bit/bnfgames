'use strict';
/* FANÁTICO · ranking de acertos (funções em docs/fanatico-ranking.sql). Nada é enviado antes de a pessoa escolher um apelido.
   S.rk: tk (segredo do aparelho), ap, torce, fila {clube: acertos ainda não enviados}, envio (lote em curso, repetido se a rede cair) */
const RK_ON=(!DEV||/rank/.test(location.hash));let rkU={sem:1,cl:null,msg:'',seq:0},rkInd=false;
const uid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
/* cada resposta certa vale 1; palavra secreta, mosaico e clube misterioso valem 5 quando resolvidos */
function acertosDe(j,e){switch(j.k){case'pen':return j.eu.filter(Boolean).length+j.ele.filter(x=>!x).length;case'mapa':case'duelo':case'quem':case'cald':case'raj':case'par':return j.ac||0;case'escal':return j.ok.filter(Boolean).length-(j.dado||0);case'con':case'caca':return j.ach.length-(j.dado||0);case'tempo':return Math.max(0,j.tot-j.err);default:return e?5:0}}
function rkSoma(c,n){if(!n)return;S.rk.fila[c.n]=(S.rk.fila[c.n]||0)+n;salva();rkEnvia()}
async function rpc(f,d){const r=await fetch(window.BNF_SUPABASE_URL+'/rest/v1/rpc/'+f,{method:'POST',headers:{'content-type':'application/json',apikey:window.BNF_SUPABASE_ANON_KEY},body:JSON.stringify(d)});if(!r.ok)throw Error(r.status);const t=await r.text();return t?JSON.parse(t):null}
async function rkEnvia(){const k=S.rk;if(!RK_ON||!k.tk||rkInd)return'ok';rkInd=true;let r='rede';
  try{if(!k.envio&&Object.keys(k.fila).length){let s=150;const it={};for(const c in k.fila){const n=Math.min(s,k.fila[c]);if(!n)break;it[c]=n;s-=n;k.fila[c]-=n;if(!k.fila[c])delete k.fila[c]}k.envio={id:uid(),it};salva()}
    const e=k.envio;r=await rpc('bnf_fan_envia',{p_token:k.tk,p_apelido:k.ap,p_torce:k.torce,p_envio:e&&e.id,p_itens:e?e.it:{}});if(r==='ok'||r==='invalido'){k.envio=null;salva()}}catch(x){}
  rkInd=false;if(k.tk&&(r==='espera'||r==='ok'&&Object.keys(k.fila).length))setTimeout(rkEnvia,6000);return r}
const RKM={apelido:'Use de 2 a 16 letras ou números, sem palavrão.',em_uso:'Alguém já usa esse apelido. Tente outro.',rede:'Sem conexão com o ranking. Tente de novo daqui a pouco.',invalido:'Não deu para salvar. Tente de novo.',limite:'Você chegou ao limite de acertos de hoje no ranking.',espera:''};
function vRank(){tema(UI.c||HOME);const k=S.rk,pend=Object.values(k.fila).reduce((a,b)=>a+b,0);
  return `${topo('Ranking',UI.org?'home':UI.c?'clube':'mais',UI.c?UI.c.n:'')}<main class="jogo rkm"><p class="nota">Quem acerta mais perguntas no país.</p>
  <div class="modo" role="group" aria-label="Período"><button data-a="rkSem" data-v="1" class="${rkU.sem?'on':''}" aria-pressed="${!!rkU.sem}">Esta semana</button><button data-a="rkSem" data-v="0" class="${rkU.sem?'':'on'}" aria-pressed="${!rkU.sem}">Geral</button></div>
  <label class="busca">Acertos em<select data-rk="cl"><option value="">Todos os álbuns</option>${[BR,...CLUBES.slice().sort((a,b)=>a.n.localeCompare(b.n,'pt'))].map(c=>`<option value="${esc(c.n)}" ${rkU.cl===c.n?'selected':''}>${c===BR?'Modo Brasil':esc(c.n)}</option>`).join('')}</select></label>
  <div id="rkl" class="rkl" aria-live="polite"><p class="nota centro">Carregando o ranking.</p></div>
  ${k.tk?`<details class="cartao" ${rkU.msg?'open':''}><summary>${esc(k.ap)}: trocar apelido ou sair</summary><form id="rkf">`:`<form class="cartao" id="rkf"><h2>Entre no ranking</h2><p class="porque">Todo mundo vê o apelido, o clube e os acertos. Não use seu nome completo.${pend?` Você já tem ${pend} ${pend===1?'acerto':'acertos'} para somar.`:''}</p>`}
  <label class="busca">Apelido<input id="rka" maxlength="16" autocomplete="off" value="${esc(k.ap)}" placeholder="De 2 a 16 letras"></label>
  <label class="busca">Seu clube<select id="rkc">${CLUBES.slice().sort((a,b)=>a.n.localeCompare(b.n,'pt')).map(c=>`<option ${(k.torce||S.ult||'Atlético-MG')===c.n?'selected':''}>${esc(c.n)}</option>`).join('')}</select></label>
  <button class="bt" type="submit">${k.tk?'Salvar':'Entrar no ranking'}</button><p class="aviso" id="rkm" role="status">${esc(rkU.msg)}</p>${k.tk?'<button class="bt vazio" type="button" data-a="rkSai">Sair e apagar meus acertos</button>':''}</form>${k.tk?'</details>':''}
  <p class="nota">Cada resposta certa vale 1. Palavra secreta, mosaico e clube misterioso valem 5. A semana começa na segunda-feira.</p></main>`}
async function rkCarrega(){const q=++rkU.seq,ok=()=>q===rkU.seq&&UI.v==='rank'&&document.getElementById('rkl');let h;
  try{if(!RK_ON)throw 0;await rkEnvia();const l=await rpc('bnf_fan_ranking',{p_token:S.rk.tk,p_clube:rkU.cl,p_semana:!!rkU.sem});
    const cam=(x,z)=>{const c=clube(x.torce);return c?camisa(c,z):'<i></i>'},vc=x=>esc(x.apelido)+(x.eu?' <small>(você)</small>':''),pd=l.length>2?l.slice(0,3):[],rs=l.slice(pd.length);
    h=l.length?(pd.length?`<ol class="podio">${pd.map((x,i)=>`<li class="p${i+1} ${x.eu?'eu':''}">${cam(x,i?58:78)}<span>${vc(x)}</span><div><b>${x.pos}º</b><strong>${x.acertos}</strong></div></li>`).join('')}</ol>`:'')+(rs.length?`<ol class="tab">${rs.map(x=>`<li class="${x.eu?'eu':''}"><b>${x.pos}º</b>${cam(x,38)}<span>${vc(x)}</span><strong>${x.acertos}</strong></li>`).join('')}</ol>`:''):`<div class="rkv">${icone('taca')}<p class="centro">Ninguém pontuou aqui ainda. O primeiro lugar está vago.</p></div>`}
  catch(e){h='<p class="nota centro">O ranking não carregou. Confira a conexão e abra de novo.</p>'}const el=ok();if(el)el.innerHTML=h}
document.addEventListener('submit',async e=>{if(e.target.id!=='rkf')return;e.preventDefault();const k=S.rk,ant={tk:k.tk,ap:k.ap,torce:k.torce},ap=document.getElementById('rka').value.trim().replace(/\s+/g,' '),m=t=>{rkU.msg=t;const a=document.getElementById('rkm');if(a)a.textContent=t};
  if(!/^[\p{L}\p{N}][\p{L}\p{N} _.-]{0,14}[\p{L}\p{N}]$/u.test(ap)){m(RKM.apelido);return}if(rkInd){m('Enviando seus acertos. Tente de novo em instantes.');return}
  m('Salvando.');Object.assign(k,{tk:k.tk||uid(),ap,torce:document.getElementById('rkc').value});const r=RK_ON?await rkEnvia():'rede';
  if(['ok','espera','limite'].includes(r)){salva();rkU.msg=r==='limite'?RKM.limite:'Pronto, seu nome está valendo.'}else{Object.assign(k,ant);salva();rkU.msg=RKM[r]||RKM.invalido}if(UI.v==='rank')render()});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.rk==='cl'){rkU.cl=e.target.value||null;rkCarrega()}});
