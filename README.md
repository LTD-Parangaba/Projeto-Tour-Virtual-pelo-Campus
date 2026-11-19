# Tour Virtual pelo Campus

> **Laboratório de Transformação Digital (LTD) — Estácio Ceará**  
> **Trilha Oficial:** Trilha 04 — Estudos Guiados (Wayfinding Indoor & Acessibilidade)  
> **Coordenação Geral:** Professor Abraão Henrique  
> **Repositório Oficial:** [`LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus`](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus.git)

---

## 📑 Sumário

1. [Visão Geral & Desafio de Wayfinding](#-visão-geral--desafio-de-wayfinding)
2. [Arquitetura Modular Monorepo](#-arquitetura-modular-monorepo)
3. [Como Executar o Projeto](#-como-executar-o-projeto)
4. [Equipe & Frentes Técnicas](#-equipe--frentes-técnicas)
5. [Trilha Pedagógica & Estudos Guiados (Sprint 1)](#-trilha-pedagógica--estudos-guiados-sprint-1)
6. [Perguntas Conceituais Obrigatórias (Trilha 04)](#-perguntas-conceituais-obrigatórias-trilha-04)
7. [Ritmo dos 7 Dias & Defesa perante a Banca](#-ritmo-dos-7-dias--defesa-perante-a-banca)
8. [Mapa de Navegação da Documentação](#-mapa-de-navegação-da-documentação)

---

## 🗺️ Visão Geral & Desafio de Wayfinding

O **Tour Virtual pelo Campus** é uma aplicação web mobile-first, ultraleve e orientada à acessibilidade universal para orientação espacial (_wayfinding indoor_) nas instalações dos campi da Estácio, iniciando como piloto na unidade **Parangaba**.

### O Problema Real

No início de cada semestre letivo, novos alunos (calouros), visitantes e pessoas com deficiência enfrentam severa desorientação ao transitar pelo campus. Os pontos de maior atrito mapeados incluem a localização de laboratórios de informática e saúde, coordenações de curso e sanitários acessíveis.

### Diretrizes de Engenharia sob Restrições de Campus

Para superar os desafios de infraestrutura física mapeados em campo:

1. **Descarte Definitivo de GPS Indoor:**  
   O sinal de satélite civil sofre atenuação severa em estruturas cobertas de concreto e alvenaria, apresentando margem de erro inaceitável de 30 a 50 metros. Toda a ancoragem espacial é realizada por **QR Codes físicos estáticos** posicionados em pontos de decisão do campus.
2. **Captura de Origem sem Permissões Intrusivas via URL:**  
   Ao apontar a câmera do smartphone para o QR Code na parede, o navegador abre a URL injetando a origem diretamente na Query String:  
   `http://.../?polo=parangaba&origem=portaria_principal`.  
   A aplicação captura o ponto de partida instantaneamente via `URLSearchParams`, sem exigir login, download de aplicativo ou acesso a sensores.
3. **Resiliência a Conexões Oscilantes ("Internet Fraca"):**  
   Para garantir carregamento rápido mesmo nas áreas com sinal 3G/Wi-Fi fraco nos corredores, a solução é estritamente **ultraleve (< 50 KB)**, utilizando HTML5 semântico, CSS puro e JavaScript nativo, incluindo um modo de rota em texto de emergência.
4. **Cálculo de Menor Caminho com Acessibilidade Mandatória (PCD):**  
   O campus é modelado como um grafo ponderado $G = (V, E, w)$. O cálculo do trajeto utiliza o **Algoritmo de Dijkstra** com suporte obrigatório a rotas alternativas sem escadas (acessíveis via rampas e elevadores).

---

## 🏗️ Arquitetura Modular Monorepo

O repositório adota uma arquitetura modular desacoplada inspirada em monorepos de engenharia de software de ponta. Essa separação garante desenvolvimento paralelo sem conflitos de mesclagem no Git e viabiliza o reaproveitamento futuro da lógica matemática em outras plataformas (ex: aplicativo móvel React Native na V2):

```text
Projeto-Tour-Virtual-pelo-Campus/
├── apps/
│   └── web/
│       └── public/data/      # 📦 Artefatos Offline v3: GeoJSONs (p0, p1, p2, 09) e Grafos JSON
├── packages/
│   ├── core/
│   │   ├── dijkstra.js       # ⚙️ Motor Algorítmico: Dijkstra multi-andar PCD com cache WeakMap
│   │   └── snapping.js       # 📐 Snapping Trigonométrico: Haversine, findNearest e QR Code
│   └── data/
│       ├── camadas-geolibre/ # 🗺️ Modelagem v3: 10 camadas (00 a 09) + gerador determinístico
│       ├── scripts/          # 🔄 Pipeline PostGIS: ingest.js (ACID) e export.js (Cenário B)
│       ├── sql/              # 🗄️ Schema Espacial: 01_schema.sql (PostGIS + índices GiST)
│       └── layers.js         # 🧩 Separador de camadas GeoLibre e filtro de nós navegáveis
├── tests/
│   ├── architecture-contracts.test.js # 🏛️ Contratos HTTP semântico, isomorfismo e invariantes PCD
│   ├── pipeline-integrity.test.js     # 🧪 Integridade topológica PostGIS -> GeoJSON/Grafo v3
│   ├── wayfinding-stress.test.js      # ⚡ Estresse multi-andar, isolamento Secretaria e Snapping
│   └── smoke.test.js                  # ✅ Sanidade de runtime Bun
├── docs/                     # 📚 Base de governança ágil e pesquisa matemática formal
├── skills/                   # 🤖 Skills de IA da equipe (study, dev, exec)
├── Dockerfile                # 🐳 Containerização Bun Alpine ultraleve (~100 MB) + .dockerignore
├── docker-compose.yml        # 🚀 Execução da aplicação web em 1 comando na porta 3000
├── docker-compose.db.yml     # 🐘 Bancada PostGIS 16-3.4 Alpine isolada (Tech Lead)
└── server.js                 # 🌐 Servidor HTTP nativo Bun com 404 semântico
```

> **🛡️ Estado Atual da Arquitetura (`v3` Homologada):**  
> Os módulos `packages/core/` e `packages/data/` já contam com a **Modelagem Espacial GeoLibre v3** completa (**10 camadas `00` a `09`**, **19 polígonos estruturais**, **233 segmentos de corredores nó-a-nó** e **225 nós navegáveis** sem arestas sintéticas `AUTO-*`), pipeline **PostGIS Cenário B** exportado em `apps/web/public/data/`, motor **Dijkstra multi-andar PCD** com cache `WeakMap` e **25 testes automatizados** validados em esteira dupla no GitHub Actions.

---

## 🚀 Como Executar o Projeto

O repositório oferece duas formas de execução local com paridade total de ambiente:

### Opção 1: Execução em 1 Comando com Docker (Recomendado)

Não requer a instalação de nenhum runtime ou dependência local além do [Docker Desktop](https://www.docker.com/products/docker-desktop/):

```bash
docker compose up
```

Acesse **`http://localhost:3000`** no navegador. O container possui suporte a _live-reload_ automático.

### Opção 2: Execução Nativa com Bun

Caso prefira rodar no terminal utilizando o runtime **Bun** (`v1.2+`):

```bash
# 1. Instala dependências e ativa hooks do Husky
bun install
bun run prepare
# 2. Inicia o servidor local de desenvolvimento
bun run dev
```

### Validação Instantânea de Qualidade (Quality Gate)

Para verificar formatação (Prettier), análise estática (ESLint Flat Config) e testes automatizados em menos de 20 milissegundos:

```bash
# ⚡ Verificação completa:
bun run check
# 🛠️ Correção automática de formatação:
bun run check:fix
# 🗺️ Regeneração determinística das 10 camadas GeoLibre v3 (00 a 09):
bun run layers:generate
# 🐘 Ingestão ACID e exportação estática PostGIS -> apps/web/public/data/:
bun run db:ingest
bun run db:export
```

### Simulação de Leitura de QR Code

Para simular a leitura física no campus Parangaba, acesse a URL passando os parâmetros de origem:

```text
http://localhost:3000/?polo=parangaba&origem=portaria_principal
```

---

## 👥 Equipe & Frentes Técnicas (Alinhamento Homologado em 27/10/2026)

O projeto opera sob o modelo de **desenvolvimento simultâneo de três aplicações**, com colaboração nivelada e responsabilidades nominais definidas:

- **Coordenação Geral:** Professor Abraão Henrique (Laboratório de Transformação Digital — Estácio Ceará)
- **Liderança Técnica (Tech Lead):** Paulo Henrique de Araújo Rodrigues (Banco de Dados Espacial PostGIS, exportação GeoJSON Cenário B, infraestrutura Docker/WSL2 e governança)
- **Articulação Institucional & Gestão:** Hermeson Alessandro Melo de Sousa & Ítalo Lima

### Divisão Oficial de Atividades & Aplicações Simultâneas:

1. **Aplicação 1: Base de Dados Espacial & Infraestrutura (PostGIS / PostgreSQL)**
   - **Responsável:** Paulo Henrique
   - **Escopo:** Modelagem espacial do campus, cálculo de centerlines com `ST_Length`, exportação do contrato GeoJSON (Cenário B offline), esteira Docker e atualização do Roadmap.
2. **Aplicação 2: Modelagem Espacial em Camadas (GeoLibre / geolib)**
   - **Responsável:** Yuri Lima
   - **Escopo:** Construção do plano da estação em camadas independentes com nomes, rótulos e entradas no GeoLibre; testes de snapping trigonométrico com a biblioteca `geolib`.
3. **Aplicação 3: Interface Cartográfica Web do Site (OpenLayers)**
   - **Responsáveis:** Hermeson Alessandro, Isabelle Lara e Victor Valentim (VH)
   - **Escopo:** Desenvolvimento do site em HTML5, CSS3 e JavaScript puro com OpenLayers, consumindo o GeoJSON canônico; responsividade mobile-first e seletor de pavimentos.
4. **Motor Algorítmico & Design MVP:**
   - **Responsável:** Victor Valentim (VH)
   - **Escopo:** Design do produto mínimo viável (busca rápida, preenchimento de origem, rota PCD em destaque, mapa e painel lateral) e implementação do algoritmo de Dijkstra determinístico.

> 🟢 **Quality Gate & Esteira Dupla Ativa:** A fundação geoespacial `v3` (`packages/data/` e `packages/core/`) encontra-se homologada com **25 testes automatizados** e auditoria contínua em duas esteiras no GitHub Actions (`Quality Gate Base` + `Auditoria Geral & Painel de Governança`).

---

## 📚 Trilha Pedagógica & Estudos Guiados (Sprint 1)

Conforme estabelecido nas páginas 10 e 11 do documento oficial do LTD (_Sprint 1 — Trilhas de Estudos Guiados_):

> _"A proposta é permitir que o aluno leia um QR Code, informe ou selecione a sala e receba uma rota até o destino. Nesta primeira sprint, a equipe deve dominar primeiro a lógica de uma aplicação web e entender como representar os ambientes do campus como pontos conectados."_

### Método de Estudo Ativo em 5 Etapas

A equipe adota o método preconizado pelo LTD:

1. **ESTUDAR:** Compreender o conceito teórico antes de iniciar a codificação.
2. **TESTAR:** Executar exemplos pequenos e isolados, observando o comportamento.
3. **EXPLICAR:** Descrever com as próprias palavras o funcionamento de cada linha.
4. **REGISTRAR:** Documentar dificuldades, erros corrigidos e aprendizados.
5. **APLICAR:** Implementar a lógica sobre a topologia real dos campi da Estácio.

---

## 🧠 Perguntas Conceituais Obrigatórias (Trilha 04)

Respostas técnicas e fundamentadas da equipe às 8 perguntas oficiais do LTD (página 10 do PDF):

|   Nº   | Pergunta Oficial da Trilha 04                                            | Fundamentação Técnica no Projeto                                                                                                                                                                                                        |
| :----: | :----------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **25** | _Como uma página web recebe uma escolha do usuário?_                     | Através de elementos semânticos de formulário HTML (`<select>`, `<input>`) capturados no JavaScript por escutadores de eventos (`addEventListener('change')` ou `'submit'`).                                                            |
| **26** | _O que um QR Code armazena?_                                             | Armazena uma cadeia de texto alfanumérica, que no projeto é a URL direta da aplicação acrescida de parâmetros de consulta (ex: `https://.../?polo=parangaba&origem=portaria_principal`).                                                |
| **27** | _Como identificar a origem do aluno?_                                    | Lendo a Query String no carregamento da página através da interface nativa `window.location.search` e da API `URLSearchParams`, sem necessidade de GPS ou login.                                                                        |
| **28** | _O que representa um nó no campus?_                                      | Um ponto notável ou de decisão no espaço físico: portas de salas, cruzamentos de corredores, portarias, coordenações, pés de escada e patamares de elevadores.                                                                          |
| **29** | _O que representa uma aresta?_                                           | A conexão transitável e contínua entre dois nós adjacentes (um trecho de corredor, rampa ou escada), contendo peso (distância em metros) e propriedades físicas.                                                                        |
| **30** | _Como representar corredores, escadas e salas?_                          | Salas e cruzamentos são nós ($V$). O corredor plano é uma aresta bidirecional acessível. A escada é uma aresta com atributo `acessivel: false`. O elevador ou rampa é uma aresta com `acessivel: true`.                                 |
| **31** | _O que significa menor caminho?_                                         | O trajeto ordenado entre a origem e o destino cujo somatório acumulado dos pesos das arestas percorridas ($\sum w$) resulta no menor valor numérico possível.                                                                           |
| **32** | _Por que Dijkstra só faz sentido depois de modelar o campus como grafo?_ | Porque o algoritmo opera exclusivamente sobre matrizes ou listas de adjacência matemáticas abstratas. Ele exige que o espaço físico seja previamente traduzido em nós e conexões ponderadas para calcular o relaxamento das distâncias. |

---

## ⏱️ Ritmo dos 7 Dias & Defesa perante a Banca

O cronograma de estudos da Sprint 1 segue rigorosamente o ritmo semanal do LTD:

```text
[Dia 1: Web Básica] ──► [Dia 2: JavaScript] ──► [Dia 3: QR Code & URL] ──► [Dia 4: Grafos]
        │                       │                       │                       │
        ▼                       ▼                       ▼                       ▼
Página semântica com     Manipulação de eventos  Leitura de origem via   Modelagem de nós e
destinos simulados       e atualização do DOM    URLSearchParams         arestas de Parangaba
                                                                                 │
                                                                                 ▼
[Dia 7: Apresentação] ◄── [Dia 6: Algoritmo] ◄── [Dia 5: Menor Caminho] ◄──────┘
        │                       │                       │
        ▼                       ▼                       ▼
Defesa em banca de 5min   Adaptação de Dijkstra   Resolução manual de
com todos os 4 membros    com filtro PCD          rotas na matriz
```

- **Dia 1 (Web Básica):** Estrutura HTML semântica e opções de destino.
- **Dia 2 (JavaScript):** Leitura de seleções do usuário e atualização dinâmica do DOM.
- **Dia 3 (QR Code & URL):** Geração e leitura de parâmetros de origem via URL.
- **Dia 4 (Grafos):** Desenho da topologia de Parangaba e estruturação do catálogo de nós em JSON.
- **Dia 5 (Menor Caminho):** Resolução manual de trajetos sobre o grafo para fixação conceitual.
- **Dia 6 (Algoritmo):** Implementação didática de Dijkstra com suporte à chave de rota acessível.
- **Dia 7 (Demonstração & Consolidação):** Apresentação ao vivo de 5 minutos perante a banca examinadora do LTD, com **participação ativa de todos os 4 integrantes falando**, seguida da entrega do repositório.

---

## 📚 Mapa de Navegação da Documentação

A documentação do repositório é organizada de forma modular, eliminando redundâncias e centralizando cada assunto em sua fonte oficial:

| Documento                                                                                              | Eixo                  | Conteúdo Principal & Responsabilidade                                                                                    |
| :----------------------------------------------------------------------------------------------------- | :-------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| [**`ROADMAP.md`**](ROADMAP.md)                                                                         | 📅 Linha do Tempo     | Planejamento temporal completo das Fases 0 a 5, rituais da equipe e especificação dos 5 GitHub Milestones.               |
| [**`CONTRIBUTING.md`**](CONTRIBUTING.md)                                                               | 🛠️ Onboarding         | Guia de execução local (Docker e Bun), padrão de branches (`feat/* -> main`), Conventional Commits e PRs.                |
| [**`docs/GOVERNANCA.md`**](docs/GOVERNANCA.md)                                                         | 📋 Governança Ágil    | Matriz de frentes modulares, rituais, modelo Kanban Multi-Views no GitHub Projects (MoSCoW), DoR/DoD e matriz de riscos. |
| [**`docs/pesquisa/PESQUISA.md`**](docs/pesquisa/PESQUISA.md)                                           | 📐 Modelagem          | Formalização matemática do grafo $G=(V, E, w)$, matriz topológica, subgrafo PCD e análise do Dijkstra.                   |
| [**`docs/pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf`**](docs/pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf) | 📚 Cartilha Histórica | Documento anterior do LTD tornado obsoleto pela nova arquitetura e stack homologadas em 27/10/2026.                      |
