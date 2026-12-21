# Especificação Consolidada — Campus Estácio Parangaba (Base v3)

> **Data de Consolidação:** 12/11/2026  
> **Status:** Spec de Referência Homologada para Próxima Iteração (**v3**) — *Aguardando planta reformulada (Isabelle) e sincronização GeoJSON (Yuri) antes de alterar código/banco em `Projeto-Tour-Virtual-pelo-Campus`.*  
> **Fontes Consolidadas:**  
> - Respostas de campo (9/9) da validação dos 3 esboços — Isabelle (LTD Estácio Parangaba)  
> - [Esboços de Campo (`docs/camadas-geolibre (1)/esboços/`)](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/camadas-geolibre%20(1)/esbo%C3%A7os/)  
> - [Lista Oficial de Salas e Laboratórios (`docs/lista_de_salas.pdf`)](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/lista_de_salas.pdf) (26 ambientes nomeados)  
> - [Prévia Visual Interativa (`previa_mapa_definitivo_parangaba.html`)](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/alinhamento/previa_mapa_definitivo_parangaba.html)  
> - [Relatório Camadas GeoLibre v2 (`RELATORIO_ATUALIZACAO_CAMADAS_GEOLIBRE_V2.md`)](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/RELATORIO_ATUALIZACAO_CAMADAS_GEOLIBRE_V2.md)

---

## 1. Contexto Geral e Linha do Tempo de Modelagem

| Fase / Marco | Data | Situação | Síntese |
|---|---|---|---|
| **Baseline v2 (`PR #12` → `PR #13`)** | 09–10/11/2026 | **Concluído / CI Verde** | Pipeline PostGIS/GeoJSON v2 (`15 estruturas`, `75 corredores`, `69 nós`), Dijkstra multi-andar PCD, HTTP semântico `404`, suíte de contratos e Esteira Dupla de CI na [PR #13](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus/pull/13) (`feat/ci-duplo-governanca-e-http-semantico`), aguardando merge na `main`. |
| **Levantamento em Campo (3 Esboços)** | 10/11/2026 | **Validado (9/9)** | Recebimento dos 3 croquis desenhados à mão (Térreo, 1º Andar, 2º Andar) e consolidação de 9 respostas detalhadas via questionário de campo. |
| **Catálogo Oficial de Labs/Setores** | 11/11/2026 | **Recebido (26 itens)** | Recebimento de `docs/lista_de_salas.pdf` com a nomenclatura oficial de laboratórios e núcleos do Campus Parangaba. |
| **Congelamento Estratégico para v3** | 12/11/2026 | **Ativo** | Decisão de **não alterar código/banco v2** antes do retorno da planta reformulada pela Isabelle (especialmente Térreo e Secretaria do 1º Andar) e atualização das camadas GeoJSON pelo Yuri. |
| **Próximos Ciclos** | Em sequência | **Planejado** | 1) Merge da PR #13 → `main`; 2) Recebimento planta reformulada + GeoJSON v3; 3) Integração `feature/front-end` (Vite/OpenLayers + offline/Service Worker); 4) Expansão para o **Polo Via Corpvs**. |

---

## 2. Regras de Negócio e Nomenclatura Homologadas (v3)

1. **Regra da Numeração Pura (Regra Principal):**
   - Todo ambiente numerado que **não consta** em `lista_de_salas.pdf` (e que não seja uma facilidade institucional já nomeada, como `Cantina`, `Biblioteca`, `LTD`, `Auditório`, `Secretaria do Aluno`, `Coordenação`, `Banheiros`, `Bebedouros`, `NTI`, `NAE`) **deve manter exclusivamente sua numeração** (`tipo: 'sala'`), sem suposições de laboratório ou função.
   - *Exemplo aplicado:* `E04`, `E09`, `H103`, `E101–E104`, `F104–F106`, `H201–H205`, `E201–E207`, `F201–F206` permanecem estritamente por código até eventual retorno oficial de nome.
