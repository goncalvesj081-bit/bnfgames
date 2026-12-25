/* Regras do bingo: cartelas, prêmios e conferência. Sem tela e sem rede.
   A cartela sai só de (sala, rodada, jogador, número da cartela, troca), então
   qualquer aparelho refaz a cartela de qualquer jogador e confere o bingo dele. */
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hashS=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0};
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const embar=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
/* sorteio de verdade (bolas, códigos) */
const sorteia=n=>{const lim=Math.floor(4294967296/n)*n,b=new Uint32Array(1);do crypto.getRandomValues(b);while(b[0]>=lim);return b[0]%n};

const LETRAS='BINGO';
const PREMIOS={
  75:{cantos:['Quatro cantos','os quatro cantos da cartela'],linha:['Linha','uma linha, coluna ou diagonal'],cheia:['Cartela cheia','todos os números']},
  90:{linha:['Linha','uma linha de 5 números'],dupla:['Linha dupla','duas linhas da mesma cartela'],cheia:['Cartela cheia','os 15 números']}
};
const pNome=(tipo,k)=>(PREMIOS[tipo][k]||['Prêmio'])[0];

/* cartela = matriz de linhas; 0 é a casa livre, null é casa vazia (só no de 90) */
function cartela(sala,rod,id,i,sal,tipo){
  const r=rng(hashS([sala,rod,id,i,sal,tipo].join('|')));
  if(tipo===75){
    const cols=[0,1,2,3,4].map(c=>embar(seq(c*15+1,c*15+15),r).slice(0,5));
    const g=seq(0,4).map(l=>cols.map(c=>c[l]));g[2][2]=0;return g;
  }
  /* 90: 9 colunas com 1 a 3 números, 3 linhas com 5 números cada */
  const n=Array(9).fill(1);let falta=6;
  while(falta){const c=Math.floor(r()*9);if(n[c]<3){n[c]++;falta--}}
  const g=[0,1,2].map(()=>Array(9).fill(null)),cabe=[5,5,5];
  embar(seq(0,8),r).sort((a,b)=>n[b]-n[a]).forEach(c=>{
    const ls=embar([0,1,2],r).sort((a,b)=>cabe[b]-cabe[a]).slice(0,n[c]).sort();
    const nums=embar(seq(c?c*10:1,c===8?90:c*10+9),r).slice(0,n[c]).sort((a,b)=>a-b);
    ls.forEach((l,k)=>{g[l][c]=nums[k];cabe[l]--});
  });
  return g;
}
/* conjuntos de números que completam cada prêmio */
function grupos(g,tipo,k){
  const L=g.map(l=>l.filter(x=>x!==null));
  if(k==='cheia')return[L.flat()];
  if(tipo===90)return k==='linha'?L:k==='dupla'?[[...L[0],...L[1]],[...L[0],...L[2]],[...L[1],...L[2]]]:[];
  if(k==='cantos')return[[g[0][0],g[0][4],g[4][0],g[4][4]]];
  const d=[0,1,2,3,4];
  return k==='linha'?[...g,...d.map(c=>g.map(l=>l[c])),d.map(i=>g[i][i]),d.map(i=>g[i][4-i])]:[];
}
/* quantos números faltam para o prêmio, dado o conjunto marcado */
const faltam=(g,tipo,k,set)=>Math.min(...grupos(g,tipo,k).map(x=>x.filter(n=>n&&!set.has(n)).length));
const letra=(n,tipo)=>tipo===75?LETRAS[Math.floor((n-1)/15)]:'';
const corDe=(n,tipo)=>tipo===75?Math.floor((n-1)/15):Math.min(8,Math.floor(n/10))%5;

const CANTO={1:'Começou o jogo',5:'Uma mão cheia',7:'Sete da sorte',10:'Camisa dez',11:'Um atrás do outro',12:'Uma dúzia',13:'Treze, bate na madeira',15:'Debutante',18:'Maior de idade',22:'Dois patinhos na lagoa',25:'Dia de Natal',31:'Fim de ano',33:'Idade de Cristo',40:'Quarentou',45:'Fim do primeiro tempo',50:'Meio século',51:'Uma boa ideia',60:'Uma hora no relógio',90:'Acabou o jogo'};

if(typeof module!=='undefined')module.exports={cartela,grupos,faltam,seq};
