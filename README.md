# Sprint 1 — Estudos Guiados

> **Laboratório de Transformação Digital (LTD) — Estácio Ceará**  
> **Trilha 04:** Tour Virtual pelo Campus  
> **Coordenação Geral:** Professor Abraão Henrique  
> **Status:** Inicialização da Base Técnica, Governança no GitHub e Trilha de Estudos (Largada Oficial da Sprint 1)

---

## Projeto

**Tour Virtual pelo Campus (Wayfinding & Orientação Indoor)**

Aplicação web responsiva, ultraleve e orientada à acessibilidade universal para navegação dentro das instalações dos polos da Estácio (iniciando pelo campus Parangaba). O sistema permite que calouros, veteranos e visitantes escaneiem um **QR Code físico** na parede, capturem a sua posição de partida via parâmetros de URL (`?polo=parangaba&origem=portaria_principal`), escolham a sala ou serviço de destino e recebam o trajeto de menor caminho calculado através de modelagem em **Grafos e Algoritmo de Dijkstra**, com suporte mandatório a **rotas acessíveis sem escadas (PCD)** e operação resiliente a redes móveis oscilantes.

---

## Equipe

- **Liderança Técnica (Tech Lead):** Paulo Henrique de Araújo Rodrigues
- **Representante da Gestão LTD:** Ítalo Lima
- **Equipe de Desenvolvimento e Pesquisa:**
  - **Isabelle Lara**
  - **Victor Valentim**
  - **Yuri Andrade**
  > _💡 Nota de Governança: As frentes técnicas foram desenhadas por módulos de interface (`apps/web`, `packages/core` e `packages/data`), e a atribuição nominal dos papéis específicos de cada integrante será formalizada na reunião de alinhamento da Sprint 1 na terça-feira._
- **Coordenação Geral:** Professor Abraão Henrique

---

## 🗺️ Mapa de Documentação & Fluxo de Pesquisa Interno

Toda a base técnica, conceitual e metodológica do projeto está catalogada e interligada em um fluxo lógico e auditável de tomada de decisão:

### Ciclo de Pesquisa e Decisão

```text
┌────────────────────────────────────────────────────────────────────────┐
│  1. ESPECIFICAÇÃO OFICIAL DO LTD ESTÁCIO                               │
│     docs/pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf                     │
│     (Ritmo de 7 dias da Trilha 04, perguntas obrigatórias e critérios) │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│  2. ALINHAMENTO COM A EQUIPE & DELIBERAÇÃO DE CAMPO                    │
│     docs/reunioes/DOCUMENTACAO_TRANSCRICAO_2026-10-10.md               │
│     docs/reunioes/ATA_REUNIAO_2026-10-10.md                            │
│     (Descarte do GPS, diagnóstico da internet do campus e modo texto)  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│  3. MODELAGEM MATEMÁTICA FORMAL & GRAFOS                               │
│     docs/pesquisa/PESQUISA.md                                          │
│     (Definição formal G=(V,E,w), matriz de adjacência e Dijkstra PCD)  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│  4. GOVERNANÇA ÁGIL & OPERACIONALIZAÇÃO DO TRABALHO                    │
│     docs/PLANO_DE_ACAO.md (Cronograma de fases, matriz de interfaces)  │
│     docs/PLANO_ENVIO_KANBAN.md (MoSCoW, Multi-Views, DoR/DoD e Docker) │
│     ROADMAP.md (Visão temporal completa das Sprints 0 a 5)             │
│     CONTRIBUTING.md (Guia de onboarding, Docker e commits semânticos)  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│  5. ESTRUTURA MODULAR LIMPA (MONOREPO SKELETON)                        │
│     apps/web/         ──► Interface Web & Manipulação do DOM           │
│     packages/core/    ──► Motor Algorítmico (Dijkstra puro & Rotas)    │
│     packages/data/    ──► Topologia do Campus Parangaba (Nós & Pesos)  │
└────────────────────────────────────────────────────────────────────────┘
```

### Índice de Documentos do Repositório

