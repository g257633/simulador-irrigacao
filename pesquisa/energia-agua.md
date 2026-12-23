# Hidráulica, água e energia para o simulador de irrigação: modelo único e exemplos conferidos

**Relatório 2. Fontes consultadas em 23/12/2026.**

**Resumo em uma frase:** os cinco sistemas cabem em uma única equação de altura manométrica; mudam apenas as parcelas que existem em cada caminho de água. Uso nos exemplos cinco casos completos, um por sistema, com contas passo a passo para validar o simulador.

**Decisões de base, válidas para todos os exemplos:**

- Bomba centrífuga com rendimento \(\eta_b = 0{,}72\); motor elétrico de indução com \(\eta_m = 0{,}90\); acionamento direto (\(\eta_d = 1{,}00\)). Rendimento global elétrico = \(0{,}72 \times 0{,}90 = 0{,}648\).
- Água a 20 °C, \(\rho = 1\,000\) kg/m³, \(g = 9{,}81\) m/s², \(\nu = 1{,}0 \times 10^{-6}\) m²/s.
- Tubos de polietileno/PVC com \(C_{HW} = 140\) (valor de projeto coerente com a tabela da Toro [S1]); para PVC, 150 seria mais otimista.
- Perda localizada de projeto = 15% da perda distribuída nos tubos, salvo acréscimos específicos de filtro, acessórios do pivô ou turbina do carretel. A margem de 3,0 mca é reserva de projeto, não perda física.
- Pressão de serviço fixada no emissor crítico. A altura da bomba inclui todas as perdas a montante; não se usa a pressão do catálogo como altura total.
- Diesel de referência: \(b = 0{,}30\) L por kWh de eixo, com poder calorífico de 9,8 a 10,0 kWh/L. Isso corresponde a cerca de 33% a 34% de rendimento térmico do motor. A faixa de projeto é 0,27 a 0,38 L/kWh de eixo; em motor a 25% de rendimento térmico, chega a cerca de 0,41.
- **Não incluí custos em R$.** Tarifa elétrica, bandeira, contrato, diesel e impostos mudam por região e data. Entrego kWh, litros, L/h, L/ha e kWh/ha.

---

## 1. Símbolos, unidades e conversões

| Símbolo | Significado | Unidade |
|---|---|---:|
| \(A\) | Área do lote, círculo do pivô ou faixa ativa | ha |
| \(L_n,\ L_g\) | Lâmina líquida e lâmina bruta por evento | mm |
| \(E_a\) | Eficiência de aplicação em campo (decimal) | – |
| \(q_e\) | Vazão de um emissor (gotejador, microaspersor, aspersor) | L/h ou m³/h |
| \(Q\) | Vazão total do conjunto em operação | m³/h |
| \(V_g\) | Volume bruto de água por evento | m³ |
| \(t\) | Tempo de irrigação ou de bombeamento | h |
| \(H\) | Altura manométrica total na bomba | mca |
| \(p\) | Pressão de serviço no emissor crítico | mca ou bar |
| \(h_f\) | Perda de carga distribuída | mca |
| \(D\) | Diâmetro interno do tubo | m ou mm |
| \(L\) | Comprimento do tubo | m |
| \(C_{HW}\) | Coeficiente de Hazen-Williams | – |
| \(f\) | Fator de atrito de Darcy-Weisbach | – |
| \(\varepsilon\) | Rugosidade absoluta do tubo | mm |
| \(P_h\) | Potência hidráulica entregue à água | kW |
| \(P_{ac}\) | Potência de eixo absorvida pela bomba | kW |
| \(P_{el}\) | Potência elétrica de entrada no motor | kW |
| \(E\) | Energia elétrica consumida | kWh |
| \(b\) | Consumo específico de diesel por kWh de eixo | L/kWh |

**Conversões úteis:**

- \(1\) mm de lâmina sobre \(1\) ha = \(10\) m³. Logo, \(1\) mm = \(1\) L/m² = \(10\) m³/ha.
- \(1\) bar = \(10{,}2\) mca (mais exato: 10,197 mca); \(1\) mca = \(9{,}81\) kPa.
- \(1\) m³/h = \(0{,}2778\) L/s; \(1\) L/s = \(3{,}6\) m³/h.
- \(1\) kW = \(1{,}3596\) cv; \(1\) cv = \(0{,}7355\) kW.
- \(1\) ha = \(10\,000\) m².

---

## 2. O modelo hidráulico único

### 2.1 Equação-mestra

Para qualquer um dos cinco sistemas, a altura manométrica total da bomba é:

$$H = \Delta z + \frac{p_{serv}}{\rho g} + \sum h_f + \sum h_{local} + H_{margem}$$

Em unidades de campo:

$$H = \Delta z + 10{,}2\,p_{serv,bar} + h_{f,adutora} + h_{f,principal} + h_{f,lateral} + h_{f,filtro} + h_{f,especial} + h_{local} + H_{margem}$$

com \(H\) e \(\Delta z\) em mca, \(p_{serv,bar}\) em bar e as perdas em mca. Se a pressão já estiver em mca, use-a diretamente, sem multiplicar por 10,2.

**Definições que evitam confusão:**

- \(\Delta z\) é a diferença entre a cota do **emissor crítico** (o mais alto e/ou mais distante) e o nível mínimo da água na captação. Inclui a altura do aspersor, do canhão, da linha do pivô ou do gotejador. Se o nível da água baixar, \(\Delta z\) aumenta.
- \(p_{serv}\) é a pressão necessária **no emissor crítico** para a vazão de projeto: pressão do bico do aspersor, do canhão, do gotejador ou do microaspersor. Não é a pressão na saída da bomba.
- \(h_f\) é a soma das perdas por atrito ao longo de todo o caminho hidráulico, do trecho de sucção ao emissor crítico. A sucção entra como perda localizada e altura estática, se houver.
- \(h_{local}\) é a soma das perdas em curvas, tês, válvulas, registros, reduções, medidores e conexões.
- \(h_{f,filtro}\) pode ser obtido no catálogo do fabricante; quando não houver, usar a reserva empírica da seção 3.4.
- \(H_{margem}\) é uma reserva de segurança para incerteza de perda, envelhecimento e pequenas folgas. Nos exemplos, 3,0 mca. Não é uma perda medida.
- A velocidade residual na saída não é somada porque a água sai para a atmosfera ou para o solo com velocidade desprezível frente à pressão de serviço. No gotejamento, a energia cinética no emissor é dissipada no próprio emissor e já está embutida na pressão de serviço do catálogo.

### 2.2 Quais parcelas existem em cada sistema

| Parcela | Aspersão convencional | Pivô central | Gotejamento | Microaspersão | Autopropelido / carretel |
|---|---|---|---|---|---|
| \(\Delta z\) até o emissor crítico | Sim | Sim: desnível do terreno + altura das torres | Sim | Sim | Sim: desnível + altura do canhão |
| Pressão de serviço no emissor | 20 a 40 mca típico; 15 a 70 mca | 7 a 35 mca nos bicos | 5 a 15 mca típico; até 41 mca em autocompensantes | 15 a 25 mca típico; até 41 mca em autocompensantes | 40 a 70 mca no canhão |
| Perda na adutora/principal | Sim | Sim, do centro até o ponto do pivô | Sim | Sim | Sim, até o hidrante |
| Perda na lateral | Sim, várias laterais | Sim, vãos e lance final | Sim, muitas linhas | Sim, muitas linhas | Sim, só a mangueira no carretel |
| Filtro | Só se a água tiver sólidos; tela/peneira | Normalmente não; às vezes tela de proteção | Obrigatório: areia, disco ou tela | Obrigatório, mas menos exigente que gotejamento | Tela na sucção/principal, conforme a fonte |
| Perdas localizadas | Curvas, tês, registros, engates | Curvas, anéis, juntas flexíveis, registros | Válvulas, injetor, conexões, curvas | Válvulas, injetor, microtubos, estacas | Curvas, registros, engate, turbina |
| Órgão especial | Hastes e tubos de subida | Braço em balanço, canhão final, reguladores | Cabeça de fertirrigação e flush | Hastes e microtubos | Turbina hidráulica do carretel |
| Necessita bomba? | Sim | Sim | Sim | Sim | Sim |
| Alternativa por gravidade | Não é típica | Não | Não | Não | Não |

