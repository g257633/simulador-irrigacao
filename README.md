# Irrigação 3D · Simulador de irrigação agrícola

Simulador 3D dos **cinco sistemas de irrigação** do relatório de pesquisa (**pivô central, aspersão convencional, gotejamento, microaspersão e autopropelido com carretel**) em **three.js**. A hidráulica, a potência, a energia elétrica e o diesel saem dos dois relatórios que estão em [`pesquisa/`](pesquisa/): [`irrigacao.md`](pesquisa/irrigacao.md) (sistemas, faixas e fórmulas) e [`energia-agua.md`](pesquisa/energia-agua.md) (modelo hidráulico, energia, água e diesel). É estático e offline: sem npm, sem passo de build e sem CDN. Roda com `python3 -m http.server` e está pronto para GitHub Pages.

![Cena livre com o pivô central no talhão de demonstração](screenshots/cena-livre.png)

## Como rodar

```bash
cd simulador-irrigacao
python3 -m http.server 8000
```

Abra `http://localhost:8000`. O `index.html` precisa ser servido por HTTP (não abra como `file://`, pois módulos ES não carregam assim).

O three.js **0.164.1** está vendorizado em `vendor/three/` (`three.module.js`, `OrbitControls.js` e `LICENSE`) e é resolvido por um import map local. Todos os modelos, texturas, céu, terreno e água são gerados em runtime. Os caminhos de CSS, JS e vendor são relativos (`./css`, `./src`, `./vendor`), então a pasta funciona em um subcaminho como o do GitHub Pages.

Os dois relatórios que embasam o simulador estão em [`pesquisa/`](pesquisa/): [`irrigacao.md`](pesquisa/irrigacao.md) (5 sistemas, 20 fontes) e [`energia-agua.md`](pesquisa/energia-agua.md) (fórmulas e 5 exemplos resolvidos, 16 fontes).

## Os cinco sistemas

O seletor **Sistema** troca o modelo 3D, os controles, as fórmulas, o complemento de solo molhado e o texto explicativo. Todos compartilham o mesmo talhão cenográfico de **22 × 22 m** com milho em linhas, faixa de cabeceira, árvores ao fundo e colina. **Os números do painel usam as dimensões reais escolhidas nos controles**, não a escala do cenário.

| Sistema | Controles (faixa; padrão) | Exemplo do relatório | Modelo 3D e comportamento | Solo e água |
|---|---|---|---|---|
| **Pivô central** | Raio 100–600 m (500) · Lâmina 4,0–10,0 mm (6,8) · Eficiência 0,75–0,92 (0,85) · Pressão 7–35 mca (20) · Vento 0–8 m/s (2,0) | 78,54 ha (R = 500 m) | Base de concreto, torre central com anéis e painel, braço radial em treliça com 4 torres de duas rodas, **9 bicos pendentes** e canhão na ponta, adutora. O braço gira em torno do centro fixo (volta cenográfica em 26 s) e os bicos lançam uma cortina de água. | Rastro circular molhado atrás do braço; fora do círculo, solo e plantas ficam secos. |
| **Aspersão convencional** | Vazão por aspersor 0,5–8 m³/h (2,7) · Aspersores ativos 6–60 (30) · Lâmina 4–10 mm (6,0) · Eficiência 0,50–0,90 (0,75) · Vento 0–8 m/s (1,5) | 0,972 ha (30 aspersores em 18 × 18 m) | Malha cenográfica de **4 × 4 aspersores de impacto** sobre hastes, laterais e principal em tubo, motobomba com manômetro e registro. Os aspersores giram e lançam leques inclinados; a malha real calculada é de 30 aspersores (5 laterais × 6). | Círculos molhados sobrepostos sob cada aspersor ativo; tubos e hastes ficam fixos. |
| **Gotejamento** | Vazão por gotejador 0,5–8 L/h (2,0) · Espaçamento entre linhas 0,8–2,0 m (1,2) · Lâmina 3–10 mm (7,2) · Eficiência 0,85–0,95 (0,90) · Vento 0–10 m/s (2,0) | 1,0 ha de hortaliça em fileiras | Linhas pretas de polietileno ao longo das fileiras, gotejadores e **cabeça de filtragem** com filtro, venturi, tanque e registros. **Não há jatos**: a água cai gota a gota. | Bulbos úmidos escuros crescem ao longo das linhas; a entrefileira fica seca. |
| **Microaspersão** | Vazão por emissor 20–110 L/h (70) · Emissores por hectare 150–400 (238) · Lâmina 3–8 mm (5,28) · Eficiência 0,78–0,92 (0,88) · Vento 0–8 m/s (2,0) | 1,0 ha de pomar (238 emissores) | Microemissores sobre hastes junto às plantas, microtubos, laterais em polietileno e cabeça de filtragem. Pequenos jatos formam discos molhados ao redor de cada emissor; são **238 emissores/ha** no cálculo (um por planta em 6 × 7 m). | Discos molhados ao redor de cada microaspersor; o solo entre eles fica seco. |
| **Autopropelido com carretel** | Vazão do canhão 14–120 m³/h (30) · Largura da faixa 53–115 m (60) · Lâmina 5–20 mm (7,5) · Eficiência 0,60–0,85 (0,75) · Vento 0–8 m/s (2,0) | 12 ha, faixa de 200 × 60 m, 10 faixas | Carretel grande com mangueira preta enrolada, chassi, rodas, lança de engate, turbina e painel; carrinho separado de duas rodas com **canhão único** inclinado. O carrinho viaja pela faixa enquanto a mangueira é recolhida e o carretel gira; o canhão oscila (cerca de 330° no ciclo). | Faixa molhada cresce atrás do carrinho; carreador e bordas ficam secos. |

