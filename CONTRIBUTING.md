# 🛠️ Guia de Contribuição — Tour Virtual pelo Campus

Seja bem-vindo(a) ao repositório oficial do projeto **Tour Virtual pelo Campus**, desenvolvido no **Laboratório de Transformação Digital (LTD) — Estácio Ceará**.

Este guia estabelece os padrões de engenharia, configuração de ambiente, governança no GitHub e fluxo colaborativo para que toda a equipe trabalhe com consistência utilizando **Bun**, **Vite** e **OpenLayers**.

---

## 1. Configuração do Ambiente Local

> [!IMPORTANT]
> **Regra de Ouro da Camada de Dados (Cenário B):** Os integrantes das frentes de Front-end Web, Construção Esquelética dos Polos e Modelagem Geométrica **não precisam instalar PostgreSQL nem PostGIS**. O banco espacial opera apenas no ambiente de curadoria de dados (Paulo Henrique), que exporta os arquivos **GeoJSON** e grafos estáticos diretamente para [`apps/web/public/data/`](apps/web/public/data/).

### ⚡ Opção A: Execução da Aplicação Web (Vite + OpenLayers) — Recomendado para Desenvolvimento

O front-end ativo do projeto reside em `apps/web` e utiliza **Vite** com _Hot Module Replacement (HMR)_ via **Bun (`v1.2+`)**:

1. **Pré-requisitos:**
   - **Bun** (`v1.2+` — recomendado `v1.4+`):
     - **Linux / macOS:** `curl -fsSL https://bun.sh/install | bash`
     - **Windows (PowerShell):** `powershell -c "irm bun.sh/install.ps1 | iex"`
   - **Git** configurado com sua conta do GitHub.
2. **Instalação e ativação dos hooks (na raiz do repositório):**
   ```bash
   bun install
   bun run prepare
   ```
   > 💡 O **Husky** valida formatação e lint no `pre-commit` (`lint-staged`) e o padrão de mensagem no `commit-msg` (`commitlint`).
3. **Instalação e execução do módulo web (`apps/web`):**
   ```bash
   cd apps/web
   bun install
   bun run dev
   ```
   Acesse a URL exibida pelo Vite no terminal (por padrão `http://localhost:5173`).

---

### 🐳 Opção B: Inicialização com Docker ou Servidor Raiz (Porta 3000)

Para subir o ambiente containerizado padronizado da raiz sem instalar dependências locais:

```bash
# 1. Clone o repositório
git clone https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus.git
cd Projeto-Tour-Virtual-pelo-Campus

# 2. Suba o container na porta 3000
docker compose up
```

- Para rodar a verificação de qualidade dentro do container:
  ```bash
  docker compose run --rm web bun run check
  ```
- Caso prefira rodar o servidor HTTP auxiliar da raiz (`server.js`) diretamente com Bun:
  ```bash
  bun run dev
  ```

---

## 2. Fluxo do Time e Modelo Kanban (GitHub Projects)

O time opera sob um fluxo visual no **GitHub Projects** integrado às issues do repositório, com delegação e acompanhamento técnico conduzidos pelo **Tech Leader (Hermeson Alessandro)**:

```text
[ 📋 Backlog ] ──► [ 🎯 Ready ] ──► [ 🟡 In Progress ] ──► [ 🔍 In Review (PR) ] ──► [ 🟢 Done ]
```

| Coluna             | Regra de Movimentação                                                                        |
| :----------------- | :------------------------------------------------------------------------------------------- |
| **Backlog**        | Demandas, ideias e melhorias cadastradas aguardando refinamento.                             |
| **Ready**          | Tarefa refinada na reunião semanal, com objetivo claro e critérios de aceite (**DoR**).      |
| **In Progress**    | Desenvolvedor atribuído e branch criada. **Limite de WIP:** 1 a 2 tarefas ativas por pessoa. |
| **In Review (PR)** | Pull Request aberto apontando para `main`, com CI verde e revisão solicitada.                |
| **Done**           | PR aprovado, CI em 🟢 **PASS** e mesclado na `main` (**DoD**).                               |

---

## 3. Padrão de Branches

**Nunca realize commits diretamente na branch `main`.** Todo trabalho deve ser isolado em uma branch temática criada a partir da `main` atualizada:

```bash
git checkout main
git pull origin main
git checkout -b <prefixo>/<nome-da-tarefa>
```

