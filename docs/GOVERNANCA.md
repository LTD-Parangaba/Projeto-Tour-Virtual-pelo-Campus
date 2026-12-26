# 📋 Governança Ágil & Operação da Equipe

> **Projeto:** Tour Virtual pelo Campus (Wayfinding Indoor via QR Code)  
> **Instituição:** Laboratório de Transformação Digital (LTD) — Estácio Ceará  
> **Coordenação Geral:** Prof. Abraão Henrique  
> **Tech Leader & Delegação de Tarefas e Realizações:** Hermeson Alessandro Melo de Sousa  
> **Articulação Institucional & Gestão:** Ítalo Lima & Hermeson Alessandro Melo de Sousa

---

## 1. Frentes Técnicas & Responsabilidades

O desenvolvimento ocorre em frentes paralelas integradas pelo contrato canônico de dados **GeoJSON (Cenário B)**, eliminando dependências bloqueantes entre banco espacial, construção estrutural dos polos e interface web:

| Frente Técnica                                            | Stack / Ferramentas                     | Responsável(is)                                        | Escopo Homologado                                                                                                                                                                                        |
| :-------------------------------------------------------- | :-------------------------------------- | :----------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Liderança Técnica & Delegação**                         | GitHub Projects, PRs & Arquitetura      | **Hermeson Alessandro**                                | Coordenação técnica do time, delegação de tarefas e realizações, revisão de entregas e alinhamento entre frentes.                                                                                        |
| **Base de Dados Espacial & Infra**                        | PostgreSQL + PostGIS, Docker & WSL2     | **Paulo Henrique**                                     | Modelagem espacial no PostGIS, cálculo de _centerlines_ (`ST_Length`), exportação canônica em GeoJSON (Cenário B) e infraestrutura Docker.                                                               |
| **Construção Esquelética dos Polos & Onda 2 (Estudo IA)** | Plantas Base, GPS Híbrido & Voz Offline | **Isabelle Lara** _(Tutoria/Inspeção: Paulo Henrique)_ | Construção esquelética estrutural dos polos/campi e, na Onda 2 Pós-MVP, execução assistida por IA de GPS Híbrido e Voz acoplada sob tutoria, inspeção técnica e validação prévia do Paulo Henrique (PH). |
| **Modelagem Espacial em Camadas**                         | GeoLibre & Geometria Espacial           | **Yuri Lima**                                          | Construção do plano da estação em camadas independentes no GeoLibre (nomes, rótulos e entradas) e testes de proximidade geométrica.                                                                      |
| **Interface Cartográfica Web**                            | Vite, OpenLayers, HTML5, CSS3 & ES6     | **Hermeson Alessandro & Victor Valentim (VH)**         | Desenvolvimento da aplicação web em `apps/web`, consumo das camadas GeoJSON, seletor de campus/pavimentos e acessibilidade visual.                                                                       |
| **Motor de Menor Caminho & Design MVP**                   | JavaScript Modular (Roteamento & PCD)   | **Victor Valentim (VH)**                               | Design do MVP (busca rápida, origem, modo PCD em destaque e painel lateral) e lógica determinística de menor caminho sem escadas.                                                                        |
| **Articulação Institucional & Gestão**                    | GitHub Projects & Processos LTD         | **Ítalo Lima & Hermeson Alessandro**                   | Articulação institucional com a coordenação do LTD, facilitação dos rituais ágeis e gestão do fluxo Kanban.                                                                                              |

---

## 2. Rituais e Cadência Semanal da Equipe

A equipe opera sob cadência semanal fixa com agendamento oficial via **Google Agenda** (antecedência mínima de 48h):

```text
[ Terça-feira (14h00) ] ──────► [ Quarta a Sexta ] ──────► [ Sábado (09h00 / Manhã) ]
        │                               │                           │
        ▼                               ▼                           ▼
Planejamento Semanal,            Execução Focada,             Fechamento Semanal,
Delegação & Refinamento          Desenvolvimento e            Revisão de Entregas e
do Backlog                       Alinhamentos no Discord      Resolução de Bloqueios
```

- **Terça-feira (14h00):** Alinhamento com coordenação, refinamento do backlog e delegação das prioridades da semana pelo Tech Leader.
- **Quarta a Sexta-feira:** Desenvolvimento focado nas frentes, revisões assíncronas via PRs e suporte técnico no Discord.
- **Sábado (09h00):** Fechamento semanal, demonstração dos avanços, desbloqueio de impedimentos e atualização de documentação.

---

## 3. Modelo Kanban no GitHub Projects (Multi-Views MoSCoW)

O quadro no **GitHub Projects** organiza o trabalho em 4 visões complementares:

### 3.1. Visão 1: Backlog Geral (Priorização MoSCoW)

| Coluna                               | Critério                                                                                                                                                          |
| :----------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`📥 Backlog (Inbox)`**             | Ideias e demandas recém-registradas aguardando refinamento.                                                                                                       |
| **`🔴 Must Have (Essencial)`**       | Requisitos críticos do produto (roteamento multiandar, filtro PCD, leitura de QR Code via URL, plantas GeoJSON).                                                  |
| **`🟡 Should Have (Importante)`**    | Recursos de alto impacto que não bloqueiam o ciclo atual (GPS Híbrido Offline-First, voz nativa `speechSynthesis`, modo texto de emergência, polimentos visuais). |
| **`🟢 Could Have (Desejável)`**      | Melhorias complementares implementadas conforme disponibilidade (transições e animações avançadas).                                                               |
| **`⚪ Won't Have (Fora de Escopo)`** | Demandas descartadas para a V1 (ex.: modelagem 3D pesada, GPS puro indoor sem âncora, beacons BLE).                                                               |

