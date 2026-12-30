'use strict';
/* FANÁTICO · jogos que valem para todos os clubes: pênaltis, palavra secreta, caça-palavras, fila do tempo e mosaico.
   Cada jogo: n (nome), d (descrição), como (regra), ini(c) devolve o estado J, tela() devolve o HTML, a{ação(v)} trata os toques.
   Terminar é sempre termina(estrelas, título, texto). Nada de sorteio dentro de tela(). */
const JOGOS={};let J=null;let relogio=null;
const paraRelogio=()=>{clearTimeout(relogio);relogio=null};

/* ---------- pênaltis ---------- */
JOGOS.pen={n:'Pênaltis',d:'Acerte para marcar, julgue para defender.',como:'Cinco cobranças para cada lado. Responda certo para fazer o gol. Quando o rival bate, diga se a frase é verdadeira ou falsa para defender. Você tem 25 segundos por lance.',
  ini(c){const X=COMPLETO[c.n];let q,v;if(X){q=inedito(c.n,'perg',X.perg,8).map(p=>({t:p[0],...alt(p[1],p[2]),w:p[3]}));v=inedito(c.n,'vf',X.vf,8).map(p=>({t:p[0],ok:!!p[1],w:p[2]}))}
    else if(c===BR){q=geraBR(8);v=geraVF(BR,8)}else{q=geraPerg(c,8);v=geraVF(c,8)}
    return{q,v,i:0,eu:[],ele:[],r:null,riv:rival(c)}},
  liga(){paraRelogio();if(J.r===null)relogio=setTimeout(()=>{if(J&&J.k==='pen'&&J.r===null){act('resp','-1')}},25000)},
  tela(){const meu=J.i%2===0,q=meu?J.q[J.i>>1]:J.v[J.i>>1],r=J.r,placar=(l,n)=>Array.from({length:Math.max(5,l.length)},(_,i)=>`<i class="${l[i]===undefined?'':l[i]?'g':'e'}"></i>`).join('');
    const gols=l=>l.filter(Boolean).length,cena=r===null?'':meu?(r.ok?'gol':'def'):(r.ok?'def riv':'gol riv');
    return `<div class="placar"><div>${escudo(J.c,34)}<b>${esc(J.c.sg)}</b><span class="bol">${placar(J.eu)}</span></div><strong>${gols(J.eu)} <small>x</small> ${gols(J.ele)}</strong><div>${escudo(J.riv,34)}<b>${esc(J.riv.sg)}</b><span class="bol">${placar(J.ele)}</span></div></div>
    <div class="trave ${cena}" data-l="${r?r.l:0}" aria-hidden="true"><div class="rede"></div><div class="gol-g" style="--g:${meu?J.riv.c1:J.c.c1};--gb:${meu?J.riv.c2:J.c.c2}"><b></b></div><div class="bola"></div>${r?`<em>${meu?(r.ok?'GOL!':'PEGOU!'):(r.ok?'DEFENDEU!':'GOL DELES')}</em>`:''}</div>
    <div class="cartao perg">${r===null?`<div class="tempo"><i></i></div>`:''}<p class="vez">${meu?'Sua cobrança':'Defenda: verdade ou mentira?'}${J.i>9?' · alternadas':''}</p><h2>${esc(q.t)}</h2>
    <div class="ops ${meu?'':'dois'}">${(meu?q.o:['Verdade','Mentira']).map((o,k)=>{const certo=meu?k===q.c:(k===0)===q.ok;return `<button data-a="resp" data-v="${k}" ${r?'disabled':''} ${DEV&&certo?'data-ok':''} class="${r?(certo?'certa':r.v===k?'errada':'apaga'):''}">${esc(o)}</button>`}).join('')}</div>
    ${r?`<p class="porque"><b>${r.ok?'Certo.':r.v<0?'O tempo acabou.':'Errado.'}</b> ${esc(q.w)}</p><button class="bt" data-a="segue" data-foco>${J.fim?'Ver o resultado':J.i%2?'Próxima cobrança':'Vez do rival'}</button>`:''}</div>`},
  depois(){this.liga()},
  a:{resp(v){if(J.r!==null)return;paraRelogio();v=+v;const meu=J.i%2===0,q=meu?J.q[J.i>>1]:J.v[J.i>>1],ok=v>=0&&(meu?v===q.c:(v===0)===q.ok);J.r={v,ok,l:Math.floor(RND()*3)};
      if(meu)J.eu.push(ok);else J.ele.push(!ok);if(meu?ok:ok)SOM[meu?'gol':'ok']();else SOM.no();
      const g=l=>l.filter(Boolean).length;J.fim=J.i%2===1&&J.i>=9&&(g(J.eu)!==g(J.ele)||J.i>=15)},
    segue(){if(J.r===null)return;if(!J.fim){J.i++;J.r=null;return}const e=J.eu.filter(Boolean).length,r=J.ele.filter(Boolean).length,s=e>r?(e>=5&&r<=1?3:e>=4?2:1):0;
      termina(s,e>r?'Vitória nos pênaltis':e===r?'Ninguém errou o suficiente':'O rival levou',`${J.c.n} ${e} x ${r} ${J.riv.n}. ${s===3?'Cobrança perfeita.':'Para três estrelas, marque os cinco e leve no máximo um.'}`)}}};