| Prefixo     | Finalidade                                           | Exemplo                        |
| :---------- | :--------------------------------------------------- | :----------------------------- |
| `feat/`     | Nova funcionalidade ou camada de mapa                | `feat/rota-acessivel-pcd`      |
| `fix/`      | Correção de defeito ou rota inconsistente            | `fix/trata-parametro-vazio`    |
| `docs/`     | Atualização de documentação                          | `docs/atualiza-roadmap-polos`  |
| `style/`    | Ajustes visuais de CSS ou formatação                 | `style/layout-painel-lateral`  |
| `refactor/` | Melhoria interna de código sem alterar comportamento | `refactor/simplifica-grafo`    |
| `chore/`    | Configurações de ferramentas, dependências ou CI     | `chore/atualiza-regras-eslint` |

---

## 4. Padrão de Commits Semânticos (_Conventional Commits_)

O repositório utiliza **Commitlint** e **Husky** com postura educativa:

> [!TIP]
> Pequenos desvios geram apenas **warnings consultivos** no terminal. O **único bloqueio efetivo** ocorre em commits vazios ou descrições vagas com menos de 6 caracteres (ex.: `feat(web): ok`).

### Estrutura Padrão

- **Tipo e Escopo em Inglês:** `feat`, `fix`, `docs`, `style`, `refactor`, `chore` com escopos como `web`, `map`, `geo`, `data`, `core`, `docs`.
- **Descrição em Português:** Clara, objetiva e no infinitivo ou presente.

```text
<tipo>(<escopo>): <descrição objetiva em português>
```

**Exemplos válidos:**

```text
feat(web): adicionar seletor de pavimentos no mapa
feat(map): renderizar camada do terreo com openlayers
feat(data): disponibilizar esqueleto geojson do polo via corpvs
fix(web): corrigir projecao de segmento em juncao de corredor
docs(readme): atualizar frentes tecnicas e lideranca
```

---

## 5. Scripts e Comandos de Qualidade (Bun)

Antes de abrir seu Pull Request, execute os comandos na **raiz do repositório**:

```bash
# ⚡ Validação completa (Prettier + ESLint + Testes Bun)
bun run check

# 🛠️ Correção automática de formatação e regras de lint
bun run check:fix

# Comandos individuais:
bun run format:check
bun run lint
bun test
```

---

## 6. Processo de Abertura de Pull Request (PR)

1. Envie sua branch para o repositório remoto:
   ```bash
   git push -u origin feat/sua-funcionalidade
   ```
2. Abra o **Pull Request** no GitHub apontando para `main`.
3. Preencha o template oficial ([`.github/pull_request_template.md`](.github/pull_request_template.md)):
   - **Resumo:** O que foi alterado e qual problema resolve.
   - **Evidências:** Passos de teste, capturas de tela ou logs de `bun run check`.
   - **Kanban:** Vincule a issue com `Closes #ID`.
4. Confirme que o **GitHub Actions CI (Bun)** finalizou com status 🟢 **PASS**.
5. Solicite revisão do **Tech Leader (Hermeson Alessandro)** e/ou do responsável técnico da frente relacionada.
6. Após aprovação, o merge é feito via **Squash and Merge** para manter o histórico da `main` limpo e linear.

---

## 7. Guia Rápido das Skills de IA da Equipe (`study`, `dev`, `exec`)

O repositório inclui **3 Skills oficiais** em [`skills/`](skills/) para apoiar estudo, implementação e revisão pré-commit:

| Skill          | Quando Acionar                                             | O Que Entrega na Prática                                                                                                             |
| :------------- | :--------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------- |
| 📚 **`study`** | Antes de codar ou ao revisar conceitos do projeto          | Diagnóstico do nível, roteiro de estudo, consulta a docs oficiais e registro local em `ESTUDO/<Assunto>/` (pasta ignorada pelo Git). |
| 🛠️ **`dev`**   | Durante desenvolvimento de telas, camadas GeoJSON ou rotas | Co-piloto técnico focado em **KISS** e **YAGNI**, adaptado à frente do integrante.                                                   |
| 🛡️ **`exec`**  | Ao concluir uma tarefa, antes de commitar e abrir PR       | Auditoria em 4 dimensões (branch, bloqueio da pasta `ESTUDO/`, `bun test` e aderência ao escopo) com comandos prontos de commit.     |

```text
[ 📚 1. study ] ────────► [ 🛠️ 2. dev ] ────────► [ 🛡️ 3. exec ]
Estuda o conceito         Implementa no código     Valida testes/branch e
localmente em ESTUDO/     com foco KISS/YAGNI      gera o commit + PR limpo
```
