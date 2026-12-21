# Mapeamento Definitivo de Posições, Coordenadas e Nomenclatura (v3) — Campus Estácio Parangaba

> **Fontes Consolidadas:**
> 1. Croqui de campo (4 páginas): `docs/camadas-geolibre/esboços/WhatsApp Scan 2026-11-11 at 20.13.36.pdf`
> 2. Catálogo institucional (26 ambientes): `docs/lista_de_salas.pdf`
> 3. Modelagem GeoLibre v3: `docs/camadas-geolibre/estacio .modelagem.v3/`

---

## 1. Referencial Matemático da Grade Ortogonal (`grid(t, s)`)

Todas as coordenadas geográficas `[lon, lat]` (WGS84 / `EPSG:4326`) são calculadas a partir da projeção afim ortogonal do campus:

$$\text{coord}(t, s) = \text{ORIGEM\_ESQ} + t \cdot \text{VETOR\_VERT} + s \cdot \text{VETOR\_HORIZ}$$

- **`ORIGEM_ESQ`**: `[-38.574525, -3.766495]`
- **`VETOR_VERT` ($t$ — eixo longitudinal Sul $\rightarrow$ Norte)**: `[-0.000360, -0.000702]`
- **`VETOR_HORIZ` ($s$ — eixo transversal Oeste $\rightarrow$ Leste)**: `[-0.000430, +0.0002215]`

---

## 2. Pontos Reconciliados (Esboço PDF + `estacio .modelagem.v3`)

| Item | Posição Física no Esboço (`WhatsApp Scan`) | Grade `grid(t, s)` | Coordenada `[lon, lat]` | ID (`modelagem.v3`) | `rotulo` / `nome` Oficial |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **NAE** | **Pág. 3:** Parede externa da Ala Esquerda, acima de `ESCADAS` (`t=0.301`) e em frente à 1ª porta do `SPTI` (`t=0.335`), com nota explícita: **`NAE = FICA NO TÉRREO`**. No **Térreo (Pág. 4)**, fica entre `Escada Secretaria` (`t=0.301`) e `Cantina` (`t=0.420`). | `grid(0.350, -0.150)`<br>*(ramal em `0.350, -0.014`)* | `[-38.574586, -3.766774]` | `PAR-T-NAE` | **Rótulo:** `NAE — Núcleo de Apoio Estudantil`<br>**Nome:** `NAE — Núcleo de Apoio Estudantil (Térreo)` |
| **LPG** | **Pág. 4 (Térreo):** Quina interna do corredor de entrada com o corredor esquerdo (`LPG`). | `grid(0.141, 0.080)` | `[-38.574610, -3.766576]` | `PAR-T-LAB-GESTAO` | **Rótulo:** `LPG — Lab. de Práticas de Gestão`<br>**Nome:** `LPG — Laboratório de Práticas de Gestão` |
| **NPJ / NPS** | **Pág. 4 (Térreo):** Ao lado da `RECEPCAO`, no corredor de entrada (`NPS` no croqui manuscrito; `NPJ` na modelagem v3). | `grid(0.150, 0.461)` | `[-38.574777, -3.766498]` | `PAR-T-ASSISTENCIA` | **Rótulo:** `NPJ — Escritório de Assistência Jurídica`<br>**Nome:** `NPJ — Escritório de Assistência Jurídica` |
| **SEP** | **Pág. 4 (Térreo):** Parede interna do corredor esquerdo, em frente à `Entrada Secretaria` / `Escadas`. | `grid(0.290, 0.080)` | `[-38.574664, -3.766681]` | `PAR-T-SEP` | **Rótulo:** `SEP`<br>**Nome:** `SEP (Térreo)` |
| **DHL** | **Pág. 4 (Térreo):** Extremidade oeste do Bloco D, entre o corredor esquerdo e as salas `D03`/`D04`. | `grid(0.365, 0.280)` | `[-38.574801, -3.766678]` | `PAR-T-DHL` | **Rótulo:** `DHL`<br>**Nome:** `DHL (Bloco D - Térreo)` |
| **Refeitório / Acesso Restrito** | **Pág. 4 (Térreo):** Parede leste no início do corredor direito (`ACESSO RESTRITO` no PDF; `Refeitório dos Professores` no v3). | `grid(0.251, 0.920)` | `[-38.575011, -3.766467]` | `PAR-T-REFEITORIO` | **Rótulo:** `Refeitório dos Professores`<br>**Nome:** `Refeitório dos Professores (Acesso Restrito)` |
| **1H101 e 2H101 (`(X)`)** | **Pág. 2 (1º Andar):** Lado oeste do Bloco H (`H101` + sala contígua `(X)` antes de `H102`), desmembradas nas duas salas oficiais de Nutrição. | `grid(0.710, -0.211)`<br>`grid(0.770, -0.210)` | `[-38.574690, -3.767040]`<br>`[-38.574711, -3.767082]` | `PAR-1-1H101`<br>`PAR-1-2H101` | **Rótulos:** `1H101 — Análise Sensorial` / `2H101 — Práticas Dietéticas` |
| **Bebedouro H (1º e 2º)** | **Págs. 1 e 2:** Extremidade norte do lado oeste do Bloco H, após `H103` (1º) e após `H205` (2º), escrito **`BEBEDOR`**. | `grid(1.100, -0.210)` | `[-38.574830, -3.767314]` | `PAR-1-BEBEDOURO-H`<br>`PAR-2-BEBEDOURO-H` | **Rótulos:** `Bebedouro H (1º)` / `Bebedouro H (2º)` |
| **Bebedouro Bloco E** | **Pág. 4 (Térreo):** Cabeceira leste do Bloco E (entre `E01` e `E05`), junto ao corredor direito, escrito **`BEBEDOR`**. | `grid(0.710, 0.640)` | `[-38.575056, -3.766851]` | `PAR-T-BEBEDOURO-E` | **Rótulo:** `Bebedouro (Bloco E)`<br>**Nome:** `Bebedouro (Bloco E - Térreo)` |

