'use strict';
/* BOLEIRO · legado: identidade dos clubes, clássicos, manchetes (Gazeta da Bola), diário e consequências (fut),
   conquistas, prêmios, aposentadoria, galeria e a despedida em cartões. */
function toast(t){UI.toast=t;clearTimeout(toast.tm);toast.tm=setTimeout(()=>{UI.toast=null;if(typeof render==='function')render()},2600)}

/* ---------- identidade do clube (sem save: sai do nome) ---------- */
function idClube(c){const h=hashS(c.n),cul=c.ext?(c.f>=80?'massa':'trad'):c.por>=4?'massa':c.por>=3?'trad':/Bragantino|Novorizontino|Mirassol|Athletic|São Bernardo|Barra|Maringá/.test(c.n)?'emer':c.div==='D'?'int':c.f>=58?'form':'int';
  return {cul,org:ORGA[h%ORGA.length]+' '+ORGB[(h>>>5)%ORGB.length],jn:c.ext?hpick(EXTN,'jn'+c.n)+' '+hpick(EXTS,'js'+c.n):hNome('jn'+c.n),jnF:!c.ext&&hashS('jf'+c.n)%3===0,imp:JORNL[(h>>>9)%JORNL.length]+(c.ext?'':' ('+c.cid+')'),pres:c.ext?hpick(EXTN,'pr'+c.n)+' '+hpick(EXTS,'ps'+c.n):hNome('pres'+c.n)}}
function rivaisDe(id){const G=S.g,c=cl(id);if(!c||c.ext)return [];const ids=[];RIVAIS.forEach(([a,b])=>{const o=c.n===a?b:c.n===b?a:null;if(o){const x=G.clubs.find(k=>k.n===o);if(x)ids.push(x.id)}});
  if(!ids.length){const uf=G.clubs.filter(k=>k.id!==id&&k.uf===c.uf).sort((x,y)=>Math.abs(x.f-c.f)-Math.abs(y.f-c.f)||x.id-y.id)[0];if(uf)ids.push(uf.id)}return ids}

/* ---------- manchetes ---------- */
function notic(pr,tit,lin){const G=S.g;if(!G)return;G.nw.push({pr,tit,lin});if(pr>=7){G.mch=(G.mch||[]);G.mch.push({ano:G.ano,sem:G.sem,tit,pr});if(G.mch.length>60)G.mch.splice(0,G.mch.length-60)}}
function jornalSemana(){const G=S.g;const l=G.nw.slice().sort((a,b)=>b.pr-a.pr);const L=ligaMe()||G.lgs.A;
  if(L&&L.r>0&&l.length<3){const o=classif(L),lid=cl(o[0]);l.push({pr:1,tit:`${lid.n} lidera a ${compN(L.k)}`,lin:`${L.tab[o[0]].p} pontos em ${L.tab[o[0]].j} jogos.`})}
  if(l.length<3){const A=G.lgs.A;if(A&&A.r>0){const o=classif(A);l.push({pr:0,tit:`Série A: ${cl(o[0]).n} na frente`,lin:'A briga pelo título segue aberta.'})}}
  if(l.length<3)l.push({pr:0,tit:'Mercado da bola esquenta',lin:'Empresários circulam pelos CTs à procura de talentos.'});
  G.jorn=l.slice(0,3)}

/* ---------- diário e consequências ---------- */
function decisao(txt){const G=S.g;const id='d'+G.abs+'-'+G.dia.length;G.dia.push({id,ano:G.ano,sem:G.sem,t:'d',txt});if(G.dia.length>300)G.dia.splice(0,G.dia.length-300);DEC=id;return id}
function fut(sem,k,d){const G=S.g;G.fut.push({at:G.abs+sem,k,d:d||{},orig:DEC})}
function futDispara(){const G=S.g;const due=G.fut.filter(f=>f.at<=G.abs);G.fut=G.fut.filter(f=>f.at>G.abs);
  due.forEach(f=>{const fn=FUT[f.k];if(!fn)return;const r=fn(f.d)||{};const e=ef(r.e||{});const o=f.orig&&G.dia.find(x=>x.id===f.orig);
    G.dia.push({id:'c'+G.abs+'-'+G.dia.length,ano:G.ano,sem:G.sem,t:'c',txt:r.t+': '+r.txt,orig:f.orig||null});
    G.pop.push({k:'info',t:r.t,txt:r.txt,e,orig:o?`${o.txt} (semana ${o.sem} de ${o.ano})`:''})})}