**Nota sobre sulcos:** como sulcos ficou fora dos cinco (Relatório 1), não há uma coluna própria. Se for incluído depois, a equação continua válida, mas a pressão de serviço no emissor pode ser zero e a distribuição passa a depender da infiltração, do declive e do tempo de avanço, que este modelo não representa. Em muitos casos, sulcos pode operar só com a carga hidráulica disponível, sem bomba.

### 2.3 Leitura hidráulica de cada sistema

- **Aspersão convencional:** pressão média-alta no aspersor, perda distribuída importante nas laterais e hastes, e necessidade de sobrepor jatos. O diâmetro das laterais manda na uniformidade de pressão.
- **Pivô central:** vazão grande, mas pressão baixa a média nos bicos. A perda ao longo dos vãos e do lance em balanço é relevante porque o tubo é longo; a vazão diminui do centro para a borda. Os bicos/reguladores compensam a pressão.
- **Gotejamento:** pressão baixa no emissor, mas a perda localizada em filtros, injetor e válvulas é relativamente grande. A perda na lateral é limitada porque a vazão por linha é pequena; os emissores autocompensantes toleram melhor a variação.
- **Microaspersão:** parecida com gotejamento, porém com vazões por linha maiores e emissores não compensantes em muitos modelos. A perda na lateral e a escolha da haste pesam mais; filtragem é menos severa que no gotejamento.
- **Autopropelido:** a pressão do canhão domina a altura total; mangueira e turbina somam alguns metros. Em carretéis Bauer, a mangueira vai de 75 a 420 m e de 75 a 140 mm de diâmetro [S12]. O comprimento e o diâmetro da mangueira mudam pouco a perda se ela for bem dimensionada, mas a pressão de 40 a 70 mca no canhão é o maior componente.

---

## 3. Perda de carga: fórmulas e coeficientes

### 3.1 Hazen-Williams para água

$$h_f = \frac{10{,}67 \, L \, Q^{1{,}852}}{C_{HW}^{1{,}852} \, D^{4{,}87}}$$

com \(h_f\) em m, \(L\) em m, \(Q\) em m³/s e \(D\) em m. O coeficiente 10,67 é um arredondamento usual; versões variam entre 10,64 e 10,67 conforme a fonte. Para usar \(Q\) em m³/h, converta: \(Q_{m^3/s}=Q_{m^3/h}/3\,600\). Para \(D\) em mm, converta para m.

**Coeficiente \(C_{HW}\) de projeto (água, tubo novo ou idade média):**

| Material | \(C_{HW}\) típico de projeto | Faixa observada / observação |
|---|---:|---|
| PVC / CPVC | 150 | 145 a 160; usar 150 em tubo novo |
| Polietileno (PE) | 140 | 130 a 150; 140 é valor de projeto da Toro [S1] |
| Alumínio | 140 | 130 a 150 [S2] |
| Aço galvanizado | 120 | 100 a 120; cai com incrustação e ferrugem [S2] |
| Aço soldado / carbono | 100 a 120 | 80 a 150; usar 100 a 120 em projeto conservador [S1][S2] |
| Ferro fundido | 100 a 130 | Novo 130; envelhecido 100 ou menos [S1][S2] |
| Concreto | 100 a 120 | 85 a 150; bem acabado no novo, 100 em projeto conservador [S1][S2] |

Valores de projeto mais baixos que os de tubo novo são intencionais: representam incrustação, sedimentos e perda de desempenho ao longo da vida útil.

### 3.2 Darcy-Weisbach para conferência ou outras condições

$$h_f = f \, \frac{L}{D} \, \frac{v^2}{2g}, \qquad v = \frac{4Q}{\pi D^2}, \qquad Re = \frac{vD}{\nu}$$

com \(h_f\) e \(L\) em m, \(D\) em m, \(v\) em m/s, \(Q\) em m³/s. Para regime turbulento, o fator de atrito pode ser obtido pela equação de Colebrook-White:

$$\frac{1}{\sqrt{f}} = -2 \log_{10}\left( \frac{\varepsilon}{3{,}7\,D} + \frac{2{,}51}{Re\sqrt{f}} \right)$$

ou por aproximações iterativas. Para regime laminar, \(f = 64/Re\), o que não é o caso típico de tubulações de irrigação.

**Rugosidade absoluta \(\varepsilon\) de referência:**

| Material | \(\varepsilon\) (mm) |
|---|---:|
| PVC, CPVC e plástico liso | 0,0015 [S3] |
| Polietileno (PE) | 0,007 [S3] |
| Aço comercial novo | 0,045 [S3]; aço sem costura novo: 0,004 [S4] |
| Aço galvanizado | 0,15 [S3][S4] |
| Ferro fundido novo | 0,26 [S3] |
| Concreto liso / novo | 0,30; concreto áspero até 3,0 [S3] |
| Aço rebitado | 0,9 a 9,0 [S3] |

**Escolha prática:** use Hazen-Williams para pré-dimensionamento de água em tubos de PVC, PE, aço e concreto; confira com Darcy-Weisbach quando o diâmetro, a viscosidade ou a temperatura fugirem do usual, ou quando quiser validar uma perda alta. Não misture \(C_{HW}\) e \(f\) na mesma fórmula.

### 3.3 Tubulação com saídas distribuídas: fator de Christiansen

Para uma linha lateral com \(N\) emissores igualmente espaçados e vazão total \(Q\), a perda não é a de um tubo com \(Q\) entrando e saindo na ponta. A vazão cai ao longo do percurso. Uma aproximação consolidada é multiplicar a perda do tubo com vazão total pelo fator de Christiansen:

$$F_N = \frac{1}{m+1} + \frac{1}{2N} + \frac{\sqrt{m-1}}{6N^2}$$

com \(m = 1{,}852\) para Hazen-Williams. Então:

$$h_{f,lateral} \approx F_N \, h_f\!\left(Q_{total}, L_{lateral}, D\right)$$

Valores para conferência: \(N=6 \rightarrow F=0{,}438\); \(N=17 \rightarrow F=0{,}381\); \(N=250 \rightarrow F=0{,}353\). Para \(N>10\), \(F\) fica em torno de 0,35 a 0,41. A fórmula pressupõe emissores com a mesma vazão, espaçamento uniforme e primeiro emissor a uma distância \(L/N\) da entrada; é ótima para gotejamento com emissores autocompensantes e boa aproximação para aspersão e microaspersão.

**No pivô central**, os vãos têm diâmetros diferentes e a vazão cai bruscamente do centro para a borda. Em vez de um único \(F\), calcule trecho a trecho. Para aplicação uniforme em profundidade, a vazão que passa na entrada do trecho anular entre \(r_{in}\) e \(R\) é:

$$Q_{trecho} = Q_{total} \frac{R^2 - r_{in}^2}{R^2}$$

com \(R\) o raio total e \(r_{in}\) o raio de início do trecho. Aplique Hazen-Williams em cada vão com seu diâmetro interno. Se houver canhão final, setor parcial ou aplicação variável, recalcule a distribuição de vazões.

### 3.4 Perdas localizadas, filtros e órgãos especiais

**Fórmula geral:**

$$h_{local} = \sum K \, \frac{v^2}{2g}$$

com \(K\) o coeficiente local de cada peça. Valores de bolso usuais, não normativos: curva de 90° com raio longo \(K \approx 0{,}3\) a \(0{,}9\); tê de passagem reta \(K \approx 0{,}3\) a \(0{,}9\); tê de derivação \(K \approx 1\) a \(2\); registro de gaveta aberto \(K \approx 0{,}1\) a \(0{,}2\); válvula de retenção \(K \approx 2\); saída para emissor \(K \approx 0{,}5\) a \(1\). Quando não houver tabela de peças, use \(h_{local} = 0{,}10\) a \(0{,}20\) da perda distribuída. É uma regra de bolso, não uma lei.