---

## 3. Catálogo Completo de Coordenadas por Andar

### 3.1. Térreo (`andar = 0`) — Camadas `02`, `03` e `04`

#### Corredor de Entrada / Recepção (`t ≈ 0.00..0.15`)
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-T-ENTRADA` | `Entrada Principal (Catracas)` | `Entrada Principal (Catracas)` | `acesso` | `(0.000, -0.051)` | `[-38.574503, -3.766506]` |
| `PAR-T-BANHEIRO-FAMILIA` | `Banheiro Família` | `Banheiro Família` | `banheiro` | `(0.100, -0.149)` | `[-38.574497, -3.766598]` |
| `PAR-T-BANHEIROS-ENTRADA` | `Banheiros (Entrada)` | `Banheiros (Corredor de Entrada — Masc / Fem)` | `banheiro` | `(0.129, -0.150)` | `[-38.574507, -3.766619]` |
| `PAR-T-LAB-GESTAO` | `LPG — Lab. de Práticas de Gestão` | `LPG — Laboratório de Práticas de Gestão` | `laboratorio` | `(0.141, 0.080)` | `[-38.574610, -3.766576]` |
| `PAR-T-ASSISTENCIA` | `NPJ — Escritório de Assistência Jurídica` | `NPJ — Escritório de Assistência Jurídica` | `servico` | `(0.150, 0.461)` | `[-38.574777, -3.766498]` |
| `PAR-T-RECEPCAO` | `Recepção / Portaria` | `Recepção / Portaria` | `servico` | `(0.100, 0.650)` | `[-38.574841, -3.766421]` |
| `PAR-T-COORDENACAO` | `Coordenação` | `Coordenação de Cursos` | `servico` | `(0.151, 0.820)` | `[-38.574932, -3.766419]` |

#### Ala Esquerda (`s ≈ -0.150..0.080`)
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-T-LTD` | `LTD — Lab. de Transformação Digital` | `LTD — Laboratório de Transformação Digital` | `laboratorio` | `(0.201, -0.149)` | `[-38.574533, -3.766669]` |
| `PAR-T-ELEVADOR-SECRETARIA` | `Elevador (Secretaria)` | `Elevador (Secretaria / Ala Esquerda)` | `elevador` | `(0.265, -0.089)` | `[-38.574582, -3.766701]` |
| `PAR-T-SECRETARIA` | `Entrada Secretaria do Aluno` | `Entrada Secretaria do Aluno (Térreo)` | `servico` | `(0.290, -0.150)` | `[-38.574565, -3.766732]` |
| `PAR-T-SEP` | `SEP` | `SEP (Térreo)` | `servico` | `(0.290, 0.080)` | `[-38.574664, -3.766681]` |
| `PAR-T-ESCADA-SECRETARIA` | `Escada Secretaria (Térreo)` | `Escada de Acesso à Secretaria do Aluno (Térreo)` | `escada` | `(0.301, -0.140)` | `[-38.574573, -3.766737]` |
| `PAR-T-NAE` | `NAE — Núcleo de Apoio Estudantil` | `NAE — Núcleo de Apoio Estudantil (Térreo)` | `servico` | `(0.350, -0.150)` | `[-38.574586, -3.766774]` |
| `PAR-T-CANTINA` | `Cantina` | `Cantina / Área de Convivência` | `convivencia` | `(0.420, -0.149)` | `[-38.574612, -3.766823]` |