/* ---------- conquistas ---------- */
function conq(k){if(!S||S.conq[k]||!CONQ[k])return;S.conq[k]={ano:S.g?S.g.ano:ANO0,ida:S.p.ida};toast('Conquista: '+CONQ[k][0]);snd('ok')}
function conqCheck(){const C=S.g.car;if(C.j>=100)conq('j100');if(C.j>=300)conq('j300');if(C.g>=50)conq('g50');if(C.g>=100)conq('g100');if(C.a>=50)conq('ass50');const p=patrimonio();if(p>=1e6)conq('milhao');if(p>=1e7)conq('dezmi')}

/* ---------- artilharia e prêmios fictícios (Gazeta da Bola) ---------- */
function artRank(L){const G=S.g,me=G.clube,rows=[];for(const id in L.art){const x=L.art[id];if(+id===me)continue;[0,1].forEach(i=>{if(x[i])rows.push({n:artNome(+id,i),cl:+id,g:x[i]})})}
  if(me!=null&&L.ids.includes(me)){G.time.forEach(t=>{if(t.gL)rows.push({n:t.n,cl:me,g:t.gL})})}
  const mg=G.temp.gl[L.k]||0;if(mg)rows.push({n:S.p.cam,cl:me,g:mg,me:1});
  return rows.sort((a,b)=>b.g-a.g||(b.me?1:0)-(a.me?1:0)||a.n.localeCompare(b.n,'pt-BR')).slice(0,10)}
function premios(res){const G=S.g,P=S.p,T=G.temp,c=meu();if(!c||G.base){estAno(res,()=>{});return}const L=G.lgs[c.div],cn=compN(c.div),nota=(T.nn?T.ns/T.nn:0)+(['GOL','ZAG','LAT','VOL'].includes(P.pos)?.3:0),add=(k,t)=>{res.prem.push(t);G.prem.push(t+' '+G.ano)};
  const ar=artRank(L);if(ar[0]&&ar[0].me&&ar[0].g>=3){add('art',`Artilheiro da ${cn} (${ar[0].g} gols)`);conq('artilheiro');bump('fama',4*famaW(c.div));notic(8,`${P.cam} é o artilheiro da ${cn}`,`${ar[0].g} gols na temporada.`)}
  if(T.j>=15){if(nota>=7.4&&(res.pos<=4||nota>=7.7)){add('craque',`Craque da ${cn}`);conq('craque');bump('fama',5*famaW(c.div))}else if(nota>=7.0||(T.tit/T.j>=.7&&P.xf>=nvDe(c.div)+12))add('sel',`Seleção da ${cn}`);
    if(DEFP.includes(P.pos)){const cr=(T.cs||0)/T.j,gk0=P.pos==='GOL',sc=nota+cr*(gk0?1.6:1.4)+(res.pos&&res.pos<=3?.2:0);if(sc>=(gk0?7.55:7.3)){const gk=P.pos==='GOL';add(gk?'gk':'df',`${gk?'Melhor goleiro':'Melhor defensor'} da ${cn}`);conq(gk?'muralha':'xerife');bump('fama',4*famaW(c.div));bump('tor',4);notic(8,`${P.cam} é eleito ${gk?'o melhor goleiro':'o melhor defensor'} da ${cn}`,`${pl(T.cs||0,'jogo')} sem sofrer gol, nota ${f1(T.ns/T.nn)}.`)}}
    if(P.ida<=21&&nota>=6.9)add('rev',`Revelação da ${cn}`);if(P.tor>=(DEFP.includes(P.pos)?80:85))add('galera',`Craque da Galera (${c.n})`)}
  estAno(res,add)}

/* ---------- aposentadoria e legado ---------- */
const NIVEL=[[1600,'Lenda do futebol'],[950,'Ídolo nacional'],[550,'Craque'],[280,'Jogador consagrado'],[120,'Profissional respeitado'],[25,'Boleiro de verdade'],[-1,'A promessa que não vingou']];
function legadoDados(mot){const G=S.g,P=S.p,C=G.car,idolos=G.pass.filter(p=>p.idolo).length,pts=Math.round(C.j*.4+C.g*1.2+C.a*.6+(C.cs||0)*(P.pos==='GOL'?.9:.5)+G.tits.length*25+G.sel.j*2+G.sel.titM*150+G.prem.length*15+idolos*30+P.fama);
  const nv=NIVEL.find(x=>pts>x[0])[1];
  const pass=[];G.pass.forEach(p=>{if(p.base&&!p.j&&G.pass.length>1)return;const u=pass.find(x=>x.id===p.id&&x.fim>=p.ini-1);if(u){u.fim=Math.max(u.fim,p.fim);u.j+=p.j;u.g+=p.g;u.a+=p.a;u.tit=u.tit.concat(p.tit);u.idolo=u.idolo||p.idolo;u.cap=u.cap||p.cap}else pass.push(Object.assign({},p,{tit:p.tit.slice()}))});
  return {nome:P.nome,cam:P.cam,pos:P.pos,uf:P.uf,num:P.num,ini:ANO0,fim:G.ano,ida:P.ida,j:C.j,g:C.g,a:C.a,cs:C.cs||0,nota:C.nn?Math.round(C.ns/C.nn*10)/10:null,tit:G.tits.slice(),prem:G.prem.slice(),pass,
    sel:{j:G.sel.j,g:G.sel.g,cps:G.sel.cps.slice(),titM:G.sel.titM,n:G.sel.n},patr:Math.round(patrimonio()),conq:Object.keys(S.conq).length,pts,nv,mot,mch:(G.mch||[]).slice().sort((a,b)=>b.pr-a.pr).slice(0,4),idolos,c1:(pass[pass.length-1]||{}).c1||'#1F3A5F',c2:(pass[pass.length-1]||{}).c2||'#FFFFFF',cur:Math.round(P.cur)}}