**Reservas empíricas adotadas nos exemplos, por sistema:**

| Órgão / reserva | Faixa usual de projeto | Exemplo adotado | Natureza |
|---|---:|---:|---|
| Filtro de gotejamento (limpo, com folga) | 3 a 8 mca | 5,0 mca | Reserva de projeto; conferir curva do fabricante e perda crescente com sujeira |
| Filtro de microaspersão | 2 a 5 mca | 3,0 mca | Idem; a malhagem é menos severa |
| Acessórios do pivô (anéis, curvas, reguladores, lance) | 1 a 5 mca | 2,0 mca | Reserva global; não substitui cálculo de peças |
| Turbina do carretel + conexões | 5 a 12 mca | 7,0 mca de turbina + 1,0 mca de conexão | Depende do fabricante e da vazão; confirmar no manual |
| Margem de segurança \(H_{margem}\) | 2 a 5 mca | 3,0 mca | Reserva de projeto; não somar duas vezes |
| Perda local sobre tubos | 10% a 20% | 15% | Regra de bolso para peças miúdas |

**Atenção:** a turbina do carretel consome pressão de propósito, porque é o motor hidráulico que enrola a mangueira. Não a trate como perda acidental: ela é uma carga hidráulica real e precisa constar no cálculo da bomba. O mesmo vale para o injetor Venturi de fertirrigação, que também provoca perda localizada.

### 3.5 Pressão × vazão do emissor

Para emissores não compensantes:

$$q(H) = q_{ref}\left(\frac{H}{H_{ref}}\right)^x$$

- Gotejadores e microaspersores **autocompensantes**: \(x \approx 0\) dentro da faixa de trabalho. O catálogo Netafim de gotejadores autocompensantes cobre 0,5 a 4,0 bar [S14]; o de microaspersores SuperNet cobre 1,5 a 4,0 bar [S13].
- Microaspersor não compensante do exemplo da ESALQ: \(q = 16{,}22 \, H^{0{,}54}\), com \(q\) em L/h e \(H\) em mca; a 15 mca, \(q \approx 70\) L/h [S10].
- Aspersores rotativos e bicos: \(x\) fica tipicamente em torno de 0,5 (orifício), mas use a tabela do fabricante.

Se o emissor for autocompensante, a vazão não muda com a pressão dentro da faixa, mas a pressão mínima ainda precisa ser respeitada. Se não for, uma perda de 20% na pressão reduz a vazão em cerca de 10% para \(x=0{,}5\). Isso afeta diretamente a uniformidade e o tempo de irrigação.

---

## 4. Potência da bomba, consumo elétrico e diesel

### 4.1 Fórmulas

**Potência hidráulica** entregue à água:

$$P_h = \frac{\rho g Q H}{1000} = \frac{9{,}81 \, Q_{m^3/h} \, H}{3\,600} \quad \text{(kW)}$$

**Potência de eixo** absorvida pela bomba:

$$P_{ac} = \frac{P_h}{\eta_b} \quad \text{(kW)}, \qquad P_{cv} = \frac{P_{ac}}{0{,}7355}$$

**Potência elétrica de entrada** no motor:

$$P_{el} = \frac{P_{ac}}{\eta_m \, \eta_d} \quad \text{(kW)}$$

com \(\eta_d\) o rendimento da transmissão (acoplamento direto: 1,00; correia bem dimensionada: cerca de 0,95; eixo de transmissão: 0,85 a 0,95).

**Consumo de diesel:**

$$F = P_{ac} \, b \quad \text{(L/h)}$$

com \(b\) em L/kWh de eixo. Para \(b = 0{,}30\) e \(P_{ac}\) em kW, o resultado já é L/h. A energia térmica equivalente é \(9{,}8\) a \(10{,}0\) kWh por litro de diesel.

**Energia elétrica por evento, por hectare e por milímetro:**

$$E_{evento} = P_{el} \, t \quad \text{(kWh)}$$

$$E_{ha} = \frac{E_{evento}}{A} \quad \text{(kWh/ha)}$$

$$E_{mm} = \frac{E_{ha}}{L_g} \quad \text{(kWh/ha por mm)}$$

Usando \(t = 10 A L_g / Q\), as duas últimas relações viram atalhos úteis, independentes da área:

$$E_{ha} = \frac{10 \, L_g \, P_{el}}{Q}, \qquad E_{mm} = \frac{10 \, P_{el}}{Q}, \qquad E_{m^3} = \frac{P_{el}}{Q}$$

com \(P_{el}\) em kW e \(Q\) em m³/h. Para diesel, troque \(P_{el}\) por \(F\) e a energia por litros: \(L/ha = 10 L_g F/Q\), \(L/mm = 10 F/Q\).

**Dimensionamento do motor:** o motor comercial deve ter potência nominal igual ou superior a \(P_{ac}\), mais a margem de serviço que o fabricante pedir. Não use \(P_{el}\) para escolher o motor: \(P_{el}\) é potência consumida da rede, e o motor entrega \(P_{ac}\) no eixo. Nos exemplos, indico o motor comercial mais próximo acima de \(P_{ac}\).

### 4.2 Rendimentos usuais

| Componente / conjunto | Faixa usual | Valor-base dos exemplos | Fonte / observação |
|---|---:|---:|---|
| Bomba centrífuga ou turbina em serviço | 0,60 a 0,82 | 0,72 | Texas A&M: bombas centrífugas/turbina attainable 75% a 82% em equipamento novo e bem dimensionado; em campo, a faixa cai com desgaste e ponto fora do ótimo [S5] |
| Motor elétrico pequeno | 0,75 a 0,85 | – | Texas A&M [S5] |
| Motor elétrico grande | 0,85 a 0,92 | 0,90 | Texas A&M [S5] |
| Conjunto elétrico global (bomba × motor) | 0,55 a 0,74 | 0,648 | Critério de Nebraska citado pela Texas A&M: 66% como meta [S5] |
| Motor diesel industrial: rendimento térmico | 0,25 a 0,37 | 0,33 a 0,34 (equivalente a \(b = 0{,}30\)) | Texas A&M [S5] |
| Conjunto diesel global (bomba × motor) | 0,19 a 0,29 | ~0,24 | Critério de Nebraska citado pela Texas A&M: 24% [S5] |
| Consumo específico diesel | 0,27 a 0,41 L/kWh de eixo | 0,30 L/kWh de eixo | Derivado de 9,8 a 10,0 kWh/L e rendimento térmico de 25% a 37% [S5] |

**Por que dois rendimentos?** Porque a perda da bomba e a perda do motor são diferentes. Um conjunto antigo com bomba em 55% e motor em 85% tem global de 47%; um conjunto novo com bomba em 80% e motor em 92% chega a 74%. O simulador deve deixar os dois rendimentos editáveis, ou pelo menos o rendimento global, para mostrar o efeito na conta de energia.

---

## 5. Balanço de água: m³/h, m³/ha e mm

As relações abaixo são de balanço de massa e valem para os cinco sistemas, com a ressalva de que a água é medida na saída do emissor e não inclui captação, bombeamento ou vazamentos antes do sistema.

$$V_g = 10 \, A \, L_g \quad \text{(m³)}$$

$$t = \frac{V_g}{Q} \quad \text{(h)}$$

$$m^3/ha = 10 \, L_g, \qquad mm = L_g$$

**Vazão específica:** \(Q/A\) em m³/h/ha. Ela depende de quantos setores operam ao mesmo tempo. Em gotejamento e aspersão convencional, o bloco ativo pode ser só uma parte do talhão; em pivô, o círculo inteiro é irrigado durante a volta; no autopropelido, apenas uma faixa por vez. Por isso, informe no simulador se a vazão é do **bloco ativo** ou do **projeto inteiro**.