### 3.2. Visão 2: Execução da Sprint Atual

Fluxo operacional semanal: `Sprint Backlog` ➔ `To Do` ➔ `Doing` ➔ `In Review` ➔ `Done`.

### 3.3. Visão 3: Minhas Demandas (`@me`)

Filtro `assignee:@me -status:Done` para que cada integrante foque apenas nas tarefas sob sua responsabilidade.

### 3.4. Visão 4: Visão por Frentes Técnicas

Agrupamento por frente (`apps/web`, dados GeoJSON/esqueléticos dos polos, infraestrutura e documentação) para acompanhamento de progresso pelo Tech Leader.

---

## 4. Critérios de Qualidade: DoR, DoD & Salvaguardas

> [!NOTE]
> **Status de Desenvolvimento:** A trava inicial de codificação da Fase 1 foi concluída e liberada. O módulo `apps/web` encontra-se em evolução contínua seguindo os critérios de DoR, DoD e Quality Gate (`bun run check`).

### 🛡️ Salvaguarda Institucional de Testes Físicos & QR Codes

1. **Vedação Prévia:** É proibida qualquer fixação física ou adesivagem de QR Codes nas dependências do campus antes da homologação do protótipo com o Prof. Abraão Henrique.
2. **Autorização pela Direção:** Somente após aprovação do MVP a coordenação formalizará a permissão institucional para testes assistidos em campo.
3. **Horizonte de Entrega:** O prazo limite formal para conclusão dos ciclos e entrega do sistema é **07 de Fevereiro de 2027**.

### Definition of Ready (DoR) — Pronto para Iniciar (`Doing`)

- [ ] A issue possui descrição clara, objetivo e contextualização no campus.
- [ ] Os critérios de aceitação específicos estão definidos.
- [ ] A frente técnica e as labels de prioridade/tipo estão atribuídas.
- [ ] A branch de trabalho segue o padrão semântico definido em [`CONTRIBUTING.md`](../CONTRIBUTING.md).

### Definition of Done (DoD) — Pronto para Concluir (`Done`)

- [ ] O código cumpre todos os critérios de aceitação da issue.
- [ ] Passou no Quality Gate automatizado na raiz (`bun run check`: Prettier, ESLint e testes Bun verdes).
- [ ] As camadas cartográficas consomem o contrato GeoJSON padronizado em `apps/web/public/data/` via `/data/`.
- [ ] Pull Request aberto com o template oficial ([`.github/pull_request_template.md`](../.github/pull_request_template.md)) e vínculo à issue (`Closes #ID`).
- [ ] Revisado e aprovado pelo Tech Leader (Hermeson Alessandro) ou par designado.

---

## 5. Catálogo de Labels Semânticas do Repositório

| Label              |    Cor    | Descrição                                           |
| :----------------- | :-------: | :-------------------------------------------------- |
| `track: trilha-04` | `#0052CC` | Diretrizes da Trilha 04 (Tour Virtual pelo Campus). |
| `type: feat`       | `#1D76DB` | Nova funcionalidade ou camada cartográfica.         |
| `type: fix`        | `#D93F0B` | Correção de bug ou inconsistência de rota.          |
| `type: docs`       | `#0075CA` | Atualização de documentação ou relatórios.          |
| `type: chore`      | `#E99695` | Tarefas de governança, linters ou dependências.     |
| `priority: high`   | `#B60205` | Alta prioridade (bloqueante para o marco atual).    |
| `priority: medium` | `#FBCA04` | Prioridade padrão do cronograma.                    |
| `gate: in-review`  | `#FEF2C0` | Card aguardando validação em Pull Request.          |

---

## 6. Matriz de Riscos & Planos de Mitigação

| Risco Mapeado                                         | Impacto | Estratégia de Mitigação                                                                                                                            |
| :---------------------------------------------------- | :-----: | :------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Instabilidade de Conexão no Campus**                |  Alto   | Uso de GeoJSON estático em cache no cliente (Cenário B), dispensando banco em tempo real, somado ao futuro modo texto de emergência e PWA.         |
| **Placa de QR Code Danificada ou Ilegível**           |  Médio  | Seletor manual de origem na interface (`#origin-select`) permitindo escolher o ponto de partida sem depender da câmera.                            |
| **Divergência entre Bases Esqueléticas e Mapeamento** |  Médio  | Separação clara da etapa de construção esquelética dos polos (Isabelle Lara) com entrega padronizada antes do mapeamento fino de salas/corredores. |
| **Desvio de Escopo por Tecnologias Externas**         |  Médio  | Foco estrito na entrega web 2D com OpenLayers; modelagem 3D ou apps nativos postergados para V2/V3.                                                |
| **Sobrecarga com Banco de Dados Local**               |  Médio  | PostgreSQL + PostGIS isolado na camada de curadoria de dados, exportando GeoJSON pronto para o restante do time.                                   |

---

## 7. Navegação Complementar

- 🗺️ **Linha do Tempo & Milestones:** [`ROADMAP.md`](../ROADMAP.md)
- 🛠️ **Guia de Contribuição & Execução:** [`CONTRIBUTING.md`](../CONTRIBUTING.md)
- 📐 **Pesquisa & Modelagem Matemática:** [`docs/pesquisa/PESQUISA.md`](./pesquisa/PESQUISA.md)
- 🏛️ **Decisão Arquitetural Pós-MVP:** [`docs/adr/0001-gps-hibrido-offline-pwa-e-voz-acessivel.md`](./adr/0001-gps-hibrido-offline-pwa-e-voz-acessivel.md) e [`SPEC Pós-MVP`](./SPEC_POS_MVP_GPS_PWA_ACESSIBILIDADE.html)