function fimJogo(mot){const G=S.g;const L=legadoDados(mot);G.leg=L;S.phase='fim';
  hallAdd({cam:L.cam,nome:L.nome,pos:L.pos,uf:L.uf,ini:L.ini,fim:L.fim,ida:L.ida,j:L.j,g:L.g,a:L.a,tit:L.tit.length,titL:L.tit.slice(0,4),clubes:L.pass.map(p=>p.n),sel:L.sel.j,mund:L.sel.titM,nv:L.nv,pts:L.pts,c1:L.c1,c2:L.c2,num:L.num});
  save();adeusShow(L)}
/* depois da bola: o que ele faz, conforme o que construiu (sem sorteio) */
function depois(L){const out=[];if(L.cur>=60)out.push('Formado em Educação Física, abriu uma escolinha no bairro onde cresceu.');if(L.idolos)out.push('Virou embaixador do clube em que foi ídolo.');if(L.sel.j>=20)out.push('Comenta os jogos da seleção na TV.');
  if(L.patr>=2e7)out.push('Investe em imóveis e vive de renda.');else if(L.patr<2e5)out.push('Sem reserva, vive de jogos festivos e de uma loja de material esportivo.');if(!out.length)out.push('Voltou para a cidade natal e joga pelada com os amigos de infância toda quinta.');return out}

