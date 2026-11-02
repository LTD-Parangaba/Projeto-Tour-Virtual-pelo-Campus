# Guia de Contribuição — Tour Virtual pelo Campus

Seja bem-vindo(a) ao repositório oficial do projeto **Tour Virtual pelo Campus**, desenvolvido no **Laboratório de Transformação Digital (LTD) — Estácio Ceará**.

Este guia estabelece os padrões de engenharia, governança no GitHub e fluxo colaborativo para que todos os integrantes trabalhem em sintonia, sem conflitos e com alto padrão de qualidade, utilizando **Bun** como runtime e gerenciador de pacotes oficial.

---

## 1. Configuração do Ambiente Local

O projeto suporta duas formas de execução local: **via Docker** (recomendado para inicialização em 1 comando com zero configuração) ou **via Bun nativo** (para quem prefere rodar direto no sistema operacional).

> 💡 **Regra de Ouro da Camada de Dados (Cenário B):** Os integrantes da equipe de Frontend/Web (Hermeson, Isabelle, Victor) e de Modelagem Geométrica (geolib - Yuri) **NÃO precisam instalar PostgreSQL nem PostGIS**. O banco de dados roda exclusivamente no ambiente isolado do Tech Lead, que exporta arquivos estáticos em formato GeoJSON canônico direto para a pasta de dados (pps/web/public/data/). A equipe precisa apenas rodar a aplicação web normalmente!
> 💡 **Regra de Ouro da Camada de Dados (Cenário B):** Os integrantes da equipe de Frontend/Web (Hermeson, Isabelle, Victor) e de Modelagem Geométrica (geolib - Yuri) **NÃO precisam instalar PostgreSQL nem PostGIS**. O banco de dados roda exclusivamente no ambiente isolado do Tech Lead, que exporta arquivos estáticos em formato GeoJSON canônico direto para a pasta de dados (pps/web/public/data/). A equipe precisa apenas rodar a aplicação web normalmente!

---

### 🐳 Opção A: Inicialização em 1 Comando com Docker (Recomendado)