/* ---------- palavra secreta ---------- */
JOGOS.termo={n:'Palavra secreta',d:'Descubra a palavra em seis tentativas.',como:'Digite uma palavra com o número certo de letras. Cor cheia: letra no lugar certo. Contorno: a letra existe, mas em outra posição. Sem acentos.',
  ini(c){const X=COMPLETO[c.n],l=X?X.pal:palavras(c),p=inedito(c.n,'pal',l,1)[0];return{p:p[0],dica:p[1],t:[],at:'',av:''}},
  nota(t){const p=J.p,r=Array(p.length).fill(0),s=[...p];[...t].forEach((l,i)=>{if(p[i]===l){r[i]=2;s[i]=''}});[...t].forEach((l,i)=>{if(!r[i]&&s.includes(l)){r[i]=1;s[s.indexOf(l)]=''}});return r},
  tela(){const n=J.p.length,ls=[];for(let i=0;i<6;i++){const t=J.t[i],r=t?this.nota(t):[],x=t||(i===J.t.length?J.at:'');ls.push(`<div class="tl">${Array.from({length:n},(_,k)=>`<i class="${t?['n','q','s'][r[k]]:x[k]?'d':''}">${x[k]||''}</i>`).join('')}</div>`)}
    const est={};J.t.forEach(t=>this.nota(t).forEach((v,i)=>est[t[i]]=Math.max(est[t[i]]===undefined?-1:est[t[i]],v)));
    return `<div class="cartao termo" style="--n:${n}"><p class="vez">Dica</p><h2>${esc(J.dica)}</h2><div class="tg">${ls.join('')}</div><p class="aviso" role="status">${esc(J.av)}</p></div>
    <div class="tec">${['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map((l,i)=>`<div>${i===2?'<button class="lg" data-a="ok">Enter</button>':''}${[...l].map(k=>`<button data-a="tec" data-v="${k}" class="${est[k]===undefined?'':['n','q','s'][est[k]]}">${k}</button>`).join('')}${i===2?'<button class="lg" data-a="del" aria-label="Apagar">⌫</button>':''}</div>`).join('')}</div>`},
  a:{tec(v){J.av='';if(J.at.length<J.p.length){J.at+=v;SOM.tap()}},del(){J.at=J.at.slice(0,-1);J.av=''},
    ok(){if(J.at.length<J.p.length){J.av=`Faltam ${J.p.length-J.at.length} letras.`;return}const t=J.at;J.t.push(t);J.at='';
      if(t===J.p){const k=J.t.length;termina(k<=3?3:k<=5?2:1,'Achou a palavra',`Era ${J.p}, em ${k} ${k===1?'tentativa':'tentativas'}.`)}else if(J.t.length===6)termina(0,'Acabaram as tentativas',`A palavra era ${J.p}: ${J.dica.toLowerCase()}.`);else SOM.no()}}};

