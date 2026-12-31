# BNF GAMES

Portal de jogos em HTML puro, publicado pelo GitHub Pages. Não há etapa de build.
Cada jogo é um `.html` na raiz, e o card dele fica no `index.html`. O
`bnf-config.js` e o `bnf-analytics.js` são compartilhados por todos.

- Commits em português. O usuário autorizou subir direto para o `main`, sem PR
  (pode commitar na branch de trabalho e enviar o mesmo commit para o `main`).
- `bnf-tela-cheia.js` é compartilhado: aba de tela cheia no meio da borda direita,
  que lembra a escolha entre páginas. Toda página nova inclui
  `<script src="./bnf-tela-cheia.js"></script>` e as tags do
  `bnf-manifest.webmanifest` no `<head>` (modo app na tela de início do celular).
- Não editar jogos que não fazem parte da tarefa.

## Suits (`suits.html` + pasta `suits/`)

Simulador de carreira na advocacia. Planos e decisões em `docs/`:
- `docs/suits-planejamento.md`: etapas técnicas (motor de ritos, áreas novas);
- `docs/suits-visao.md`: visão de produto (clientes, eventos, carreira);
- `docs/suits-relatorio-testes-*.md`: relatórios de teste do usuário.

### Como o código está organizado

São scripts clássicos carregados **em ordem** pelo `suits.html`. Eles
compartilham o escopo global: uma `const` de um arquivo é visível nos
seguintes. **Não** use o nome `top` em escopo global (`window.top` não é
configurável); o helper de rolagem se chama `toTop()`.

| Arquivo | Conteúdo |
| --- | --- |
| `suits/estilo.css` | Todo o CSS. Cores em `:root` (`--hd`, `--pr`, `--go`…) |
| `suits/base.js` | `VERSION`, `CHANGELOG`, `ROADMAP`, save (`KEY`, `migrate`), som, calendário (dias úteis, feriados fixos e móveis, recesso), nomes, UFs, rostos SVG e indicadores (`bump`, `fx`, `chipsH`) |
| `suits/dados/vade.js` | `VADE` (leis, com o texto), `refL`, `lei()`, `leis()` |
| `suits/dados/oab.js` | `QB` (1ª fase), `D2` (2ª fase), `DISC`, `DIST` |
| `suits/dados/casos/comum.js` | Listas compartilhadas (`QUAL`, `VEHS`, `WREL`, `PROCS`…), `TPL={}` e `TPL_ORDER` |
| `suits/dados/casos/*.js` | Um template de caso por arquivo (`TPL.neg`, `TPL.acid`, `TPL.saude`) |
| `suits/dados/eventos.js` | `EVT`: dilemas éticos |
| `suits/dados/carreira.js` | Perfis de cliente (`PERFIS`), conquistas (`CONQ`, `conq()`), histórico (`hist()`), dicas da Dra. Marta (`DICA`) e eventos de rotina (acrescentados ao `EVT`, com `cat`, `cond`, `custoH`, `eff` e `ok:null` para escolha sem resposta única) |
| `suits/motor.js` | Ritos (`RITO`, `RT(c)`, `courtEv`: o rito decide conciliação sem acordo, ausência, recursos, contrarrazões e sucumbência), advogados adversários (`ADV`), criação de casos, `endDay`, prazos (`setPrazo`, `missPrazo`, `PZF`, `syncFase`), `COURT` (eventos do tribunal), sentença (`computeSent`, `sentText`), honorários (`proveito`, `feeOf`, `closeCase`), formulários de decisão (`formDef`), atendimento, Montador (`gradeBlock`, `protocol`), conciliação, AIJ e texto livre (`gradeAlg`, `gradeQ`, `factCheck`) |
| `suits/telas.js` | Todas as telas (`v*`), `render()`, `act()` (todas as ações por `data-a`) e a inicialização |

**Nomes de arquivo:** nunca comece com `_` nem `.`. O GitHub Pages (Jekyll)
não publica esses arquivos, e o jogo quebra só no site, não no teste local.

**Ao mudar a versão:** atualize `VERSION` em `base.js`, a entrada do
`CHANGELOG` **e** o `?v=` dos `<script>` no `suits.html`, para furar o cache do
GitHub Pages.

### Template de caso (`TPL.x`)

Campos: `nome`, `area`, `lado` ('autor'|'reu'), `peca` ('inicial'|'contest'),
`make()` (sorteia `cli`, `rito`, `v` e `hid`), `intro(c)`, `atq` (perguntas do
atendimento; `f:` marca o fato escondido e `a:(c,rv)` responde conforme a pergunta
revele ou não), `estrat(c)` (grupos de decisão), `mont(c)` (blocos do Montador:
`end`, `qual`, `fatos`, `fund`, `ped`, `valor`, `prov`, `prelim`, `imp`),
`base(c)` (força da tese), `val(c)`, `conc(c)`, `aij(c)`, `alg(c)` (palavras-chave e
pergunta do juiz), `dispo(c,r)`, `epi(c,w)` e `msgs`.
**Ganchos** (no fim de cada arquivo de caso, em `Object.assign`): `partes`,
`valorLbl`, `sent` (regras próprias da sentença), `recTese`, `factCheck`,
`algCheck`, `despacho`, `contRe`, `replica`, `reforma`, `proveitoExtra`, `sucBase`,
`onDay`, `concEmJogo`, `jornal`, `aposInicial`, `menor` e `recusavel` (quando
recusar o caso é a resposta certa). **O motor não pode ter `c.t==='…'` nem
`rito==='…'`**: regra de caso vai num gancho; regra de rito vai em `RITO`. A única
exceção são as migrações de save em `base.js`.

### Regras que não podem quebrar

- **Save:** a chave `suits_v1` nunca muda. Campo novo entra em `migrate()`
  (`base.js`) subindo `SAVE_VERSION`, sempre de forma aditiva: nunca apagar,
  renomear ou trocar IDs. Acertos que precisam do jogo carregado vão em `postLoad()`.
- **Prazos:** todo prazo aberto tem uma ação na tela (`syncFase`, `PZF`), e o ato
  praticado baixa o próprio prazo (`submitForm`).
- **Leis:** todo artigo citado precisa existir no `VADE` (rode
  `node tests/vade-refs.js`). O texto deve ser conferido na fonte oficial; o
  Planalto não responde a este ambiente, então peça ao usuário que cole o
  trecho. Artigo conferido recebe `ok:1`.
- **⚠ = não confirmado.** Informação marcada com ⚠ (nos docs ou na pesquisa)
  **nunca vira regra do jogo**: não entra em lógica, feedback, sentença nem texto
  de personagem como fato. Só entra depois de conferida na fonte oficial. Se uma
  simplificação ou interpretação for indispensável para o jogo funcionar, ela é
  (1) listada em `docs/suits-planejamento.md`, seção "Regras do jogo ainda não
  confirmadas", e (2) mostrada no jogo com o aviso "a conferir". Nunca remova um ⚠
  sem a conferência.
- **Coerência:** a sentença e o feedback não podem contradizer os fatos do caso.
  Se a sentença cobra um fato, a pergunta que o revela existe no atendimento.
- **Alternativas:** a ordem de exibição é embaralhada com semente estável
  (`sord`). O `data-v` guarda o índice original, nunca a posição correta.

### Testes

```bash
node tests/vade-refs.js            # citações x VADE
node tests/jogar.js [pasta]        # robô (Playwright) joga uma carreira inteira; pasta para screenshots
node tests/migracao.js <ref-git>   # save gerado na versão <ref> carregado na atual e jogado até o fim
node tests/regressao.js [semente]  # robô que joga para ganhar, duas vezes com a mesma semente: tem de dar o mesmo resultado
```
Com `#dev&seed=N` na URL, todo sorteio fica reproduzível. **Não use sorteio
(`pick`, `chance`, `RI`, `Math.random`) dentro de funções de tela ou de texto
chamadas no `render()`**: use `hashS(c.id+…)`. Senão o teste de semente quebra.
No modo `#dev`, as opções certas ganham `data-ok` e existe
`__suits.solveMont()`, que preenche o Montador corretamente.
O jogo expõe `window.__suits` quando aberto com `#dev` na URL. O robô leva
alguns minutos; rode em segundo plano. Uma linha de console sobre
`ERR_TUNNEL_CONNECTION_FAILED` é o analytics sem rede, não é erro do jogo.

## Diretoria (`diretoria.html` + pasta `diretoria/`)

