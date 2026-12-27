# 🧭 Tour Virtual pelo Campus

> **Laboratório de Transformação Digital (LTD) — Estácio Ceará**  
> **Trilha 04:** Wayfinding Indoor, Cartografia 2D & Acessibilidade Universal  
> **Coordenação Geral:** Prof. Abraão Henrique  
> **Repositório Oficial:** [`LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus`](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus.git)

![Runtime](https://img.shields.io/badge/Runtime-Bun_1.2+-000000?style=flat-square&logo=bun)
![Frontend](https://img.shields.io/badge/Frontend-Vite_%2B_OpenLayers_10-1F6B75?style=flat-square&logo=openlayers)
![Spatial DB](https://img.shields.io/badge/GeoData-PostGIS_%2B_GeoJSON-336791?style=flat-square&logo=postgresql)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## 📑 Sumário

1. [Visão Geral & Desafio de Wayfinding](#-visão-geral--desafio-de-wayfinding)
2. [Arquitetura & Estado Atual do Monorepo](#-arquitetura--estado-atual-do-monorepo)
3. [Como Executar o Projeto](#-como-executar-o-projeto)
4. [Equipe & Frentes Técnicas](#-equipe--frentes-técnicas)
5. [Trilha Técnica & Capacitação da Equipe](#-trilha-técnica--capacitação-da-equipe)
6. [Fundamentos & Perguntas-Chave da Arquitetura](#-fundamentos--perguntas-chave-da-arquitetura)
7. [Mapa de Navegação da Documentação](#-mapa-de-navegação-da-documentação)

---

## 🗺️ Visão Geral & Desafio de Wayfinding

O **Tour Virtual pelo Campus** é uma aplicação web _mobile-first_ voltada para orientação espacial interna (_wayfinding indoor_) e acessibilidade universal nos campi da Estácio Ceará, com piloto funcional na unidade **Parangaba** e arquitetura preparada para expansão multi-campus (como **Via Corpvs** e demais polos).

### O Problema Real

No início de cada semestre letivo, calouros, visitantes e pessoas com deficiência (PCD) enfrentam desorientação ao transitar pelas instalações do campus. Os principais pontos de atrito mapeados envolvem a localização de laboratórios de informática e saúde, coordenações de curso, secretarias e sanitários acessíveis.

### Pilares de Engenharia sob Restrições de Campus

| Pilar                            | Decisão Técnica                                                                                                        | Justificativa Prática                                                                                                                                                |
| :------------------------------- | :--------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ancoragem Híbrida (QR + GPS)** | **QR Codes físicos** + **GPS Híbrido** (Pós-MVP, [ADR-0001](docs/adr/0001-gps-hibrido-offline-pwa-e-voz-acessivel.md)) | Em áreas fechadas de concreto o GPS oscila 15–50 m e não detecta andar (`Z`); o GPS Híbrido atua ao ar livre e entrega ao QR Code/seleção manual em blocos internos. |
| **Zero Fricção na Origem**       | Captura via **Query String** (`URLSearchParams`)                                                                       | Ao ler o QR Code (`?polo=parangaba&origem=...`), o ponto de partida é preenchido sem login, app nativo ou permissões de sensores.                                    |
| **Resiliência a Rede Fraca**     | **GeoJSON estático (Cenário B)** no cliente                                                                            | Elimina consultas em tempo real ao banco de dados durante o trajeto, garantindo resposta rápida em áreas de sombra de Wi-Fi/3G.                                      |
| **Acessibilidade Mandatória**    | **Grafo ponderado + Filtro PCD**                                                                                       | O cálculo de menor caminho (Dijkstra) permite alternar instantaneamente para rotas livres de escadas (apenas elevadores e rampas).                                   |

---

## 🏗️ Arquitetura & Estado Atual do Monorepo

O repositório segue uma organização modular em monorepo, separando a interface cartográfica web (`apps/web`), o núcleo algorítmico isomórfico (`packages/core`), a pipeline espacial PostGIS/GeoLibre multi-polo (`packages/data`) e a documentação de governança:

```text
Projeto-Tour-Virtual-pelo-Campus/
├── apps/
│   └── web/                      # 🎨 Aplicação Web (Vite + OpenLayers + ES Modules)
│       ├── public/data/          # 🧠 GeoJSONs por andar, rótulos de blocos e grafos offline (Cenário B)
│       ├── src/                  # 🧭 Interface OpenLayers, seletores, estilos e roteamento no cliente
│       └── index.html            # 📄 Estrutura semântica mobile-first
├── packages/
│   ├── core/                     # ⚙️ Motor algorítmico puro (dijkstra.js multiandar PCD e snapping.js)
│   └── data/                     # 🗺️ Pipeline espacial multi-polo (polos.js, layers.js, gerar_camadas.js, PostGIS)
├── tests/                        # 🧪 Suíte automatizada Bun (contratos, integridade, estresse PCD, multi-polo)
├── docs/
│   ├── GOVERNANCA.md             # 📋 Matriz de frentes, rituais, Kanban MoSCoW e DoR/DoD
│   └── pesquisa/                 # 📐 Modelagem matemática formal (PESQUISA.md)
├── Dockerfile                    # 🐳 Containerização Bun Alpine
├── docker-compose.yml            # 🚀 Orquestração local da aplicação na porta 3000
├── docker-compose.db.yml         # 🐘 Banco espacial PostgreSQL + PostGIS (curadoria de dados)
└── server.js                     # 🌐 Servidor HTTP estático blindado (Cache-Control, nosniff, 404 JSON)
```

> [!NOTE]
> **Estado Atual de Desenvolvimento:** A `main` já conta com o motor algorítmico multiandar PCD (`packages/core`), a pipeline PostGIS/GeoLibre multi-polo (`packages/data`, 223 nós e 231 trechos no piloto Parangaba) e 3 esteiras de CI no GitHub Actions (Bun, Auditoria Geral e Integração PostGIS Real). A frente `apps/web` evolui em paralelo com **Vite + OpenLayers** para renderização 2D, busca rápida e suporte multi-campus.

---

## 🚀 Como Executar o Projeto

### 1. Aplicação Web Interativa (Vite + OpenLayers)

Para rodar a interface cartográfica com _Hot Module Replacement (HMR)_ utilizando **Bun (`v1.2+`)**:

```bash
# 1. Na raiz do repositório, instale as dependências de governança e hooks
bun install

# 2. Acesse o módulo web, instale as dependências do front-end e inicie o Vite
cd apps/web
bun install
bun run dev
```

Acesse a URL exibida pelo Vite no terminal (por padrão `http://localhost:5173`).

### 2. Ambiente Containerizado (Docker) ou Servidor Raiz (Bun)

Para validar o ambiente padronizado da raiz na porta `3000`:

```bash
# Via Docker Compose (recomendado para paridade de ambiente):
docker compose up

# Ou nativamente via Bun na raiz:
bun run dev
```

### 3. Simulação de Leitura de QR Code

Para testar a ancoragem automática de origem via URL, adicione os parâmetros na barra de endereços (substituindo pela porta em uso):

```text
http://localhost:5173/?polo=parangaba&origem=ENTRADA
```

### 4. Quality Gate Automatizado

Execute na raiz do repositório antes de abrir Pull Requests:

```bash
# ⚡ Valida Prettier + ESLint + Testes (Bun)
bun run check

# 🛠️ Corrige automaticamente formatação e regras de lint
bun run check:fix
```

---

## 👥 Equipe & Frentes Técnicas

O projeto opera em frentes paralelas e integradas pelo contrato canônico de dados **GeoJSON**, permitindo autonomia técnica sem bloqueios entre equipes:

- **Coordenação Geral:** Prof. Abraão Henrique (LTD — Estácio Ceará)
- **Tech Leader & Delegação de Tarefas e Realizações:** Hermeson Alessandro Melo de Sousa
- **Articulação Institucional & Gestão:** Ítalo Lima & Hermeson Alessandro Melo de Sousa

| Frente Técnica                              | Responsável(is)                                | Escopo & Entregas                                                                                                                                                            |
| :------------------------------------------ | :--------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Base de Dados Espacial & Infra**          | **Paulo Henrique**                             | Modelagem espacial no PostgreSQL/PostGIS, cálculo de _centerlines_ (`ST_Length`), exportação do contrato GeoJSON (Cenário B), Docker e governança.                           |
| **Construção Esquelética dos Polos**        | **Isabelle Lara**                              | Construção esquelética estrutural dos polos/campi (plantas base, blocos, pavimentos e pontos estruturais) e disponibilização organizada da base para o mapeamento detalhado. |
| **Modelagem Espacial em Camadas**           | **Yuri Lima**                                  | Construção do plano da estação em camadas independentes no GeoLibre (nomes, rótulos e entradas) e testes geométricos/snapping com `geolib`.                                  |
| **Interface Cartográfica Web (OpenLayers)** | **Hermeson Alessandro & Victor Valentim (VH)** | Desenvolvimento da aplicação web em `apps/web` com OpenLayers, consumindo o GeoJSON canônico, com responsividade _mobile-first_ e seletor de andares.                        |
| **Motor Algorítmico & Design MVP**          | **Victor Valentim (VH)**                       | Concepção do design MVP (busca rápida, preenchimento de origem, botão PCD em destaque e painel de rota) e algoritmo determinístico de menor caminho.                         |

---

## 📚 Trilha Técnica & Capacitação da Equipe

A capacitação da equipe acompanha diretamente as demandas reais do produto, conectando prática em código com domínio dos conceitos de **cartografia digital**, **roteamento em grafos** e **engenharia de software colaborativa**:

| Eixo de Capacitação            | Foco Prático no Repositório                                                                    | Aplicação Direta                                                                                          |
| :----------------------------- | :--------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------- |
| **1. Interface Web & Estado**  | HTML5 semântico, CSS responsivo e módulos ES6 (`ui.js`, `main.js`)                             | Seletores de campus, busca de salas, leitura de `URLSearchParams` e geração de links QR.                  |
| **2. Cartografia & GeoJSON**   | OpenLayers (`ol`), camadas vetoriais por pavimento e estilização (`styles.js`)                 | Renderização das plantas do Térreo, 1º e 2º andares, blocos e marcador do usuário.                        |
| **3. Grafos & Roteamento PCD** | Construção de grafo de corredores, projeção em segmentos e transições verticais (`routing.js`) | Cálculo de menor caminho entre andares com filtro obrigatório de acessibilidade (elevadores vs. escadas). |
| **4. Dados Espaciais & Infra** | PostgreSQL/PostGIS, GeoLibre/`geolib`, Docker e Quality Gate (`bun run check`)                 | Exportação canônica em GeoJSON (Cenário B), padronização multi-campus e revisão via PRs.                  |

> [!TIP]
> **Prática Orientada ao Produto:** O repositório também conta com guias internos em `skills/` (`study`, `dev` e `exec`) para apoiar estudos individuais, desenvolvimento padronizado e validação de entregas.

---

## 🧠 Fundamentos & Perguntas-Chave da Arquitetura

Principais decisões técnicas que sustentam o funcionamento real do **Tour Virtual pelo Campus**:

| Tópico                     | Pergunta-Chave                                             | Solução Implementada no Projeto                                                                                                                                                                                                                     |
| :------------------------- | :--------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Origem via QR Code**     | _Como o sistema sabe onde o aluno está sem usar GPS?_      | Cada QR Code aponta para a URL da aplicação com parâmetros de consulta (`?polo=parangaba&origem=...`), lidos via `URLSearchParams` no carregamento.                                                                                                 |
| **Multi-Campus**           | _Como o projeto suporta mais de uma unidade Estácio?_      | O arquivo `apps/web/src/campuses.js` centraliza o catálogo de campi (`parangaba`, `viacorpvs`), coordenadas base, andares e transições verticais.                                                                                                   |
| **Representação Espacial** | _Como as plantas e corredores são armazenados e exibidos?_ | As plantas são exportadas em arquivos **GeoJSON** estáticos por pavimento em `apps/web/public/data/` (`campus_parangaba_p0.geojson`, `campus_parangaba_p1.geojson`, `campus_parangaba_p2.geojson`) e renderizadas pelo **OpenLayers** via `/data/`. |
| **Grafo de Navegação**     | _Como a rota é calculada sobre os corredores da planta?_   | O módulo `routing.js` extrai os segmentos de corredor, registra vértices únicos, divide junções em T por projeção geométrica e executa a busca do menor caminho.                                                                                    |
| **Navegação Multiandar**   | _Como funcionam as rotas entre pavimentos diferentes?_     | As transições verticais (elevadores e escadas) conectam os andares no grafo, permitindo gerar trechos contínuos do andar de origem até o andar de destino.                                                                                          |
| **Acessibilidade (PCD)**   | _Como a rota evita escadas quando o modo PCD está ativo?_  | Cada transição vertical possui a propriedade booleana `acessivelPCD`; quando o filtro PCD está habilitado, escadas são descartadas e apenas elevadores/rampas entram no cálculo.                                                                    |
| **Resiliência Offline**    | _Por que os mapas usam GeoJSON estático no front-end?_     | Para eliminar dependência de consultas contínuas ao banco em áreas de sinal instável no campus, garantindo carregamento rápido e previsível.                                                                                                        |

---

## 📚 Mapa de Navegação da Documentação

| Documento                                                                                                                  | Eixo               | Responsabilidade                                                                    |
| :------------------------------------------------------------------------------------------------------------------------- | :----------------- | :---------------------------------------------------------------------------------- |
| [**`ROADMAP.md`**](ROADMAP.md)                                                                                             | 📅 Linha do Tempo  | Planejamento das Fases 0 a 5, rituais semanais e os 5 GitHub Milestones.            |
| [**`CONTRIBUTING.md`**](CONTRIBUTING.md)                                                                                   | 🛠️ Onboarding      | Guia de ambiente (Docker/Bun), fluxo de branches, Conventional Commits e PRs.       |
| [**`docs/GOVERNANCA.md`**](docs/GOVERNANCA.md)                                                                             | 📋 Governança Ágil | Matriz de frentes, rituais, Kanban Multi-Views (MoSCoW), DoR/DoD e riscos.          |
| [**`docs/pesquisa/PESQUISA.md`**](docs/pesquisa/PESQUISA.md)                                                               | 📐 Modelagem       | Formalização matemática do grafo $G=(V, E, w)$, subgrafo PCD e análise do Dijkstra. |
| [**`docs/adr/0001-gps-hibrido-offline-pwa-e-voz-acessivel.md`**](docs/adr/0001-gps-hibrido-offline-pwa-e-voz-acessivel.md) | 🏛️ ADR-0001        | Decisão definitiva Pós-MVP: GPS Híbrido Offline-First, PWA e Voz acessível.         |
| [**`docs/SPEC_POS_MVP_GPS_PWA_ACESSIBILIDADE.html`**](docs/SPEC_POS_MVP_GPS_PWA_ACESSIBILIDADE.html)                       | 📋 SPEC Pós-MVP    | Especificação visual executiva de impacto, arquitetura e plano em 3 ondas.          |