/* ---------- caça-palavras ---------- */
JOGOS.caca={n:'Caça-palavras',d:'Seis palavras escondidas na arquibancada.',como:'Arraste o dedo da primeira à última letra. Também dá para tocar nas duas pontas. As palavras vão para a direita, para baixo ou na diagonal.',
  ini(c){const X=COMPLETO[c.n];let l=X?X.caca.slice():palavras(c).map(p=>p[0]);const base=X?[]:['TORCIDA','MANTO','GOLEIRO','ESTADIO','BANDEIRA','GRITO'];l=X?inedito(c.n,'caca',l,6):mix(l).slice(0,5);for(const b of base)if(l.length<6&&!l.includes(b))l.push(b);
    const W=9,H=10,D=[[1,0],[0,1],[1,1],[1,-1]];let g,pos;for(let t=0;t<400;t++){g=Array.from({length:H},()=>Array(W).fill(''));pos=[];let ok=true;for(const w of l.slice().sort((a,b)=>b.length-a.length)){let f=false;for(let k=0;k<80&&!f;k++){const[dx,dy]=pick(D),x=Math.floor(RND()*W),y=Math.floor(RND()*H),ex=x+dx*(w.length-1),ey=y+dy*(w.length-1);if(ex<0||ex>=W||ey<0||ey>=H)continue;if([...w].every((q,i)=>{const z=g[y+dy*i][x+dx*i];return!z||z===q})){[...w].forEach((q,i)=>g[y+dy*i][x+dx*i]=q);pos.push({w,x,y,ex,ey});f=true}}if(!f){ok=false;break}}if(ok)break}
    g=g.map(r=>r.map(q=>q||pick([...'AEIOURSTLNMCDPBGV'])));return{g,pos,ach:[],sel:null,t0:Date.now(),W,H}},
  tela(){const dentro=(x,y)=>J.ach.some(w=>{const p=J.pos.find(q=>q.w===w),n=p.w.length-1,dx=Math.sign(p.ex-p.x),dy=Math.sign(p.ey-p.y);for(let i=0;i<=n;i++)if(p.x+dx*i===x&&p.y+dy*i===y)return true;return false});
    return `<div class="cartao"><div class="lista">${J.pos.map(p=>`<span class="${J.ach.includes(p.w)?'ok':''}" ${DEV?`data-p="${p.x},${p.y},${p.ex},${p.ey}"`:''}>${p.w}</span>`).join('')}</div><div class="cg" id="cg" style="--w:${J.W}">${J.g.map((r,y)=>r.map((q,x)=>`<button data-a="cel" data-v="${x},${y}" class="${dentro(x,y)?'ok':''} ${J.sel&&J.sel[0]===x&&J.sel[1]===y?'sel':''}">${q}</button>`).join('')).join('')}</div><p class="nota">Três estrelas em até 1 min 30 s.</p></div><button class="bt vazio" data-a="desiste">Desistir</button>`},
  confere(a,b){const p=J.pos.find(q=>!J.ach.includes(q.w)&&((q.x===a[0]&&q.y===a[1]&&q.ex===b[0]&&q.ey===b[1])||(q.x===b[0]&&q.y===b[1]&&q.ex===a[0]&&q.ey===a[1])));if(!p){SOM.no();return}J.ach.push(p.w);SOM.ok();
    if(J.ach.length===J.pos.length){const s=Math.round((Date.now()-J.t0)/1000);termina(s<=90?3:s<=180?2:1,'Achou todas',`Seis palavras em ${s} segundos.`)}},
  depois(){const el=document.getElementById('cg');if(!el)return;let a=null,ult=null;const de=e=>{const b=document.elementFromPoint(e.clientX,e.clientY);return b&&b.dataset&&b.dataset.a==='cel'?b.dataset.v.split(',').map(Number):null};
    const pinta=(p,q)=>{const dx=q[0]-p[0],dy=q[1]-p[1],n=Math.max(Math.abs(dx),Math.abs(dy)),reto=dx===0||dy===0||Math.abs(dx)===Math.abs(dy);[...el.children].forEach((b,i)=>{const x=i%J.W,y=Math.floor(i/J.W);let on=false;if(reto)for(let k=0;k<=n;k++)if(p[0]+Math.sign(dx)*k===x&&p[1]+Math.sign(dy)*k===y)on=true;b.classList.toggle('sel',on)})};
    el.onpointerdown=e=>{a=de(e);ult=a;if(a&&!J.sel)pinta(a,a)};el.onpointermove=e=>{if(!a||!e.buttons&&e.pointerType==='mouse')return;const p=de(e);if(p&&(p[0]!==ult[0]||p[1]!==ult[1])){ult=p;pinta(a,p)}};
    el.onpointerup=()=>{if(a&&ult&&(a[0]!==ult[0]||a[1]!==ult[1])){J.sel=null;const p=a,q=ult;a=null;JOGOS.caca.pula=1;setTimeout(()=>JOGOS.caca.pula=0,60);JOGOS.caca.confere(p,q);render()}a=null}},
  a:{cel(v){if(JOGOS.caca.pula)return;const p=v.split(',').map(Number);if(!J.sel)J.sel=p;else{const a=J.sel;J.sel=null;if(a[0]!==p[0]||a[1]!==p[1])JOGOS.caca.confere(a,p)}},desiste(){const f=J.pos.filter(p=>!J.ach.includes(p.w)).map(p=>p.w);termina(0,'Ficou para a próxima',`Faltou achar: ${f.join(', ')}.`)}}};