2. **Descontinuação de Nomes Legados/Supostos da v2:**
   - Nomes criados na base inicial `gerar_camadas.js` que não existem em `lista_de_salas.pdf` devem ser revertidos para numeração pura ou corrigidos na v3:
     - `Lab. Redes H102` → passa a **`H102 — Laboratório de Anatomia Sintética`** (conforme PDF).
     - `Lab. Saúde E104` → reverter para **`E104`** (numeração pura).
     - `Lab. Info 01 F104` → reverter para **`F104`** (numeração pura).
     - `Lab. Hardware H202` → reverter para **`H202`** (numeração pura).
     - `Lab. Anatomia E204` → reverter para **`E204`** (numeração pura).
     - `Lab. Info 02 F204` → reverter para **`F204`** (numeração pura).
3. **Subdivisões e Portas Duplas Confirmadas:**
   - **`E02 (I / II)` → `1E02` e `2E02`:** Confirmado em campo (item 3B) tratar-se de uma única sala grande com duas portas/divisões voltadas ao corredor do Bloco E; o PDF oficializa os dois espaços como **`1E02` (Laboratório de Observação)** e **`2E02` (Laboratório de Avaliação e Medidas em Psicologia)**.
   - **`E07*` → `E07`:** Confirmado em campo (item 3A) ser 1 entrada única para duas sub-salas lado a lado de área técnica laboratorial; o PDF oficializa como **`E07` — Área Técnica Laboratorial**.
   - **`H101` → `1H101` e `2H101`:** O PDF registra dois ambientes sob o prefixo `H101` (**`1H101` — Análise Sensorial** e **`2H101` — Práticas Dietéticas**), cuja posição exata em relação à sala sem identificação `(X)` no 1º Andar será confirmada na planta reformulada.
4. **Topologia por Pavimento:**
   - **Bloco C:** existe **apenas no Térreo** (`C01`, `C02`, `Coordenação` na ponta sul e `Área Restrita / Apoio Estácio` ao lado de `C02`).
   - **Bloco F (1º e 2º Andar):** **não possui banheiros** no 1º nem no 2º Andar (sequência direta `F101–F106` e `F201–F206`).
   - **2º Andar (Global):** **zero laboratórios** cadastrados em `lista_de_salas.pdf` (apenas salas numeradas em `H`, `E` e `F`).

---

## 3. Matriz de Conectividade Vertical e Regras PCD

Consolidada a partir das respostas `1A`, `2B` e `5` da validação em campo:

| Conector Vertical | Pavimentos Atendidos | Acesso PCD | Observações Topológicas e Regras no `dijkstra.js` / `ingest.js` |
|---|---|---|---|
| **Elevador LTD** | **Térreo (`0`) ↔ 1º Andar (`1`)** | **Sim** (`acessivel_pcd: true`) | Localizado ao lado do LTD no Térreo; dá acesso exclusivo à **ala limitada/isolada do 1º Andar** (Secretaria do Aluno). **Não** conecta ao restante do 1º Andar (Blocos H/E/F) nem ao 2º Andar. |
| **Escadas LTD** | **Térreo (`0`) ↔ 1º Andar (`1`)** | **Não** (`acessivel_pcd: false`) | Mesma ala isolada da Secretaria do Aluno no 1º Andar. Isolada da malha geral do 1º Andar. |
| **Rampa da Cantina (Bloco H)** | **Térreo (`0`) → 1º Andar (`1`) Bloco H** | **Sim** (`acessivel_pcd: true`) | Liga o Térreo (região Cantina / corredor Bloco E / WC Masc) **somente ao 1º Andar (Bloco H)**. **Não** sobe ao 2º Andar. Na descida, desemboca junto às mesas da cantina e corredor do Bloco E. |
| **Elevador Norte (Bloco H)** | **1º Andar (`1`) ↔ 2º Andar (`2`)** | **Sim** (`acessivel_pcd: true`) | **Não atende o Térreo.** Rota PCD do Térreo ao 2º Andar via Bloco H exige obrigatoriamente: `Térreo → Rampa da Cantina → 1º Andar (Bloco H) → Elevador Norte (1º↔2º) → 2º Andar`. |
| **Rampa NTI (Bloco F)** | **Térreo (`0`) ↔ 1º Andar (`1`) ↔ 2º Andar (`2`)** | **Sim** (`acessivel_pcd: true`) | Única rampa contínua ligando os 3 pavimentos pelo lado Leste (acesso ao lado do NTI no Térreo até Blocos F no 1º e 2º Andar). |
| **Escadas Centrais** | **Térreo (`0`) ↔ 1º Andar (`1`) ↔ 2º Andar (`2`)** | **Não** (`acessivel_pcd: false`) | Liga os 3 pavimentos na região central (entre Bloco H, Cantina e Bloco E). Bloqueada quando `pcdMode === true`. |