Simulador de presidente de clube de futebol, no molde do Suits: eleição no
Conselho (no lugar da OAB), pautas com fato escondido (no lugar dos casos),
prazos de folha e parcelas, dívidas com juros compostos, elenco, mercado, as
quatro séries do Brasileiro e reeleição a cada três temporadas. Os clubes são
reais (composição de 2027), mas o escudo é genérico, só com as cores: nunca
reproduza escudo oficial. Dirigentes, jogadores, empresas e valores são
fictícios (exceção: dívida e receita no modo Caso real). Toda decisão é por botão ou alternativa, nunca texto livre. O jogo não cita leis: o "Manual do Dirigente" traz só conceitos
gerais de finanças e governança.

| Arquivo | Conteúdo |
| --- | --- |
| `diretoria/estilo.css` | Todo o CSS |
| `diretoria/base.js` | Utilidades, `VERSION`, `CHANGELOG`, `ROADMAP`, save (`KEY='diretoria_v1'`, `migrate`), som, nomes, `escudo()` e `face()` |
| `diretoria/dados/clubes.js` | `CLUBES` (160 reais: A e B com 20, C com 24, D com os 96 de 2027), `DIVS` (receitas, turnos, `sobe`/`cai`, `jogos` em casa e `grp` da Série D), `DORD`, `UFGEO` (ordem regional dos grupos), `FASES` |
| `diretoria/dados/real.js` | Modo "Caso real" (`DESAF.real`, `S.real`): `REAL` com dívida (`dv`, Anresf) e receita (`rc`, Sports Value) de 40 clubes, com as fontes no topo; `realK` calcula `G.ek`, a escala da economia (`ecoK()` multiplica TV e patrocínio, e o resto deriva da receita); `realDividas` monta os credores e baixa as taxas conforme dívida/receita; `G.real` guarda `dv`, `rc` e a meta `pct`. Número novo só entra com fonte publicada |
| `diretoria/dados/manual.js` | `MAN` (Manual do Dirigente, `mlink()`) e `QE` (perguntas da eleição) |
| `diretoria/dados/pautas.js` | `PAUTA` (templates: `make`, `intro`, `inv`, `ops`, `q`, `run`, `why`, `perder`, `m`) e `FUT` (consequências futuras) |
| `diretoria/dados/eventos.js` | `EVT` (eventos da semana) e `CONQ` |
| `diretoria/dados/agenda.js` | `AGP` (compromissos da agenda: `k`, `t`, `d`, `h`, `custo`, `cond`, `uma`, `run(G)` → `{txt,e}`); três sorteados por semana em `agendaNova()` |
| `diretoria/dados/conselho.js` | `CONS` (perguntas da assembleia de contas, da defesa no afastamento e do debate; opções com `q` 1/0/−1) e `PROMC` (promessas de campanha) |
| `diretoria/motor.js` | Semana (`endWeek`), mês (`inicioMes`: receitas, juros, folha e parcelas), `pagar`, atrasos, jogos e tabela, pautas, ações, crédito, mercado, fim de temporada e reeleição |
| `diretoria/mercado.js` | Vendas trazidas pelo diretor (`G.vendP`, `novaVenda`, `vendAprov` com revenda), patrocínio master negociado (`G.patOf`, `patOfertas`, `patInv`, `patNeg`, `patAceita`, `patBonus`) e técnico com perfil (`ESTT`, `estT()`, `buscaTec`, `contrataTec`) |
| `diretoria/continental.js` | Clássicos (`RIVAIS`, `rivaisDe`, `classico`; o vizinho do estado só vale para clube sem clássico na lista; a pauta do ingresso pega o jogo do calendário em `ingJogo`), Libertadores e Sul-Americana (`CONT`, `G.cont`, `contNova`, `contSemana`, `contVaga`; adversários estrangeiros fictícios em `EXT`) |
| `diretoria/legado.js` | Manchetes (`notic`, `jornalSemana`, `G.jorn`), modo desafio (`DESAF`, `S.desafio`, `G.desaf`, `desafAvalia`), recordes (`G.rec`), ambições (`AMB`, `G.amb`, `ambCheck`), Mundial (`G.mund`, `mundSemana`) e galeria de presidentes (`HALL_KEY`, fora do save) |
| `diretoria/saf.js` | Proposta de SAF: `G.safOf` (oferta, fato escondido `sol` 0 sem lastro / 1 atrasa / 2 sólido), `semanaSaf`, `safInv`, `safNeg`, `safVoto` (pop `cons` tipo `saf`, perguntas em `CONS.saf`), `safAprova`, `G.saf` (parcelas em `safNovaTemp`, meta e dividendo em `safFimTemp`), `vSafOf` e `vSaf` |
| `diretoria/historia.js` | Diário da presidência (`G.diario`, `decisao`, `fato`, `futDispara`, `regDec` embrulha as funções de decisão dos outros arquivos, `vDiario`), ídolos (`idolosTemp`, `G.idolos`, despedida no pop `desp`) e assédio pelo craque (`semanaAss`, pop `ass`, vontade escondida `vo`) |
| `diretoria/carreira.js` | Exigência (`exigN()` 0 normal a 3 dinastia, `exigTit`, `vExig`; embrulha `metasNovas`/`metaOk` com a meta `tit`, `semanaExig` com a cobrança de posição e o pop `parado`, a premiação no pop `premio` e os rivais reforçados na `novaTemporada`) e convites (`prestigio`, `presTot` com `S.rep`, `convGera` em `G.conv` no fim da temporada e no `fimJogo`, `vConv`, fim de ciclo (`convCiclo`/`vCiclo` na tela de fim de temporada sem convites: `convGera(true,true)` força três convites, `G.ciclo`), `convAceita`: galeria, `S.carr`, e `startMandato` lendo `S.mundo` para manter o mundo; `vCarr` na aba Clube) e legado (o clube deixado recebe `c.leg` com `f`, `cx` e `ano`; o `fimTemporada` mantém um piso de força e gasta o caixa com `LEG_GASTO`; `legTxt` na Carreira; `c.leg` guarda também `torc`, `arena` (com `pr`, ano em que fica pronta), `obras`, `base` e `soc`; `legVolta()` em `torcida.js` devolve tudo se o presidente voltar ao clube) |
| `diretoria/estadio.js` | Estádio novo: `G.arena` (`f` 0 estudo, 1 terreno com licença escondida `lic`, 2 financiamento `met` e naming `nm`, 3 obra com medições em prazos `tp:'medicao'`, 4 pronto), `ART`, `ARMET`, `semanaArena` no `endWeek`, pop `arena` (`arOps`, `arChoose`), `arenaCapX`/`arenaDem` usados por `capOf` e `publico`, camarotes e repasse na `inicioMes` embrulhada, `vArena` na aba Clube |
| `diretoria/torcida.js` | Tamanho da torcida: `G.torc`, `G.torcH` (pesquisa por temporada: `t`, `g`, `m` motivos), `torcVar`, `torcIni` (saves antigos refazem a conta pelo `G.hist`), variação mensal pelo humor e anual no `fimTemporada`. O porte vem da torcida (`TORL`, `porteDe`, `porMeu()` em `motor.js`); a capacidade do estádio usa o porte original (`porEst()`). `torcLinha` na aba Clube e `vTorcGr` na Análise |
| `diretoria/receita.js` | Receita que acompanha o clube: `patMerc()` (em `mercado.js`, valor de mercado da camisa: divisão, `porMeu`, humor, `exigN`, continental), master defasado (`patDef`, `patReaj` uma vez por temporada em `p.rq`, `patRompe` com multa de 3 meses e confirmação `UI.romConf`, `vPatDef` em Finanças), premiação do Brasileiro (`PREMB`, `premBras`, `G.tempRes.prem`) e ingressos (`PRECOS`, `lotado`) |
| `diretoria/perfil.js` | Perfil do presidente (`S.perf`: `orig` em `ORIG`, `temp` em `TEMPR`, `lema` em `LEMAS`, `cor` em `PCORES`, `nasc`, `fav` nome do clube do coração; `perfSet`, `vPerfil` na aba Clube) e identidade de cada clube (`idClube(c)`, sem save: `cul` em `CULT`, organizada, imprensa local `imp`, jornalista `jn`/`jest`, decano `dec`, semana `aniv`; `vIdent`, `boasVindas` ao chegar). Formação, temperamento e cultura multiplicam os efeitos das escolhas por `pmul()` (só com `PMUL` ligado em `entChoose`, `evChoose` e `acao`). Acrescenta perguntas ao `ENTREV`, eventos ao `EVT` e compromissos ao `AGP`; `t`, `txt`, `d` e `o` de eventos e agenda podem ser funções (`tx(v,G)` em `base.js`). Conquistas por clube: `G.conq` é do clube atual; `conqArq()` no `convAceita` guarda em `S.conqH[nome]`, `conqRecon` refaz as de passagens antigas, `CQ_PRES` vale para o presidente, `vConq()` na aba Clube. Ambições por clube do mesmo jeito: `S.ambH`, `ambArq`, `ambRecon`, `ambOutros` (mostrado em `vGaleria`). A aba Clube tem subabas em `UI.cSub` (clube, pres, gal, dia). Carregado depois do `receita.js` |
| `diretoria/vida.js` | Vestiário (`PERS`, `vestAtualiza` em `G.vest`, `vVest` no Elenco), rival (`rivalId`, `rivPres`, `G.rivH`, aposta em `G.rivBet`, `vRival` na aba Clube), lances do jogo (`lances(p)` em `p.lc`, `jogoLances` no pop do jogo; conta `j.g` e `G.artT`), vida do presidente (`S.vida` com `en` e `fam`, folga em `ACOES`, `vidaSemana`, aposentadoria com `sucGera`, `aposenta`, epílogo em `G.epi`, `vEpi`, `vVida`). Embrulha `endWeek` e `fimTemporada`. Carregado depois do `perfil.js` |
| `diretoria/academia.js` | Categorias de base: `G.bas` (garotos fora do elenco: `xf` força com decimais, `pot`, `o0`, `obs`, `pr`), `basNovo`, `basEntra` (peneira e olheiro também usam), `basTurma` na `novaTemporada`, `basEvolui` a cada 4 semanas, `basSobe`/`basDispensa`/`basObserva`, `basIdade` aos 20 anos no `fimTemporada`, torneio sub-20 (`basTorneio`, `G.basTor`, `G.basTit`), eventos `bs_*`, `elencoCompleta` sobe primeiro da base e `vBase` na parte Base da aba Elenco (`UI.eSub`). `basIni` no `startMandato` e no `postLoad` |
| `diretoria/dados/situacoes.js` | Conteúdo da 1.27.0, acrescentado às listas: 11 pautas (`show`, `mando`, `bloqueio`, `mutirao`, `joia16`, `hacker`, `suspeito`, `calote`, `documentario`, `material`, `denuncia`), eventos `st_*`, perguntas, agenda e `FUT`. Auxiliares `sitPaga`/`sitEntra` (movem o caixa e devolvem a etiqueta), `sitDiv` (maior dívida com juros), `sitRaro(k)`. Mando vendido em `G.mandoV` (`mandoFora0` em `motor.js`). Seleção: `SELW`, `G.selC`, evento `sel_conv`; `j.fora` (`ate` semana absoluta, `m` motivo) tira o jogador da `forca()` e dos lances (`foraJ`) |
| `diretoria/intervalo.js` | Jogo grande (`interJogo()`: clássico, playoff, mata-mata e finais, última rodada decisiva): a ação `end` chama `interOferta()`, que sorteia o primeiro tempo em `G.inter` e abre o pop `inter`; `interDecide(k)` (`INTOPS`) roda a semana, `interPlacar` (chamado por `placarF`) soma o segundo tempo e `interFecha` grava `p.meio` no pop do jogo |
| `diretoria/adeus.js` | Despedida ao aceitar convite: `adeusDados(G)` junta o legado antes da troca (`tl` linha do tempo por temporada via `adeusLinha`, `th` torcida por temporada) e `adeusShow(D,novo,rever)` abre por cima de tudo, fora do `render`, cinco cartões em estilo stories (`.ad-c`, avanço automático, toque à direita avança e à esquerda volta, "Pular", e os botões voltar, pausar e avançar em `.ad-ctl`; a pausa congela as animações com `.pausa`; o voltar do celular recua um cartão por `popstate`): mosaico da torcida em canvas que revela o `escudo()`, a passagem com a linha do tempo, o crescimento da torcida, "O que fica" e a edição especial do jornal fictício "Diário do Torcedor" com o botão `.ad-go`. Chamada no `convAceita`; `S.carr[i].ad` guarda os dados e `adeusRever(i)` repete (botão em `vCarr`; saves antigos montam os dados em `adeusFix` pelo `tit`, pelo `leg`, pela galeria (`div0`) e pela divisão de 2027 em `CLUBES`, e gravam em `S.carr[i].ad`) |
| `diretoria/graficos.js` | Aba Análise: gráficos em SVG sem biblioteca (`grLinha`, `grBarras`, `grHoriz`), tooltip (`gTip`) e `vAnalise()`. Carregado antes do `telas.js` |
| `diretoria/saves.js` | Jogos salvos: seis cópias do save em `diretoria_v1_s1` a `_s6`, resumo em `diretoria_v1_idx`; `svSalva`, `svAbre`, `svApaga` (confirmação em `UI.svConf`), `vSaves`. O jogo atual segue em `KEY` |
| `diretoria/telas.js` | Telas (`v*`), `render()`, `act()` e inicialização |

