# Ata de Reunião — 1° Encontro Semanal: Validação de Ambiente, Resiliência Offline e Estruturação de Backlog

**Projeto:** Tour Virtual pelo Campus — LTD Estácio Ceará  
**Data:** 31 de outubro de 2026 (Sábado)  
**Horário:** 08h53 – 10h12 GMT-03:00 (Duração: 01h19min)  
**Canal:** Google Meet (Gravado)  
**Arquivo Fonte / Gravação:** Google Drive Institucional LTD (`Anotações - 1° Encontro - 31_10_2026 - 09H - Fim de Semana.docx`)

---

## 1. Participantes Presentes

| Nome | Papel / Atuação |
| :--- | :--- |
| **Hermeson Alessandro Melo de Sousa** | Gestão & Articulação Institucional (Comunicação direta com a Coordenação e Prof. Abraão) |
| **Paulo Henrique de Araújo Rodrigues** | Tech Lead / Engenharia de Dados Espaciais, Infraestrutura e Arquitetura |
| **Victor Valentim (VH)** | Desenvolvedor / Design do MVP, Frontend e Motor Algorítmico PCD |
| **Yuri Andrade** | Desenvolvedor / Modelagem Cartográfica em Camadas no GeoLibre e Dados Espaciais |
| **Isabelle Lara** | Desenvolvedora / Fundamentos de Desenvolvimento Web, JavaScript e OpenLayers |

---

## 2. Pauta da Reunião

1. Validação do procedimento de setup de ambiente e inventário gravado pelo Tech Lead.
2. Definição da governança de repositórios: GitHub (Single Source of Truth) vs. Google Drive (Multimídia).
3. Status dos estudos individuais das stacks homologadas (OpenLayers, GeoLibre, Docker/WSL2, fundamentos web).
4. Análise da baixa adesão ao formulário de requisitos e estratégias de coleta com apoio docente.
5. Escopo institucional: foco estrito na Unidade Parangaba (v1.0) com arquitetura escalável para expansão futura.
6. Problema crítico de conectividade na Parangaba (áreas cegas de Wi-Fi no Bloco D) e solução técnica de cache offline.
7. Protocolo institucional de QR Codes: validação do protótipo digital com o Prof. Abraão antes de fixação física.
8. Estruturação do backlog de tarefas: separação entre estudos e requisitos mínimos de entrega (MVP).
9. Rituais e agendamento de reuniões oficiais via Google Agenda.

---

## 3. Deliberações e Acordos Homologados

### 3.1. Ambiente de Desenvolvimento Padronizado (Prazo: Domingo, 01/11)
* **Validação Cruzada:** Hermeson testou o procedimento em sua máquina local (apagando e recriando o repositório limpo) e confirmou que a esteira via Bun e Git funcionou perfeitamente.
* **Prazo Fatal de Prontidão:** Ficou acordado que todos os membros da equipe (Isabelle, Yuri, Victor, Hermeson e Paulo) devem estar com seus ambientes locais 100% configurados até **domingo, 01/11/2026**, notificando a conclusão no grupo ou individualmente ao gestor.
* **Cultura Assíncrona:** Adoção definitiva de tutoriais em vídeo gravados para setup e dúvidas técnicas pontuais, otimizando o tempo síncrono da equipe.

### 3.2. Governança de Fontes (GitHub vs. Google Drive)
* **Google Drive:** Destinado exclusivamente ao arquivamento de multimídia (vídeos das reuniões, gravações de tutoriais e transcrições brutas geradas por IA).
* **GitHub como Fonte Canônica:** Todo o código-fonte, arquitetura, mapas, especificações de grafos e atas executivas consolidadas residirão estritamente no repositório GitHub para evitar desvios de versão.

### 3.3. Mitigação de Queda de Sinal: Cache Local da Planta (Decisão de Engenharia)
* **Problema Identificado:** Constatada ausência e instabilidade crônica de sinal de rede Wi-Fi no piso térreo e nas salas/laboratórios isolados do Bloco D da Unidade Parangaba.
* **Solução Técnica (Proposta pelo Tech Lead):**
  * Implementação de estratégia de carregamento em cache local no navegador (Cache Storage / Service Worker) para os ativos vetoriais da planta (SVG e GeoJSON leve).
  * O mapa carrega na primeira visita com peso mínimo e permanece residente no dispositivo do aluno, garantindo que a navegação não seja interrompida caso o sinal de internet caia nos corredores.