> **Impacto no Motor de Rotas (`dijkstra.js`):**  
> - Modelar a **Ala da Secretaria (1º Andar)** como subgrafo desconexo dos corredores principais `H/E/F` do 1º Andar (ligada ao Térreo exclusivamente por `Elevador LTD` e `Escadas LTD`), garantindo que rotas Térreo ↔ Secretaria não atravessem paredes virtuais no 1º Andar.  
> - Corrigir conectores existentes para impedir salto direto `Térreo ↔ 2º` pelo Elevador do Bloco H (apenas `1 ↔ 2`) e limitar a Rampa da Cantina a `0 ↔ 1`.

---

## 4. Catálogo Oficial de 26 Ambientes (`lista_de_salas.pdf`)

Todos os 26 ambientes mapeados oficialmente no PDF recebido em `11/11/2026`:

| Código | Nome Oficial (`lista_de_salas.pdf`) | Pavimento | Bloco / Posição | Observação / Delta vs v2 |
|---|---|---|---|---|
| **`C01`** | LEPE / LPSS — Laboratório de Informática | Térreo (`0`) | Bloco C (Leste-Sul) | Antes era sala comum genérica `C01`. |
| **`C02`** | Saúde / Estética — Laboratório de Fisioterapia | Térreo (`0`) | Bloco C (Leste-Sul) | Antes era sala comum genérica `C02`. |
| **`D01`** | Laboratório de Informática | Térreo (`0`) | Bloco D (Face Leste) | Antes era `Sala D01`. |
| **`D02`** | Laboratório de Informática | Térreo (`0`) | Bloco D (Centro-Sul) | Antes era `Sala D02`. |
| **`D03`** | Laboratório de Informática | Térreo (`0`) | Bloco D (Norte) | Antes era `Sala D03`. |
| **`D04`** | Laboratório de Radiologia | Térreo (`0`) | Bloco D (Oeste) | Antes era `Sala D04`. |
| **`E01`** | Habilidades Fisioterapêuticas | Térreo (`0`) | Bloco E (Ala Norte) | Antes era `Sala E01`. |
| **`1E02`** | Laboratório de Observação | Térreo (`0`) | Bloco E (Ala Norte — Porta I) | Corresponde à divisão `E02 (I)` confirmada em campo (3B). |
| **`2E02`** | Laboratório de Avaliação e Medidas em Psicologia | Térreo (`0`) | Bloco E (Ala Norte — Porta II) | Corresponde à divisão `E02 (II)` confirmada em campo (3B). |
| **`E03`** | Microscopia | Térreo (`0`) | Bloco E (Ala Norte) | Antes era `Sala E03`. |
| **`E05`** | Clínica — Núcleo Integrado de Saúde | Térreo (`0`) | Bloco E (Ala Sul) | Antes era `Sala E05`. |
| **`E06`** | Técnicas de Enfermagem — Semiologia | Térreo (`0`) | Bloco E (Ala Sul) | Antes era `Sala E06`. |
| **`E07`** | Área Técnica Laboratorial | Térreo (`0`) | Bloco E (Ala Sul — `E07*`) | 1 entrada única para 2 sub-salas lado a lado (3A). |
| **`E08`** | Sala Multidisciplinar — Química, Saúde e Análises Clínicas | Térreo (`0`) | Bloco E (Ala Sul) | Antes era `Sala E08`. |
| **`F01`** | Laboratório de Informática | Térreo (`0`) | Bloco F (Leste) | Antes era `Sala F01`. |
| **`F02`** | Ginástica Artística — Sala de Lutas | Térreo (`0`) | Bloco F (Leste) | Antes era `Sala F02`. |
| **`F03`** | Tecnologia Farmacêutica | Térreo (`0`) | Bloco F (Leste) | Antes era `Sala F03`. |
| **`F04`** | Laboratório de Informática | Térreo (`0`) | Bloco F (Extremidade Norte) | Confirmado em 4B sem sala extra antes. |
| **`F101`** | Laboratório de Informática | 1º Andar (`1`) | Bloco F (Leste) | Antes era `Sala F101`. |
| **`F102`** | Laboratório de Informática | 1º Andar (`1`) | Bloco F (Leste) | Antes era `Sala F102`. |
| **`F103`** | Habilidades Fisioterapêuticas | 1º Andar (`1`) | Bloco F (Leste) | Antes era `Sala F103`. |
| **`1H101`** | Análise Sensorial | 1º Andar (`1`) | Bloco H (Oeste) | Subdivisão/ambiente vinculado a `H101` (a confirmar posição exata com `(X)`). |
| **`2H101`** | Práticas Dietéticas | 1º Andar (`1`) | Bloco H (Oeste) | Subdivisão/ambiente vinculado a `H101`. |
| **`H102`** | Laboratório de Anatomia Sintética | 1º Andar (`1`) | Bloco H (Oeste) | **Corrige** rótulo errado `Lab. Redes H102` da v2. |
| **`NAE`** | Núcleo de Apoio Estudantil | Pendente (0 ou 1) | A confirmar na planta reformulada | Provável vinculação à ala da Secretaria (1º) ou atendimento (Térreo). |
| **`NTI`** | Núcleo de Tecnologia da Informação | Térreo (`0`) | Leste (entre Biblioteca e Rampa Bloco F) | Confirmado nos esboços do Térreo. |