#### Bloco D (`t ≈ 0.33..0.40`, `s ≈ 0.28..0.62`)
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-T-DHL` | `DHL` | `DHL (Bloco D - Térreo)` | `servico` | `(0.365, 0.280)` | `[-38.574801, -3.766678]` |
| `PAR-T-D04` | `D04 — Ateliê Projeto e Expressão` | `Sala D04 — Ateliê de Projeto e Expressão` | `laboratorio` | `(0.330, 0.400)` | `[-38.574816, -3.766638]` |
| `PAR-T-D03` | `D03 — Lab. Conforto Ambiental` | `Sala D03 — Laboratório de Conforto Ambiental / Física` | `laboratorio` | `(0.400, 0.400)` | `[-38.574841, -3.766687]` |
| `PAR-T-D02` | `D02 — Lab. Química Geral` | `Sala D02 — Laboratório de Química Geral` | `laboratorio` | `(0.329, 0.620)` | `[-38.574910, -3.766589]` |
| `PAR-T-D01` | `D01 — Lab. Física Mecânica` | `Sala D01 — Laboratório de Física Mecânica` | `laboratorio` | `(0.400, 0.621)` | `[-38.574936, -3.766638]` |

#### Pátio Central e Torre Central (`andar = 0`)
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-T-PATIO` | `Pátio Central (Área de Convivência)` | `Pátio Central (Área de Convivência)` | `convivencia` | `(0.550, 0.449)` | `[-38.574916, -3.766781]` |
| `PAR-T-BANHEIRO-PATIO` | `Banheiros (Pátio)` | `Banheiros (Pátio Central — WC Masc / WC Fem)` | `banheiro` | `(0.685, 0.050)` | `[-38.574793, -3.766965]` |
| `PAR-T-ESCADA-F` | `Escada Central (Térreo)` | `Escada Principal Central (Acesso 1º e 2º Andar)` | `escada` | `(0.710, 0.050)` | `[-38.574802, -3.766982]` |
| `PAR-T-ELEVADOR-CENTRAL` | `Elevador Central` | `Elevador Central (Acesso 1º e 2º Andar)` | `elevador` | `(0.711, 0.080)` | `[-38.574815, -3.766976]` |