### O que aparece em cada modelo 3D

- **Pivô:** bicos azuis pendurados sob a linha, cortina de partículas para baixo, canhão na ponta, torres em A com duas rodas cada, motores/redutores junto às rodas, tubo vertical e anéis coletores no centro, painel de comando e adutora de concreto.
- **Aspersão:** aspersores de impacto com haste, braço oscilante e bico acima da cultura, tubos metálicos no solo com curvas e tampões, motobomba azul sobre laje; os jatos são leques inclinados que giram e caem sobre os canteiros.
- **Gotejamento:** fileiras de fita/tubo preto sobre o solo, microgotas sob cada gotejador, faixa escura contínua junto à linha e cabeça de filtragem com vasos/caixa de areia, injetor, tanque e manômetros.
- **Microaspersão:** hastes brancas/azuis com emissor na ponta, microtubos escuros ligando cada haste à lateral, pequenos jatos em leque e discos translúcidos de solo molhado sob cada emissor.
- **Autopropelido:** carretel com cerca de 60 espiras visíveis de mangueira preta, tambor, chassi, rodas, lança; carrinho com duas rodas, canhão e mangueira esticada até o carretel; faixa úmida progressiva atrás do carrinho.

O texto curto de cada sistema (como funciona e o que muda no solo) aparece no cartão **No solo**, dentro do painel de ajustes, e também no rodapé e no bloco de fórmulas.

## Controles

| Controle | O que faz |
|---|---|
| Sistema de irrigação | Troca entre os 5 sistemas; carrega limites, modelo, câmera de detalhe, textos e solo molhado do sistema. |
| Sliders do sistema | Ajustam os parâmetros da tabela acima dentro das faixas do relatório; o painel recalcula ao vivo. |
| Vento | Exibe e registra o vento no bloco de fórmulas. **Não altera as contas**; acima dos limiares abaixo mostra um alerta de atenção. |
| Infiltração básica do solo | Campo numérico (0,1 a 60 mm/h; começa em 15 mm/h) para comparação com a intensidade exibida. Acima da infiltração informada aparece o aviso vermelho de risco de empoçamento e escoamento. |
| Fonte de energia | Alterna **Elétrico** e **Diesel**. No modo diesel aparece o slider do consumo específico **b** (0,27 a 0,41 L/kWh de eixo; padrão 0,30). |
| Pausar / Continuar | Congela ou retoma água, jatos, gotas, rotação do pivô, carrinho, carretel, canhão e relógio da simulação. |
| Reiniciar | Zera tempo, volta o equipamento à posição inicial e retoma a operação. |
| Livre / Detalhe / Topo | Câmera livre com OrbitControls, close no equipamento e visão de topo do talhão. |
| Atalhos | `Espaço` pausa/continua, `R` reinicia, `1`/`2`/`3` trocam a câmera. Não disparam quando o foco está em slider, select ou campo de texto. |

No celular (testado em 390 × 844 px), a telemetria fica compacta no topo com rolagem interna, os ajustes começam recolhidos no botão **Abrir ajustes**, as câmeras ficam na barra inferior e os botões Pausar/Reiniciar ficam fixos no rodapé do painel de ajustes.

### Vento: faixas e alertas

O vento é um controle de exibição e alerta. As faixas vêm da tabela 4.2 do relatório 1 (0–8 m/s; 0–10 m/s no gotejamento) e os valores padrão reproduzem os exemplos (1,5 m/s na aspersão; 2,0 m/s nos demais). O vento **não entra** em H, Q, potência, energia nem no custo; a eficiência de aplicação (Ea) continua manual, para o usuário ajustá-la se quiser refletir vento forte.

- **Aspersão:** acima de **6 m/s**, alerta recomendando outro método, citando a Embrapa ([S9] do relatório 1).
- **Pivô, microaspersão e autopropelido:** alerta de vento forte acima de **6 m/s** (deriva e evaporação). No autopropelido o alerta específico começa acima de **17 km/h (≈ 4,7 m/s)**, quando a tabela da UFFS ([S14]) indica que a largura efetiva do jato cai para 50–60% do diâmetro molhado. O cálculo usa a largura informada; o simulador alerta, mas não reduz a largura sozinho.
- **Gotejamento:** faixa 0–10 m/s, sem alerta; o relatório diz que o vento é praticamente sem efeito na distribuição.

O limiar de 6 m/s é a recomendação da Embrapa para aspersão convencional; usá-lo como aviso de vento forte nos outros sistemas é uma escolha do simulador, declarada aqui, não um valor do relatório para todos.

### Infiltração básica do solo

O relatório não fixa um valor único de infiltração. O campo **Infiltração básica do solo** começa em **15 mm/h** apenas como ponto de partida para comparação e pode ser alterado (0,1 a 60 mm/h). O simulador compara esse valor com a intensidade exibida:

- se a intensidade é maior que a infiltração informada, aparece o aviso vermelho "Risco de empoçamento e escoamento: X mm/h acima da infiltração básica informada (Y mm/h)";
- se é menor ou igual, o aviso fica oculto e o texto neutro continua explicando o critério.