---

## 5. Inventário Completo por Pavimento (Visão Alvo v3)

### 5.1. Pavimento `0` — Térreo
- **Entrada Principal & Setor Sul:** Acesso Principal, Recepção / Totem, **LTD**, **Elevador LTD** (`0↔1` ala isolada) e **Escadas LTD** (`0↔1`), área aberta / acesso ao Estacionamento (Entrada/Saída) e **pequena área verde** entre Estacionamento e Auditório (confirmado 1B), **Auditório** (lado norte/noroeste após área verde), **SEP** e **NPS** *(siglas a confirmar significado na planta reformulada)*.
- **Área Central, Cantina & Acesso Vertical Central:** **Cantina** e mesas (ao lado da descida da Rampa da Cantina e corredor rumo ao Bloco E), **Rampa da Cantina** (`0 → 1 Bloco H`), **Escadas Centrais** (`0↔1↔2`), **WC Masculino** (em frente à escada/rampa, com espaço/corredor fechado acima conforme 2A), **Bebedouro**, **WC Feminino**, **Praça Central / Pátio**.
- **Bloco D (Centro-Sul):** `D04` (Lab. de Radiologia), `D03` (Lab. de Informática), `D02` (Lab. de Informática), `D01` (Lab. de Informática).
- **Bloco E (Térreo — Ala Norte e Ala Sul):**
  - Ala Norte: `E04` *(numeração pura)*, `Lab. Saúde` *(marcada no esboço; confirmar eventual vínculo/código na planta reformulada)*, `E03` (Microscopia), **`1E02` / `2E02`** (1 sala grande 2 portas: Lab. de Observação + Lab. de Avaliação e Medidas em Psicologia), `E01` (Habilidades Fisioterapêuticas).
  - Ala Sul: `E08` (Sala Multidisciplinar — Química, Saúde e Análises Clínicas), **`E07`** (Área Técnica Laboratorial — 1 entrada para 2 sub-salas), **`VESTI`** (Vestiário de apoio aos laboratórios de saúde), `E06` (Técnicas de Enfermagem — Semiologia), `E05` (Clínica — Núcleo Integrado de Saúde). *(Nota: na v2 existe referência a `E09` — confirmar na planta reformulada se há `E09` no Bloco E Térreo).*