/* ---------- despedida em cartões (fora do render, por cima de tudo) ---------- */
function adeusShow(L){const old=document.querySelector('.adeus');if(old)old.remove();const ov=document.createElement('div');ov.className='adeus';
  const tt=L.tit.length?L.tit.slice(0,8).map(t=>`<li>🏆 ${esc(t)}</li>`).join('')+(L.tit.length>8?`<li>e mais ${L.tit.length-8}</li>`:''):'<li class="ad-mu">Nenhuma taça. Mas cada jogo valeu.</li>';
  const pr=L.prem.length?L.prem.slice(0,6).map(t=>`<li>⭐ ${esc(t)}</li>`).join(''):'';
  const cards=[
    `<div class="ad-c ad-1"><div class="ad-k">Fim de jogo</div><div class="ad-cam">${camisa({c1:L.c1,c2:L.c2},L.num,120)}</div><h2>${esc(L.cam)}</h2><p class="ad-mu">${esc(POS[L.pos].n)} · ${esc(UFN[L.uf])} · pendurou as chuteiras aos ${L.ida} anos</p><div class="ad-nums"><div><b data-n="${L.j}">0</b><span>jogos</span></div><div><b data-n="${L.g}">0</b><span>gols</span></div><div><b data-n="${L.a}">0</b><span>assistências</span></div></div>${L.nota?`<p class="ad-mu">Nota média ${f1(L.nota)}</p>`:''}</div>`,
    `<div class="ad-c"><div class="ad-k">A estrada</div><h2>${L.pass.length} ${L.pass.length===1?'clube':'clubes'}</h2><ul class="ad-tl">${L.pass.map(p=>`<li>${escudo(p,30)}<div><b>${esc(p.n)}</b><span>${p.ini}${p.fim>p.ini?'–'+p.fim:''} · ${p.j} jogos · ${p.g} gols${p.idolo?' · ídolo':''}${p.cap?' · capitão':''}${p.empr?' · empréstimo':''}</span></div></li>`).join('')}</ul></div>`,
    `<div class="ad-c"><div class="ad-k">As taças</div><h2>${L.tit.length} ${L.tit.length===1?'título':'títulos'}</h2><ul class="ad-li">${tt}${pr}</ul></div>`,
    `<div class="ad-c"><div class="ad-k">A amarelinha</div>${L.sel.j?`<h2>${L.sel.j} jogos pela seleção</h2><p>${L.sel.g} gols com a camisa amarela.</p><ul class="ad-li">${L.sel.cps.map(c=>`<li>${c.sub?'🎽':'🌎'} ${esc(c.n)}: ${esc(c.f)}</li>`).join('')}</ul>`:`<h2>${L.sel.n?'Seleção de base':'A seleção não chamou'}</h2><p>${L.sel.n?'Você vestiu a amarelinha na base. A principal ficou no sonho.':'Mas a torcida chamou, toda semana.'}</p>`}<p class="ad-mu">${pl(L.conq,'conquista')} · patrimônio de ${mi(L.patr)}</p><ul class="ad-li">${depois(L).map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`,
    ...(L.mom&&L.mom.length?[`<div class="ad-c"><div class="ad-k">Inesquecível</div><h2>Os grandes momentos</h2><ul class="ad-li">${L.mom.map(m=>`<li>${MOMI[m.k]||'•'} <b>${m.ano}</b> · ${esc(m.t)}</li>`).join('')}</ul></div>`]:[]),
    `<div class="ad-c ad-j"><div class="ad-jn"><div class="ad-jh">${esc(GAZETA).toUpperCase()}<span>Edição especial · ${L.fim}</span></div><h1>${esc(L.cam).toUpperCase()} SE DESPEDE</h1><h3>${esc(L.nv)}: ${L.j} jogos, ${L.g} gols e ${L.tit.length} ${L.tit.length===1?'título':'títulos'} em ${L.fim-L.ini+1} temporadas</h3>
      <div class="ad-cols">${(L.mch.length?L.mch:[{tit:'Uma carreira inteira dedicada à bola',ano:L.fim}]).map(m=>`<div><b>${m.ano}</b><p>${esc(m.tit)}</p></div>`).join('')}</div></div><button class="btn gold ad-go">Ver o legado</button></div>`];
  ov.innerHTML=`<div class="ad-bars">${cards.map(()=>'<i><b></b></i>').join('')}</div><button class="ad-x">Pular</button>${cards.join('')}<div class="ad-ctl"><button data-k="p">◀</button><button data-k="z">❚❚</button><button data-k="n">▶</button></div>`;
  document.body.appendChild(ov);const cs=[...ov.querySelectorAll('.ad-c')],bs=[...ov.querySelectorAll('.ad-bars b')];let i=-1,tm=null,t0=0,pausa=0,rest=0;const DUR=7000;
  const fecha=()=>{clearTimeout(tm);ov.classList.add('sai');setTimeout(()=>{ov.remove();if(typeof render==='function')render()},450)};
  const conta=()=>{cs[i].querySelectorAll('[data-n]').forEach(b=>{const n=+b.dataset.n,st=performance.now();const f=t=>{const k=Math.min(1,(t-st)/1400);b.textContent=Math.round(n*k*(2-k));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})};
  const vai=k=>{if(k>=cs.length){fecha();return}if(k<0)k=0;clearTimeout(tm);i=k;cs.forEach((c,j)=>{c.classList.toggle('on',j===i);c.classList.toggle('foi',j<i)});bs.forEach((b,j)=>{b.style.transition='none';b.style.width=j<i?'100%':'0%'});
    requestAnimationFrame(()=>{bs[i].style.transition=`width ${DUR}ms linear`;bs[i].style.width='100%'});conta();t0=performance.now();rest=DUR;pausa=0;ov.classList.remove('pausa');if(i<cs.length-1)tm=setTimeout(()=>vai(i+1),DUR)};
  ov.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b&&b.classList.contains('ad-x')){fecha();return}if(b&&b.classList.contains('ad-go')){fecha();return}
    if(b&&b.dataset.k){if(b.dataset.k==='p')vai(i-1);else if(b.dataset.k==='n')vai(i+1);else{if(pausa){pausa=0;t0=performance.now();ov.classList.remove('pausa');b.textContent='❚❚';bs[i].style.transition=`width ${rest}ms linear`;bs[i].style.width='100%';if(i<cs.length-1)tm=setTimeout(()=>vai(i+1),rest)}else{pausa=1;clearTimeout(tm);rest=Math.max(500,rest-(performance.now()-t0));const w=getComputedStyle(bs[i]).width;bs[i].style.transition='none';bs[i].style.width=w;ov.classList.add('pausa');b.textContent='▶︎'}}return}
    const x=e.clientX/(window.innerWidth||1);vai(x<.3?i-1:i+1)});
  vai(0)}
