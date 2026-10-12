# Guia de Contribuição — Tour Virtual pelo Campus

Seja bem-vindo(a) ao repositório oficial do projeto **Tour Virtual pelo Campus**, desenvolvido no **Laboratório de Transformação Digital (LTD) — Estácio Ceará**.

Este guia estabelece os padrões de engenharia, governança no GitHub e fluxo colaborativo para que todos os integrantes trabalhem em sintonia, sem conflitos e com alto padrão de qualidade, utilizando **Bun** como runtime e gerenciador de pacotes oficial.

---

## 1. Configuração do Ambiente Local

O projeto suporta duas formas de execução local: **via Docker** (recomendado para inicialização em 1 comando com zero configuração) ou **via Bun nativo** (para quem prefere rodar direto no sistema operacional).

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

O repositório utiliza **Commitlint** e **Husky** para garantir histórico limpo e auditável. Commits fora do padrão serão bloqueados automaticamente.

### Estrutura da Mensagem:

```text
<tipo>(<escopo-opcional>): <descrição em minúsculas e no presente>
```

### Tipos Permitidos:

- `feat`: Adiciona uma nova funcionalidade ao sistema.
- `fix`: Corrige um bug ou inconsistência.
- `docs`: Modificações exclusivamente em arquivos de documentação (`README.md`, `docs/`, etc.).
- `style`: Ajustes de formatação, ponto e vírgula, indentação (sem afetar lógica de código).
- `refactor`: Refatoração de código que não altera funcionalidade nem corrige bug.
- `test`: Adição ou refatoração de testes.
- `chore`: Mudanças no processo de build, dependências ou ferramentas de suporte.

### Exemplos Válidos:

```text
feat(url): adiciona leitura de query params para ancoragem de qr code
docs(sprint-1): documenta respostas conceituais das perguntas 25 a 32
fix(rotas): corrige condicional de descarte de escadas em rota acessivel
chore: adiciona configuracoes de ci com bun e templates de pull request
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