**Área molhada:** para gotejamento e microaspersão, a lâmina bruta é calculada sobre a área total do lote, mas a água se concentra na fração molhada \(P_w\). A lâmina por hectare **molhado** é \(L_g/P_w\). Não confunda os dois números:

$$P_w = \frac{N \, \pi D_w^2/4}{10\,000 \, A}$$

quando os bulbos não se sobrepõem. Em gotejamento com linhas próximas, use a aproximação de faixa úmida \(P_w \approx \min(1, D_w/L_r)\) descrita no Relatório 1.

---

## 6. Exemplos numéricos resolvidos e conferidos

Todos os exemplos usam as hipóteses da abertura: \(\eta_b=0{,}72\), \(\eta_m=0{,}90\), \(C_{HW}=140\), perda local = 15% da perda em tubos, margem de 3,0 mca, água a 20 °C. Os valores são arredondados apenas na apresentação; os totais foram conferidos com as expressões e com balanços de volume, potência e energia.

### 6.1 Exemplo 1: Gotejamento, 1,0 ha de hortaliça em fileiras

**Dados de entrada**

- Área: \(A = 1{,}0\) ha.
- Espaçamento entre linhas: \(L_r = 1{,}2\) m; entre gotejadores: \(S_e = 0{,}4\) m.
- Gotejador autocompensante: \(q_e = 2{,}0\) L/h, pressão de serviço no emissor crítico \(p = 10\) mca (1,0 bar).
- Eficiência de aplicação: \(E_a = 0{,}90\).
- Lâmina líquida: \(L_n = 7{,}2\) mm.
- Desnível da captação ao emissor crítico: \(\Delta z = 5{,}0\) m.
- Principal: PE, \(L_{principal}=120\) m, \(D=100\) mm; linhas laterais: PE, \(L_{lat}=100\) m, \(D=16\) mm, 83,3 linhas equivalentes com 250 gotejadores e 0,50 m³/h cada. Filtro: 5,0 mca.

**Passo 1: número de gotejadores e vazão total**

$$N = \frac{10\,000 \times 1{,}0}{1{,}2 \times 0{,}4} = 20\,833\ \text{gotejadores}$$

$$Q = 20\,833 \times \frac{2{,}0}{1\,000} = 41{,}67\ \text{m}^3/\text{h}$$

O número exato de linhas de 100 m é \(10\,000/(1{,}2\times 100)=83{,}3\). Para o cálculo hidráulico, cada lateral equivalente tem 250 gotejadores e \(Q_{lat}=250\times 0{,}002=0{,}50\) m³/h; a vazão total continua sendo a da área, 41,67 m³/h.

**Passo 2: lâmina bruta, volume e tempo**

$$L_g = \frac{7{,}2}{0{,}90} = 8{,}0\ \text{mm}$$

$$V_g = 10 \times 1{,}0 \times 8{,}0 = 80\ \text{m}^3$$

$$t = \frac{80}{41{,}67} = 1{,}92\ \text{h}$$

Conferência: \(41{,}67 \times 1{,}92 = 80{,}0\) m³. A vazão por hectare é \(41{,}67\) m³/h/ha. A lâmina média é \(41{,}67/10=4{,}17\) mm/h.

**Passo 3: perda de carga**

Principal: \(Q=41{,}67/3\,600=0{,}01157\) m³/s.

$$h_{f,principal} = \frac{10{,}67 \times 120 \times 0{,}01157^{1{,}852}}{140^{1{,}852}\times 0{,}100^{4{,}87}} = 2{,}61\ \text{m}$$

Lateral com \(N=250\) e \(Q_{lat}=0{,}50\) m³/h (aproximação de Christiansen):

$$h_{f,cheia}(0{,}50;100;0{,}016) = 4{,}53\ \text{m}$$

$$F_{250} = 0{,}353 \quad\Rightarrow\quad h_{f,lat}=0{,}353\times4{,}53=1{,}60\ \text{m}$$

Perdas localizadas: \(0{,}15\times(2{,}61+1{,}60)=0{,}63\) m.

**Passo 4: altura manométrica**

$$H = 5{,}0 + 10{,}0 + 2{,}61 + 1{,}60 + 5{,}0 + 0{,}63 + 3{,}0 = 27{,}83\ \text{mca}$$

**Passo 5: potência e energia**

$$P_h = \frac{9{,}81 \times 41{,}67 \times 27{,}83}{3\,600} = 3{,}16\ \text{kW}$$

$$P_{ac} = \frac{3{,}16}{0{,}72} = 4{,}39\ \text{kW} = 5{,}97\ \text{cv}$$

$$P_{el} = \frac{4{,}39}{0{,}90} = 4{,}88\ \text{kW}$$

Motor comercial sugerido: 5,5 kW (7,5 cv).

$$E_{evento} = 4{,}88 \times 1{,}92 = 9{,}36\ \text{kWh}$$

$$E_{ha}=9{,}36\ \text{kWh/ha}; \quad E_{mm}=\frac{9{,}36}{8{,}0}=1{,}17\ \text{kWh/ha/mm}; \quad E_{m^3}=\frac{4{,}88}{41{,}67}=0{,}117\ \text{kWh/m}^3$$

**Conferência:** \(4{,}88\times1{,}92=9{,}37\) kWh (diferença de arredondamento); \(80/41{,}67=1{,}92\) h; \(10\times8\times4{,}88/41{,}67=9{,}37\) kWh/ha. A conta fecha.

**Resultado do exemplo 1:** \(Q=41{,}67\) m³/h; \(V=80\) m³; \(t=1{,}92\) h; \(H=27{,}83\) mca; \(P_h=3{,}16\) kW; \(P_{ac}=4{,}39\) kW (5,97 cv); \(P_{el}=4{,}88\) kW; \(E=9{,}36\) kWh (9,36 kWh/ha; 1,17 kWh/mm).

---

### 6.2 Exemplo 2: Microaspersão, 1,0 ha de pomar

**Dados de entrada**

- Área: \(A = 1{,}0\) ha; espaçamento das árvores: \(6 \times 7\) m.
- Um microaspersor autocompensante por árvore: \(q_e = 70\) L/h; pressão de serviço no emissor crítico \(p = 15\) mca (1,5 bar); diâmetro molhado adotado \(D_w=5{,}0\) m (exemplo da ESALQ [S10]).
- Eficiência de aplicação: \(E_a = 0{,}88\).
- Lâmina líquida: \(L_n = 5{,}28\) mm.
- Desnível até o emissor crítico: \(\Delta z = 8{,}0\) m.
- Principal: PVC/PE, \(L=150\) m, \(D=75\) mm. Laterais: 14 linhas de 100 m, \(D=18\) mm, 17 emissores por linha, \(Q_{lat}=1{,}19\) m³/h. Filtro: 3,0 mca.

**Passo 1: plantas, emissores e vazão**

$$N_{plantas} = \frac{10\,000 \times 1{,}0}{6 \times 7} = 238\ \text{plantas}$$

$$N = 238\ \text{emissores}; \qquad Q = 238 \times \frac{70}{1\,000} = 16{,}67\ \text{m}^3/\text{h}$$

Fração molhada aproximada, sem sobreposição:

$$P_w = \frac{238 \times \pi \times 5^2/4}{10\,000} = 0{,}467 \text{ ou } 46{,}7\%$$

Taxa sobre a área molhada: \(70/19{,}63 = 3{,}57\) mm/h. Taxa média no lote: \(16{,}67/(10\times1)=1{,}67\) mm/h.

**Passo 2: lâmina, volume e tempo**

$$L_g = \frac{5{,}28}{0{,}88} = 6{,}0\ \text{mm}$$

$$V_g = 10 \times 1{,}0 \times 6{,}0 = 60\ \text{m}^3$$

$$t = \frac{60}{16{,}67} = 3{,}60\ \text{h}$$

**Passo 3: perda de carga**