- Consequência que chega semanas depois: `fut(semanas,'chave',dados)` e a função em `FUT`
  (o save guarda só a chave e os dados, nunca funções).
- `q(c,k)` dá a qualidade da opção conforme o fato escondido; a de nota 1 ganha
  `data-ok` no modo `#dev`. Não use sorteio dentro de `intro`, `why`, `q` ou das telas.
- Mesmas regras do Suits para save (chave fixa, `migrate()` aditivo), versão
  (`VERSION`, `CHANGELOG` e `?v=` no `diretoria.html`) e nomes de arquivo.
- Temporada nova tem 40 semanas (`SEMS_NOVO`): A e B em 38 rodadas, mais 2 do playoff da B.
  Use `SEMT()`, nunca um número fixo: saves antigos guardam `S.g.sems=18` ou 38 (os de 38
  passam a 40 na temporada seguinte).
- Série B no formato real de 2027 (`DIVS.B.pf`): 2 sobem direto; playoff 3º x 6º e 4º x 5º em
  ida e volta (`G.pf[d]`, `pfAvanca`, `pfFecha`; `lv` 3 direto, 2 playoff vencido, 1 playoff).
  Empate no agregado: passa o mais bem colocado (a conferir).
- Série D em grupos (`DIVS.D.grp`): 16 grupos regionais de 6 (`G.grp`), e o mata-mata em
  `G.mm` (`f` fase, `ties`, `po` playoff, `lv` fase alcançada). As partidas do mata-mata
  entram no `G.fix` semana a semana (`mmAvanca`). Use `classif(d)` (não `ordem`) para a
  classificação final, `situ()` para a situação do clube e `rotRod()` para o rótulo da rodada.
- Série C no formato real de 2027 (`DIVS.C.qd`): primeira fase em turno único, quadrangulares (1º-4º-5º-8º e 2º-3º-6º-7º) e final.
  Estado em `G.qd[d]` (`f`: −1 1ª fase, 0 quadrangular, 1 final, 2 fim; `grp`, `qt`, `fin`, `lv`, `seed`), avançado por
  `qdAvanca`. Rebaixados por `caiDe(d)`: 2 enquanto a C não chega a 28 clubes, depois 6 (a conferir). A D fica em 16 grupos (`grp.ng`).
- Diretor de futebol: o presidente não contrata jogador direto. Contrata o diretor (`G.cand`,
  `G.dir`: `faro`, `est` em `ESTILOS`, `eti` escondida até as referências), define o orçamento
  (`G.dirOrc`, `ORC`) e aprova ou veta os reforços (`G.props`, gerados em `semanaDir` durante a
  janela). Comissão escondida chega depois por `fut(...,'dirCom')`.
- Entrevista coletiva: `ENTREV` (em `eventos.js`; `cond`, `t`, `o` com `ef`, `r`, `run` e `prom`),
  `entrevista()`/`entChoose()`/`entNext()`. Promessa feita é cobrada em `promessa()`. Nunca texto livre.
- Obras: `OBRAS`, `nivObra`, `custoObra`, `iniciarObra`, `semanaObra` (efeitos em `forca`, `capOf`,
  lesões, sócios e `lojaM`). A base usa `G.baseLvl`, o mesmo nível da pauta do CT.
- Copa do Brasil: `COPA` (fases, semanas, cotas), `G.copa` (`fase`, `ties`, `ent`, `lv`, `hist`,
  `camp`), `copaNova()` no início da temporada e `copaSemana()` no `endWeek`, depois da rodada.
  O mando nos jogos únicos é do clube de pior ranking do jogo (`rkv`); a final é em campo neutro.
- Potencial: jovens até 23 anos têm `j.pot` escondido (`potNovo`); o crescimento na virada vai em direção a ele.
  A tela mostra só `potFaixa(j)` (faixa determinística por `hashS(j.id)`, mais estreita com `baseLvl` e o `faro` do diretor).
