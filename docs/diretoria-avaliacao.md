# Avaliação do projeto: Diretoria (simulador de presidente de clube)

Quero que você avalie um jogo que estou fazendo. Leia tudo abaixo e responda no formato pedido no fim.

- **Jogar:** https://goncalvesj081-bit.github.io/bnfgames/diretoria.html (funciona no celular; dá para instalar na tela de início)
- **Código:** https://github.com/goncalvesj081-bit/bnfgames (pasta `diretoria/`)
- **Versão atual:** 1.16.2, com 27 versões publicadas desde 17/12/2026.

---

## 1. O que é

Um simulador de **presidente** de clube de futebol brasileiro, não de técnico. O jogador não escala o time nem joga partidas: ele governa o clube. Paga a folha, negocia dívidas, contrata o diretor de futebol, aprova ou veta reforços, responde ao Conselho, à torcida e à imprensa, e tenta se reeleger a cada três temporadas.

É inspirado em outro jogo meu do mesmo portal, um simulador de carreira na advocacia. Dele vêm a estrutura de **decisões com fato escondido**, os **prazos** e as **consequências que chegam semanas depois**.

**Princípios de design:**
- Toda decisão é por botão ou alternativa, nunca por texto livre.
- Muitas decisões escondem um fato (o investidor tem lastro? o diretor cobra comissão?) que dá para investigar gastando horas ou dinheiro antes de decidir.
- Uma semana tem 12 horas de agenda. Investigar, dar entrevista e fazer reunião consomem horas.
- Os clubes são reais (composição das séries em 2027), mas o escudo é genérico, só com as cores. Jogadores, dirigentes, empresas e valores são fictícios.
- O jogo não cita leis. O "Manual do Dirigente" ensina conceitos gerais de finanças e governança (juros compostos, fluxo de caixa, custo efetivo, amortização, SAF etc.).

## 2. O ciclo do jogo

1. **Candidatura:** escolhe o clube (160 clubes reais, das Séries A a D) e o modo (normal ou desafio).
2. **Eleição no Conselho:** seis perguntas de múltipla escolha sobre gestão. Precisa acertar para tomar posse.
3. **Semana a semana** (40 semanas por temporada):
   - "Sua mesa": pautas com fato escondido (preço do ingresso, casa de apostas, reforma do CT etc.);
   - vencimentos de folha e de parcelas de dívida;
   - eventos e dilemas;
   - agenda (três compromissos sorteados por semana, mais a reunião com o elenco e a coletiva);
   - rodada do campeonato, da Copa do Brasil e das copas continentais.
4. **Mês:** entram as receitas (TV, patrocínio, sócios, loja, bilheteria), incidem os juros compostos e vencem a folha e as parcelas.
5. **Fim de temporada:** acesso e rebaixamento, metas do Conselho, contratos que vencem, evolução dos jovens.
6. **Reeleição a cada 3 temporadas:** campanha, debate e promessas, que são cobradas depois.

## 3. Sistemas (o que já existe)

**Futebol e competições**
- As quatro séries no formato real de 2027:
  - A em pontos corridos;
  - B com 2 acessos diretos e playoff (3º x 6º e 4º x 5º);
  - C com primeira fase, quadrangulares e final;
  - D com 16 grupos regionais e mata-mata.
- Copa do Brasil por fases; Libertadores e Sul-Americana com adversários estrangeiros fictícios; Mundial de Clubes.
- Clássicos regionais com peso extra.
- Placar simulado a partir da força do elenco, do mando de campo e do estilo do técnico.

**Elenco e mercado**
- O presidente não contrata jogador diretamente. Ele contrata um **diretor de futebol**, que tem faro, estilo e uma ética escondida (pode cobrar comissão).
- Antes de cada janela há uma **reunião de planejamento**: o técnico diz o que precisa, o presidente define a verba e escolhe se o diretor fecha sozinho ou se cada nome passa por ele.
- Vendas trazidas pelo diretor, com cláusula de revenda.
- Jovens com **potencial escondido**: a tela mostra só uma faixa, que fica mais precisa com uma base melhor e um diretor com mais faro.
- Técnico com perfil (ofensivo, defensivo, motivador...), lesões e exame médico.

**Finanças**
- Dívidas com juros compostos, parcelas, atraso com multa e perda de crédito.
- Renegociação, amortização parcial, quitação, empréstimo no banco e aplicação financeira.
- Patrocínio master negociado, sócio-torcedor, obras (estádio, CT, base, departamento médico, loja) pagas à vista ou parceladas.
- **Proposta de SAF:** um investidor oferece aporte e quer assumir parte da dívida. O lastro dele é escondido (sem lastro, paga atrasado ou sólido). Dá para fazer auditoria, pedir referências e negociar antes da votação no Conselho. Depois vêm as metas, os dividendos e o risco de calote.