O simulador **não calcula infiltração real, empoçamento nem escoamento**; o aviso é uma comparação de taxas. Para o autopropelido, a intensidade exibida é a taxa média na faixa ativa. A profundidade de bulbo, a condutividade hidráulica e a umidade do solo não são modeladas.

### Diesel editável

Com a fonte **Diesel** selecionada, o painel de ajustes mostra o slider **Diesel: consumo específico b**:

- padrão **0,30 L/kWh de eixo**;
- faixa do slider **0,27 a 0,41 L/kWh** (a faixa de projeto do relatório é 0,27–0,38; 0,41 é o extremo térmico de 25% de rendimento);
- alterar **b** recalcula **L/h, L/evento, L/ha, L/mm** e a linha correspondente do bloco de fórmulas. Os valores elétricos não mudam. O bloco de conferência avisa que o fator de diesel foi alterado em relação ao exemplo.

Os rendimentos da bomba e do motor ficam fixos em **η_bomba = 0,72** e **η_motor = 0,90** (η_d = 1,00), com o rendimento global elétrico de **0,648** exibido no painel. Eles não são editáveis nesta versão; o bloco de fórmulas mostra as constantes.

## Números e fórmulas

### Constantes

| Símbolo | Valor | Observação |
|---|---|---|
| η_bomba | 0,72 | rendimento da bomba; fixo |
| η_motor | 0,90 | rendimento do motor elétrico; fixo |
| η_d | 1,00 | transmissão elétrica; fixo |
| η global elétrico | 0,648 | η_motor × η_d |
| C_HW | 140 | coeficiente de Hazen-Williams (PVC/PE e aço adotado no relatório 2) |
| Perdas localizadas | 15% | das perdas distribuídas; no autopropelido soma-se 1,0 mca de conexão |
| Margem de projeto | 3,0 mca | em todos os sistemas |
| b diesel | 0,30 L/kWh | padrão; editável de 0,27 a 0,41 |
| 1 cv | 0,7355 kW | conversão de potência |
| 1 bar | 10,2 mca | conversão de pressão |
| 1 mm sobre 1 ha | 10 m³ | conversão de lâmina em volume |
| m (Christiansen) | 1,852 | expoente de Hazen-Williams |

### Equações gerais

```text
H          = Δz + p_serviço + Σ h_f + Σ h_local + órgãos especiais + margem
h_f        = 10,67 × L × Q^1,852 ÷ (C^1,852 × D^4,87)        (Q em m³/s; L e D em m)
F_N        = 1/(m+1) + 1/(2N) + √(m−1)/(6N²)                 (m = 1,852; N = nº de saídas)
h_local    = 0,15 × Σ h_f
L_g        = L_n ÷ E_a
V_g        = 10 × A × L_g                                    (1 mm sobre 1 ha = 10 m³)
Q          = V_g ÷ t                                          (ou N × q_e, conforme o sistema)
P_h        = 9,81 × Q × H ÷ 3 600                            (kW)
P_ac       = P_h ÷ η_bomba
P_cv       = P_ac ÷ 0,7355
P_el       = P_ac ÷ (η_motor × η_d)
E_evento   = P_el × t                                        (kWh)
E/ha       = E_evento ÷ A                                    (kWh/ha)
E/mm       = E_ha ÷ L_g                                      (kWh/ha/mm)
E/m³       = P_el ÷ Q                                        (kWh/m³)
F (diesel) = P_ac × b                                        (L/h)
L/evento   = F × t
L/ha       = L_evento ÷ A
L/mm       = L/ha ÷ L_g
```

O fator de Christiansen corrige a perda de uma lateral com saídas distribuídas: `h_f lateral = F_N × h_f cheia` (a lateral toda com a vazão total).

### Fórmulas por sistema

- **Pivô central:** `A = πR² ÷ 10 000`; temporizador fixo em 48% e `v_max = 2,778 m/min`, então `v_ult = 0,48 × 2,778 = 1,33344 m/min`; `t_rev = 2πR ÷ (60 × v_ult)`; `Q = V_g ÷ t_rev`; `Q_trecho = Q × (R² − r_in²) ÷ R²` em cada vão; `Q/ha = Q ÷ A`; `I_média = Q ÷ (10A) = L_g ÷ t_rev`; margem 3,0 mca; acessórios do pivô 2,0 mca; `Δz = 11,5 m`; principal de 100 m DN 200, vãos de 60 m com DN 200 até 300 m, DN 150 de 300 a 420 m e DN 125 no restante e no lance em balanço.
- **Aspersão convencional:** `A = N × 18 × 18 ÷ 10 000`; `Q = N × q`; `t = V_g ÷ Q`; `I_a = 1 000 × q ÷ (18 × 18)`; 6 aspersores por lateral de 90 m, DN 50; principal de 60 m, DN 100; `Δz = 6,0 m`; pressão de serviço fixa em 30 mca; sem filtro. O espaçamento é fixo em 18 × 18 m.
- **Gotejamento:** `N = 10 000 × A ÷ (L_r × 0,4)` com `A = 1,0 ha` (20 833 gotejadores no padrão); `Q = N × q_e ÷ 1 000`; `I_a = q_e ÷ (L_r × 0,4)`; `P_w ≈ min(1, D_w ÷ L_r)` com `D_w = 0,5 m`; lateral de 100 m, DN 16, com 250 gotejadores; principal de 120 m, DN 100; filtro 5,0 mca; `Δz = 5,0 m`; pressão de serviço fixa em 10 mca. Gotejadores autocompensantes (vazão de catálogo constante).
- **Microaspersão:** `N` = emissores por hectare (238 no padrão); `Q = N × q_e ÷ 1 000`; `A_molhada = π D_w² ÷ 4` com `D_w = 5,0 m`; `P_w = N × A_molhada ÷ (10 000 × A)` (46,7% no padrão); `I_emissor = q_e ÷ A_molhada`; `I_média = Q ÷ (10A)`; lateral de 100 m, DN 18, com 17 emissores; principal de 150 m, DN 75; filtro 3,0 mca; `Δz = 8,0 m`; pressão de serviço fixa em 15 mca. Emissores autocompensantes.
- **Autopropelido com carretel:** `A = 12,0 ha`; `A_f = 200 × W ÷ 10 000`; `N_f = ⌈A ÷ A_f⌉` (10 faixas no padrão); `t = V_g ÷ Q` (bombeamento); `v_carro = 1 000 × Q ÷ (W × L_g)` (50 m/h no padrão); `t_faixa = 200 ÷ v_carro` (4,00 h); `t_op = N_f × (t_faixa + 1,0 h)` (50,0 h com mudanças); `L_passagem = 1 000 × Q ÷ (W × v_carro)` (10 mm no padrão); `I_a = Q ÷ (10 A_f)` (taxa média na faixa ativa); principal de 80 m, DN 100; mangueira de 200 m, DN 110; turbina 7,0 mca; conexão 1,0 mca; `Δz = 6,5 m`; pressão de serviço fixa em 60 mca; 1,0 h de mudança por faixa. Avisos automáticos se `v_carro` sair de 5–80 m/h ou `Q` sair de 14–120 m³/h.