- **Bloco C (Exclusivo do Térreo — Face Leste-Sul):** `C02` (Saúde / Estética — Lab. de Fisioterapia), `C01` (LEPE / LPSS — Lab. de Informática), **Acesso Restrito / Apoio Estácio** (ao lado de `C02`, item 4A), **Coordenação** (ponta sul do Bloco C, item 4A).
- **Corredor Leste & Bloco F (Térreo):** **Biblioteca**, **`NTI`** (Núcleo de Tecnologia da Informação), **Rampa NTI / Bloco F** (`0↔1↔2`), `F01` (Lab. de Informática), `F02` (Ginástica Artística — Sala de Lutas), `F03` (Tecnologia Farmacêutica), `F04` (Lab. de Informática — direto após F03, item 4B).

### 5.2. Pavimento `1` — 1º Andar
- **Ala Isolada (Acesso Exclusivo via Elevador/Escadas LTD):** **Secretaria do Aluno** *(subdivisões internas e eventual inclusão do `NAE` sendo mapeadas pela Isabelle — item 5)*. Não possui ligação interna pelo 1º andar com os blocos H/E/F.
- **Bloco H (Oeste):** Chegada da **Rampa da Cantina** (vinda do Térreo), acesso ao **Elevador Norte Bloco H** (`1↔2` exclusivamente), salas `1H101` (Análise Sensorial) e `2H101` (Práticas Dietéticas) / `H101` + sala **`(X)`** sem identificação, `H102` (Laboratório de Anatomia Sintética), `H103` *(numeração pura)*, **Bebedouro** após `H103` (item 6B), espaço com mesas/cadeiras (`C`) e **Bebedouro (`*`) em frente ao WC Masculino** (item 7A), **Escadas Centrais**, **WC Feminino**, **WC Masculino**.
- **Bloco E (Centro):** Apenas **`E101`, `E102`, `E103`, `E104`** *(todas em numeração pura — item 7B)*. Não existem `E105` nem `E106`.
- **Bloco F (Leste):** Chegada/passagem da **Rampa NTI / Bloco F** (`0↔1↔2`). Sequência direta **`F101`** (Lab. de Informática), **`F102`** (Lab. de Informática), **`F103`** (Habilidades Fisioterapêuticas), **`F104`**, **`F105`**, **`F106`** *(F104–F106 em numeração pura)*. **Zero banheiros no Bloco F (item 7B).**

### 5.3. Pavimento `2` — 2º Andar
- **Bloco H (Oeste):** Chegada do **Elevador Norte Bloco H** (`1↔2`), salas **`H201`, `H202`, `H203`, `H204`, `H205`** *(todas em numeração pura; sem sala extra após H205 — item 8)*, **WC Masculino**, **WC Feminino**, **Escadas Centrais**.
- **Bloco E (Centro):** Salas **`E201`, `E202`, `E203`, `E204`, `E205`, `E206`, `E207`** (com `E207` grande de 2 portas — item 9B). **Todas em numeração pura.**
- **Bloco F (Leste):** Passagem/chegada da **Rampa NTI / Bloco F** (`0↔1↔2`). Sequência direta **`F201`, `F202`, `F203`, `F204`, `F205`, `F206`** *(todas em numeração pura — item 9A)*. **Zero banheiros no Bloco F.**

---