#### Ala Direita / Bloco C (`s ≈ 0.910..0.920`)
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-T-REFEITORIO` | `Refeitório dos Professores` | `Refeitório dos Professores (Acesso Restrito)` | `servico` | `(0.251, 0.920)` | `[-38.575011, -3.766467]` |
| `PAR-T-C02` | `C02 — Lab. Informática (Software)` | `Sala C02 — Laboratório de Informática (Software)` | `laboratorio` | `(0.364, 0.920)` | `[-38.575052, -3.766547]` |
| `PAR-T-C01` | `C01 — Lab. Informática (Hardware/Redes)` | `Sala C01 — Laboratório de Informática (Hardware/Redes)` | `laboratorio` | `(0.480, 0.919)` | `[-38.575093, -3.766628]` |
| `PAR-T-BIBLIOTECA` | `Biblioteca` | `Biblioteca Central` | `biblioteca` | `(0.540, 0.920)` | `[-38.575115, -3.766670]` |
| `PAR-T-NTI` | `NTI — Núcleo de Tecnologia da Informação` | `NTI — Núcleo de Tecnologia da Informação` | `servico` | `(0.591, 0.910)` | `[-38.575129, -3.766708]` |

#### Bloco E — Térreo (`t = 0.755` Norte / `t = 0.665` Sul)
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-T-E04` | `E04 — Sala de Aula` | `Sala E04 — Sala de Aula (Térreo Bloco E)` | `sala` | `(0.755, 0.180)` | `[-38.574874, -3.766985]` |
| `PAR-T-LAB-SAUDE` | `Lab. Saúde` | `Laboratório de Saúde (Bloco E)` | `laboratorio` | `(0.755, 0.263)` | `[-38.574910, -3.766967]` |
| `PAR-T-E03` | `E03 — Lab. Semiologia` | `Sala E03 — Laboratório de Semiologia e Semiotécnica` | `laboratorio` | `(0.756, 0.347)` | `[-38.574946, -3.766949]` |
| `PAR-T-E02-I` | `1E02 — Laboratório de Observação` | `Sala 1E02 — Laboratório de Observação` | `laboratorio` | `(0.755, 0.433)` | `[-38.574983, -3.766929]` |
| `PAR-T-E02-II` | `2E02 — Lab. Avaliação Psicologia` | `Sala 2E02 — Lab. Avaliação e Medidas em Psicologia` | `laboratorio` | `(0.754, 0.516)` | `[-38.575018, -3.766910]` |
| `PAR-T-E01` | `E01 — Lab. Cinesioterapia` | `Sala E01 — Laboratório de Cinesioterapia e Mecanoterapia` | `laboratorio` | `(0.756, 0.600)` | `[-38.575055, -3.766893]` |
| `PAR-T-E09` | `E09 — Lab. Eletrotermofototerapia` | `Sala E09 — Laboratório de Eletrotermofototerapia` | `laboratorio` | `(0.665, 0.180)` | `[-38.574842, -3.766922]` |
| `PAR-T-E08` | `E08 — Lab. Reabilitação` | `Sala E08 — Laboratório de Reabilitação Funcional` | `laboratorio` | `(0.665, 0.264)` | `[-38.574878, -3.766903]` |
| `PAR-T-E07` | `E07 — Lab. Enfermagem` | `Sala E07 — Laboratório de Enfermagem` | `laboratorio` | `(0.665, 0.348)` | `[-38.574914, -3.766885]` |
| `PAR-T-VESTIARIO` | `Vestiário` | `Vestiário (Bloco E)` | `servico` | `(0.665, 0.432)` | `[-38.574950, -3.766866]` |
| `PAR-T-E06` | `E06 — Lab. Morfofuncional` | `Sala E06 — Laboratório Morfofuncional` | `laboratorio` | `(0.664, 0.515)` | `[-38.574985, -3.766847]` |
| `PAR-T-E05` | `E05 — Lab. Microscopia` | `Sala E05 — Laboratório de Microscopia e Microbiologia` | `laboratorio` | `(0.664, 0.599)` | `[-38.575022, -3.766828]` |
| `PAR-T-BEBEDOURO-E` | `Bebedouro (Bloco E)` | `Bebedouro (Bloco E - Térreo)` | `servico` | `(0.710, 0.640)` | `[-38.575056, -3.766851]` |

#### Bloco F — Térreo (`s = 0.910` / `0.820`)
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-T-BANHEIROS-F` | `Banheiros / PCD (Bloco F)` | `Banheiros Masc / Fem / PCD (Bloco F)` | `banheiro` | `(0.710, 0.910)` | `[-38.575172, -3.766792]` |
| `PAR-T-F01` | `F01 — Sala de Aula` | `Sala F01 — Sala de Aula (Térreo Bloco F)` | `sala` | `(0.790, 0.911)` | `[-38.575201, -3.766848]` |
| `PAR-T-F02` | `F02 — Sala de Aula` | `Sala F02 — Sala de Aula (Térreo Bloco F)` | `sala` | `(0.870, 0.909)` | `[-38.575229, -3.766904]` |
| `PAR-T-F03` | `F03 — Sala de Aula` | `Sala F03 — Sala de Aula (Térreo Bloco F)` | `sala` | `(0.949, 0.910)` | `[-38.575258, -3.766960]` |
| `PAR-T-F04` | `F04 — Sala de Aula` | `Sala F04 — Sala de Aula (Térreo Bloco F)` | `sala` | `(1.065, 0.820)` | `[-38.575261, -3.767061]` |

---

### 3.2. 1º Andar (`andar = 1`) — Camadas `05` e `06`

#### Ala Isolada — Secretaria do Aluno / Polo EAD
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-1-SEC-ACESSO-RESTRITO` | `Acesso Restrito (Secretaria)` | `Acesso Restrito (Secretaria - 1º Andar)` | `servico` | `(0.195, -0.140)` | `[-38.574535, -3.766663]` |
| `PAR-1-CPA` | `CPA — Comissão Própria de Avaliação` | `CPA — Comissão Própria de Avaliação (Secretaria 1º Andar)` | `servico` | `(0.220, -0.184)` | `[-38.574525, -3.766690]` |
| `PAR-1-AREA-DESCANSO` | `Área de Descanso (Secretaria)` | `Área de Descanso / Atendimento Secretaria (1º Andar)` | `convivencia` | `(0.231, -0.100)` | `[-38.574565, -3.766679]` |
| `PAR-1-MERCADO` | `Mercado (Autoatendimento)` | `Mercado Autoatendimento (Secretaria 1º Andar)` | `convivencia` | `(0.245, -0.184)` | `[-38.574534, -3.766708]` |
| `PAR-1-ELEVADOR-SEC` | `Elevador Secretaria (1º Andar)` | `Chegada Elevador Secretaria (1º Andar)` | `elevador` | `(0.265, -0.089)` | `[-38.574582, -3.766701]` |
| `PAR-1-WC-MASC-SEC` | `WC Masculino (Secretaria)` | `Banheiro Masculino (Secretaria 1º Andar)` | `banheiro` | `(0.285, -0.185)` | `[-38.574548, -3.766736]` |
| `PAR-1-ESCADA-SEC` | `Escada Secretaria (1º Andar)` | `Chegada Escada Secretaria (1º Andar)` | `escada` | `(0.301, -0.140)` | `[-38.574573, -3.766737]` |
| `PAR-1-WC-FEM-SEC` | `WC Feminino (Secretaria)` | `Banheiro Feminino (Secretaria 1º Andar)` | `banheiro` | `(0.315, -0.185)` | `[-38.574559, -3.766757]` |
| `PAR-1-SPTI` | `SPTI — Sala dos Professores TI` | `SPTI — Sala dos Professores / Suporte TI (1º Andar)` | `servico` | `(0.335, -0.141)` | `[-38.574585, -3.766761]` |
| `PAR-1-PE` | `PE — Polo EAD` | `PE — Polo EAD (Secretaria 1º Andar)` | `servico` | `(0.348, -0.184)` | `[-38.574571, -3.766780]` |
| `PAR-1-COORD-EAD` | `Coordenação EAD` | `Coordenação EAD (1º Andar)` | `servico` | `(0.365, -0.140)` | `[-38.574596, -3.766782]` |