**Política e reputação**
- Quatro indicadores: Conselho, Torcida, Vestiário e Crédito.
- Oposição com líder e força própria.
- Assembleia de prestação de contas.
- Pedido de afastamento.
- Campanha de reeleição com pesquisa de intenção de voto.
- Coletiva de imprensa e programa de rádio com perguntas que mudam conforme a situação do clube. O ganho cai quando o jogador repete a mesma resposta.
- Metas do Conselho a cada temporada.

**Camadas de longo prazo**
- Manchetes semanais de um jornal fictício ("O Apito"), montadas a partir do que aconteceu.
- Modo desafio (Terra arrasada, Escalada, Sem banco) e desafios em sequência depois de cumprir ou falhar.
- Ambições (12 metas de longo prazo), recordes do clube, conquistas, galeria de troféus e galeria de presidentes entre carreiras.
- Aba Análise com gráficos (caixa e dívida, indicadores, posição, receitas e despesas, força por posição, evolução das crias da base).

## 4. Tecnologia

- HTML, CSS e JavaScript puros, sem framework e sem etapa de build, publicados no GitHub Pages.
- Cerca de 340 KB de código em uns 15 arquivos, carregados em ordem e compartilhando o escopo global:
  - `base.js`: utilidades, save e versão;
  - `motor.js`: semana, mês, jogos e temporada;
  - `mercado.js`, `continental.js`, `legado.js`, `saf.js`, `graficos.js`;
  - `telas.js`: toda a interface;
  - `dados/*.js`: clubes, pautas, eventos, Conselho, agenda e manual.
- O save fica no `localStorage`, com a chave fixa e `migrate()` aditivo. Saves antigos são testados contra a versão nova.
- Sorteio com semente (`#dev&seed=N`) para os testes serem reproduzíveis. As telas não usam sorteio.
- Gráficos em SVG feitos à mão: paleta validada para daltonismo, tooltip e tabela "ver os números".
- **Testes:** um robô (Playwright) joga várias temporadas completas com qualquer clube, em modo "bom" ou "ruim" e em qualquer desafio, e acusa erro de página. Outro teste carrega um save de uma versão antiga e joga até o fim.

## 5. Simplificações e pontos que eu sei que existem

- Regras marcadas no jogo como "a conferir":
  - desempate no agregado do playoff da B;
  - número de rebaixados da C depois da expansão;
  - maioria de votos do Conselho para a SAF.
- Os valores financeiros são do jogo, não do mercado real. As receitas variam com a divisão e o porte do clube.
- A partida é só um resultado simulado. O presidente não interfere durante o jogo.
- Clube rico e organizado pode ficar fácil depois de algumas temporadas. Os desafios em sequência e as ambições tentam resolver isso.
- O jogo foi feito em iterações rápidas, a partir de relatos de jogo no celular. Vários bugs só apareceram jogando: parcelas depois de amortizar, textos que supunham dívida quando o clube já não devia nada, barra de abas no celular.
- Ideias ainda não feitas:
  - assédio de clubes de fora pelo craque;
  - jogo grande com decisão no intervalo;
  - convocação para a seleção;
  - naming rights e shows no estádio;
  - ídolos e despedidas.

## 6. O que eu quero de você

Avalie como **jogo** e como **projeto**. Seja direto; não precisa elogiar o que está bom só por educação.

1. **Diversão e ritmo:** o ciclo de semana, mês e temporada tem decisões interessantes ou vira clique repetido? Onde deve ficar chato primeiro?
2. **Profundidade das decisões:** o "fato escondido + investigar antes" funciona para um presidente de clube? Em que outros lugares do jogo ele caberia?
3. **Equilíbrio:** pelo que está descrito, onde o jogo deve ficar fácil demais ou injusto? O que você mediria?
4. **Realismo:** o que um torcedor ou dirigente brasileiro estranharia? O que falta da realidade do futebol brasileiro?
5. **Interface no celular:** com tanta informação (abas Painel, Pautas, Prazos, Finanças, Elenco, Tabela, Análise, Clube, Manual), o que você cortaria, juntaria ou esconderia?
6. **Código e manutenção:** a arquitetura de scripts globais em ordem, sem build, aguenta crescer? Que risco você vê, e o que faria primeiro?
7. **Próximos passos:** das ideias da seção 5, ou de outras suas, quais três você faria primeiro e por quê?

**Formato da resposta:**
- uma nota de 0 a 10 para "jogo" e outra para "projeto", com uma frase cada;
- os 5 maiores problemas, em ordem de importância;
- as 5 melhorias com melhor custo-benefício;
- o que você **não** mexeria.