## 6. Auditoria Delta: Base Atual (`v2` em `gerar_camadas.js`) → Alvo `v3`

Resumo técnico exato do que deverá ser alterado no sub-repositório `Projeto-Tour-Virtual-pelo-Campus` **após** o recebimento da planta reformulada + coordenadas do Yuri:

| Tipo de Ação (`v2 → v3`) | Itens Afetados em `gerar_camadas.js` / `dijkstra.js` / `tests/` |
|---|---|
| **Remover nós/salas fantasmas** | `PAR-1-H104` (não existe após H103), `PAR-1-E105`, `PAR-1-E106` (Bloco E 1º vai só até E104), `PAR-1-BANHEIROS-F`, `PAR-2-BANHEIROS-F` (Bloco F não tem banheiros no 1º nem no 2º andar). |
| **Reverter labs supostos p/ numeração pura** | `Lab. Saúde` em `E104` → `E104`; `Lab. Info 01` em `F104` → `F104`; `Lab. Hardware` em `H202` → `H202`; `Lab. Anatomia` em `E204` → `E204`; `Lab. Info 02` em `F204` → `F204`. |
| **Atualizar nomes c/ `lista_de_salas.pdf`** | `H102` (`Lab. Redes` → `Lab. Anatomia Sintética`); `C01`, `C02`, `D01–D04`, `E01`, `1E02/2E02`, `E03`, `E05–E08`, `F01–F04`, `F101–F103`, `1H101/2H101`, `NTI`, `NAE`. |
| **Adicionar / ajustar elementos faltantes** | `VESTI`, área verde após Estac. Saída, bebedouros (após `H103` e em frente ao WC Masc no 1º Andar), salas faltantes (`F106`, `E205`, `E206`, `E207` 2 portas, `F206`), `Coordenação` & `Área Restrita` Bloco C, Ala Isolada da `Secretaria do Aluno` (`0↔1` via LTD). |
| **Corrigir topologia vertical & PCD** | Restringir `Elevador Norte Bloco H` para `1↔2` apenas; restringir `Rampa da Cantina` para `0↔1` apenas; isolar subgrafo da `Secretaria do Aluno` no 1º Andar conectado somente por `Elevador/Escadas LTD`. |
| **Atualizar testes automatizados** | Revisar `tests/pipeline-integrity.test.js` (que hoje valida presença de nós legados/contagens da v2 como `PAR-1-BANHEIROS-F` ou totais `69 nós`/`15 estruturas`) e `tests/wayfinding-stress.test.js` para refletir a topologia v3. |

---

## 7. Checklist de Pendências Externas e Próximos Passos

- [ ] **Merge da [PR #13](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus/pull/13) na `main`** (aprovação final pelo líder `@HermesonAlessandro` sem misturar alterações da v3).
- [ ] **Retorno da Planta Reformulada (Isabelle):** confirmar consolidação do Térreo (incluindo `E09` vs `E05–E08`, `LAB SAÚDE`, significado de `SEP`/`NPS`), mapeamento interno da `Secretaria do Aluno` (1º Andar), localização exata do `NAE` e relação entre `(X)` e `1H101`/`2H101`.
- [ ] **Atualização de Coordenadas GeoJSON (Yuri):** sincronizar polígonos, corredores e conectores verticais georreferenciados com a planta reformulada.
- [ ] **Execução da Migração v3 em `Projeto-Tour-Virtual-pelo-Campus`:** nova branch após merge da PR #13, atualização de `gerar_camadas.js`, `dijkstra.js`, re-ingestão PostGIS/Docker (`ingest.js`/`export.js`) e atualização dos testes Bun.
- [ ] **Integração Frontend (`feature/front-end`):** conectar interface Vite/OpenLayers ao novo contrato v3 + suporte offline (Service Worker).
- [ ] **Expansão Multi-Campus — Polo Via Corpvs:** replicar metodologia de validação de esboços, lista oficial e pipeline GeoJSON/PostGIS após estabilização do Campus Parangaba.

