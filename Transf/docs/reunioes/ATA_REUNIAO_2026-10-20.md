# Ata de Reunião — Reinício, Modelagem e Realinhamento Definitivo do Projeto

**Projeto:** Tour Virtual pelo Campus — LTD Estácio Ceará  
**Data:** 20 de outubro de 2026 (Terça-feira)  
**Horário:** ~16h00 – 17h00  
**Canal:** Chamada de Voz/Vídeo (Discord / Gravação Oficial)  
**Arquivo de Transcrição Fonte:** [`docs/reunioes/Reinício e Modelagem do Projeto Transcript.txt`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/reunioes/Rein%C3%ADcio%20e%20Modelagem%20do%20Projeto%20Transcript.txt)

---

## 1. Participantes Presentes

| Nome | Papel / Atuação |
| :--- | :--- |
| **Paulo Henrique de Araújo Rodrigues** | Tech Lead do Projeto / DevOps & Arquitetura |
| **Victor Valentim** | Desenvolvedor / Back-end, Lógica de Grafos & Integração |
| **Ítalo Lima** | Representante da Gestão LTD / Articulação Institucional |
| **Hermerson** | Responsável Técnico & Articulação Direta com a Coordenação (Prof. Abraão) |

---

## 2. Contexto do Alinhamento Geral com o Prof. Abraão

1. **Revisão Geral dos Projetos do LTD:**
   * O Prof. Abraão realizou uma checagem geral de status projeto a projeto no laboratório.
   * Foi pontuado que o projeto de Tour Virtual precisava acelerar sua apresentação prática em relação a outras equipes (automação e reserva de labs) que já apresentavam protótipos funcionais.
2. **Avaliação Crítica do Projeto do Fábio (EstacioGo):**
   * A coordenação (Prof. Abraão) avaliou o projeto do Fábio e **não aprovou o direcionamento visual e de fluxo**: excesso de cliques, interface carregada, complexidade desnecessária para calouros (cadastro de professores, diâmetro de salas, banco de dados pesado) e arquitetura incompatível com a entrega ágil exigida.
   * O aplicativo React Native com Three.js apresentava dificuldades de manutenção, corredores quebrados no mapa e dependência de um único desenvolvedor.
3. **Decisão Oficial e Definitiva:**
   * Com o aval conjunto de Hermerson, Prof. Abraão, Ítalo e a equipe técnica (Paulo e Victor), **o EstacioGo foi oficialmente descontinuado e descartado do laboratório**.
   * O projeto recomeça **oficialmente do ZERO**, retomando a arquitetura web pura, ágil e acessível desenhada pela equipe no repositório [`Projeto-Tour-Virtual-pelo-Campus`](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus.git).

---

## 3. Deliberações e Decisões Técnicas

### 3.1. Retorno à Base Oficial (`Projeto-Tour-Virtual-pelo-Campus`)
* Retomada integral da estrutura modular monorepo que já estava configurada:
  * `apps/web/`: Aplicação web leve em HTML5, Vanilla CSS e Vanilla JS (ESM).
  * `packages/core/`: Algoritmo de Dijkstra determinístico e parser de parâmetros de URL.
  * `packages/data/`: Matriz topológica de nós, arestas e distâncias reais do campus Parangaba.
* Esteira de qualidade preservada: Bun nativo, Docker (`docker compose up`), ESLint, Prettier e Husky.

### 3.2. Entrada de Hermerson como Responsável Técnico & Gestão
* Hermerson assume o papel de **Responsável Técnico / Alinhamento de Gestão** junto ao Prof. Abraão.
* Essa inclusão desonera o Tech Lead (Paulo) do desgaste de articulação burocrática, permitindo que Paulo e a equipe foquem 100% na mentoria, código e modelagem.

### 3.3. Criação do Sistema de SKILLs para Evitar Alucinações
* Decisão liderada por Paulo Henrique de incorporar uma pasta de **SKILLs pedagógicas estruturadas com perfil de instrutor sênior**:
  1. `ltd-tour-instrutor`: Guia mestre, contexto, papéis e salvaguardas anti-alucinação.
  2. `algoritmo-dijkstra-indoor`: Engenharia de grafos, acessibilidade PCD e testes em Bun.
  3. `topologia-mapeamento-campus`: Mapeamento das salas, eixos de corredor (*centerlines*) e SVG.
  4. `ui-ux-acessibilidade-web`: Padrão visual WCAG AAA, busca instantânea e contraste solar.
  5. `governanca-git-esteira`: Fluxo Trunk-Based, Conventional Commits e guia de PRs para iniciantes.

### 3.4. Distribuição das Frentes Práticas para a Sprint 1
* **Paulo Henrique (Tech Lead & Frontend):** Desenvolvimento ativo no código da aplicação web PWA (`apps/web`), renderização interativa SVG, responsividade mobile e acessibilidade WCAG AAA.
* **Victor Valentim (Engenharia & Integração Core):** Implementação no código do algoritmo de Dijkstra em `packages/core` e integração das duas vertentes (conectando os dados topológicos à interface).
* **Isabelle Lara & Yuri Andrade (Modelagem & Contexto Espacial):** Levantamento de campo, garantia da integridade do mapa, conferência de salas/eixos do campus e adequação da base de dados (`packages/data`).
* **Hermerson:** Validação de entregáveis, critérios de aceite e reporte formal à coordenação (Prof. Abraão).
* **Ítalo Lima:** Gestão de rituais e facilitação de demandas no LTD.

---

## 4. Próximos Passos Imediatos & Prazos

1. **Desenvolvimento Paralelo:** Estruturação simultânea de todas as frentes de código (Paulo no Frontend, Victor no Core/Integração) enquanto Isabelle e Yuri garantem a modelagem do mapa.
2. **Prioridade de Campo:** Foco total e prioritário no **Polo Parangaba** como piloto oficial; após homologação, replicação no **Polo Via Corpvs**.
3. **Padronização de Ambiente:** Garantir que todo o time clone e rode a base limpa do repositório em suas máquinas via `docker compose up` ou `bun run dev`.
4. **Novo Prazo Oficial:** Entrega estimada para **em torno de Fevereiro** (início do semestre 2027.1 / recepção dos calouros).
5. **Rituais:** Realizar reuniões semanais regulares no Discord para acompanhamento contínuo da Sprint 1 e reporte formal via Hermerson.
