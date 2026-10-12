# Ata de Reunião — Conclusão da Pré-Sprint & Próximos Passos

**Projeto:** Tour Virtual pelo Campus — LTD Estácio Ceará  
**Data:** 10 de outubro de 2026 (Sábado)  
**Horário:** ~15h30 – 16h45  
**Canal:** Chamada de Voz/Vídeo (Discord / Gravação Oficial)  
**Registro Fonte:** Gravação e Alinhamento Oficial da Equipe (Discord / LTD)

---

## 1. Participantes Presentes

| Nome                                   | Papel / Atuação                                             |
| :------------------------------------- | :---------------------------------------------------------- |
| **Paulo Henrique de Araújo Rodrigues** | Liderança Técnica / Tech Lead do Projeto                    |
| **Ítalo Lima**                         | Representante da Gestão LTD / Articulação Institucional     |
| **Yuri Andrade**                       | Desenvolvedor / Mapeamento Espacial e Topológico            |
| **Victor Valentim**                    | Desenvolvedor / Back-end, Lógica de Grafos e Requisitos     |
| **Isabelle Lara**                      | Desenvolvedora / Front-end, Acessibilidade e Pesquisa de UX |

_Nota: Registro de saída dos integrantes Washington e Lucas da equipe geral do LTD._

---

## 2. Pautas da Reunião

1. Balanço da semana e fechamento formal da **Pré-Sprint (Sprint 0)**.
2. Apresentação do mapeamento de campo realizado no campus Parangaba.
3. Análise preliminar do formulário de levantamento de requisitos com alunos.
4. Discussão técnica de arquitetura frente às limitações reais de infraestrutura do campus.
5. Definição do escopo da **V1 (MVP)** vs. **V2 (Futuras iterações)**.
6. Alinhamento sobre contato com projeto paralelo em React Native (Fábio).
7. Metodologia de trabalho da equipe (GitHub Projects, Branches, Pull Requests, Dailies).
8. Rituais e cadência semanal oficial (Terça-feira e Sábado).

---

## 3. Discussões e Relatos Apresentados

### 3.1. Mapeamento de Campo no Campus Parangaba (Yuri)

- **Ação realizada:** Visita técnica presencial na quinta-feira para registrar e geolocalizar os pontos-chave do campus.
- **Ferramenta utilizada:** Google Earth (visualização superior e volumetria externa).
- **Pontos catalogados:** Bloco H, Bloco F, Bloco E, Bloco D, Bloco C, Coordenações de Cursos, Pracinha dos Alunos, Sala de Matrícula, Hub de Carreiras, Entrada Principal, Estacionamento, Biblioteca e Auditório.
- **Observação:** O mapeamento externo oferece uma visão macro excelente, mas não cobre a complexidade vertical interna (térreo, 1º e 2º pavimentos).

### 3.2. Análise do Formulário de Requisitos (Victor)

- **Status atual:** 3 respostas iniciais recebidas na planilha.
- **Diagnóstico qualitativo:** Retornos demonstram forte necessidade da solução. Destaque especial para a confusão relatada na localização dos **Laboratórios** (muitos blocos e salas distintas no subsolo/térreo).

### 3.3. Restrição Severa de Infraestrutura: Conectividade (Isabelle & Paulo)

- **Problema identificado:** A rede Wi-Fi/dados móveis da Estácio apresenta sinal instável ou nulo em corredores internos e laboratórios ("internet de padaria").
- **Solução proposta por Isabelle:** Solução com carregamento ultraleve, com fallback para rotas em modo texto ou mapa vetorial estático/compacto ("próxima à cantina, salas 101 a 106 à esquerda"), sem depender de conexões pesadas.

### 3.4. Avaliação de Tecnologias de Posicionamento (Paulo & Yuri)

- **Descarte de GPS:** O sinal de GPS possui margem de erro de 30 a 50 metros em ambientes indoor, além de forte atenuação estrutural por paredes de concreto. Inviável para wayfinding interno de salas.
- **Confirmação de QR Codes:** A leitura de QR Codes físicos em pontos de decisão no campus atuará como âncora precisa de localização (ponto de origem injetado via Query Params na URL).

### 3.5. Modelo de Visualização: 2D vs. 3D

- **Decisão:** O foco da V1 será estritamente em um modelo 2D interativo leve (vetorial SVG / linhas de planta) com alta acessibilidade (WCAG) e seletor de andares (Térreo, 1º e 2º).
- **3D:** Fica reservado para o roadmap futuro (V2/V3), pois demanda modelador 3D experiente e pode comprometer o tempo de carregamento em redes lentas.

### 3.6. Contato com Projeto em React Native (Ítalo & Victor)

- O aluno Fábio (Estácio) mencionou ter desenvolvido uma base mobile.
- **Ação acordada:** Ítalo tentará contato com ele até a próxima semana para avaliar se há código, dados ou topologia reaproveitável, sem paralisar o planejamento da equipe do LTD.

---

## 4. Decisões Técnicas e Metodológicas Aprovadas

1. **Arquitetura da Aplicação:** Web App responsivo, estático e ultraleve (HTML5, Vanilla CSS, JS puro ES6+), evoluindo para PWA com capacidade offline e cache inteligente.
2. **Plataforma de Gestão de Tarefas:** Adoção oficial do **GitHub Projects** integrado ao repositório [`LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus`](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus):
   - Colunas: _Backlog_, _Ready_, _In Progress_, _Done_.
   - Atribuição direta de responsáveis às issues.
   - Organização de Milestones por Sprint.
3. **Fluxo Git:** Desenvolvimento orientado a branches secundárias com abertura de Pull Requests (PR) e revisão de código antes do merge na branch `main`.
4. **Comunicação e Dailies:**
   - Dailies assíncronas no Discord da equipe (para acompanhamento da gestão LTD/Melvi/Abraão sem interrupções constantes).
   - Apoio técnico contínuo entre os membros, nivelando conhecimentos de Git, Web e boas práticas com IA.

---

## 5. Rituais e Cadência Semanal Fixada

- **Terça-feira (~11h00, imediatamente após a Reunião Geral do LTD):**
  - _Objetivo:_ Reunião rápida (< 30 min) de planejamento, definição das entregas da Sprint e distribuição de tarefas de acordo com as afinidades dos membros.
- **Sábado (16h00):**
  - _Objetivo:_ Alinhamento de fechamento da semana, demonstração do progresso, resolução de impedimentos e geração do relatório semanal.

---

## 6. Próximos Passos Imediatos (Para Terça-feira, 13/10/2026)

- [x] Estruturar as pastas de documentação e relatórios do projeto no repositório oficial.
- [x] Atualizar o `README.md` com a nominata real da equipe e instruções claras de execução.
- [x] Sincronizar o `ROADMAP.md` formalizando o encerramento da Pré-Sprint e a largada da Sprint 1.
- [ ] Membros da equipe enviarem no Discord suas principais afinidades técnicas e áreas de conforto (front-end, back-end, dados, design).
- [ ] Ítalo verificar a viabilidade da apresentação do projeto do Fábio.
- [ ] Realizar a reunião de largada da Sprint 1 na terça-feira (13/10) com o backlog inicial no GitHub Projects.