- Análise: `serieSnap()` guarda uma foto por semana em `G.serie` (até 160). Gráficos seguem a paleta validada (`CC`),
  um eixo só, rótulo direto, legenda e a tabela "Ver os números". Crias da base têm `j.cria` e `j.ev` ([ano, força] por
  temporada, `evMarca` no `fimTemporada`), mostradas em pequenos múltiplos (`grBase`). A tabela do elenco ordena por `UI.ord` (ação `ord`).
- Política: `G.opo` (líder e força da oposição, `semanaPol`), assembleia de contas na semana `semAssemb()`,
  pedido de afastamento (Conselho ≤ 22 e oposição ≥ 60; afasta com 134 de 200 votos), campanha na última temporada do
  mandato (`G.camp`: visitas, debate, promessa; `intencao()` é a pesquisa sem sorteio e `reeleicao()` soma o ruído).
  Todas as votações usam o pop `cons` (`consAbre`, `consChoose`, `consNext`). Promessa cobrada em `promCobra()`.
- Elenco mínimo (em `motor.js`): `ELE_MIN` 18, `elencoCompleta()` sobe garotos da base no `endWeek`, na `novaTemporada` e ao carregar; `podeVender()` barra vendas no mínimo; abaixo de `ELE_OK` (22) o diretor traz mais propostas.
- Mercado do diretor: `posProp()` sorteia entre as 3 posições mais carentes (`carRank`) e evita repetir a de proposta pendente.
- Placar: `placarF(fh,fw,neu,meLado)` aplica o estilo do técnico só no jogo do meu clube; `jogo()` e `placar2()` usam ela.
- Entrevista e reunião: ganho encolhe com a repetição (`escala`, `G.entRec`, `G.reuRec`); a mesma pergunta só volta
  depois de 12 semanas (`G.entH`). As respostas aparecem embaralhadas (`sord`); a opção 0 do `ENTREV` é a melhor.
- Agenda: fixas em `ACOES` (reunião, coletiva) e três de `AGP` em `G.agenda`, sorteadas em `agendaNova()` no `endWeek`,
  sem repetir as da semana anterior; `uma` vale uma vez por temporada (`G.agU`). Eventos abertos pela agenda têm `ag:1` no `EVT`
  e ficam fora do `spawnEv`. Na coletiva, a pergunta 'folha' também volta só depois de 4 semanas.
- Finanças: `amortizar(id,v)` paga parte de uma dívida (valores em `amortVals`); aplicação em `G.apl` (`v`, `ren`, `car`), `aplicar`,
  `resgatar` e `aplMes()` no `inicioMes` (taxa `APL_TX`, carência `APL_CAR`, valores do jogo). A aplicação fica fora do caixa.
- Legado: fato notável da semana entra com `notic(prioridade,título,linha)`; `jornalSemana()` junta com os jogos da semana e guarda 3
  manchetes. O fim de temporada grava `pts`, `der`, `inv`, `contCamp` e `mund` no `G.hist`, usados nas ambições e na galeria.
- Desafios em sequência (em `legado.js`): terminado um desafio (`G.desaf.ok` não nulo), o painel oferece `desafOpcoes()`; o novo tem `k:'nv'` com `n`, `obj`, `alvo` (índice em `DORD`), `pos`, `semDiv`, `ano0` e `ate`, avaliado por `nvOk` no `desafAvalia` (pode cumprir antes do prazo). Use `dN(X)`/`dObj(X)` para nome e objetivo; histórico em `G.desafH`.
- Diário: durante um `act()`, `DEC` guarda a decisão em curso e `fut()` grava `orig`; quando a consequência vence, `futDispara` mostra "Por causa de" e liga a entrada no diário. Decisão nova com efeito atrasado: registre-a com `regDec` em `historia.js` (ou chame `decisao(txt)` antes do `fut`).
- Reunião de planejamento (em `mercado.js`): `planAbre()` na posse, na nova temporada e na semana 18 abre o pop `plan`; `planTec()` lista as carências pelo `carRank`, `planOk()` grava `G.plan` (`jid` da janela, `verba`, `gasto`, `auto`) e ajusta `G.dirOrc`. Com `auto`, `planAuto(p)` aprova a proposta do diretor dentro da verba (`planResta()`).
- Metas do Conselho: `metasNovas()` no início de cada temporada, `metaOk()`, e o efeito no
  `fimTemporada` e na `reeleicao`.

```bash
node tests/diretoria-jogar.js [temporadas] [semente] [pasta] [bom|ruim] [clube] [desafio]   # robô joga N temporadas
node tests/diretoria-saves.js [pasta]   # jogos salvos e caso real
node tests/diretoria-situacoes.js  # pautas novas (nota 1 para cada fato, toda opção), intervalo do jogo grande e convocação
node tests/diretoria-textos.js     # executa toda agenda, evento e pergunta e acusa código vazando na tela
```

## Boleiro (`boleiro.html` + pasta `boleiro/`)

Simulador da carreira de um jogador de futebol, no molde do Diretoria: criação por botões
(nome, posição, estilo, estado), peneira aos 16 anos num clube real, base (sub-20), profissional,
exterior, seleção e aposentadoria (opcional a partir dos 33, obrigatória aos 40), com despedida em
cartões e galeria de carreiras. Clubes brasileiros reais (cópia própria em `boleiro/dados/clubes.js`,
não carrega o arquivo do Diretoria) e clubes estrangeiros reais (pedido do usuário; o `postLoad` troca
os nomes antigos pelo id), sempre com escudo genérico só com as cores. Pessoas, empresas, marcas e
jornais são fictícios. Toda decisão é por botão ou alternativa; a única
exceção, pedida pelo usuário, é o nome do jogador (primeiro nome, sobrenome e nome na camisa podem ser
digitados em `vSetup`, limpos por `limpaNome`; os botões continuam como sugestão).