Se você já possui o [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado, não é necessário instalar nenhum runtime ou dependência na sua máquina:

```bash
# 1. Clone o repositório
git clone https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus.git
cd Projeto-Tour-Virtual-pelo-Campus
# 2. Suba o ambiente completo com um único comando
docker compose up
```

- A aplicação estará disponível imediatamente em **`http://localhost:3000`**.
- O container conta com **hot-reload** automático: qualquer alteração nos arquivos locais refletirá no navegador sem reiniciar o container.
- Para rodar a verificação de qualidade dentro do container:
  ```bash
  docker compose run --rm web bun run check
  ```

---

### ⚡ Opção B: Inicialização Nativa com Bun

Caso prefira rodar diretamente no seu terminal:

1. **Pré-requisitos:**
   - **Bun** (v1.2+ — recomendado v1.4+):
     - **Windows (PowerShell):** `powershell -c "irm bun.sh/install.ps1 | iex"`

     - **Linux / macOS:** `curl -fsSL https://bun.sh/install | bash`
   - **Git** configurado com seu e-mail do GitHub.
2. **Instalação das dependências:**
   ```bash
   bun install
   ```
3. **Ativação dos Git Hooks (Husky):**

   ```bash
   bun run prepare
   ```

   > 💡 O Husky valida automaticamente formatação e linter no `pre-commit` (`lint-staged`) e o formato da mensagem de commit no `commit-msg` (`commitlint`).

4. **Execução do Servidor de Desenvolvimento:**

   ```bash
   bun run dev
   ```

   Acesse **`http://localhost:3000`** com recarregamento automático a cada alteração salva.

---

## 2. Fluxo do Time e Modelo Kanban (GitHub Projects)

O time opera sob um fluxo visual no **GitHub Projects** integrado às issues do repositório:

```text
[ 📋 Backlog ] ──► [ 🎯 Ready ] ──► [ 🟡 In Progress ] ──► [ 🔍 In Review (PR) ] ──► [ 🟢 Done ]
```

### Regras de Movimentação de Cards:

1. **Backlog:** Ideias e tarefas brutas cadastradas para o projeto.
2. **Ready (Pronto para puxar):** A tarefa foi refinada na reunião de Terça-feira, tem objetivo claro e critérios de aceite definidos (**Definition of Ready - DoR**).
3. **In Progress (Em andamento):** O desenvolvedor atribui a issue a si mesmo e cria a branch correspondente. **Limite de WIP:** máximo de 1 a 2 tarefas ativas por integrante simultaneamente.
4. **In Review (Em revisão):** O desenvolvedor abre o Pull Request. O GitHub Actions roda o CI via Bun e os revisores (Tech Lead / pares) são notificados.
5. **Done (Concluído):** O PR passou no CI (🟢 PASS), foi revisado, aprovado e mesclado na branch principal (**Definition of Done - DoD**).

---

## 3. Padrão de Branches

**Nunca realize commits diretamente na branch `main`.** Todo trabalho deve ser isolado em uma branch temática criada a partir da `main` atualizada:

```bash
# Atualize sua main antes de começar
git checkout main
git pull origin main
# Crie sua branch de trabalho
git checkout -b <prefixo>/<nome-da-tarefa>
```

### Prefixos Obrigatórios:

| Prefixo     | Finalidade                                       | Exemplo                        |
| ----------- | ------------------------------------------------ | ------------------------------ |
| `feat/`     | Nova funcionalidade ou entrega de estudo         | `feat/captura-url-origem`      |
| `fix/`      | Correção de defeito ou rota quebrada             | `fix/trata-parametro-vazio`    |
| `docs/`     | Atualização de documentação ou relatórios        | `docs/guia-dia-4-grafos`       |
| `style/`    | Ajustes visuais de CSS ou formatação             | `style/paleta-dark-ltd`        |
| `refactor/` | Melhoria interna de código sem mudar a regra     | `refactor/simplifica-dijkstra` |
| `chore/`    | Configurações de ferramentas, dependências ou CI | `chore/atualiza-regras-eslint` |

---

## 4. Padrão de Commits Semânticos (_Conventional Commits_)

O repositório utiliza **Commitlint** e **Husky** com uma abordagem **leve e educativa**.

> 💡 **Postura Leve:** Pequenos desvios (como letras maiúsculas, tipos alternativos ou ponto no final) geram apenas **alertas consultivos (warnings)** no terminal e **NÃO bloqueiam o commit**.  
> 🛑 **Único Bloqueio Efetivo:** Commits vazios ou com descrições sem sentido/vagas (como `feat(web): ok`).

### 📌 Estrutura Sugerida (Modelo Híbrido LTD):

- **Tipo e Escopo em Inglês:** Padrão canônico universal (`feat`, `fix`, `docs`, `web`, `core`, etc.).
- **Descrição em Português:** O que foi feito em português claro.

```text
<tipo>(<escopo>): <o que foi feito em português>
```

### Exemplos Válidos (Aprovados sem bloqueio):

```text
feat(web): adicionar seletor de pavimentos no mapa
feat(map): renderizar camada do terreo com openlayers
feat(geo): integrar calculo de proximidade com geolib
feat(core): implementar calculo de menor caminho com dijkstra
chore(data): exportar featurecollection geojson do bloco f
fix(web): corrigir contraste de cores no tema claro
docs(readme): atualizar instrucoes de onboarding da equipe
```

### O Que é Bloqueado (Erro Crítico):

```text
❌ feat(web): ok              (Bloqueado: descrição vaga com menos de 6 letras)
❌ ok                         (Bloqueado: sem tipo e sem descrição)
❌ feat(web):                 (Bloqueado: descrição vazia)
```

---

## 5. Scripts e Comandos de Qualidade (Bun)

Antes de abrir seu Pull Request, execute os comandos abaixo com o Bun para validar seu código localmente:

```bash
# ⚡ Validação rápida completa (Formatação + Lint + Testes) de uma só vez:
bun run check
# 🛠️ Corrige automaticamente a formatação e pequenos ajustes de linter:
bun run check:fix
# Ou execute individualmente se preferir:
bun run lint          # Apenas checagem do linter
bun run format:check  # Apenas checagem de formatação
bun test              # Apenas suíte de testes unitários
```

---

## 6. Processo de Abertura de Pull Request (PR)

1. Faça o push da sua branch para o repositório remoto:

   ```bash
   git push -u origin feat/sua-funcionalidade
   ```

2. Abra o Pull Request na interface do GitHub apontando para a branch `main`.
3. Preencha o Pull Request utilizando o guia orientativo contínuo (`.github/pull_request_template.md`):
   - **Resumo:** Descreva o que foi implementado e a motivação técnica/estudo.
   - **Evidências:** Explique como validar e anexe capturas de tela ou logs de execução sempre que possível.
   - **Kanban:** Vincule a Issue correspondente utilizando `Closes #ID` para fechar o card automaticamente no quadro.
4. Verifique a execução do **GitHub Actions CI (Bun)**:
   - O pipeline executará automaticamente o ESLint, Prettier e validação de testes sob o ambiente Bun.
   - Apenas PRs com status 🟢 **PASS** estão elegíveis para merge.
5. Solicite a revisão do Tech Lead (`@paulohrodrigues`) e/ou do colega responsável pela frente de atuação.
6. Após aprovação formal, o PR será mesclado via **Squash and Merge**, mantendo o histórico da `main` conciso e linear.

---

## 7. Guia Rápido das 3 Skills de IA da Equipe (`study`, `dev`, `exec`)

O repositório já conta com **3 Skills oficiais** na pasta [`skills/`](skills/) para apoiar o estudo individual/em grupo, o desenvolvimento guiado e a validação pré-envio:

| Skill          | Quando Acionar                                                                                                                | O Que Ela Faz na Prática                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| :------------- | :---------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 📚 **`study`** | Antes de codar ou quando quiser aprender/revisar qualquer tecnologia, algoritmo ou conceito usando o projeto como referência. | Faz um diagnóstico rápido do seu nível e estilo de aprendizado, mostra a ementa completa antes de começar, consulta a documentação oficial (Context7/Web), salva todo o estudo e suas dúvidas respondidas em arquivos modulares dentro de `ESTUDO/<Assunto>/` (pasta local ignorada pelo Git que **nunca sobe para o GitHub**) e fecha cada tópico com resumo, sabatina rápida e opção de gerar **Kit NotebookLM (Podcast)** ou **Slides de Apresentação**. |
| 🛠️ **`dev`**   | Durante a construção de funcionalidades, modelagem do grafo, criação de telas, estilização CSS ou testes.                     | Atua como co-piloto técnico e professor mentor respeitando os princípios **KISS** e **YAGNI**, adaptando as explicações à frente de cada integrante e recomendando a skill `exec` ao finalizar a implementação.                                                                                                                                                                                                                                             |
| 🛡️ **`exec`**  | Sempre que terminar uma tarefa e quiser validar se está tudo pronto antes de fazer `git commit` e abrir o Pull Request.       | Executa o HealthCheck neutro em 4 dimensões (verifica se você está fora da `main`, garante que a pasta local `ESTUDO/` não entre no commit, roda `bun test` e checa aderência à Sprint), devolvendo um mini-resumo e os comandos prontos de commit semântico e push.                                                                                                                                                                                        |

### Fluxo Recomendado no Dia a Dia:

```text
[ 📚 1. study ] ────────► [ 🛠️ 2. dev ] ────────► [ 🛡️ 3. exec ]
Estuda o conceito         Implementa no código     Valida testes/branch e
localmente em ESTUDO/     com foco KISS/YAGNI      gera o commit + PR limpo
```