### 3.4. Topologia Contextual por QR Code
* **Parâmetros de URL:** O QR Code afixado em cada ponto físico já transmitirá via parâmetros de URL o polo e a localização inicial (ex.: `?polo=parangaba&loc=bloco_d`).
* A seleção manual de polo no aplicativo só será requisitada caso o aluno acerte a URL raiz sem leitura de QR Code.

### 3.5. Protocolo de Aprovação de QR Codes e Deadline Global
* **Regra de Ouro:** Nenhum código QR, adesivo ou cartaz será afixado fisicamente nas portas ou laboratórios do campus sem a prévia apresentação e aprovação do protótipo digital funcional perante o coordenador Prof. Abraão Henrique.
* **Data Limite do Projeto:** Hermeson confirmou que o prazo final para encerramento do projeto, testes de campo e entrega do sistema é **07 de fevereiro de 2027** (~3 meses de ciclo útil).

### 3.6. Estruturação do Backlog (Posicionamento do Tech Lead)
* **Requisitos Mínimos no Backlog:** Alinhado entre Paulo e Hermeson que o backlog no GitHub Projects não deve se limitar a estudos conceituais, mas sim registrar os requisitos mínimos de entrega do MVP (lista de salas por curso/bloco, canvas do mapa com OpenLayers, seletor de polo e tratamento de cache offline), divididos em épicos e histórias claras.

### 3.7. Rituais e Agendamento via Google Agenda
* Para evitar comunicações em horários de descanso e enquetes tardias, Hermeson agendará todos os encontros semanais diretamente no **Google Agenda**.
* Próxima reunião marcada para **terça-feira, 03 de novembro de 2026, às 14:00**.

---

## 4. Matriz de Ações e Responsabilidades (Action Items)

| Responsável | Ação / Entrega | Prazo Limite | Status |
| :--- | :--- | :---: | :---: |
| **Toda a Equipe** | Finalizar e testar ambiente de desenvolvimento local (Bun + Git + WSL2) | **01/11 (Dom)** | 🟡 Em andamento |
| **Victor Valentim** | Desbloquear respostas do formulário de requisitos e compartilhar playlist de OpenLayers | **02/11 (Seg)** | 🟡 Pendente |
| **Equipe & Hermeson** | Contatar professores (Matias, Daniele e Abraão) para incentivar respostas ao formulário nas salas de aula | **02/11 a 04/11** | 🟡 Planejado |
| **Hermeson Sousa** | Consultar Prof. Abraão sobre exclusividade do escopo Parangaba e Prof. Assis sobre rotina de manutenção | **03/11 (Ter)** | 🔵 Agendado |
| **Hermeson Sousa** | Agendar oficialmente as reuniões no Google Agenda para todos os colaboradores | **02/11 (Seg)** | 🟡 Pendente |
| **Paulo Henrique** | Especificar arquitetura de cache offline e modelar os primeiros requisitos mínimos de entrega no backlog | **Semana 01** | 🟢 Em estruturação |
| **Isabelle Lara** | Estudar fundamentos web (HTML semântico, CSS, JavaScript, noções de servidor) e conceitos básicos de OpenLayers | **03/11 (Ter)** | 🟢 Em curso |
| **Yuri Andrade** | Aprofundar modelagem espacial de camadas no GeoLibre e dados GeoJSON articulados com PostGIS | **03/11 (Ter)** | 🟢 Em curso |

---

## 5. Próximo Checkpoint

* **Data:** 03 de novembro de 2026 (Terça-feira), às 14h00.
* **Pauta Prevista:** Checagem da prontidão total dos ambientes, retorno das dúvidas com a coordenação (Prof. Abraão / Assis) e consolidação inicial dos requisitos do formulário para início da arquitetura de telas.