| Arquivo | Conteúdo |
| --- | --- |
| `boleiro/estilo.css` | Todo o CSS (base visual do Diretoria em azul-marinho) e a despedida (`.adeus`, `.ad-*`) |
| `boleiro/base.js` | Utilidades (`R`, `RI`, `pick`, `hashS`, `sord`, `pl`, `mi`), `VERSION`, `CHANGELOG`, `ROADMAP`, save (`KEY='boleiro_v1'`, `SAVE_VERSION`, `migrate`, `postLoad`), galeria (`HALL_KEY`, fora do save), som, nomes, `escudo()`, `camisa()` |
| `boleiro/dados/clubes.js` | `CLUBES` (os 160 de 2027), `DIVS` (salário, nível, `sobe`/`cai`, fama, grupos da D), `DORD`, `UFGEO`, `UFN`, `PORTE`, `RIVAIS`, ligas estrangeiras com clubes reais (`LIGAS`, `LORD`, `EXTC` com id 1000+ e sigla no 5º campo), seleções (`SELS`) |
| `boleiro/dados/pessoas.js` | Posições (`POS`, `POSK`, `VAGAS`, `VIZ`), estilos do jogador (`ESTJ`), treinos (`TREINO`), estilos de técnico (`TECEST`), culturas de clube (`CULT`), jornais (`JORNL`, `GAZETA`), marcas (`MARCAS`), conquistas (`CONQ`) e prêmios (`PREM`) |
| `boleiro/dados/agenda.js` | Peneira (`QP`), agenda fixa (`ACOES`) e convites (`AGP`: `k`, `t`, `d`, `h` horas, `en` energia, `cond`, `uma`, `run`), `agendaNova()` (três convites por semana), `acao(k)` (resultado em `G.agR`), coletiva (`ENTREV`, opção 0 é a melhor; `entrevista`, `entChoose`, `entNext`) |
| `boleiro/dados/eventos.js` | `EVT` (eventos de escolha com fato escondido: `mk`, `t`, `txt`, `inv`, `o`, `ok`; `peso:0` só dispara pelo motor: lesão, atraso, empréstimo, promoção), `eventoSemana`, `evInv`, `evChoose` e `FUT` (consequências atrasadas) |
| `boleiro/motor.js` | Calendário (`SEMS`=40, janelas 1-3 e 19-21, Copa do Brasil em `COPA_W`, datas FIFA em `SEL_W`), `newGame`, peneira, `startCarreira`, ligas (`G.lgs`, todas as divisões e as estrangeiras simuladas por semana; Série D em grupos e mata-mata), Copa do Brasil, escalação pelo técnico (`expectEsc`, `escala`, `bonusTec`), `meuJogo` (lances, nota, gols, cartões, lesão), seleção (`selConvoca`, `selSemana`; os torneios estão em `selecao.js`), evolução (`cresce` rumo ao `P.pot` escondido, que até os 23 anos sobe ou desce com o esforço da semana (`potEsf`, 60% depois dos 21, limitado a `P.pot0`+14/−8, acumulado em `T.dpE`) e com as atuações (jogo com nota 8,5+ e temporada com média 7,2/7,6/8,0, até `P.pot0`+18, em `T.dpA`); `vTeto` (telas) mostra os dois; declínio depois dos 30, `potFaixa` sem sorteio), indicadores (`IND`, `bump`, teto da fama em `famaTeto`), `endWeek`, `fimTemporada`, `novaTemporada` |
| `boleiro/mercado.js` | Salário de mercado (`salMerc`, `valM`), finanças do mês (`finMes`, padrão de vida `VIDA`, casas `CASAS`, aplicação), propostas (`propNova` com fato escondido: atraso de salário, promessa de titular vazia, comissão do empresário; `propInv`, `propContra`, `propAceita`, `transferir`; uma transferência por janela em `G.trfJ`), empréstimo, renovação (`G.ren`), empresário (`empNovo`, ética escondida `eti` revelada por `empRef`, `empContrata`, `empDemite`) |
| `boleiro/legado.js` | `toast`, identidade do clube (`idClube`), rivais, manchetes (`notic`, `jornalSemana`, `G.jorn`), diário (`decisao`, `fut`, `futDispara` com "Por causa de"), conquistas, artilharia (`artRank`), prêmios da temporada (`premios`), legado (`legadoDados`, `fimJogo`, `depois`) e a despedida em cinco cartões (`adeusShow`) |
| `boleiro/numero.js` | Número da camisa: preferido `P.numP` (escolhido na criação), dado pelo clube em `P.num`; `numsTime()` numera os companheiros sem sorteio, `numAtribui`/`numPop` ao chegar (embrulha `startCarreira`, `virarPro`, `timeNovo`), `numRevisa` na `novaTemporada` |
| `boleiro/valencias.js` | Valências (`VAK`: técnica, físico, tático, finalização/reflexos) guardadas como desvio da força em `P.va` (±12), foto do início da temporada em `P.va0` e `P.vaO0` (`vaGanho`, `vaTreino`); `vaSemana` (embrulha `cresce`) aplica o foco do treino; `vaO(k)` entra no `meuJogo` (gols, assistências, lesão, nota pela `VA_POS`), na forma e no `bonusTec`; `vVal()` no painel do treino |
| `boleiro/continental.js` | Copas continentais (formato simplificado), mesmo motor para as duas em `CONTS` (`lib`, `sula`): `LIBX`/`LIBC` (25 clubes reais, ids 2000+) e `SULX`/`SULC` (26, ids 2100+), `contCl` (lido pelo `cl()`, fora do save); `contVagas` no fim da temporada (`G.libQ`: 1º-6º da A e campeão da Copa do Brasil ou o 7º; `G.sulaQ`: os 6 seguintes), `contNova(ck)` (sorteio dos 8 grupos), `contSemana` (grupos em `LIB_GW`, mata-mata em ida e volta em `LIB_KW`, final única), `libPen`, `contFim` (título, `G.libH`/`G.sulaH`), `contProx`, `vCont`, `zonaA` (zonas na tabela da A, `tabRows(...,zf)`) e `contVagaTxt` (Painel); embrulha `startCarreira`, `fimTemporada`, `novaTemporada` e `ligasSemana` |
| `boleiro/mundial.js` | Copa Intercontinental (todo ano, `INT_W` 38-40: Dérbi das Américas, Play-off África-Ásia, Desafio e final contra o campeão da Champions (sem ele, o líder europeu mais forte); `interSemana`, `G.inter`) e Mundial de Clubes (a cada quatro anos desde 2029, `mundAno`; 32 clubes, grupos em `MUND_GW` 19-21 e mata-mata em `MUND_KW` 22-25; `mundNova`, `mundSemana`, `G.mund`). Clubes novos em `MUNX`/`MUNC` (ids 2200+, via `contCl`), `mJogo` (jogo único neutro), `mundFim` (título por `G.temp.titB`, `G.mundH`), `mundProx` e `vMund` (opção Mundial na aba Jogos); embrulha `startCarreira`, `novaTemporada`, `fimTemporada` e `ligasSemana` |
| `boleiro/champions.js` | Champions League (formato simplificado do modelo de 2024): `UCLX`/`UCLC` (18 clubes de outros países, ids 2300+, via `contCl`) mais os 4 europeus de `MUNC`; vagas `UCL_VG` (4 ING, 4 ESP, 4 ITA, 2 POR) em `G.uclQ` por `uclVagas` no fim da temporada; `uclNova` (8 rodadas de um rodízio de 36), `uclSemana` (fase de liga em `UCL_LW`, playoff e mata-mata em ida e volta em `UCL_KW`, chave fixa pelo `seed`, final única), `uclFim` (`G.uclH`), `uclProx`, `vUcl`, `uclVagaTxt`. O campeão vai à Copa Intercontinental e ao Mundial |
| `boleiro/selecao.js` | Copa do Mundo (anos 2030, 2034..., 48 seleções, 12 grupos, 8 melhores terceiros, mata-mata desde os 16 avos) e Mundial sub-20 (anos ímpares, 24 seleções) completos, no fim da temporada (`fimTemporada` chama `wcRun(sub,eu)`; `eu` = convocado na última data FIFA, senão o Brasil é simulado). Config em `WC_CFG`, chave por `bOrd`, última edição em `G.wc.m`/`G.wc.s`, campeões em `G.wcH`, tela `vWc` (opção Copa do Mundo na aba Jogos). `torneioSel` ficou como atalho |
| `boleiro/estrela.js` | Troféu Estrela Mundial com ranking: `G.stars` (12 craques fictícios, `estNovo`, `estIni`, nomes em `ESTN`/`ESTS`), `estAno(res,add)` chamado pelo `premios` (top 10 em `G.estR`, vencedores em `G.estH`, `estNota` do jogador), `vEst` no fim de temporada. Recordes: `recDe(id)` (artilheiro e recordista de jogos fictícios por `hashS`), `meuNoClube`, `recSemana` (embrulha `endWeek`, `G.recB`), `REC_SEL`, `recPanel` (aba Clube) e `recLinha` (Painel) |
| `boleiro/poscarreira.js` | Pós-carreira na tela de fim (`vFim` chama `vPos`): caminhos em `POSC` (`tec`, `com`, `dir`, `form`: `niv` seis níveis, `ini(L)` nível inicial pelo legado, `bon(L)`, `ev` dilemas com três opções `p`/`up`/`dn`/`pts`/`ok`/`no`), `G.pos` (`k`, `nv`, `pts`, `ano`, `ord`, `cap`, `lg`, `res`, `fim`), `posInicia`, `posEscolhe` (sorteio só no `act`, ações `posK` e `posO`), `posChance`, `posFecha` (grava `pc` na galeria, mostrado em `vHall`), `POS_ANOS` |
| `boleiro/lances.js` | Lances decisivos: `LANCES` (`k`, `pos`, `t`, `txt(L)`, `o` com `p`/`ok`/`no` ou `roll`), `lanceImp` (final 2, mata-mata 1.5, clássico 1.4, continental 1.3), `lanceOferta` (embrulha `endWeek`: antes dos jogos, abre o pop `lance` e grava `G.lance`), `lanceChoose` (ação `lanC`, roda a semana), `lanceDo`/`lanceRes` dentro do `meuJogo` (sorteio na hora, chance pelas valências; mexe no placar, gols, cartões, saída e lesão; `pop.dec`), histórico `G.lanceH` |
| `boleiro/relacoes.js` | Relação com técnico e companheiros: `t.rel` em cada `G.time` (`relOf` dá o valor inicial por `hashS`, `relAdd` aplica a personalidade `relPers` em `RPERS`), `parceiro()` (amigo de linha com 70+: `relPasse`/`relGol`/`relMult` no `meuJogo`, gols da dupla em `t.dup`), `amigos`, `desafetos`, `relSemana` (embrulha `endWeek`), temperamento do técnico `tecTmp()` em `TTMP` (revelado em `G.tec.rv`), preferido `tecFav()`, eventos `tec_cobra`, `tec_fav`, `comp_garoto`, `comp_prov`, `comp_sai` (acrescentados ao `EVT`), agenda `churras`, `paz`, `tabela` (no `AGP`), `vRel` na aba Clube |
| `boleiro/negocios.js` | Negócios da carreira (embrulha o `mercado.js`): proposta do arquirrival (`pr.riv`, recusar dá a conquista `fiel`, aceitar agenda `FUT.vaiaEx`), luvas pedidas pelo empresário (`propLuvas`) e cláusula de rescisão (`CLA`, `propCla`, `pr.cla` → `G.ctr.cla`, muda salário, multa e frequência de propostas), volta ao clube formador a partir dos 32 anos (`formador()` = `G.pass[0]`, `pr.volta`, conquista `casa`); `negSemana` no fim do `mercadoSemana`, `vNeg(pr)` dentro do `vProp` |
| `boleiro/momentos.js` | Momentos marcantes: `G.mom` (`ano`, `sem`, `cl`, `k` ícone em `MOMI`, `t`, `d`, `pr` 1-10), `momAdd` (no máximo 2 menores do mesmo tipo por temporada, até 90), `momJogo` (embrulha `meuJogo`), `momTits` (cada título novo de `G.tits`, por `G.momT`), recordes, prêmios e Estrela (embrulha `endWeek` e `fimTemporada`), `momIni` para saves antigos, `momTop`, `vMom` (Carreira › Momentos) e o cartão da despedida (`L.mom`) |
| `boleiro/torneios.js` | Torneios de tiro curto da base (`TC`: Taça das Promessas na semana 2, Copa Revelação Sub-20 na 22; 16 clubes, grupos de 4 e mata-mata em 6 semanas): `G.tc`, `tcSemana` no `endWeek` (substitui o jogo comum da base), `tcFim` (título, destaque, `G.tcBon` que baixa o `promoThr`), histórico `G.tcH`; telas `tcProx` e `vTc` (opção Sub-20 na aba Jogos) |
| `boleiro/graficos.js` | Gráficos SVG sem biblioteca (copiados do Diretoria) e a aba Análise (`vAnalise`, série semanal em `G.serie`) |
| `boleiro/rotina.js` | Rotina salva: `S.rot` (`lst` até 5 do jogador, `on`), prontas em `ROT_PRE`, `rotinaLiga` liga, `rotTick` aplica treino e compromissos fixos no começo da semana (`G.rotW`), `rotSalva` grava a semana atual, `rodaSemana`, ação `end2` (duas semanas: `UI.auto`, continuada por `rotAuto` no fim do `act`), `vRot` no Painel |
| `boleiro/telas.js` | Telas (`vCover`, `vSetup`, `vPen`, `vPainel`, `vJogos`, `vCarreira`, `vFin`, `vClube`, `vPop`, `vTemp`, `vFim`, `vHall`), `render()`, `act()` e inicialização (`window.__bol` no `#dev`) |