| Documento                                                                                            | Eixo                | Finalidade & Conteúdo Principal                                                                          |
| :--------------------------------------------------------------------------------------------------- | :------------------ | :------------------------------------------------------------------------------------------------------- |
| [**`LTD_Sprint_1_Estudos_Guiados.pdf`**](docs/pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf)             | 📚 Cartilha Oficial | Especificação oficial do LTD Estácio contendo a Trilha 04, ritmo de 7 dias e perguntas obrigatórias.     |
| [**`PESQUISA.md`**](docs/pesquisa/PESQUISA.md)                                                       | 📐 Modelagem        | Formalização matemática do grafo $G = (V, E, w)$, matriz topológica, subgrafo PCD e análise de Dijkstra. |
| [**`DOCUMENTACAO_TRANSCRICAO_2026-10-10.md`**](docs/reunioes/DOCUMENTACAO_TRANSCRICAO_2026-10-10.md) | 🤝 Alinhamento      | Síntese analítica executiva da Pré-Sprint com decisões sobre internet lenta, modo texto e QR Codes.      |
| [**`ATA_REUNIAO_2026-10-10.md`**](docs/reunioes/ATA_REUNIAO_2026-10-10.md)                           | 📝 Atas             | Registro formal de conclusão da Pré-Sprint, pautas deliberadas e acordos de trabalho da equipe.          |
| [**`PLANO_DE_ACAO.md`**](docs/PLANO_DE_ACAO.md)                                                      | 🎯 Estratégia       | Cronograma de ação das Sprints 0 a 5, matriz de frentes técnicas e gestão de riscos operacionais.        |
| [**`PLANO_ENVIO_KANBAN.md`**](docs/PLANO_ENVIO_KANBAN.md)                                            | 📋 Governança Ágil  | Estrutura de Multi-Views no GitHub Projects, método MoSCoW, DoR, DoD, labels e configuração Docker.      |
| [**`ROADMAP.md`**](ROADMAP.md)                                                                       | 📅 Linha do Tempo   | Visão temporal completa das fases 0 a 5 do projeto.                                                      |
| [**`CONTRIBUTING.md`**](CONTRIBUTING.md)                                                             | 🛠️ Onboarding       | Guia prático de execução local (Docker `docker compose up` / Bun) e padrão de commits convencionais.     |

---

## 🏗️ Arquitetura Modular do Repositório (Monorepo Limpo)

O projeto adota uma arquitetura modular desacoplada inspirada em monorepos de engenharia de software de ponta, permitindo desenvolvimento paralelo sem conflitos de merge e preparando o código para eventual reaproveitamento futuro (ex: React Native na V2):

```text
Projeto-Tour-Virtual-pelo-Campus/
├── apps/
│   └── web/              # 🎨 Interface Web: Aplicação leve responsiva (HTML5, Vanilla CSS e DOM)
├── packages/
│   ├── core/             # ⚙️ Motor Algorítmico: Algoritmo de Dijkstra puro e parse de Query Params
│   └── data/             # 🗺️ Matriz Topológica: Catálogo de nós de Parangaba, arestas, pesos e acessibilidade
├── tests/
│   └── smoke.test.js     # 🧪 Suíte de testes de sanidade e ambiente nativo com Bun
├── docs/                 # 📚 Base de pesquisa, atas de reunião e planos de governança
├── Dockerfile            # 🐳 Containerização com Bun Alpine
├── docker-compose.yml    # 🚀 Execução em 1 comando na porta 3000
└── server.js             # 🌐 Servidor HTTP nativo de desenvolvimento
```

> **🛡️ Diretriz de Zero Código Prematuro:**  
> Nesta largada da Sprint 1, os módulos `apps/web/`, `packages/core/` e `packages/data/` contêm intencionalmente **apenas arquivos `.gitkeep` estruturais e zero código funcional pré-existente**. Isso garante que todo o desenvolvimento de código seja realizado pelos integrantes ao longo dos 7 dias da Sprint 1, cumprindo rigorosamente os critérios pedagógicos do LTD.

---

## Objetivo da Trilha

Conforme estabelecido nas páginas 10 e 11 do documento oficial do LTD (_Sprint 1 — Trilhas de Estudos Guiados_):

> _"A proposta é permitir que o aluno leia um QR Code, informe ou selecione a sala e receba uma rota até o destino. Nesta primeira sprint, a equipe deve dominar primeiro a lógica de uma aplicação web e entender como representar os ambientes do campus como pontos conectados."_

### Meta de Aprendizagem da Sprint 1:

Ao final da semana de capacitação (Ritmo de 7 Dias), a equipe deve dominar com profundidade e ser capaz de explicar com suas próprias palavras:

1. Como criar uma página web semântica e acessível (HTML5/Vanilla CSS).
2. Como ler escolhas do usuário e capturar a origem por QR Code via parâmetros de consulta na URL (`URLSearchParams`).
3. Como modelar corredores, escadas, rampas e salas de aula na forma de nós ($V$) e arestas ponderadas ($E, w$).
4. Como funciona o algoritmo de menor caminho (Dijkstra) aplicado à topologia física do campus.
5. Como defender o código na banca de avaliação do Dia 7 (todos os integrantes falando).

