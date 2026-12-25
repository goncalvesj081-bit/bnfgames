/* Exercita o transporte Supabase do Bingo com a biblioteca real e um servidor Realtime de mentira
   (protocolo Phoenix: join, broadcast e presença), em navegadores separados. Não usa a internet.
   Não substitui o teste com o projeto de verdade. */
const path=require('path'),assert=require('assert'),{chromium}=require('playwright');
(async()=>{
  const br=await chromium.launch(),erros=[],cli=new Set();let vsn=null,cai=false;
  const pres={};
  const servidor=ws=>{
    if(cai){ws.close();return}
    const c={ws,topic:null,key:null,jr:null};cli.add(c);
    const env=(c,t,e,p,ref=null,jr=null)=>c.ws.send(JSON.stringify(c.arr?[jr,ref,t,e,p]:{topic:t,event:e,payload:p,ref,join_ref:jr}));
    const todos=(t,e,p,menos)=>cli.forEach(x=>x!==menos&&x.topic===t&&env(x,t,e,p,null,x.jr));
    const fora=()=>{if(c.topic&&pres[c.key]){const l=pres[c.key];delete pres[c.key];todos(c.topic,'presence_diff',{joins:{},leaves:{[c.key]:l}},c)}c.topic=null};
    ws.onMessage(m=>{
      if(typeof m!=='string'){ /* envio binário do cliente (v2): tipo 3 = broadcast do usuário */
        const u=new Uint8Array(m),d=new TextDecoder();assert.strictEqual(u[0],3);const [,jl,rl,tl,el,ml]=u;let o=7;o+=jl+rl;const t=d.decode(u.slice(o,o+tl));o+=tl;const e=d.decode(u.slice(o,o+el));o+=el+ml;
        todos(t,'broadcast',{type:'broadcast',event:e,payload:JSON.parse(d.decode(u.slice(o)))},c);return}
      let o=JSON.parse(m);if(Array.isArray(o)){c.arr=1;o={join_ref:o[0],ref:o[1],topic:o[2],event:o[3],payload:o[4]}}
      const{topic:t,event:e,payload:p,ref}=o,ok=()=>env(c,t,'phx_reply',{status:'ok',response:{postgres_changes:[]}},ref,o.join_ref);
      if(e==='phx_join'){c.topic=t;c.jr=o.join_ref||ref;c.key=p.config.presence.key;assert.strictEqual(p.config.private,false);ok();env(c,t,'presence_state',Object.fromEntries(Object.entries(pres)),null,c.jr)}
      else if(e==='presence'){if(p.event==='track'){const metas={metas:[{phx_ref:'r'+Math.random(),...p.payload}]},l=pres[c.key];pres[c.key]=metas;todos(t,'presence_diff',{joins:{[c.key]:metas},leaves:l?{[c.key]:l}:{}})}ok()}
      else if(e==='broadcast')todos(t,'broadcast',p,c);
      else if(e==='phx_leave'){ok();fora()}else ok();
    });
    ws.onClose(()=>{fora();cli.delete(c)});c.fora=fora;
  };
  const mk=async(nome,q='')=>{const c=await br.newContext({viewport:{width:390,height:844}});
    await c.route(/^https?:/,r=>{const u=new URL(r.request().url());return u.hostname==='bingo.test'&&!/analytics/.test(u.pathname)?r.fulfill({path:path.join(__dirname,'..',u.pathname)}):r.abort()});
    await c.routeWebSocket(/realtime/,ws=>{vsn=new URL(ws.url()).searchParams.get('vsn');servidor(ws)});
    const p=await c.newPage();p.on('pageerror',e=>erros.push(e.message));await p.goto('http://bingo.test/bingo.html'+q);await p.fill('#nome',nome);return p};
  const W=(p,f,t=12000)=>p.waitForFunction(f,null,{timeout:t,polling:100});
  const a=await mk('Ana');await a.click('[data-a=criar]');await W(a,()=>S&&ON);const cod=await a.evaluate(()=>COD);
  const b=await mk('Beto','?sala='+cod);await b.click('[data-a=entrar]');await W(b,()=>S&&ON);await W(a,()=>JOG.length===2);await W(b,()=>JOG.length===2);console.log('sala e presença ok (vsn '+vsn+')');
  await b.evaluate(()=>act('troca'));const s=await b.evaluate(()=>sal);await a.waitForFunction(s=>JOG.some(j=>j.sal===s),s,{timeout:5000});
  await a.evaluate(()=>{act('auto','4');act('comeca')});await W(b,()=>S.bolas.length>=1);assert.strictEqual(await b.evaluate(()=>S.sal[meuId]),s);
  await b.evaluate(()=>act('bingo'));await W(b,()=>trava>Date.now());console.log('bolas e conferência ok');
  cai=true;[...cli].forEach(c=>{c.fora();c.ws.close();cli.delete(c)});await W(b,()=>!ON);cai=false;
  await W(a,()=>ON,25000);await W(b,()=>ON,25000);const n=await a.evaluate(()=>S.bolas.length);await b.waitForFunction(n=>S.bolas.length>n,n,{timeout:15000});await W(a,()=>JOG.length===2);console.log('reconexão ok');
  assert.deepStrictEqual(erros,[]);console.log('tudo ok');await br.close();
})().catch(e=>{console.error(e);process.exit(1)});