- Defensores (`DEFP` em `motor.js`): jogos sem sofrer gol em `T.cs`, `C.cs` e `pass[].cs` (contam na torcida, nos prêmios Melhor goleiro e Melhor defensor do `premios`, no Troféu Estrela, no recorde do goleiro e nos pontos do legado).
- Teste de save antigo: `node tests/boleiro-migracao.js <ref-git> [semanas] [temporadas]`.
- Estado do jogador em `S.p` (força `xf`, potencial escondido `pot`, `forma`, `moral`, `tec`, `tor`, `ves`, `fama`,
  `din`, energia `en`, lesão `les`); a carreira em `S.g` (clube, contrato `ctr`, empresário `emp`, propostas `props`,
  passagens `pass`, títulos `tits`, prêmios `prem`, seleção `sel`, histórico `hist`, diário `dia`).
- Mesmas regras do Diretoria: chave do save fixa, `migrate()` aditivo, versão em `VERSION`, `CHANGELOG` e `?v=` do
  `boleiro.html`; nada de sorteio dentro de telas e textos chamados no `render()` (use `hashS`).
- Formatos de competição simplificados (Copa do Brasil em jogo único com 64 clubes, Série D com 16 grupos e
  mata-mata, quatro sobem e quatro caem) aparecem no jogo como "formato simplificado".

```bash
node tests/boleiro-jogar.js [temporadas] [semente] [pasta] [bom|ruim] [posição]   # robô joga a carreira e varre as abas
node tests/boleiro-textos.js       # executa toda agenda, evento, pergunta e consequência e acusa código vazando na tela
```

## Mandato (`mandato.html` + pasta `mandato/`)

Simulador de carreira política, no molde do Diretoria: campanha de oito semanas, mandato de vereador ou deputado
(rodada de dois meses), de prefeito ou governador (rodada de um mês), balanço das promessas e nova eleição, com quatro
entradas ("Carreira completa", "Direto na prefeitura", "Direto na Assembleia" e "Direto no governo"). Cidades reais; políticos, partidos, empresas e valores fictícios;
brasão genérico. Tudo por botão. O jogo não cita leis: as simplificações eleitorais e fiscais estão em
`docs/mandato-regras.md` e aparecem no jogo como "a conferir".

| Arquivo | Conteúdo |
| --- | --- |
| `mandato/base.js` | Utilidades, `VERSION`, `CHANGELOG`, `ROADMAP`, save (`KEY='mandato_v1'`, `migrate`), galeria (`HALL_KEY`), som, nomes, `face()`, `brasao()` |
| `mandato/dados/cidades.js` | `UFN` e `CIDS` (10 cidades por estado: nome, população, bairros, capital) |
| `mandato/dados/pessoas.js` | `ORIG`, `PART`, serviços (`SV`), `OBRAS`, promessas (`PROM`, `ok(G)`), projetos do prefeito (`PROJ`) e do vereador (`VPROJ`), `CONQ` |
| `mandato/dados/pautas.js` | `PAUTA` (fato escondido `h` 0/1: campo que é par `[a,b]` vale conforme `h`; `inv`, `o` com `q`/`e`/`r`, `w` explicação) e `FUT` (consequências atrasadas) |
| `mandato/dados/eventos.js` | `EVT` (mesmo formato; `c:[]` só dispara pelo motor: `cobra`, `secesc`, `cassa`), `AGENDA`, `INTER`, `ENTREV` e `DEBATE` (opção 0 é a melhor), `FORA` (anos sem cargo), `CEV` (campanha) |
| `mandato/dados/estado.js` | Conteúdo estadual: `UFPOP` (Censo 2022), serviços `SVE`, obras com `est:1`, projetos `PROJG` e `PROJD` (`tg`: quem gosta ou odeia), comissões `COM`, pedidos `PEDP` e o que é acrescentado a `PROM`, `PAUTA`, `EVT`, `FUT`, `ENTREV`, `AGENDA` e `CONQ`. Carregado depois do `eventos.js` |
| `mandato/estado.js` | Dois territórios: `S.esc` (`mun`/`est`), `S.c` é sempre o atual e `S.o` guarda o outro (`trocaEsc`, `novoEstado`, `setEsc`); eleição no meio do mandato (`meioOferece`, `meioVai`, `meioFim`, `S.meio`), emendas (`emAbre`, `emFecha`, `G.em`), comissões, pedidos dos prefeitos (`G.ped`, `pedFecha`; `b.pf` é o prefeito da região) |
| `mandato/motor.js` | Território `S.c`, efeitos (`apl(e,c)` devolve as etiquetas; ganhos encolhem perto do teto em `enc`), casos (`novoCaso`, `casoInv`, `casoDecide`), rodada (`passa`, `mesPref`, `mesNpc`, `contaMes`), secretários, Câmara (`tende`, `previsao`, `vota`), fiscalização, obras com licitação, cassação e `balanco` |
| `mandato/campanha.js` | `iniciaCamp`, `forcaB`/`pesq` (sem sorteio), ações `CACT`, aliança, debate, `eleicao`, `posEleicao` e os anos fora do cargo |
| `mandato/legado.js` | `legado()`, `fimJogo` e a despedida em cartões (`adeusShow`) |
| `mandato/telas.js` | Telas, `render()`, `act()` e inicialização (`window.__man` no `#dev`) |