#### Bloco H e Torre Central — 1º Andar
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-1-1H101` | `1H101 — Análise Sensorial` | `Sala 1H101 — Laboratório de Análise Sensorial` | `laboratorio` | `(0.710, -0.211)` | `[-38.574690, -3.767040]` |
| `PAR-1-2H101` | `2H101 — Práticas Dietéticas` | `Sala 2H101 — Laboratório de Práticas Dietéticas` | `laboratorio` | `(0.770, -0.210)` | `[-38.574711, -3.767082]` |
| `PAR-1-H102` | `H102 — Tecnologia dos Alimentos` | `Sala H102 — Laboratório de Tecnologia dos Alimentos` | `laboratorio` | `(0.850, -0.209)` | `[-38.574741, -3.767138]` |
| `PAR-1-H103` | `H103 — Avaliação Nutricional` | `Sala H103 — Laboratório de Avaliação Nutricional` | `laboratorio` | `(0.930, -0.209)` | `[-38.574770, -3.767194]` |
| `PAR-1-BEBEDOURO-H` | `Bebedouro H (1º)` | `Bebedouro (Bloco H - 1º Andar)` | `servico` | `(1.100, -0.210)` | `[-38.574830, -3.767314]` |
| `PAR-1-WC-FEM-H` | `WC Fem H (1º)` | `Banheiro Feminino (Bloco H - 1º Andar)` | `banheiro` | `(0.980, -0.070)` | `[-38.574848, -3.767199]` |
| `PAR-1-WC-PCD-FEM-H` | `WC PCD Fem H (1º)` | `Banheiro PCD Feminino (Bloco H - 1º Andar)` | `banheiro` | `(1.020, -0.071)` | `[-38.574862, -3.767227]` |
| `PAR-1-ELEVADOR-H` | `Elevador H (1º)` | `Elevador Bloco H (1º Andar)` | `elevador` | `(1.061, -0.069)` | `[-38.574877, -3.767255]` |
| `PAR-1-WC-PCD-MASC-H` | `WC PCD Masc H (1º)` | `Banheiro PCD Masculino (Bloco H - 1º Andar)` | `banheiro` | `(1.100, -0.070)` | `[-38.574891, -3.767283]` |
| `PAR-1-WC-MASC-H` | `WC Masc H (1º)` | `Banheiro Masculino (Bloco H - 1º Andar)` | `banheiro` | `(1.140, -0.070)` | `[-38.574905, -3.767311]` |
| `PAR-1-WC-MASC-TORRE` | `WC Masc / Bebedouro (1º)` | `Banheiro Masculino e Bebedouro (Torre 1º Andar)` | `banheiro` | `(0.676, 0.050)` | `[-38.574790, -3.766958]` |
| `PAR-1-ESCADA-CENTRAL` | `Escada Central (1º Andar)` | `Escada Central (1º Andar)` | `escada` | `(0.710, 0.050)` | `[-38.574802, -3.766982]` |
| `PAR-1-ELEVADOR-CENTRAL` | `Elevador Central (1º Andar)` | `Elevador Central (1º Andar)` | `elevador` | `(0.711, 0.080)` | `[-38.574815, -3.766976]` |
| `PAR-1-WC-FEM-TORRE` | `WC Feminino (1º)` | `Banheiro Feminino (Torre 1º Andar)` | `banheiro` | `(0.745, 0.050)` | `[-38.574815, -3.767007]` |

#### Blocos E e F — 1º Andar
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-1-E101` | `E101 — Sala de Aula` | `Sala E101 — Sala de Aula (1º Andar Bloco E)` | `sala` | `(0.755, 0.640)` | `[-38.575072, -3.766883]` |
| `PAR-1-E102` | `E102 — Sala de Aula` | `Sala E102 — Sala de Aula (1º Andar Bloco E)` | `sala` | `(0.756, 0.291)` | `[-38.574922, -3.766961]` |
| `PAR-1-E103` | `E103 — Sala de Aula` | `Sala E103 — Sala de Aula (1º Andar Bloco E)` | `sala` | `(0.665, 0.499)` | `[-38.574979, -3.766851]` |
| `PAR-1-E104` | `E104 — Sala de Aula` | `Sala E104 — Sala de Aula (1º Andar Bloco E)` | `sala` | `(0.665, 0.220)` | `[-38.574859, -3.766913]` |
| `PAR-1-F101` | `F101 — Lab. Redes de Computadores` | `Sala F101 — Laboratório de Redes de Computadores` | `laboratorio` | `(0.750, 0.911)` | `[-38.575187, -3.766820]` |
| `PAR-1-F102` | `F102 — Sala de Aula` | `Sala F102 — Sala de Aula (1º Andar Bloco F)` | `sala` | `(0.810, 0.910)` | `[-38.575208, -3.766862]` |
| `PAR-1-F103` | `F103 — Sala de Aula` | `Sala F103 — Sala de Aula (1º Andar Bloco F)` | `sala` | `(0.870, 0.909)` | `[-38.575229, -3.766904]` |
| `PAR-1-F104` | `F104 — Sala de Aula` | `Sala F104 — Sala de Aula (1º Andar Bloco F)` | `sala` | `(0.930, 0.910)` | `[-38.575251, -3.766946]` |
| `PAR-1-F105` | `F105 — Sala de Aula` | `Sala F105 — Sala de Aula (1º Andar Bloco F)` | `sala` | `(0.990, 0.911)` | `[-38.575273, -3.766988]` |
| `PAR-1-F106` | `F106 — Sala de Aula` | `Sala F106 — Sala de Aula (1º Andar Bloco F)` | `sala` | `(1.065, 0.820)` | `[-38.575261, -3.767061]` |

