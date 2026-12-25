/* Rede das salas. Só mensagens ao vivo (Supabase Realtime: broadcast e presença);
   nada é gravado no banco. Com #dev na URL, usa BroadcastChannel entre abas do mesmo
   navegador, para testar sem internet.
   entrar(sala, eu(), {msg(ev,dados), lista(jogadores), estado(ok)}) → {manda, atualiza, sai, ok} */
const DEV=/(^|[#&])dev/.test(location.hash);
const Rede={
  entrar(sala,eu,cb){return DEV?this.local(sala,eu,cb):this.supa(sala,eu,cb)},

  supa(sala,eu,cb){
    let ch=null,vivo=true,ok=false,caiu=Date.now();
    if(!window.supabase||!window.BNF_SUPABASE_URL){setTimeout(()=>cb.estado(false),0);return{manda(){},atualiza(){},sai(){},ok:()=>false,acorda(){}}}
    const sb=this.sb||(this.sb=window.supabase.createClient(window.BNF_SUPABASE_URL,window.BNF_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false,storageKey:'bnf-bingo'}}));
    const estado=v=>{if(v!==ok){ok=v;if(!v)caiu=Date.now()}cb.estado(v)};
    const liga=async()=>{
      const velho=ch;ch=null;caiu=Date.now();
      if(velho)try{await sb.removeChannel(velho)}catch(e){}
      if(!vivo)return;
      const c=ch=sb.channel('bnf-bingo-'+sala,{config:{broadcast:{self:false},presence:{key:eu().id}}});
      c.on('broadcast',{event:'m'},({payload:p})=>{if(c===ch&&p&&typeof p.e==='string')cb.msg(p.e,p.d||{})});
      c.on('presence',{event:'sync'},()=>{if(c!==ch)return;const s=c.presenceState();cb.lista(Object.keys(s).map(id=>{const a=s[id],u=a[a.length-1]||{};return{id,nome:u.nome,sal:u.sal}}))});
      c.subscribe(st=>{
        if(c!==ch)return;
        if(st==='SUBSCRIBED'){c.track(eu());estado(true)}
        else estado(false);
      });
    };
    liga();
    /* a biblioteca tenta voltar sozinha; se não conseguir em 10 s, refaz o canal */
    const t=setInterval(()=>{if(!ok&&Date.now()-caiu>10000)liga()},2000);
    return{
      manda(e,d){if(ch&&ok)ch.send({type:'broadcast',event:'m',payload:{e,d}})},
      atualiza(){if(ch&&ok)ch.track(eu())},
      sai(){vivo=false;clearInterval(t);if(ch)sb.removeChannel(ch);ch=null},
      ok:()=>ok,
      acorda(){if(!ok||!ch||ch.state!=='joined'){estado(false);liga()}}
    };
  },

  local(sala,eu,cb){
    const bc=new BroadcastChannel('bingo-'+sala),vis={};let vivo=true;
    const lista=()=>{const a=Date.now();for(const k in vis)if(a-vis[k].t>3500)delete vis[k];cb.lista([eu(),...Object.values(vis).map(v=>v.u)])};
    const pinga=()=>bc.postMessage({p:eu()});
    bc.onmessage=({data:m})=>{if(!vivo||window.__offline)return;
      if(m.p){const novo=!vis[m.p.id];vis[m.p.id]={t:Date.now(),u:m.p};if(novo)pinga();lista()}
      else if(m.x){delete vis[m.x];lista()}else cb.msg(m.e,m.d)};
    const t=setInterval(()=>{if(!window.__offline)pinga();lista()},1000);
    setTimeout(()=>{pinga();cb.estado(true);lista()},30);
    return{manda(e,d){if(vivo&&!window.__offline)bc.postMessage({e,d:JSON.parse(JSON.stringify(d))})},atualiza(){pinga();lista()},sai(){bc.postMessage({x:eu().id});vivo=false;clearInterval(t);bc.close()},ok:()=>vivo,acorda(){}};
  }
};