- Caixa e dívida ficam em **receitas mensais** (`S.c.cx`, `S.c.div`); a tela converte com `mv()`. Nas pautas, `cx` só vale para o prefeito.
- Fases em `S.phase`: `camp`, `apura`, `game`, `bal`, `cand`, `fora`, `fim`. Depois do balanço, `S.ano` já é o começo do próximo mandato.
- Gasto por área: `gastoArea(k)` divide a folha pelos pesos `FOLP`; `CORTES`/`corteFaz` (um de cada por ano, `G.cort`), `congela` (`G.cong`) e o painel `vReduz`, na aba Cidade.
- Impostos: `IMPO` (`a` IPTU/IPVA, `b` ISS/ICMS), nível em `S.c.imp` (−1, 0, 1), `impMuda` (uma mudança por ano), `impB(b)` na meta de cada bairro, `devCobra` e o painel `vImp`. Voltam ao normal quando outro mandato começa.
- `amortiza(p)` (em `motor.js`) usa 25, 50 ou 100% do que o caixa cobre para abater a dívida (`vAmort`, em Contas do mês).
- Favor aceito (`e.fav`) entra em `S.fav` e é cobrado em qualquer mandato seguinte (`EVT.cobra`). Consequências em `S.fut`, com o mês absoluto `S.abs`.
- Cargos: `ver`, `pref`, `dep`, `gov`. Nunca compare `k==='pref'`: use `ex(k)` (Executivo), `isP()` (cargo atual é Executivo),
  `escCargo(k)` e `W(municipal, estadual)` para textos e valores. Nos textos do conteúdo: `{casa} {membros} {ogoverno} {nogoverno} {dolugar} {Ochefe}`.
- Quem larga um cargo executivo no meio perde imagem e 4 pontos de força em toda campanha seguinte (`cp.larg`).
- Mesmas regras de save, versão, `?v=` e sorteio dos outros jogos.

```bash
node tests/mandato-migracao.js [ref-git]   # save antigo carregado e jogado na versão atual
node tests/mandato-jogar.js [eleições] [semente] [pasta] [bom|meio|ruim] [carreira|prefeitura|deputado|governo] [fem]   # robô clica nos botões reais
node tests/mandato-textos.js     # toda pauta tem opção boa para cada fato, chaves válidas e textos sem marca sobrando
```

## Fanático (`fanatico.html` + pasta `fanatico/`)

Quiz sobre clubes brasileiros em forma de partida (Jogo rápido e Campanha). Nos jogos avulsos, cada um rende uma nota de 0 a 3 e
as notas colam figurinhas. Os 160 clubes de 2027 têm cinco jogos montados com os dados; o **Atlético-MG** é o primeiro
álbum completo (oito jogos). Escudos genéricos, só com as cores. Tudo por botão, menos a busca de clube e as letras da palavra secreta.

| Arquivo | Conteúdo |
| --- | --- |
| `fanatico/base.js` | Utilidades, `VERSION`, `CHANGELOG`, save (`KEY='fanatico_v1'`, `migrate`), `inedito` (prefere o que ainda não saiu), som, `tema(c)` (fundo quase preto com um toque do clube e `--ac` da cor mais viva; `HOME` é o tema neutro), `camisa()`, `icone()`/`IC` (ícones de traço dos jogos), `pano(c)` (padrão da camisa), `escudo()`, desenhos dos mosaicos (`MOS`, 12 x 12, cada letra é uma cor de `MOC`) |
| `fanatico/dados/clubes.js` | `CLUBES`: nome, cidade, cores, série, fundação, apelido, mascote, casa, padrão da camisa e coordenadas |
| `fanatico/dados/mapa.js` | `MAPA` (estados, malha do IBGE) e `mapXY(lat,lng)` |
| `fanatico/dados/galo.js` | `COMPLETO['Atlético-MG']`. Clube completo novo: copiar este arquivo com outra chave e incluir o script no `fanatico.html` |
| `fanatico/dados/galo-raiz.js` | `COMPLETO['Atlético-MG'].raiz`: perguntas difíceis (`perg`, `vf`), mais fatos (`ev`, sem repetir ano do `galo.js`) e pistas do caça-palavras (`caca`). Sem `raiz`, o clube usa as perguntas geradas no modo duro |
| `fanatico/dados/galo-mais.js` | Mais conteúdo do Galo, acrescentado ao fim das listas do `galo.js` e do `.raiz` (o save guarda a posição do item: nunca inserir no meio nem tirar). Escalações pela função `E(título, jogo, desenho, titulares, reservas)`, com o lugar em campo vindo do desenho em `D` |
| `fanatico/dados/galo-mais2.js` | Terceira leva (1.11.0), com as mesmas regras. Fonte principal: a enciclopédia Galo Digital (`galodigital.com.br`, um pedido a cada 10 s) |
| `fanatico/maratona.js` | Maratona (`JOGOS.mar`): todos os jogos emendados em versão curta, com três vidas e fases de quatro etapas (`CFASE`; a quarta vale o dobro). Não tem fim, só acaba sem vidas: nunca chamar etapa de "final" (confundiu o usuário). Corrida em `M` e em `S.cl[n].mrun` (retomada), recorde em `S.cl[n].mar`. `mCorta()` encurta o jogo recém-criado (`J.cu`), `MC` tem o tempo e a regra de cada um, `mLiga()` cuida do relógio da etapa e `termina()` desvia para `mFecha()` enquanto `M` existir. Não vale para o álbum; conta acertos no ranking. Jogo novo precisa entrar em `MC` e, se for longo, em `mCorta` |
| `fanatico/caldeirao.js` | Caldeirão (`JOGOS.cald`, fora do `jogosDe`): três vidas, fases a cada 6 acertos (`CFASE`, `cTempo`), multiplicador (`cMult`), geradores `CQ` e `cPerg(c,ac,vis)`; recorde em `S.cl[n].cal`. Pista de ídolo que serve a mais de um entra em `CPIST` |
| `fanatico/partida.js` | O jogo principal. Partida (`JOGOS.par`: dez perguntas; a bola anda uma casa por resposta em `J.pos`, de −2 a 2; empate vai a gol de ouro), Jogo rápido (`pRapido`, `pSorteia`, vitórias seguidas em `sq`, recorde em `inv`) e Campanha (`S.cl[n].cam`: `f` fase 0-41, seis por taça (`FT`), `t` temporada, `tit` as sete taças; `CB` liga cada taça ao bloco dela em `camAdv` e `camDes`; adversários de fora em `EXTA`, `EXTS`, `EXTM` e `EXTE`; a final tem `PQF` perguntas; `camAdv` sorteia os adversários com semente, `camFase`, `camDes` os desafios, com a instrução em `REGRA`). `termina()` desvia para `camFecha()` quando `J.fase` existe. Telas `vHome`, `vMais`, `vCam` (caminho, de baixo para cima) e `vFimP`. As perguntas são só sobre o time de quem joga, nunca sobre o adversário (pedido do usuário); as já feitas ficam em `vq` |
| `fanatico/perguntas.js` | Perguntas geradas dos dados (`PG`, `geraPerg`, `geraVF`, `geraBR`), `palavras(c)`, rivais (`RIV`); `APG` e `MAS2` evitam alternativa errada que também estaria certa |
| `fanatico/jogos.js` | Jogos de todos: `pen`, `termo`, `caca`, `tempo`, `mos` (`abreMos` garante solução só pela lógica) |
| `fanatico/especiais.js` | Jogos do álbum completo (`quem`, `escal`, `con`) e do Modo Brasil (`mist` com desafio diário, `mapa`, `duelo`) |
| `fanatico/expedicao.js` | Expedição (`JOGOS.exp`, em Amigos e mais): doze clubes misteriosos seguidos com estoque único de palpites (`EX_INI`, `EX_BON`), etapas em `EXE` com pistas que somem (`lin(c,a,m)` do `mist`), corrida em `S.exp.run` (retomada) e recorde em `S.exp.rec`; não vale para o álbum, conta 5 acertos por clube no ranking |
| `fanatico/ranking.js` | Ranking online de acertos (`S.rk`, `rkSoma`, `rkEnvia`, `vRank`); tabelas fechadas e três funções em `docs/fanatico-ranking.sql`. Só envia depois de a pessoa escolher apelido; no `#dev` fica desligado, a não ser com `&rank` |
| `fanatico/live.js` | Modo Live, streamer contra o chat (`L`, fases em `L.f`; opções em `S.lv`): chat da Twitch lido pelo navegador, anônimo e só leitura (`TW`, `twEntra`, `lvMsg`), lugar da câmera (`cam` canto, `ct` tamanho), dois modos em `S.lv.modo` (`chat`: placar `L.pts`; `todos`: cada um por si, `L.todos`, pontos por rapidez em `L.gente`, anfitrião com id `eu`, `podio`), é só um extra: abre pela tela da câmera (ação `aovivo`, que cai no modo jogável sem sala). A partida dos dois modos está no `contra.js`. Todas as telas da live (opções, contagem, jogo e resultado) têm de caber em 16:9 sem rolagem, usando a largura toda e com a câmera no mesmo canto (teste `quadro`). Nome vindo do chat sempre passa por `esc()`. Carregado depois do `telas.js` |
| `fanatico/contra.js` | A partida do Modo Live. Todos contra todos (`L.todos`): cada pessoa preenche o próprio tabuleiro em segredo (`L.fz`, `tdMarca`; no celular, `P.feitas` e `duMeuT`), 1.000 pontos por rodada divididos pelas lacunas, mais para quem é rápido, ritmo em `S.lv.rit`; a tela de quem transmite mostra só "Certa" no lugar da resposta (`CTA`), porque todos a veem. Você contra o chat (`L.duel`): os dois lados resolvem o mesmo jogo **escrevendo** a resposta, e quem preenche primeiro `mt` lacunas faz gol. Rodadas em `DG` (`escala`, `pal`, `quem`, `clube`, `caca`, `mosa`, `lista`), lacunas em `R.s` (`a` respostas aceitas, `d` dono), `duTab` desenha na live e no celular, `duPub` nunca manda a resposta escrita (o celular confere por código em `h`), `duPrec` pessoas para valer com público grande, rival em `L.rv` sem público. Durante a rodada use `duPinta()`, nunca `render()`: tiraria o cursor de quem digita. O usuário rejeitou nesse modo: perguntas A/B/C/D, bola andando no campo, cartas e armadilhas |
| `fanatico/sala.js` | Salas do Modo Live, para YouTube e qualquer plataforma: streamer (`SL`, `slManda`) e público pelo celular em `?sala=CODIGO` (`P`, `vPlat`). Dois canais do Supabase Realtime: o público escuta `bnf-live-COD` e vota em `bnf-live-COD-v`, que só o streamer escuta. A resposta certa só é enviada depois de revelada. Usa `bingo/lib/` |
| `fanatico/camera.js` | Modo Live nos jogos normais (o que o usuário queria com "Modo Live"): câmera ou espaço para o OBS num canto fixo, em todas as telas menos na live contra o chat (`S.cj`, `cjSinc` no fim do `render`, classes `cj-*` no `<html>`). No computador vira uma coluna ao lado; no celular, uma faixa. A caixa fica fora do `#app`. Elemento fixo ou grudado novo precisa respeitar `--cja`, `--cjb`, `--cje` e `--cjd`. `cjAjusta` muda o `zoom` do `#app` para cada jogo caber na altura da tela. O botão do Início e `fanatico.html#live` abrem `vCj` |
| `fanatico/ajuda.js` | Tutorial (`vTut`, passos em `TUT`, treino em `TUQ`) e Sobre (`vSobre`), em Amigos e mais; o convite no Início só aparece para quem nunca jogou. Modo novo precisa entrar no `TUT` |
| `fanatico/telas.js` | Telas, `termina()`, `figs()`, `render()`, `act()` e inicialização (`window.__fan` no `#dev`) |