Principal (\(Q=16{,}67\) m³/h, \(D=75\) mm, \(L=150\) m):

$$h_{f,principal} = 2{,}42\ \text{m}$$

Lateral (\(Q_{lat}=1{,}19\) m³/h, \(L=100\) m, \(D=18\) mm, \(N=17\)):

$$h_{f,cheia} = 12{,}70\ \text{m}; \qquad F_{17}=0{,}381; \qquad h_{f,lat}=4{,}84\ \text{m}$$

Perdas localizadas: \(0{,}15\times(2{,}42+4{,}84)=1{,}09\) m. Filtro: 3,0 m.

**Passo 4: altura manométrica**

$$H = 8{,}0 + 15{,}0 + 2{,}42 + 4{,}84 + 3{,}0 + 1{,}09 + 3{,}0 = 37{,}35\ \text{mca}$$

**Conferência de pressão no emissor:** como o modelo é autocompensante, a vazão fica constante entre 1,5 e 4,0 bar. A pressão na entrada da lateral é aproximadamente \(15+4{,}84=19{,}84\) mca (1,98 bar), dentro da faixa. Se o microaspersor fosse não compensante com \(q=16{,}22H^{0{,}54}\), a vazão nos primeiros emissores ficaria cerca de 16% acima dos 70 L/h, piorando a uniformidade; por isso o exemplo usa um modelo autocompensante.

**Passo 5: potência, energia e resultado**

$$P_h = \frac{9{,}81 \times 16{,}67 \times 37{,}35}{3\,600} = 1{,}70\ \text{kW}$$

$$P_{ac} = \frac{1{,}70}{0{,}72} = 2{,}36\ \text{kW} = 3{,}20\ \text{cv}; \qquad P_{el} = \frac{2{,}36}{0{,}90} = 2{,}62\ \text{kW}$$

Motor sugerido: 3,0 kW (4 cv).

$$E_{evento} = 2{,}62 \times 3{,}60 = 9{,}42\ \text{kWh};\quad E_{ha}=9{,}42\ \text{kWh/ha};\quad E_{mm}=\frac{9{,}42}{6{,}0}=1{,}57\ \text{kWh/mm}$$

**Conferência:** \(16{,}67\times3{,}60=60{,}0\) m³; \(2{,}62\times3{,}60=9{,}43\) kWh (arredondamento); \(10\times6\times2{,}62/16{,}67=9{,}43\) kWh/ha.

**Resultado do exemplo 2:** \(Q=16{,}67\) m³/h; \(V=60\) m³; \(t=3{,}60\) h; \(H=37{,}35\) mca; \(P_h=1{,}70\) kW; \(P_{ac}=2{,}36\) kW (3,20 cv); \(P_{el}=2{,}62\) kW; \(E=9{,}42\) kWh (9,42 kWh/ha; 1,57 kWh/mm).

---

### 6.3 Exemplo 3: Pivô central, 78,54 ha

**Dados de entrada**

- Raio: \(R = 500\) m → \(A = \pi \times 500^2/10\,000 = 78{,}54\) ha.
- Geometria: 7 vãos de 60 m (420 m) + lance em balanço de 80 m. Diâmetros internos: 200 mm nos cinco primeiros vãos (0 a 300 m), 150 mm nos dois vãos seguintes (300 a 420 m), 125 mm no lance final (420 a 500 m).
- Vazão total: \(Q = 160\) m³/h. Pressão de serviço nos bicos: \(p = 20\) mca. Eficiência: \(E_a=0{,}85\). Lâmina líquida: \(L_n=6{,}8\) mm.
- Desnível: captação 8,0 m abaixo do solo + altura dos bicos 3,5 m → \(\Delta z = 11{,}5\) m.
- Principal: 100 m, \(D=200\) mm. Acessórios do pivô: 2,0 mca. Margem: 3,0 mca.

**Passo 1: lâmina, volume, tempo e velocidade**

$$L_g = \frac{6{,}8}{0{,}85} = 8{,}0\ \text{mm}$$

$$V_g = 10 \times 78{,}54 \times 8{,}0 = 6\,283{,}2\ \text{m}^3$$

$$t = \frac{6\,283{,}2}{160} = 39{,}27\ \text{h}$$

$$v_{ult} = \frac{2\pi R}{60\,t} = \frac{2\pi \times 500}{60 \times 39{,}27} = 1{,}33\ \text{m/min}$$

Se a velocidade máxima da última torre for 2,8 m/min, o temporizador fica em \(1{,}33/2{,}8=48\%\), dentro da faixa de 2% a 100% [S6]. Taxa média: \(L_g/t=8/39{,}27=0{,}204\) mm/h, ou 4,9 mm/dia contínuos.

**Passo 2: perda na principal**

$$h_{f,principal}(160;100;0{,}200) = 0{,}898\ \text{m}$$

**Passo 3: perda nos vãos do pivô, trecho a trecho**

Com \(Q_{trecho}=Q(R^2-r_{in}^2)/R^2\):

| Trecho (m) | \(D\) (mm) | \(Q_{trecho}\) (m³/h) | \(h_f\) (m) |
|---|---:|---:|---:|
| 0 a 60 | 200 | 160,00 | 0,539 |
| 60 a 120 | 200 | 157,70 | 0,525 |
| 120 a 180 | 200 | 150,78 | 0,483 |
| 180 a 240 | 200 | 139,26 | 0,417 |
| 240 a 300 | 200 | 123,14 | 0,332 |
| 300 a 360 | 150 | 102,40 | 0,957 |
| 360 a 420 | 150 | 77,06 | 0,565 |
| 420 a 500 (lance) | 125 | 47,10 | 0,736 |
| **Soma** | | | **4,553** |

Perdas localizadas sobre tubos: \(0{,}15\times(0{,}898+4{,}553)=0{,}818\) m. Acessórios do pivô: 2,0 m.

**Passo 4: altura manométrica**

$$H = 11{,}5 + 20{,}0 + 0{,}898 + 4{,}553 + 0{,}818 + 2{,}0 + 3{,}0 = 42{,}77\ \text{mca}$$

**Passo 5: potência, energia e resultado**

$$P_h = \frac{9{,}81 \times 160 \times 42{,}77}{3\,600} = 18{,}65\ \text{kW}$$

$$P_{ac} = \frac{18{,}65}{0{,}72} = 25{,}90\ \text{kW} = 35{,}21\ \text{cv}; \qquad P_{el} = \frac{25{,}90}{0{,}90} = 28{,}78\ \text{kW}$$

Motor sugerido: 30 kW (40 cv).

$$E_{evento} = 28{,}78 \times 39{,}27 = 1\,130{,}0\ \text{kWh}$$

$$E_{ha} = \frac{1\,130{,}0}{78{,}54} = 14{,}39\ \text{kWh/ha}; \qquad E_{mm} = \frac{14{,}39}{8{,}0} = 1{,}80\ \text{kWh/ha/mm}$$

**Conferência:** \(160\times39{,}27=6\,283\) m³; \(10\times78{,}54\times8=6\,283\) m³; \(28{,}78\times39{,}27=1\,130\) kWh; \(10\times8\times28{,}78/160=14{,}39\) kWh/ha.

**Resultado do exemplo 3:** \(Q=160\) m³/h; \(V=6\,283\) m³; \(t=39{,}27\) h; \(v_{ult}=1{,}33\) m/min; \(H=42{,}77\) mca; \(P_h=18{,}65\) kW; \(P_{ac}=25{,}90\) kW (35,21 cv); \(P_{el}=28{,}78\) kW; \(E=1\,130\) kWh (14,39 kWh/ha; 1,80 kWh/mm).

---

### 6.4 Exemplo 4: Autopropelido com carretel, 12 ha

**Dados de entrada**