---

## O que Estudamos (Método de Estudo Ativo)

A equipe adota o **Método de Estudo de 5 Etapas** preconizado pelo LTD:

- **ESTUDAR:** Compreender o conceito teórico antes de tocar no código.
- **TESTAR:** Executar exemplos pequenos e isolados, observando o comportamento em tempo real.
- **EXPLICAR:** Descrever com as próprias palavras o funcionamento de cada linha.
- **REGISTRAR:** Documentar dificuldades, erros corrigidos e fontes consultadas.
- **APLICAR:** Adaptar o aprendizado para a regra de negócio real dos campi da Estácio.

---

## Conceitos Aprendidos & Perguntas Obrigatórias da Trilha 04

Respostas conceituais consolidadas pela equipe às 8 perguntas do LTD (página 10 do PDF):

|   Nº   | Pergunta Oficial da Trilha 04                                            | Resposta Técnica & Fundamentação no Projeto                                                                                                                                                                                                                     |
| :----: | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **25** | _Como uma página web recebe uma escolha do usuário?_                     | Através de elementos de formulário HTML (`<select>`, `<input>`, botões) ouvidos no JavaScript por escutadores de eventos (`addEventListener('change')` ou `'submit'`).                                                                                          |
| **26** | _O que um QR Code armazena?_                                             | Armazena uma cadeia de texto alfanumérica, que no nosso projeto é a URL direta da aplicação acrescida de parâmetros de consulta (ex: `https://.../index.html?polo=parangaba&origem=portaria_principal`).                                                        |
| **27** | _Como identificar a origem do aluno?_                                    | Lendo os parâmetros da URL no carregamento da página através da API nativa do navegador `window.location.search` e da interface `URLSearchParams`, sem necessidade de GPS ou login.                                                                             |
| **28** | _O que representa um nó no campus?_                                      | Um ponto notável ou de decisão no espaço físico: portas de salas, cruzamentos de corredores, portarias, coordenações, pés de escada e patamares de elevadores.                                                                                                  |
| **29** | _O que representa uma aresta?_                                           | A conexão transitável e direta entre dois nós adjacentes (um trecho contínuo de corredor, rampa ou escada), contendo peso (distância em metros) e propriedades físicas.                                                                                         |
| **30** | _Como representar corredores, escadas e salas?_                          | As salas e bifurcações de corredores são modeladas como nós ($V$). O corredor plano é uma aresta bidirecional com acessibilidade plena. A escada é uma aresta com atributo `acessivel: false`. O elevador ou rampa é uma aresta com atributo `acessivel: true`. |
| **31** | _O que significa menor caminho?_                                         | O trajeto entre o nó de origem e o nó de destino cujo somatório acumulado dos pesos das arestas percorridas ($\sum w$) é o menor valor numérico possível.                                                                                                       |
| **32** | _Por que Dijkstra só faz sentido depois de modelar o campus como grafo?_ | Porque o algoritmo de Dijkstra não opera sobre paredes ou desenhos soltos; ele exige matematicamente uma estrutura abstrata de dados composta por nós e arestas com custos definidos para calcular o relaxamento das distâncias mínimas.                        |

---

## Exercícios Realizados (Ritmo de 7 Dias da Trilha 04)

O cronograma de execução da equipe está estruturado de acordo com o ritmo oficial do LTD:

```text
[Dia 1: Web Básica] ──► [Dia 2: JavaScript] ──► [Dia 3: QR Code & URL] ──► [Dia 4: Grafos]
        │                       │                       │                       │
        ▼                       ▼                       ▼                       ▼
Página com destinos      Manipulação do DOM e    Leitura de parâmetros   Modelagem de nós e
simulados e formulário   exibição de dados       via URLSearchParams     arestas de Parangaba
                                                                                │
                                                                                ▼
[Dia 7: Apresentação] ◄── [Dia 6: Algoritmo] ◄── [Dia 5: Menor Caminho] ◄──────┘
        │                       │                       │
        ▼                       ▼                       ▼
Defesa em banca de 5min   Adaptação de Dijkstra   Resolução manual de
e entrega do repositório  com filtro acessível    rotas em grafo simples
```