/* ---------- linha do tempo ---------- */
JOGOS.tempo={n:'Linha do tempo',d:'Encaixe cada fato entre os outros.',como:'Uma carta por vez. Toque no espaço onde ela entra, da mais antiga à mais nova. O ano só aparece depois.',
  ini(c){const X=COMPLETO[c.n];let l;if(X)l=inedito(c.n,'ev',X.ev,7);else{const p=mix(CLUBES.filter(x=>x!==c&&(x.uf===c.uf||'AB'.includes(x.d)))),a=[c.ano];l=[[c.ano,'Nasce '+oC(c)]];for(const x of p){if(l.length===7)break;if(a.every(y=>Math.abs(y-x.ano)>=2)){a.push(x.ano);l.push([x.ano,`Nasce ${oC(x)} (${x.uf})`])}}l=mix(l)}
    return{mesa:[l[0]],mao:l.slice(1),err:0,r:null,tot:l.length-1}},
  tela(){const at=J.mao[0],v=i=>`<button class="vao" data-a="poe" data-v="${i}" ${DEV&&at&&(i===0||J.mesa[i-1][0]<=at[0])&&(i===J.mesa.length||J.mesa[i][0]>=at[0])?'data-ok':''} aria-label="Colocar aqui">Aqui</button>`;
    return `<div class="cartao"><p class="vez">Onde entra? · ${J.tot-J.mao.length+1} de ${J.tot}</p><h2>${esc(at[1])}</h2><p class="porque" role="status">${J.r?`<b>${J.r.ok?'Certo.':'Fora do lugar.'}</b> ${esc(J.r.t)}`:'Do mais antigo, em cima, para o mais novo.'}</p></div><div class="linha">${v(0)}${J.mesa.map((e,i)=>`<div class="fato ${J.r&&J.r.e===e?(J.r.ok?'ok':'no'):''}"><b>${e[0]}</b><span>${esc(e[1])}</span></div>${v(i+1)}`).join('')}</div>`},
  a:{poe(i){i=+i;const e=J.mao[0],m=J.mesa,ok=(i===0||m[i-1][0]<=e[0])&&(i===m.length||m[i][0]>=e[0]);if(!ok){J.err++;i=m.findIndex(x=>x[0]>e[0]);if(i<0)i=m.length;SOM.no()}else SOM.ok();m.splice(i,0,e);J.mao.shift();J.r={ok,e,t:`${e[1]}: ${e[0]}.`};
    if(!J.mao.length)termina(J.err===0?3:J.err<=2?2:J.err<=3?1:0,J.err?'Linha montada':'Linha perfeita',J.err?`${J.err} ${J.err===1?'carta':'cartas'} fora do lugar.`:'Todas as cartas no lugar certo.',`<div class="linha fimv">${m.map(x=>`<div class="fato"><b>${x[0]}</b><span>${esc(x[1])}</span></div>`).join('')}</div>`)}}};