### Aviso de intensidade

Cada sistema exibe a intensidade que o relatório usa como referência para comparar com a infiltração do solo:

- aspersão: `I_a = 1 000 q / (18 × 18)` (8,33 mm/h no padrão);
- gotejamento: `I_a = q_e / (L_r × 0,4)` (4,17 mm/h no padrão);
- microaspersão: taxa sobre a área molhada `q_e / (π D_w²/4)` (3,57 mm/h) e média `Q / (10A)` (1,67 mm/h);
- pivô: taxa média `Q / (10A)` (0,204 mm/h; equivale a 4,89 mm/dia contínuos);
- autopropelido: taxa média na faixa ativa `Q / (10A_f)` (2,50 mm/h) e lâmina por passagem de 10 mm.

### Valores padrão (lidos no navegador)

**Água e hidráulica**

| Sistema | A (ha) | Q (m³/h) | Ln / Lg (mm) | t (h) | H (mca) | Intensidade exibida (mm/h) |
|---|---:|---:|---:|---:|---:|---:|
| Gotejamento | 1,000 | 41,67 | 7,20 / 8,00 | 1,92 | 27,83 | 4,17 (em linha) |
| Microaspersão | 1,000 | 16,66 | 5,28 / 6,00 | 3,60 | 37,35 | 3,57 (área molhada) · 1,67 (média) |
| Pivô central | 78,54 | 160,01 | 6,80 / 8,00 | 39,27 | 42,77 | 0,20 (média) |
| Autopropelido | 12,00 (bloco 1,20) | 30,00 | 7,50 / 10,00 | 40,00 (50,0 operacional) | 80,30 | 2,50 (média na faixa) |
| Aspersão convencional | 0,972 | 81,00 | 6,00 / 8,00 | 0,96 | 49,15 | 8,33 |

**Potência, energia e diesel (elétrico; b = 0,30)**

| Sistema | P_h (kW) | P_ac (kW / cv) | P_el (kW) | E (kWh) | E/ha (kWh/ha) | E/mm (kWh/ha/mm) | Diesel L/h | Diesel L/ha | Diesel L/evento (L) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Gotejamento | 3,16 | 4,39 / 5,97 | 4,88 | 9,36 | 9,36 | 1,17 | 1,32 | 2,53 | 2,5 |
| Microaspersão | 1,70 | 2,35 / 3,20 | 2,62 | 9,42 | 9,42 | 1,57 | 0,71 | 2,54 | 2,5 |
| Pivô central | 18,65 | 25,90 / 35,22 | 28,78 | 1.130,1 | 14,39 | 1,80 | 7,77 | 3,88 | 305,1 |
| Autopropelido | 6,56 | 9,12 / 12,40 | 10,13 | 405,2 | 33,77 | 3,38 | 2,74 | 9,12 | 109,4 |
| Aspersão convencional | 10,85 | 15,07 / 20,49 | 16,74 | 16,07 | 16,53 | 2,07 | 4,52 | 4,46 | 4,3 |

Diesel por mm (L/mm), na mesma ordem: 0,32; 0,42; 0,49; 0,91; 0,56. Vazão específica do bloco: 41,67 m³/h/ha no gotejamento e na microaspersão, 2,04 no pivô, 25,00 na faixa ativa do autopropelido (2,50 no projeto inteiro) e 83,33 na aspersão. Energia por m³: 0,117; 0,157; 0,180; 0,338; 0,207 kWh/m³.

### Conferência com os exemplos do relatório 2

O bloco **Como os números são calculados** traz uma tabela de conferência indicador a indicador (H, Q, P_ac, P_el, E/evento e Diesel L/h), com a coluna Δ. Nos padrões, os cinco exemplos fecham dentro de **0,5%**; a maior parte fica em 0,0%. As pequenas diferenças vêm de arredondamento de exibição e do número inteiro de emissores da microaspersão:

- pivô: `Q = 160,01` contra 160,00 do relatório; `E = 1.130,1` contra 1.130,0;
- microaspersão: `Q = 16,66` contra 16,67 e `P_ac = 2,35` contra 2,36;
- autopropelido: `L/h = 2,74` contra 2,74 (Δ exibido −0,2%);
- a verificação numérica independente dos relatórios (feita pela Sonda) refez as tabelas 7.1, 7.2 e 7.3 e não encontrou erro de cálculo; a única ressalva foi um texto intermediário do relatório que dizia 1,98 bar para 19,84 mca (o correto é ≈ 1,95 bar), sem efeito nas tabelas. O simulador converte pressão com 1 bar = 10,2 mca.

## Adaptações, simplificações e limites

Nada aqui está escondido no código: os dados variáveis estão em `src/data/sistemas.js`, as fórmulas em `src/core/formulas.js`, as simplificações de cada sistema aparecem no bloco de fórmulas do painel e configuram as escolhas abaixo.

1. **Escala cenográfica separada dos números.** O talhão tem 22 × 22 m; o pivô desenha um raio visual de 10,2 m e gira em 26 s; a aspersão desenha 4 × 4 aspersores enquanto a conta usa 30 (5 × 6 em 18 × 18 m); o autopropelido percorre uma faixa cenográfica de 17,2 m em 20 s enquanto a conta usa 200 m e 10 faixas; o gotejamento e a microaspersão desenham fileiras/hastes cenográficos sobre 1,0 ha. Os valores do painel sempre saem das dimensões reais dos controles.
2. **Temporizador e velocidade do pivô fixos.** Temporizador em 48% e velocidade máxima da última torre de 2,778 m/min (faixa usual 1,8–3,0 m/min), escolhidos para reproduzir o Exemplo 3: `v_ult = 1,333 m/min`, `t_rev = 39,27 h`, `Q = 160 m³/h`. A cena tem volta cenográfica de 26 s, independente do relógio real de 39,27 h; o relógio conta o tempo de simulação.
3. **Comprimentos, diâmetros, desníveis e pressões fixos.** As escolhas de principal, lateral, mangueira, filtros, turbina, Δz e pressão de serviço estão na tabela de fórmulas por sistema. Elas reproduzem os exemplos e não são um projeto executivo. A pressão de serviço é editável apenas no pivô (controle de 7 a 35 mca); nos demais sistemas ela é fixa no valor do exemplo (30, 10, 15 e 60 mca) e aparece no bloco de fórmulas.
4. **Emissores autocompensantes e vazão de catálogo.** Gotejamento e microaspersão usam emissores autocompensantes: a vazão não varia com a pressão dentro da faixa de trabalho. Na aspersão e no autopropelido, a vazão também é a de catálogo e não muda com a pressão. Por isso o controle de pressão só existe no pivô; para os outros sistemas, a relação vazão × pressão não é modelada. A relação `q(H) = 16,22 H^0,54` citada no relatório para microaspersor não compensante fica registrada como referência, não implementada.
5. **Vento só como alerta.** O vento não altera H, Ea, Q, potência nem energia. Os limiares e o efeito empírico da largura efetiva do autopropelido estão descritos acima; a tabela de espaçamento da Embrapa para aspersão não é aplicada automaticamente.
6. **Infiltração só como comparação.** O campo de infiltração não entra em nenhum cálculo hidráulico; o aviso compara a intensidade exibida com o valor informado. Não há modelo de infiltração, empoçamento, escoamento, percolação, bulbo real ou salinidade. A eficiência de aplicação Ea resume essas perdas.
7. **Rendimentos fixos.** η_bomba = 0,72, η_motor = 0,90 e η_d = 1,00 não são editáveis; o rendimento global 0,648 aparece no painel. Só **b** do diesel é editável (0,27 a 0,41; padrão 0,30). O relatório sugere parâmetros editáveis; os rendimentos ficaram fixos para manter o painel enxuto e a reprodução dos exemplos direta.
8. **Regime permanente e sem curva da bomba.** O cálculo é um ponto de operação estável. Não há curva da bomba × sistema, NPSH, transientes nem golpe de aríete. O tempo de irrigação é o tempo de bombeamento do evento; o tempo operacional do autopropelido soma 1,0 h de mudança por faixa, mas a energia e o diesel contam só o bombeamento. O combustível do trator para mudar de faixa não entra.
9. **Perdas localizadas e órgãos especiais.** 15% das perdas distribuídas em todos os sistemas; no autopropelido, 15% da principal e da mangueira mais 1,0 mca de conexão; filtro de gotejamento 5,0 mca; filtro de microaspersão 3,0 mca; acessórios do pivô 2,0 mca; turbina do carretel 7,0 mca (valor de exemplo, não de catálogo); margem 3,0 mca. São valores de bolso do relatório 2, não curvas de fabricante.
10. **Sem custo em R$.** Tarifa de energia, preço do diesel, impostos e manutenção não entram. Converter kWh e litros em reais fica para o usuário com os valores da sua região.
11. **Sem operação completa.** Movimentação de laterais, mão de obra, manutenção, uniformidade emissor a emissor, temperatura da água e evaporação hora a hora não são modeladas. O projeto não substitui levantamento topográfico, ensaio de infiltração, curva da bomba, catálogo dos emissores e responsável técnico.
12. **Arredondamento e emissores inteiros.** A microaspersão usa 238 emissores/ha (o exemplo tem 238,1), então Q e potência diferem em 0,1–0,2% do relatório. Os valores exibidos usam pt-BR, vírgula decimal, ponto de milhar e arredondamento a duas casas (uma casa em E/evento acima de 1.000 kWh e em diesel por evento).