- **Dia 1 (Web básica):** Criação da página inicial com formulários semânticos e opções de destino.
- **Dia 2 (JavaScript):** Leitura de seleções do usuário e atualização dinâmica do DOM.
- **Dia 3 (QR Code/URL):** Geração e leitura de QR Codes com parâmetros de origem identificada.
- **Dia 4 (Grafos):** Desenho da topologia de campo do campus Parangaba e conversão para JSON de nós e arestas.
- **Dia 5 (Menor caminho):** Resolução manual de trajetos sobre a matriz de adjacência do grafo.
- **Dia 6 (Algoritmo):** Implementação didática do Algoritmo de Dijkstra com suporte à chave de rota acessível (evitando escadas).
- **Dia 7 (Demonstração & Consolidação):** Apresentação ao vivo de 5 minutos com participação de todos os 4 membros e entrega do repositório.

---

## Mini Experimento da Sprint 1

Fluxo de execução do experimento funcional mínimo:

```text
[ QR Code Físico no Polo ]
            │
            ▼ (aponta câmera)
[ URL com Parâmetros: ?polo=parangaba&origem=portaria_principal ]
            │
            ▼ (captura automática de contexto)
[ Interface Web Leve (HTML/CSS/JS) ]
            │
            ▼ (aluno escolhe destino e se necessita de rampa/elevador)
[ Processamento no Grafo Topológico ]
            │
            ▼ (execução do Algoritmo de Dijkstra)
[ Rota Calculada e Instruções Passo a Passo Exibidas na Tela ]
```

---

## Como Executar Localmente

O repositório adota ferramentas profissionais de mercado para garantir governança contínua e paridade de ambiente:

### 1. Clonar o Repositório

```bash
git clone https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus.git
cd Projeto-Tour-Virtual-pelo-Campus
```

### 2. Execução em 1 Comando com Docker (Recomendado)

Não requer a instalação de nenhum runtime ou dependência local além do [Docker Desktop](https://www.docker.com/products/docker-desktop/):

```bash
docker compose up
```

Acesse **`http://localhost:3000`** no navegador (com recarregamento automático ativo).

### 3. Execução Nativa com Bun (Alternativa Local)

Caso prefira rodar no terminal do sistema operacional utilizando o **Bun** (`v1.4+`):

```bash
# Instala as dependências e ativa os hooks do Husky
bun install
bun run prepare

# Inicia o servidor local de desenvolvimento na porta 3000
bun run dev
```

### 4. Validação Rápida de Qualidade (Quality Gate)

```bash
# ⚡ Validação completa instantânea (Prettier + ESLint + Testes) em ~20ms:
bun run check

# 🛠️ Correção automática de formatação:
bun run check:fix
```

### 5. Simulação de Leitura de QR Code

Acesse a URL passando os parâmetros de origem e polo via Query String:

```text
http://localhost:3000/?polo=parangaba&origem=portaria_principal
```

---

## Dificuldades Encontradas & Desafios Mapeados

1. **Oscilação de Rede Móvel no Campus:** Identificação de pontos com sinal 3G/Wi-Fi fraco no interior dos blocos. A equipe adotou como diretriz manter a aplicação ultraleve (Vanilla Web pura, sem frameworks pesados, rotas legíveis em modo texto/SVG).
2. **Descarte de GPS Indoor:** O sinal de GPS sofre atenuação drástica dentro de edifícios de alvenaria e possui margem de erro inaceitável (30 a 50 metros). A ancoragem física via QR Code foi validada como a única alternativa precisa e viável para ambientes fechados.
3. **Nivelamento Técnico da Equipe:** Nem todos os integrantes tinham experiência prévia com grafos ou JavaScript. A esteira dos 7 dias e as reuniões de Terça e Sábado garantem suporte mútuo e aprendizado coletivo sem sobrecarga individual.

---

## Próximos Estudos (Preparação para a Sprint 2)

Conforme a esteira de evolução do LTD:

- **Sprint 2 (Prototipação & Interface Rica):** Construção do mapa interativo em vetor 2D (SVG) com seletor de pavimentos (Térreo, 1º e 2º andares) e prototipagem no Figma baseada nos dados do formulário de alunos.
- **Sprint 3 (Desenvolvimento):** Expansão da malha de nós para o Polo Centro e integração das rotas de campo completas.
- **Sprint 4 (Integração & Offline-First):** Transformação em PWA com armazenamento em cache para funcionamento 100% offline.
- **Sprint 5 (Testes de Campo & Entrega Final):** Validação física no campus com calouros reais e apresentação final ao LTD.