- Área total: \(A=12\) ha. Faixa: \(L_f=200\) m de comprimento e \(W=60\) m de largura útil → \(A_f=60\times200/10\,000=1{,}2\) ha por faixa; \(N_f=10\) faixas.
- Canhão: \(Q=30\) m³/h; pressão de serviço no canhão: \(p=60\) mca (6 bar). Eficiência: \(E_a=0{,}75\). Lâmina líquida: \(L_n=7{,}5\) mm.
- Mangueira: \(D=110\) mm, \(L=200\) m; principal: 80 m, \(D=100\) mm. Turbina do carretel: 7,0 mca (reserva de exemplo; conferir manual do fabricante). Desnível: captação 5,0 m abaixo do solo + altura do canhão 1,5 m → \(\Delta z=6{,}5\) m.

**Passo 1: lâmina, volume, tempo e velocidade do carrinho**

$$L_g = \frac{7{,}5}{0{,}75} = 10{,}0\ \text{mm}$$

$$V_g = 10 \times 12 \times 10 = 1\,200\ \text{m}^3$$

Tempo de bombeamento: \(t=1\,200/30=40{,}0\) h. Por faixa: \(120/30=4{,}0\) h; velocidade do carrinho:

$$v_{carro} = \frac{200}{4{,}0} = 50\ \text{m/h}$$

Conferência da lâmina por passagem:

$$L_{pass} = \frac{1\,000 \times 30}{60 \times 50} = 10{,}0\ \text{mm}$$

Tempo operacional total: \(10\) faixas \(\times (4{,}0+1{,}0)\) h = 50 h, incluindo 1,0 h de mudança por faixa (faixa típica de 0,5 a 1,5 h [S11]).

**Passo 2: perda de carga**

Principal (\(Q=30\) m³/h, \(D=100\) mm, \(L=80\) m):

$$h_{f,principal} = 0{,}946\ \text{m}$$

Mangueira (\(Q=30\) m³/h, \(D=110\) mm, \(L=200\) m):

$$h_{f,mangueira} = 1{,}487\ \text{m}$$

Perdas localizadas + conexão: \(0{,}15\times(0{,}946+1{,}487)+1{,}0=1{,}365\) m. Turbina: 7,0 m.

**Passo 3: altura manométrica**

$$H = 6{,}5 + 60{,}0 + 0{,}946 + 1{,}487 + 7{,}0 + 1{,}365 + 3{,}0 = 80{,}30\ \text{mca}$$

**Passo 4: potência e energia elétrica**

$$P_h = \frac{9{,}81 \times 30 \times 80{,}30}{3\,600} = 6{,}56\ \text{kW}$$

$$P_{ac} = \frac{6{,}56}{0{,}72} = 9{,}12\ \text{kW} = 12{,}40\ \text{cv}; \qquad P_{el} = \frac{9{,}12}{0{,}90} = 10{,}13\ \text{kW}$$

Motor sugerido: 11 kW (15 cv).

$$E_{evento} = 10{,}13 \times 40 = 405{,}2\ \text{kWh}$$

$$E_{ha} = \frac{405{,}2}{12} = 33{,}77\ \text{kWh/ha}; \qquad E_{mm} = \frac{33{,}77}{10} = 3{,}38\ \text{kWh/mm}$$

**Passo 5: alternativa diesel**

$$F = 9{,}12 \times 0{,}30 = 2{,}74\ \text{L/h}$$

$$F_{evento} = 2{,}74 \times 40 = 109{,}4\ \text{L}; \qquad F_{ha} = \frac{109{,}4}{12} = 9{,}12\ \text{L/ha}; \qquad F_{mm} = 0{,}91\ \text{L/mm}$$

Faixa típica com \(b=0{,}27\) a \(0{,}38\) L/kWh: 2,46 a 3,46 L/h; 98,5 a 138,6 L por evento; 8,2 a 11,6 L/ha. No extremo térmico de 25% (0,41 L/kWh), chegaria a 3,74 L/h e 149,5 L por evento. O combustível do trator para mudança de faixa não está incluído.

**Conferência:** \(30\times40=1\,200\) m³; \(10\times12\times10=1\,200\) m³; \(10{,}13\times40=405{,}2\) kWh; \(2{,}735\times40=109{,}4\) L; 2,74 L/h é o valor arredondado.

**Resultado do exemplo 4:** \(Q=30\) m³/h; \(V=1\,200\) m³; \(t=40\) h de bombeamento (50 h com mudanças); \(H=80{,}30\) mca; \(P_h=6{,}56\) kW; \(P_{ac}=9{,}12\) kW (12,40 cv); \(P_{el}=10{,}13\) kW; \(E=405{,}2\) kWh (33,77 kWh/ha; 3,38 kWh/mm); diesel 2,74 L/h, 109,4 L/evento, 9,12 L/ha, 0,91 L/mm.

---

### 6.5 Exemplo 5: Aspersão convencional, bloco ativo de 0,972 ha

**Dados de entrada**

- 30 aspersores de impacto ativos, em 5 laterais de 6 aspersores, espaçamento \(E_a=18\) m entre aspersores e \(E_l=18\) m entre laterais. Área do bloco: \(30\times18\times18=9\,720\) m² = \(0{,}972\) ha.
- Vazão por aspersor: \(q=2{,}7\) m³/h; pressão de serviço no aspersor crítico: \(p=30\) mca (3 bar). Eficiência: \(E_a=0{,}75\). Lâmina líquida: \(L_n=6{,}0\) mm.
- Principal: 60 m, \(D=100\) mm. Cada lateral: 90 m, \(D=50\) mm, 6 aspersores, \(Q_{lat}=6\times2{,}7=16{,}2\) m³/h. Desnível: 5,0 m + riser 1,0 m = 6,0 m. Filtro não adotado; margem 3,0 mca.

**Passo 1: vazão, lâmina, volume, tempo e intensidade**

$$Q = 30 \times 2{,}7 = 81{,}0\ \text{m}^3/\text{h}$$

$$L_g = \frac{6{,}0}{0{,}75} = 8{,}0\ \text{mm}$$

$$V_g = 10 \times 0{,}972 \times 8{,}0 = 77{,}76\ \text{m}^3$$

$$t = \frac{77{,}76}{81{,}0} = 0{,}96\ \text{h}$$

$$I_a = \frac{2{,}7 \times 1\,000}{18 \times 18} = 8{,}33\ \text{mm/h}$$

Esse valor deve ficar abaixo da infiltração básica do solo; o exemplo assume solo com infiltração maior que 8,33 mm/h. Para irrigar 2,0 ha iguais, seriam cerca de \(2{,}0/0{,}972=2{,}06\) posições, ou aproximadamente \(2\times0{,}96=1{,}92\) h de bombeamento mais o tempo de mudança das laterais.

**Passo 2: perda de carga**

Principal:

$$h_{f,principal}(81;60;0{,}100) = 4{,}47\ \text{m}$$

Lateral (\(Q_{lat}=16{,}2\) m³/h, \(L=90\) m, \(D=50\) mm, \(N=6\)):

$$h_{f,cheia} = 9{,}94\ \text{m}; \qquad F_6=0{,}438; \qquad h_{f,lat}=4{,}36\ \text{m}$$

Perdas localizadas: \(0{,}15\times(4{,}47+4{,}36)=1{,}32\) m.

**Passo 3: altura manométrica**

$$H = 6{,}0 + 30{,}0 + 4{,}47 + 4{,}36 + 1{,}32 + 3{,}0 = 49{,}15\ \text{mca}$$

**Passo 4: potência, energia e resultado**

$$P_h = \frac{9{,}81 \times 81 \times 49{,}15}{3\,600} = 10{,}85\ \text{kW}$$

$$P_{ac} = \frac{10{,}85}{0{,}72} = 15{,}07\ \text{kW} = 20{,}49\ \text{cv}; \qquad P_{el} = \frac{15{,}07}{0{,}90} = 16{,}74\ \text{kW}$$

Motor sugerido: 18,5 kW (25 cv).

$$E_{evento} = 16{,}74 \times 0{,}96 = 16{,}07\ \text{kWh}$$