## Arquitetura

```
simulador-irrigacao/
├── index.html                  estrutura do HUD, painéis, câmeras, telas de carga e erro
├── css/styles.css              tema, layout desktop e celular, painéis roláveis e acessibilidade
├── src/
│   ├── main.js                 inicialização, loop, redimensionamento e acesso de inspeção
│   ├── config.js               talhão 22 × 22 m, cultura de demonstração, câmeras e constantes visuais
│   ├── data/
│   │   └── sistemas.js         REGISTRO DOS 5 SISTEMAS: controles, faixas, padrões, exemplos e textos
│   ├── core/
│   │   └── formulas.js         cálculo por sistema, Hazen-Williams, Christiansen, energia, água e diesel
│   ├── sim/
│   │   └── Simulador.js        estado, valores, fonte, b do diesel, infiltração, pausa, reinício, tempo
│   ├── scene/
│   │   ├── ambiente.js         renderer, céu, luzes, terreno, árvores, colinas e nuvens
│   │   ├── camera.js           câmeras livre, detalhe e topo; OrbitControls só no modo livre
│   │   ├── talhao.js           talhão, fileiras de milho, solo molhado e estado do tempo
│   │   └── sistemas/
│   │       ├── index.js        fábrica dos cinco modelos
│   │       ├── comum.js        materiais, água em partículas, tubos e discos molhados
│   │       ├── pivo.js         pivô central com torres, bicos, canhão e rastro circular
│   │       ├── aspersao.js     aspersão convencional com malha, motobomba e jatos
│   │       ├── gotejamento.js  linhas, gotejadores, cabeça de filtragem e bulbos
│   │       ├── microaspersao.js microemissores, hastes, microtubos e discos
│   │       └── autopropelido.js carretel, mangueira, carrinho, canhão e faixa molhada
│   └── ui/
│       └── hud.js              seletor, sliders, painel, fórmulas, avisos, câmeras e atalhos
├── vendor/three/               three.js 0.164.1 + OrbitControls + licença MIT
├── pesquisa/                   irrigacao.md e energia-agua.md, com as fontes completas
├── screenshots/                evidências dos testes no navegador (desktop e celular)
└── README.md
```

### Como acrescentar um sistema ou variante

1. Acrescente uma entrada em `SISTEMAS` (`src/data/sistemas.js`) com `controles`, `exemploRelatorio`, `descricao`, `noSolo`, `notaEscala` e `fonteExemplo`.
2. Registre um construtor em `src/scene/sistemas/index.js` e crie o modelo em `src/scene/sistemas/`. O construtor devolve `{ root, foco, atualizar(valores, resultado, tempo) }`.
3. Crie o calculador em `src/core/formulas.js`, use `montarResultado` e inclua-o em `CALCULADORES`.
4. Ajuste `SIMPLIFICACOES` e as linhas de `formulasHTML` em `src/ui/hud.js`, e as câmeras de detalhe em `src/config.js`. O resto (painel, pausa, câmeras, vento, infiltração e diesel) já funciona para qualquer sistema.

## O que foi verificado no navegador

Testes reais em Chromium com WebGL, via `python3 -m http.server`, em viewport **1440 × 900** e **390 × 844**. O navegador de teste limita quadros em segundo plano, então o avanço rápido do relógio foi feito chamando o próprio motor da simulação; cliques, teclado, selects e sliders foram acionados de verdade.

- **Console e rede:** nenhum erro de JavaScript; os 19 recursos carregados são locais (CSS, módulos ES e three.js vendorizado), **0 requisições externas**. O único ruído do console são avisos de performance do WebGL do ambiente de teste.
- **Subcaminho:** a pasta foi copiada para `/simulador-irrigacao/` e servida em outra porta; o app carregou, trocou de sistema, todos os 19 recursos ficaram dentro do subcaminho e o recarregamento funcionou (`ready = true`). Nenhuma etapa de build.
- **Os 5 sistemas e a conferência numérica:** cada sistema carregou, trocou o modelo, atualizou o painel e a tabela de conferência. Os seis indicadores de cada exemplo ficaram dentro de 0,5% do relatório, com os valores das tabelas acima. Os controles de todos os sistemas foram levados ao mínimo e ao máximo: todos respeitaram os limites e alteraram H, vazão, potência e/ou energia (o controle de vento altera os alertas, não os números, por definição).
- **Vento:** em aspersão, pivô e microaspersão, 8 m/s produziu o alerta de vento forte; o gotejamento ficou sem alerta em 10 m/s; o autopropelido alertou acima de 17 km/h (8 m/s → 29 km/h). Zerando o vento, os alertas desapareceram.
- **Infiltração:** na aspersão padrão (8,33 mm/h), informar 6 mm/h mostrou o aviso vermelho "Risco de empoçamento e escoamento: 8,33 mm/h acima da infiltração básica informada (6,0 mm/h)"; com 15 mm/h o aviso ficou oculto. O alerta não altera os números hidráulicos.
- **Diesel e b:** o modo diesel mostrou o selo "Diesel", os cartões de L/h, L/evento, L/ha e L/mm e o slider b. No pivô, b = 0,41 levou L/h de 7,77 para 10,62, L/evento de 305,1 para 417,0 e L/ha de 3,88 para 5,31, com a linha `F = Pac × 0,41` e o detalhe do cartão atualizados; voltando para 0,30 os valores voltaram. O modo elétrico manteve H, Q, potência e energia.
- **Pausa, reinício, câmeras e teclado:** Pausar congelou o relógio, virou o botão para "Continuar" e o estado para "Pausado" (`aria-pressed = true`); Continuar retomou do mesmo tempo; Reiniciar zerou tempo, equipamento e voltou para "Pausar"/"Em operação". Livre, Detalhe e Topo trocaram a câmera e o `aria-pressed`; as teclas `1`/`2`/`3`, `Espaço` e `R` funcionaram; `Espaço` com foco em slider não pausou.
- **Layout desktop:** em 1440 × 900 os painéis de ajustes e de números não se sobrepõem à marca, ao status, ao dock nem entre si; sem rolagem horizontal; o painel de números tem rolagem interna quando o conteúdo excede a altura. Os 5 sistemas, a câmera de detalhe, a câmera de topo, o modo diesel com b = 0,41 e o estado de alerta de vento + infiltração foram capturados em `screenshots/`.
- **Layout celular:** em 390 × 844, sem rolagem horizontal; a marca e a pílula de status não se sobrepõem; o painel de números termina em y = 366 e os ajustes recolhidos começam em y = 720, com as câmeras em y = 789–837; com os ajustes abertos o painel vai até y = 776 sem tocar o dock (y = 789). O painel de ajustes rola internamente e mostra os 5 sliders, a escala e os botões fixos; o painel de números rola até os cartões de diesel. Capturas em `mobile*.png`.
- **Formatação:** nenhum "NaN", "undefined" ou "Infinity" no DOM; números em pt-BR, unidades corrigidas (E/mm em kWh/ha/mm, diesel em L/mm, pressão em mca e bar).