/* ---------- mosaico (nonograma) ---------- */
const dicas=l=>{const r=[];let n=0;for(const v of l){if(v)n++;else if(n){r.push(n);n=0}}if(n)r.push(n);return r.length?r:[0]};
/* resolve só pela lógica de linhas; onde a lógica trava, a casa já vem aberta (assim todo mosaico tem solução sem chute) */
function abreMos(G){const N=10,E=Array.from({length:N},()=>Array(N).fill(-1)),dadas=[],linhas=(d,cur)=>{const r=[],go=(i,p,a)=>{if(i===d.length){const x=a.concat(Array(N-a.length).fill(0));if(x.every((v,k)=>cur[k]<0||cur[k]===v))r.push(x);return}const resto=d.slice(i+1).reduce((s,x)=>s+x+1,0);for(let q=p;q+d[i]+resto<=N;q++){const b=a.concat(Array(q-a.length).fill(0),Array(d[i]).fill(1));if(i<d.length-1)b.push(0);go(i+1,b.length,b)}};if(d[0]===0)return[Array(N).fill(0)];go(0,0,[]);return r};
  const R=G.map(dicas),C=G[0].map((_,x)=>dicas(G.map(r=>r[x])));for(let g=0;g<120;g++){let mud=false;for(let i=0;i<N;i++){for(const eixo of[0,1]){const cur=eixo?E.map(r=>r[i]):E[i],op=linhas(eixo?C[i]:R[i],cur);for(let k=0;k<N;k++)if(cur[k]<0){const v=op[0][k];if(op.every(o=>o[k]===v)){if(eixo)E[k][i]=v;else E[i][k]=v;mud=true}}}}
    if(E.every(r=>r.every(v=>v>=0)))break;if(!mud){let f=null;for(let y=0;y<N&&!f;y++)for(let x=0;x<N;x++)if(E[y][x]<0){f=[x,y];break}E[f[1]][f[0]]=G[f[1]][f[0]];dadas.push(f)}}return dadas}
JOGOS.mos={n:'Mosaico da torcida',d:'Levante os cartões certos e revele o desenho.',como:'Os números dizem quantos cartões seguidos sobem em cada fila e coluna. 3 2 quer dizer três juntos, um vão e mais dois. Use o X para marcar onde não sobe ninguém. Seis erros encerram o jogo.',
  ini(c){const X=COMPLETO[c.n],l=X?X.mos:['bola','taca','camisa','estrela','coracao','apito','bandeira','trave'],k=inedito(c.n,'mos',l,1)[0],G=MOS[k].map(r=>[...r].map(q=>q==='#'?1:0)),e=Array.from({length:10},()=>Array(10).fill(0));abreMos(G).forEach(([x,y])=>e[y][x]=G[y][x]?1:2);return{d:k,G,e,err:0,x:0}},
  tela(){const G=J.G,R=G.map(dicas),C=G[0].map((_,x)=>dicas(G.map(r=>r[x]))),feito=(l,g)=>l.every((v,i)=>!g[i]||v===1);
    return `<div class="cartao"><p class="vez">Erros: ${J.err} de 6</p><div class="mg"><span></span>${C.map((d,x)=>`<span class="mc ${feito(J.e.map(r=>r[x]),G.map(r=>r[x]))?'ok':''}">${d.map(n=>`<b>${n}</b>`).join('')}</span>`).join('')}${G.map((r,y)=>`<span class="mr ${feito(J.e[y],r)?'ok':''}">${R[y].map(n=>`<b>${n}</b>`).join('')}</span>${r.map((v,x)=>`<button data-a="mc" data-v="${x},${y}" ${DEV&&v&&!J.e[y][x]?'data-ok':''} class="${['','on','xis'][J.e[y][x]]}${x===4?' m5':''}${y===4?' l5':''}" aria-label="Fila ${y+1}, coluna ${x+1}${['',', cartão levantado',', marcado com X'][J.e[y][x]]}"></button>`).join('')}`).join('')}</div>
    <div class="modo" role="group" aria-label="Modo"><button data-a="modo" data-v="0" class="${J.x?'':'on'}" aria-pressed="${!J.x}">Levantar</button><button data-a="modo" data-v="1" class="${J.x?'on':''}" aria-pressed="${!!J.x}">Marcar X</button></div></div>`},
  a:{modo(v){J.x=+v},mc(v){const[x,y]=v.split(',').map(Number);if(J.x){if(J.e[y][x]!==1)J.e[y][x]=J.e[y][x]===2?0:2;SOM.tap();return}if(J.e[y][x])return;if(J.G[y][x]){J.e[y][x]=1;SOM.tap()}else{J.e[y][x]=2;J.err++;SOM.no()}
    const des=()=>`<div class="mfim">${mosaico(MOS[J.d],{'#':'var(--ac)'},'entra')}</div>`;
    if(J.G.every((r,b)=>r.every((q,a)=>!q||J.e[b][a]===1)))termina(J.err===0?3:J.err<=2?2:1,MOSN[J.d],J.err?`Mosaico completo com ${J.err} ${J.err===1?'erro':'erros'}.`:'Mosaico completo sem errar um cartão.',des());else if(J.err>=6)termina(0,'O mosaico não subiu','Seis erros. Tente de novo com outro desenho.')}}};