$$E_{ha} = \frac{16{,}07}{0{,}972} = 16{,}53\ \text{kWh/ha}; \qquad E_{mm} = \frac{16{,}53}{8{,}0} = 2{,}07\ \text{kWh/mm}$$

**Conferência:** \(81\times0{,}96=77{,}76\) m³; \(16{,}74\times0{,}96=16{,}07\) kWh; \(77{,}76/81=0{,}96\) h; \(10\times8\times16{,}74/81=16{,}53\) kWh/ha.

**Resultado do exemplo 5:** \(Q=81\) m³/h; \(V=77{,}76\) m³; \(t=0{,}96\) h; \(I_a=8{,}33\) mm/h; \(H=49{,}15\) mca; \(P_h=10{,}85\) kW; \(P_{ac}=15{,}07\) kW (20,49 cv); \(P_{el}=16{,}74\) kW; \(E=16{,}07\) kWh (16,53 kWh/ha; 2,07 kWh/mm).

---

## 7. Tabelas-resumo dos cinco exemplos

### 7.1 Energia e potência elétrica

| Sistema | Área (ha) | \(H\) (mca) | \(P_h\) (kW) | \(P_{ac}\) (kW / cv) | \(P_{el}\) (kW) | \(t\) (h) | \(E\) evento (kWh) | \(E/ha\) (kWh/ha) | \(E/mm\) (kWh/ha/mm) | \(E/m^3\) (kWh/m³) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Gotejamento | 1,000 | 27,83 | 3,16 | 4,39 / 5,97 | 4,88 | 1,92 | 9,36 | 9,36 | 1,17 | 0,117 |
| Microaspersão | 1,000 | 37,35 | 1,70 | 2,36 / 3,20 | 2,62 | 3,60 | 9,42 | 9,42 | 1,57 | 0,157 |
| Pivô central | 78,54 | 42,77 | 18,65 | 25,90 / 35,21 | 28,78 | 39,27 | 1 130,0 | 14,39 | 1,80 | 0,180 |
| Autopropelido | 12,00 | 80,30 | 6,56 | 9,12 / 12,40 | 10,13 | 40,00 | 405,2 | 33,77 | 3,38 | 0,338 |
| Aspersão convencional | 0,972 | 49,15 | 10,85 | 15,07 / 20,49 | 16,74 | 0,96 | 16,07 | 16,53 | 2,07 | 0,207 |

**Como ler:** a coluna \(P_{el}\) em kW também é o consumo em kWh por hora de operação contínua. A coluna \(E/ha\) é por evento de irrigação, não por dia nem por safra. Para obter consumo diário, multiplique pela fração de horas em que o sistema bombeia por dia. A coluna \(E/mm\) já divide pela lâmina bruta do exemplo.

### 7.2 Água por evento

| Sistema | \(A\) (ha) | \(L_g\) (mm) | \(Q\) (m³/h) | \(V\) por evento (m³) | \(t\) de bombeamento (h) | \(m^3/ha\) | \(mm\) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Gotejamento | 1,000 | 8,0 | 41,67 | 80,0 | 1,92 | 80 | 8,0 |
| Microaspersão | 1,000 | 6,0 | 16,67 | 60,0 | 3,60 | 60 | 6,0 |
| Pivô central | 78,54 | 8,0 | 160,00 | 6 283,2 | 39,27 | 80 | 8,0 |
| Autopropelido | 12,00 | 10,0 | 30,00 | 1 200,0 | 40,00 (50 com mudanças) | 100 | 10,0 |
| Aspersão convencional | 0,972 | 8,0 | 81,00 | 77,76 | 0,96 | 80 | 8,0 |

**Vazão específica do bloco ativo:** gotejamento 41,67 m³/h/ha; microaspersão 16,67 m³/h/ha; aspersão convencional 83,33 m³/h/ha; pivô 2,04 m³/h/ha (círculo inteiro); autopropelido 25,0 m³/h/ha na faixa ativa (1,2 ha) e 2,5 m³/h/ha se dividida pelos 12 ha do projeto. São grandezas diferentes: não compare gotejamento com pivô sem dizer se é bloco ativo ou projeto inteiro.

### 7.3 Alternativa diesel, com \(b=0{,}30\) L/kWh de eixo

| Sistema | \(P_{ac}\) (kW) | Diesel (L/h) | Diesel por evento (L) | Diesel por ha (L/ha) | Diesel por mm (L/ha/mm) |
|---|---:|---:|---:|---:|---:|
| Gotejamento | 4,39 | 1,32 | 2,5 | 2,53 | 0,32 |
| Microaspersão | 2,36 | 0,71 | 2,5 | 2,54 | 0,42 |
| Pivô central | 25,90 | 7,77 | 305,1 | 3,88 | 0,49 |
| Autopropelido | 9,12 | 2,74 | 109,4 | 9,12 | 0,91 |
| Aspersão convencional | 15,07 | 4,52 | 4,3 | 4,46 | 0,56 |

A faixa de \(b\) de 0,27 a 0,38 L/kWh multiplica ou reduz linearmente todos os valores. O combustível do trator para rebocar o carretel entre faixas não está contabilizado; some à parte se quiser consumo operacional completo.

**Onde os sistemas gastam mais por hectare?** No exemplo, o autopropelido lidera (33,8 kWh/ha e 9,12 L/ha diesel) porque o canhão exige 60 mca e fica muito tempo bombeando por faixa. O pivô tem a maior potência instantânea (28,8 kW elétricos) e o maior volume por evento (6.283 m³), mas distribui por 78,5 ha, resultando em 14,4 kWh/ha. O gotejamento e a microaspersão ficam em torno de 9,4 kWh/ha porque trabalham com pressão baixa, apesar de a vazão por hectare do gotejamento ser alta quando todas as linhas estão ativas.

---

## 8. Conferência com a literatura

- **Eficiência global:** o critério de Nebraska citado pela Texas A&M é 66% para conjunto elétrico e 24% para conjunto diesel [S5]. Nossos padrões, 64,8% e cerca de 24%, estão alinhados. A Texas A&M também lista bombas centrífugas/turbina com eficiência atingível de 75% a 82%, motores elétricos grandes de 85% a 92% e motores diesel industriais de 25% a 37% de rendimento térmico [S5].
- **Energia por mm:** a Embrapa Hortaliças [S7] indica, para altura de 0 a 50 m, faixas de 3 a 6 kWh/mm/ha para aspersão convencional, 6 a 9 para autopropelido e 2 a 6 para pivô central. Nossos valores elétricos ficam menores (2,07; 3,38; 1,80 kWh/mm/ha) porque usamos conjunto elétrico com rendimento global de 64,8% e perdas específicas dos exemplos. Quando convertemos o diesel dos mesmos exemplos pela energia térmica do combustível (9,8 kWh/L), obtemos 5,5 kWh/mm/ha na convencional, 4,8 no pivô e 8,9 no autopropelido, dentro das faixas da Embrapa. Isso é uma boa checagem cruzada, não uma coincidência forçada.
- **Gotejamento e microaspersão:** a Embrapa exige coeficiente de uniformidade de distribuição de vazão (CUD) acima de 90% para gotejamento e acima de 85% para microaspersão [S9]; a ANA usa eficiência de referência de 95% para gotejamento e 90% para microaspersão [S15]. Nossos padrões de 90% e 88% são mais conservadores e coerentes com a ideia de incluir perdas de campo.
- **Ordem de grandeza das eficiências:** a FAO [S16] trabalha com valores indicativos de 75% para aspersão e 90% para gotejamento, e Toledo et al. [S8] mediram eficiência média de 91,3% em pivôs de Minas Gerais; isso mostra que os padrões adotados são plausíveis, mas não universais.

---

## 9. Limites e simplificações