### Screenshots

| Arquivo | Conteúdo |
|---|---|
| `screenshots/cena-livre.png` | Pivô central em câmera livre, 1440 × 900, com cortina de água, rastro molhado e painel completo. |
| `screenshots/aspersao.png` | Aspersão convencional com a malha de aspersores, jatos e círculos molhados; 30 aspersores, 8,33 mm/h. |
| `screenshots/gotejamento.png` | Gotejamento com linhas, cabeça de filtragem e bulbos úmidos; 20.833 gotejadores, 4,17 mm/h. |
| `screenshots/microaspersao.png` | Microaspersão com hastes, microtubos e discos molhados; 238 emissores/ha, 3,57 mm/h. |
| `screenshots/autopropelido.png` | Autopropelido com carretel, carrinho, canhão e faixa molhada; 10 faixas, 50 h operacionais. |
| `screenshots/detalhe.png` | Câmera Detalhe no gotejamento, destacando a cabeça de filtragem e as linhas. |
| `screenshots/topo.png` | Câmera Topo na aspersão, com o talhão visto de cima, jatos e círculos molhados. |
| `screenshots/diesel.png` | Modo diesel no pivô com b = 0,41 L/kWh: slider de b, selo Diesel e cartões de L/h, L/evento, L/ha e L/mm. |
| `screenshots/alerta.png` | Aspersão com vento de 8 m/s e infiltração informada de 6 mm/h: alerta de vento e aviso vermelho de risco de empoçamento. |
| `screenshots/mobile.png` | Celular 390 × 844 com ajustes recolhidos, cena visível e campo de infiltração no painel. |
| `screenshots/mobile-ajustes.png` | Celular com os ajustes abertos no topo: sistema, resumo, fonte de energia e botões fixos. |
| `screenshots/mobile-controles.png` | Celular com o painel de ajustes rolado, mostrando os 5 sliders, a nota de escala e Pausar/Reiniciar. |
| `screenshots/mobile-diesel.png` | Celular no modo diesel com o slider do consumo específico b = 0,41 L/kWh visível. |
| `screenshots/mobile-energia.png` | Celular com o painel de números rolado até a seção Energia no modo diesel: quatro cartões de diesel e equivalente elétrico. |

## Publicação no GitHub Pages

O site é estático, sem build. No GitHub, em **Settings → Pages**, escolha **Source: Deploy from a branch**, **Branch: main** e a pasta **/(root)**. Em cerca de um minuto o simulador fica em `https://<usuário>.github.io/simulador-irrigacao/`.

Para testar um subcaminho localmente:

```bash
mkdir -p /tmp/sub && cp -r simulador-irrigacao /tmp/sub/
cd /tmp/sub && python3 -m http.server 8766
# abra http://localhost:8766/simulador-irrigacao/
```

Todos os caminhos são relativos, o import map aponta para `./vendor/three/three.module.js` e o favicon é um `data:` local. Não há CDN, fonte externa, script remoto nem imagem externa.

## Fontes e o que é consolidado

As fórmulas de hidráulica (Hazen-Williams, continuidade, Christiansen, conversões de unidades e relação potência = 9,81 Q H) são relações consolidadas de engenharia. As faixas de vazão, pressão, espaçamento, eficiência, vento, largura efetiva e as perdas localizadas de bolso são **valores usuais ou estimativas empíricas** dos relatórios, não especificações de um modelo comercial. Os catálogos e os trabalhos citados estão completos em [`pesquisa/irrigacao.md`](pesquisa/irrigacao.md) e [`pesquisa/energia-agua.md`](pesquisa/energia-agua.md). Principais referências:

- **IBGE.** [Censo Agropecuário 2017: resultados definitivos](https://www.ibge.gov.br/biblioteca/visualizacao/periodicos/3096/agro_2017_resultados_definitivos.pdf) e [SIDRA, Tabela 6859](https://sidra.ibge.gov.br/tabela/6859): área irrigada por método no Brasil.
- **ANA.** [Atlas Irrigação: uso da água na agricultura irrigada](https://biblioteca.ana.gov.br/sophia_web/Busca/Download?codigoArquivo=148256), 2. ed., 2021: adoção, eficiências de referência e manejo.
- **ICID.** [World Sprinkler and Micro Irrigated Area](https://www.icid.org/sprinkler_micro_2017.pdf), 2017: área declarada por 46 países.
- **FAO.** Manual de manejo da água na irrigação, [métodos](https://www.fao.org/4/s8684e/s8684e06.htm), [gotejamento](https://www.fao.org/4/s8684e/s8684e07.htm), [escolha do método](https://www.fao.org/4/s8684e/s8684e08.htm) e [eficiências](https://www.fao.org/4/T7202E/t7202e08.htm).
- **Embrapa.** Marouelli, Silva & Silva. [Irrigação por aspersão em hortaliças](https://ainfo.cnptia.embrapa.br/digital/bitstream/doc/1069565/1/Irrigacao-por-aspersao-em-hortalicas-ed-04-2017-web.pdf), 4. ed., 2017 (Tabela 5 de vento e espaçamento); Andrade & Brito, [Irrigação: métodos de irrigação](https://ainfo.cnptia.embrapa.br/digital/bitstream/item/27342/1/Irrigacao-Metodos.pdf); [Irrigação por pivô central](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/92443/1/Irrigacaoporpivocentral.pdf), 1983; Soares & Santos, [Irrigação](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/897006/1/Irrigacao.pdf).
- **Toledo, Albuquerque & Souza.** [Eficiência da aplicação da água por pivô central em diferentes regiões de Minas Gerais](https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1106567/1/Eficienciaaplicacao.pdf), Irriga, 2017.
- **Pereira.** [Sistemas de irrigação autopropelidos: principais problemas em projetos e assistência técnica](https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1020842/1/2005AA055.pdf), 2005.
- **Carloto (UFFS).** [Irrigação por autopropelido](https://sigarq.uffs.edu.br/arquivos/2023039197ed3f24543834d9c6a9cf4a8/Aula__Irrigao_por_autopropelido.pdf): componentes, faixa e tabela empírica de largura efetiva pelo vento.
- **Bauer.** [Catálogo Carretel Rainstar](https://www.bauer-br.com/wp-content/uploads/sites/8/CATALOGO-CARRETEL-1.pdf): faixas de vazão, largura de faixa, mangueira e bocal.
- **Marques (ESALQ/USP).** [Irrigação localizada](https://www.esalq.usp.br/departamentos/leb/disciplinas/Patricia/LEB_1571/Irrigacao_localizada.pdf): projeto de microaspersão, filtros e relação q(H).
- **Netafim.** [Micro Sprinklers, Micro Emitters, Sprinklers](https://www.netafim.com.br/globalassets/products/sprinklers/sep2017-kc--sprinklers-catalog.pdf) e [Dripperlines, Drippers & Other Emitters](https://www.netafim.com.br/globalassets/products/drippers-and-dripperlines/dripnet-pc/170702-drippers-cataloge-2017-v2-1.pdf), 2017: vazões, pressões, malhagem e diâmetro molhado.
- **Fipps (Texas A&M AgriLife).** [Center Pivot Irrigation Workbook](https://gfipps.tamu.edu/files/2023/09/center-pivot-irrigation-workbook.pdf), 2022, e [Irrigation Pumping Plant Efficiency and Affects on Costs](https://gfipps.tamu.edu/files/2019/07/Irrigation-Pumping-Plant-Efficiency-and-Effects-on-Costs.pdf): perdas por evaporação com vento e eficiência de bombeamento.
- **Hazen-Williams e coeficientes.** [Toro: Hazen-Williams Equation](https://media.toro.com/Documents/Agriculture/HazenWilliamsEquation.pdf); [The Engineering ToolBox: Hazen-Williams Friction Loss Coefficients](https://www.engineeringtoolbox.com/hazen-williams-coefficients-d_798.html); [SimuPipe: Pipe Roughness](https://simupipe.com/resources/pipe-roughness); [Bentley HAMMER: Roughness Values](https://docs.bentley.com/LiveContent/web/Bentley%20HAMMER%20SS6-v1/en/GUID-DFA7FCDD-F131-4209-9CA7-EEF8E6E883A7.html).

## Limitações

- Modelo físico simplificado e didático; não substitui medição de campo, laudo de infiltração nem projeto agronômico ou hidráulico.
- Os exemplos do relatório 2 usam diesel a 0,30 L/kWh de eixo; a faixa de projeto é 0,27–0,38 e o extremo térmico é 0,41. Alterar b multiplica linearmente L/h, L/evento, L/ha e L/mm.
- O tempo de simulação na tela é o relógio da simulação; a cena 3D usa tempos cenográficos próprios (volta do pivô em 26 s, ciclo do autopropelido em 20 s) para leitura visual.
- Sem áudio, sem controle manual de válvulas ou setores e sem movimentação de laterais. O pivô, o autopropelido, os jatos e o carretel seguem o ciclo automático.
- Ideal para explicar, comparar e conferir ordens de grandeza; não para dimensionar um projeto executivo.