- Logo em `fanatico/logo/` (SVG e PNG): bola laranja com o B da BNF em branco no gomo central; `logo-fundo-claro` é a versão de letra escura; `icone` é o da aba do navegador, só o B em branco (pedido do usuário).
- Visual pedido pelo usuário: profissional e moderno, de app de esporte. Nada de contorno preto grosso, fundo cinza com caixas brancas ou desenho infantil. A cor vem do clube.
- Início (pedido do usuário, que rejeitou tanto a página com tudo empilhado quanto as abas embaixo): três modos em `S.modo` (`rap` Jogo rápido, `cam` Campanha, `avu` Escolher o jogo, com os cartões de `vEsc`) e as camisas; tocar no time já começa (no `avu`, troca o time dos cartões). O resto fica em `vMais` (Amigos e mais), com lista de `linha()`. Função nova vai para lá, nunca para o Início.
- Visual com cor: fundo por modo ou taça (`temaF`, `FUNDO`), nada de telas só pretas ou listas cinza nos dois modos.
- A nota aparece como gol (`NOTA`: Pra fora, Gol chorado, Gol, Golaço; `golS()` desenha, `selo()` é a etiqueta). O usuário rejeitou estrelinhas: não voltar com elas.
- Nível Raiz: `RZ` ligado durante o `ini()`, depois `J.rz`; cada jogo tem o texto `raiz` e regras próprias. As notas ficam em `S.cl[n].r` (`rzDe`), à parte das normais e das figurinhas; `nivRz(c)` abre no Raiz quem já tem 75% do álbum.
- Relógio de jogo é prazo fixo (`J.ate`, `barraT`): redesenhar a tela não pode devolver tempo.
- As figurinhas são calculadas pela soma das notas (`figN`), não ficam no save. Álbum completo tem uma figurinha por ponto de nota possível.
- Fato histórico só entra com fonte conferida. O progresso usa o **nome** do clube como chave: nunca renomear um clube sem tratar no `migrate`.
- Mesmas regras de save, versão, `?v=` e sorteio (nada de sorteio dentro de `tela()`) dos outros jogos.

```bash
node tests/fanatico.js [pasta ou -] [a|b|c|d]   # dados dos 160 clubes, os dois modos e todos os jogos, com cliques reais (a e b são os jogos, c e d são a campanha; menos de 2 min cada, uma por processo; `SO='todos\('` roda só os testes que combinam)
```

## Bingo (`bingo.html` + pasta `bingo/`)

Bingo online em salas com código, link (`?sala=CODIGO`) e QR Code. Não usa tabela no banco: só mensagens
ao vivo do Supabase Realtime (broadcast e presença) no canal público `bnf-bingo-CODIGO`.

| Arquivo | Conteúdo |
| --- | --- |
| `bingo/regras.js` | Cartelas de 75 e 90 bolas (`cartela(sala,rod,id,i,sal,tipo)`, determinística), prêmios (`PREMIOS`, `grupos`, `faltam`), frases das bolas (`CANTO`) |
| `bingo/rede.js` | `Rede.entrar()`: transporte Supabase, ou `BroadcastChannel` entre abas com `#dev` |
| `bingo/sala.js` | Estado da sala `S`, sorteio, conferência (`confere`), troca de anfitrião (`assume`, `passa`), entrada e saída, relógio |
| `bingo/telas.js` | Telas (`v*`), sons, voz, `render()` e `act()` |
| `bingo/lib/` | `supabase.js` e `qrcode.js` (MIT, sem alteração) |

- Só o anfitrião muda o estado, sempre por `muda(f)`, e manda o estado inteiro (`st`). Quem recebe compara `ep`
  (troca de anfitrião) e `v` em `maisNovo`. `dono` é quem criou a sala: se ele cai, outro assume e devolve quando ele volta.
- Tudo o que vem da rede passa por `limpaSt`/`limpaNome` e `esc()`: qualquer um com o código pode mandar mensagem.
- Mudar `cartela()` muda as cartelas de salas abertas: suba o `VERSION` e o `?v=` do `bingo.html`.

```bash
node tests/bingo.js [pasta]   # cartelas e uma sala com três abas (rodada, recarregar, queda do anfitrião)
```

O `node tests/bingo-rede.js` testa a biblioteca real do Supabase contra um servidor simulado (entrada, bolas, reconexão).

## Supabase

Projeto `bnf-games` (`bnf-config.js`, chave pública). Esquema das estatísticas em `docs/bnf-schema.sql`; o `admin.html` só mostra
dados a usuários incluídos em `bnf_admins`. O `nexus.html` ainda aponta para o projeto antigo (contas, `profiles` e `cards`), que não responde.

## 2027 (pasta `2027/`)

App pessoal de hábitos do usuário, não é jogo: sem card no `index.html`, sem `bnf-analytics.js` e, como
exceção à regra geral, sem `bnf-tela-cheia.js` e com manifesto próprio.

- **Nenhuma função nova até 28/01/2027**, só correção de bug. Se o usuário pedir função nova antes disso,
  lembre-o desta regra, que é dele. Entre "mais completo" e "mais fácil de manter", vale o segundo.
- Tudo fica em `2027/index.html`. O save é a chave `app2027_v1` do localStorage, e só `ler()` e `gravar()` tocam nela.
  Campo novo entra em `PADRAO` e `normaliza()`, sempre de forma aditiva. Dados pessoais nunca entram no código (repositório público).
- Datas são texto AAAA-MM-DD no fuso de São Paulo (`hojeISO()`), nunca UTC.
- `2027/sw.js` busca na rede primeiro: publicar no `main` já atualiza o app no celular.
- `2027/android/` é a casca do APK (WebView). Só gere outro APK se a casca mudar: workflow "APK do 2027", com a versão
  maior que a anterior. A chave de assinatura está nos secrets `APK2027_CHAVE` e `APK2027_SENHA`; sem ela, o APK novo não instala por cima.
  Depois, troque a versão no link de `2027/baixar.html` (página de download, também fora do `index.html`).