- **Regime permanente:** o modelo calcula um ponto de operação estável. Não modela transientes, golpe de aríete, partida e parada, nem o tempo de enchimento de tubulações.
- **Sem curva da bomba:** não há cruzar curva da bomba × curva do sistema para achar o ponto real. Usamos \(Q\) e \(H\) de projeto e eficiências fixas. Um simulador mais completo pode colocar a curva depois, mas os exemplos aqui são de validação.
- **Sem cavitação/NPSH:** não foi verificado NPSH disponível nem temperatura da água. A sucção entra apenas como desnível e perda localizada. Em campo, bomba acima do nível da água pode cavitar mesmo com a conta de energia fechando.
- **Eficiência constante:** bombas reais mudam de eficiência com a vazão e com o desgaste; motores elétricos têm queda em carga parcial; motores diesel têm consumo específico maior em carga baixa. O simulador deve deixar esses parâmetros editáveis.
- **Perdas localizadas aproximadas:** 15% da perda distribuída e reservas de filtro/turbina são valores de bolso. O correto é usar a curva do fabricante para filtros, injetores, válvulas e turbina do carretel. O valor de 7 mca para a turbina do Exemplo 4 é uma hipótese explícita, não uma especificação do fabricante.
- **Sem interação com o solo:** o modelo não calcula infiltração, empoçamento, escoamento superficial, percolação profunda, bulbo molhado real, salinidade ou lixiviação. A eficiência \(E_a\) resume tudo isso. A lâmina bruta cobre perdas médias, não uma distribuição espacial.
- **Vento só entra pela eficiência:** o vento não altera \(H\) diretamente, apenas a lâmina bruta necessária e a uniformidade. Perdas por evaporação e deriva não são calculadas hora a hora.
- **Emissores não compensantes:** a variação de vazão ao longo da lateral não é iterada. Nos exemplos de gotejamento e microaspersão usamos emissores autocompensantes para que \(q\) constante seja uma hipótese coerente. Para emissores não compensantes, é preciso acoplar \(q(H)=kH^x\) ao cálculo de perda e verificar a uniformidade.
- **Sem custo em R$:** deliberadamente omitido. Tarifa de energia e preço de diesel mudam por região, contrato, bandeira tarifária, impostos e data. Converter kWh e litros em reais fica para o usuário, com a tarifa do momento.
- **Sem operação completa:** o tempo de movimentação de laterais, o combustível do trator, a mão de obra e a manutenção não entram nas contas. O Exemplo 4 mostra 40 h de bombeamento e 50 h de operação com mudanças, mas a energia refere-se só ao bombeamento.
- **Não é projeto executivo:** os exemplos servem para testar a coerência do simulador e conferir fórmulas. Um projeto real precisa de levantamento topográfico, ensaio de infiltração, curva da bomba, catálogo dos emissores, análise de qualidade da água e assinatura de profissional habilitado.

---

## 10. Fontes

[S1] Toro. **Hazen-Williams Equation: roughness coefficient C values for Hazen-Williams equation**. Documento técnico Toro Ag Irrigation. Disponível em: https://media.toro.com/Documents/Agriculture/HazenWilliamsEquation.pdf

[S2] The Engineering ToolBox. **Hazen-Williams Friction Loss Coefficients: data and reference guide**. Tabela de coeficientes \(C\) para materiais de tubulação. Disponível em: https://www.engineeringtoolbox.com/hazen-williams-coefficients-d_798.html

[S3] SimuPipe. **Pipe Roughness (\(\varepsilon\)) Table**. Valores de rugosidade absoluta para Darcy-Weisbach/Colebrook-White, incluindo PVC, PE, aço, galvanizado, ferro fundido e concreto. Disponível em: https://simupipe.com/resources/pipe-roughness

[S4] Bentley Systems. **Roughness Values-Darcy-Weisbach Equation (Colebrook-White)**. Bentley HAMMER Connect Edition Help. Disponível em: https://docs.bentley.com/LiveContent/web/Bentley%20HAMMER%20SS6-v1/en/GUID-DFA7FCDD-F131-4209-9CA7-EEF8E6E883A7.html

[S5] Fipps, G. **Irrigation Pumping Plant Efficiency and Affects on Costs**. Texas A&M AgriLife Extension Service, Texas A&M University. 25 slides. Disponível em: https://gfipps.tamu.edu/files/2019/07/Irrigation-Pumping-Plant-Efficiency-and-Effects-on-Costs.pdf

[S6] Fipps, G. **Center Pivot Irrigation Workbook**. Texas A&M AgriLife Extension Service, 2022. AGEN-PU-209. Disponível em: https://gfipps.tamu.edu/files/2023/09/center-pivot-irrigation-workbook.pdf

[S7] Marouelli, W. A.; Silva, H. R. da; Silva, W. L. de C. e. **Irrigação por aspersão em hortaliças: qualidade da água, aspectos do sistema e método prático de manejo**. 4. ed. Brasília, DF: Embrapa Hortaliças, 2017. 200 p. Tabela 3, com energia, eficiência, pressão e vazão. Disponível em: https://ainfo.cnptia.embrapa.br/digital/bitstream/doc/1069565/1/Irrigacao-por-aspersao-em-hortalicas-ed-04-2017-web.pdf

[S8] Toledo, C. E.; Albuquerque, P. E. P. de; Souza, C. M. P. **Eficiência da aplicação da água por pivô central em diferentes regiões de Minas Gerais**. Irriga, v. 22, n. 4, p. 821-831, 2017. DOI: 10.15809/irriga.2017v22n4p821-831. Disponível em: https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1106567/1/Eficienciaaplicacao.pdf

[S9] Soares, J. M.; Santos, T. N. C. **Irrigação**. Embrapa (sem data indicada no PDF). Disponível em: https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/897006/1/Irrigacao.pdf

[S10] Marques, P. A. A. **Irrigação localizada**. ESALQ/USP, disciplina LEB 1571. Slides de aula, com projeto de microaspersão e ajuste \(q=16{,}22H^{0{,}54}\). Disponível em: https://www.esalq.usp.br/departamentos/leb/disciplinas/Patricia/LEB_1571/Irrigacao_localizada.pdf

[S11] Carloto, C. F. M. **Irrigação por autopropelido**. Universidade Federal da Fronteira Sul (UFFS), curso de Agronomia. Slides de aula com componentes, manejo de faixa e fórmulas. Disponível em: https://sigarq.uffs.edu.br/arquivos/2023039197ed3f24543834d9c6a9cf4a8/Aula__Irrigao_por_autopropelido.pdf

[S12] BAUER do Brasil. **Catálogo Carretel Rainstar**. Catálogo técnico dos modelos T-32, E-21 e E-51. Disponível em: https://www.bauer-br.com/wp-content/uploads/sites/8/CATALOGO-CARRETEL-1.pdf (página do produto: https://www.bauer-br.com/pt/product/irrigacao/carretel-rainstar/).

[S13] Netafim. **Micro Sprinklers, Micro Emitters, Sprinklers: Product Catalog**. 2017, v. 2. Vazões, pressão e diâmetro molhado de microaspersores SuperNet LR/LRD. Disponível em: https://www.netafim.com.br/globalassets/products/sprinklers/sep2017-kc--sprinklers-catalog.pdf

[S14] Netafim. **Dripperlines, Drippers & Other Emitters: Product Catalog**. 2017, v. 2. Vazões, faixa de pressão e filtragem de gotejadores. Disponível em: https://www.netafim.com.br/globalassets/products/drippers-and-dripperlines/dripnet-pc/170702-drippers-cataloge-2017-v2-1.pdf

[S15] ANA. **Atlas Irrigação: uso da água na agricultura irrigada**. 2. ed. Brasília, DF: Agência Nacional de Águas e Saneamento Básico, 2021. Tabela de eficiência de referência para sistemas de irrigação. Disponível em: https://biblioteca.ana.gov.br/sophia_web/Busca/Download?codigoArquivo=148256

[S16] FAO. **Irrigation efficiencies**. Annex I. Tabela 8: eficiência indicativa de aplicação em campo (superfície 60%, aspersão 75%, gotejamento 90%). Disponível em: https://www.fao.org/4/T7202E/t7202e08.htm


