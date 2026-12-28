# Mandato: regras do jogo ainda não confirmadas

O Planalto não respondeu a este ambiente (28/12/2026). Nada aqui foi conferido na fonte oficial, e o jogo não cita lei
nenhuma. São simplificações, mostradas no jogo como "a conferir" ou "formato simplificado".

| Regra no jogo | Onde está | Situação |
| --- | --- | --- |
| ⚠ Folha acima de 54% da receita gera alerta | `LIM_FOLHA`, `motor.js` | a conferir |
| ⚠ Prefeito: no máximo dois mandatos seguidos | `podeCand`, `motor.js` | a conferir |
| ⚠ Cassação com dois terços da Câmara | `cassaVota`, `motor.js` | a conferir |
| ⚠ Cassado fica uma eleição de fora | `podeCand`, `motor.js` | a conferir |
| ⚠ Câmara com 9 a 23 cadeiras, conforme a população | `nCam`, `motor.js` | tamanho do jogo |
| Eleição em turno único para qualquer cidade | `eleicao`, `campanha.js` | simplificação |
| Vereador entra pela ordem de votos, sem quociente partidário | `eleicao`, `campanha.js` | simplificação |
| Receita por habitante, custos, salários e juros | `novaCidade`, `contaMes` | valores do jogo |
| Aposentadoria obrigatória depois dos 75 anos | `podeCand` | regra do jogo |