---

### 3.3. 2º Andar (`andar = 2`) — Camadas `07` e `08`

#### Bloco H e Torre Central — 2º Andar
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-2-H201` | `H201 — Sala de Aula` | `Sala H201 — Sala de Aula (2º Andar Bloco H)` | `sala` | `(0.710, -0.211)` | `[-38.574690, -3.767040]` |
| `PAR-2-H202` | `H202 — Sala de Aula` | `Sala H202 — Sala de Aula (2º Andar Bloco H)` | `sala` | `(0.780, -0.210)` | `[-38.574715, -3.767089]` |
| `PAR-2-H203` | `H203 — Sala de Aula` | `Sala H203 — Sala de Aula (2º Andar Bloco H)` | `sala` | `(0.850, -0.209)` | `[-38.574741, -3.767138]` |
| `PAR-2-H204` | `H204 — Sala de Aula` | `Sala H204 — Sala de Aula (2º Andar Bloco H)` | `sala` | `(0.920, -0.210)` | `[-38.574766, -3.767187]` |
| `PAR-2-H205` | `H205 — Sala de Aula` | `Sala H205 — Sala de Aula (2º Andar Bloco H)` | `sala` | `(0.989, -0.210)` | `[-38.574791, -3.767236]` |
| `PAR-2-BEBEDOURO-H` | `Bebedouro H (2º)` | `Bebedouro (Bloco H - 2º Andar)` | `servico` | `(1.100, -0.210)` | `[-38.574830, -3.767314]` |
| `PAR-2-WC-FEM-H` | `WC Fem H (2º)` | `Banheiro Feminino (Bloco H - 2º Andar)` | `banheiro` | `(0.980, -0.070)` | `[-38.574848, -3.767199]` |
| `PAR-2-WC-PCD-FEM-H` | `WC PCD Fem H (2º)` | `Banheiro PCD Feminino (Bloco H - 2º Andar)` | `banheiro` | `(1.020, -0.071)` | `[-38.574862, -3.767227]` |
| `PAR-2-ELEVADOR-H` | `Elevador H (2º)` | `Elevador Bloco H (2º Andar)` | `elevador` | `(1.061, -0.069)` | `[-38.574877, -3.767255]` |
| `PAR-2-WC-PCD-MASC-H` | `WC PCD Masc H (2º)` | `Banheiro PCD Masculino (Bloco H - 2º Andar)` | `banheiro` | `(1.100, -0.070)` | `[-38.574891, -3.767283]` |
| `PAR-2-WC-MASC-H` | `WC Masc H (2º)` | `Banheiro Masculino (Bloco H - 2º Andar)` | `banheiro` | `(1.140, -0.070)` | `[-38.574905, -3.767311]` |
| `PAR-2-WC-MASC-TORRE` | `WC Masc / Bebedouro (2º)` | `Banheiro Masculino e Bebedouro (Torre 2º Andar)` | `banheiro` | `(0.676, 0.050)` | `[-38.574790, -3.766958]` |
| `PAR-2-ESCADA-CENTRAL` | `Escada Central (2º Andar)` | `Escada Central (2º Andar)` | `escada` | `(0.710, 0.050)` | `[-38.574802, -3.766982]` |
| `PAR-2-ELEVADOR-CENTRAL` | `Elevador Central (2º Andar)` | `Elevador Central (2º Andar)` | `elevador` | `(0.711, 0.080)` | `[-38.574815, -3.766976]` |
| `PAR-2-WC-FEM-TORRE` | `WC Feminino (2º)` | `Banheiro Feminino (Torre 2º Andar)` | `banheiro` | `(0.745, 0.050)` | `[-38.574815, -3.767007]` |

#### Blocos E e F — 2º Andar
| ID | `rotulo` | `nome` | `tipo` | `grid(t, s)` | `[lon, lat]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PAR-2-E201` | `E201 — Ateliê de Projetos` | `Sala E201 — Ateliê de Projetos (2º Andar Bloco E)` | `laboratorio` | `(0.755, 0.640)` | `[-38.575072, -3.766883]` |
| `PAR-2-E202` | `E202 — Sala de Aula` | `Sala E202 — Sala de Aula (2º Andar Bloco E)` | `sala` | `(0.755, 0.519)` | `[-38.575020, -3.766910]` |
| `PAR-2-E203` | `E203 — Sala de Aula` | `Sala E203 — Sala de Aula (2º Andar Bloco E)` | `sala` | `(0.755, 0.401)` | `[-38.574969, -3.766936]` |
| `PAR-2-E204` | `E204 — Sala de Aula` | `Sala E204 — Sala de Aula (2º Andar Bloco E)` | `sala` | `(0.755, 0.280)` | `[-38.574917, -3.766963]` |
| `PAR-2-E205` | `E205 — Sala de Aula` | `Sala E205 — Sala de Aula (2º Andar Bloco E)` | `sala` | `(0.665, 0.559)` | `[-38.575005, -3.766838]` |
| `PAR-2-E206` | `E206 — Sala de Aula` | `Sala E206 — Sala de Aula (2º Andar Bloco E)` | `sala` | `(0.665, 0.424)` | `[-38.574947, -3.766868]` |
| `PAR-2-E207-II` | `2E207 — Sala de Aula` | `Sala 2E207 — Sala de Aula (2º Andar Bloco E)` | `sala` | `(0.665, 0.280)` | `[-38.574885, -3.766900]` |
| `PAR-2-E207-I` | `1E207 — Sala de Aula` | `Sala 1E207 — Sala de Aula (2º Andar Bloco E)` | `sala` | `(0.665, 0.171)` | `[-38.574838, -3.766924]` |
| `PAR-2-F201` | `F201 — Sala de Aula` | `Sala F201 — Sala de Aula (2º Andar Bloco F)` | `sala` | `(0.750, 0.911)` | `[-38.575187, -3.766820]` |
| `PAR-2-F202` | `F202 — Sala de Aula` | `Sala F202 — Sala de Aula (2º Andar Bloco F)` | `sala` | `(0.810, 0.910)` | `[-38.575208, -3.766862]` |
| `PAR-2-F203` | `F203 — Sala de Aula` | `Sala F203 — Sala de Aula (2º Andar Bloco F)` | `sala` | `(0.870, 0.909)` | `[-38.575229, -3.766904]` |
| `PAR-2-F204` | `F204 — Sala de Aula` | `Sala F204 — Sala de Aula (2º Andar Bloco F)` | `sala` | `(0.930, 0.910)` | `[-38.575251, -3.766946]` |
| `PAR-2-F205` | `F205 — Sala de Aula` | `Sala F205 — Sala de Aula (2º Andar Bloco F)` | `sala` | `(0.990, 0.911)` | `[-38.575273, -3.766988]` |
| `PAR-2-F206` | `F206 — Sala de Aula` | `Sala F206 — Sala de Aula (2º Andar Bloco F)` | `sala` | `(1.065, 0.820)` | `[-38.575261, -3.767061]` |

---

## 4. Transições Verticais entre Pavimentos

| Eixo Vertical | Pavimentos Atendidos | Coordenada `grid(t, s)` | `[lon, lat]` | Acessível PCD |
| :--- | :--- | :--- | :--- | :--- |
| **Escada Secretaria** (`PAR-T-ESCADA-SECRETARIA` $\leftrightarrow$ `PAR-1-ESCADA-SEC`) | Térreo (`0`) $\leftrightarrow$ 1º Andar (`1` — Ala Secretaria) | `(0.301, -0.140)` | `[-38.574573, -3.766737]` | `false` |
| **Elevador Secretaria** (`PAR-T-ELEVADOR-SECRETARIA` $\leftrightarrow$ `PAR-1-ELEVADOR-SEC`) | Térreo (`0`) $\leftrightarrow$ 1º Andar (`1` — Ala Secretaria) | `(0.265, -0.089)` | `[-38.574582, -3.766701]` | `true` |
| **Escada Central** (`PAR-T-ESCADA-F` $\leftrightarrow$ `PAR-1-ESCADA-CENTRAL` $\leftrightarrow$ `PAR-2-ESCADA-CENTRAL`) | Térreo (`0`) $\leftrightarrow$ 1º Andar (`1`) $\leftrightarrow$ 2º Andar (`2`) | `(0.710, 0.050)` | `[-38.574802, -3.766982]` | `false` |
| **Elevador Central** (`PAR-T-ELEVADOR-CENTRAL` $\leftrightarrow$ `PAR-1-ELEVADOR-CENTRAL` $\leftrightarrow$ `PAR-2-ELEVADOR-CENTRAL`) | Térreo (`0`) $\leftrightarrow$ 1º Andar (`1`) $\leftrightarrow$ 2º Andar (`2`) | `(0.711, 0.080)` | `[-38.574815, -3.766976]` | `true` |
| **Elevador Bloco H** (`PAR-1-ELEVADOR-H` $\leftrightarrow$ `PAR-2-ELEVADOR-H`) | 1º Andar (`1`) $\leftrightarrow$ 2º Andar (`2`) *(exclusivo Bloco H)* | `(1.061, -0.069)` | `[-38.574877, -3.767255]` | `true` |

---

## 5. Checklist de Ajustes Técnicos para o `gerar_camadas.js` (v3)

1. **Adicionar os 3 nós complementares do PDF:**
   - `PAR-T-NAE` em `grid(0.350, -0.150)` (`[-38.574586, -3.766774]`)
   - `PAR-T-BEBEDOURO-E` em `grid(0.710, 0.640)` (`[-38.575056, -3.766851]`)
   - `PAR-1-BEBEDOURO-H` em `grid(1.100, -0.210)` (`[-38.574830, -3.767314]`)
2. **Corrigir topologia da Ala Secretaria (`1º Andar`):**
   - Ajustar `PAR-1-RAMAL-SEC-ELEV` para ter `target: "PAR-1-ELEVADOR-SEC"` / `"PAR-T-ELEVADOR-SECRETARIA"` (substituindo o `PAR-1-CPA` incorreto).
   - Conectar `PAR-1-SEC-ACESSO-RESTRITO` e `PAR-1-SPTI` aos nós da espinha `PAR-1-CORR-SECRETARIA`.
3. **Conectar o `Elevador H` (`1 ↔ 2`):**
   - Criar aresta vertical bidirecional `PAR-1-ELEVADOR-H ↔ PAR-2-ELEVADOR-H` (`acessivel_pcd: true`, `transicao_andar: true`).
4. **Segmentar nós de junção nos corredores e corrigir `09_rotulos_blocos.geojson`:**
   - Vincular cada ramal (`source`) ao nó de junção real no corredor (evitando saltos diretos para as pontas do corredor no grafo JSON).
   - Desinverter os rótulos `Bloco A (Entrada)` e `Bloco A (Secretaria)` em `09_rotulos_blocos.geojson`.
