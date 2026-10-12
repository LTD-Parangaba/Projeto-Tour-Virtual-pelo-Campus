# Documentação Oficial da Reunião de Conclusão da Semana e Próximos Passos

**Projeto:** Tour Virtual pelo Campus — LTD Estácio Ceará (Unidade Parangaba)  
**Data:** 10 de outubro de 2026 (Sábado)  
**Horário:** 15h30 – 16h45  
**Gravação / Registro Fonte:** Gravação e Alinhamento Oficial da Equipe (Discord / LTD)

---

## 1. Participantes Presentes e Papéis

| Nome                                   | Papel / Responsabilidade        | Contribuição Principal na Reunião                                                                                                                           |
| :------------------------------------- | :------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Paulo Henrique de Araújo Rodrigues** | Liderança Técnica / Tech Lead   | Condução da reunião, descarte técnico do GPS, definição da V1 2D leve, apresentação do GitHub Projects e arquitetura do sistema.                            |
| **Yuri Andrade**                       | Desenvolvedor / Mapeamento      | Apresentação do mapeamento aerofotogramétrico de Parangaba via Google Earth e proposição de inclusão do estacionamento.                                     |
| **Victor Valentim**                    | Desenvolvedor / Back-end        | Apresentação das métricas preliminares do formulário de alunos, foco crítico no setor de laboratórios e proposta de demonstração 3D.                        |
| **Isabelle Lara**                      | Desenvolvedora / Front-end & UX | Diagnóstico da baixa conectividade da Estácio ("internet de padaria"), proposição do modo texto de emergência e rotas por blocos.                           |
| **Ítalo Lima**                         | Representante da Gestão LTD     | Articulação institucional, ponte com a coordenação (Melvi/Prof. Abraão), relato da saída de membros (Washington e Lucas) e alinhamento com projeto externo. |

---

## 2. Contexto da Reunião e Enquadramento da Pré-Sprint

No início do encontro, Paulo esclareceu que a semana anterior funcionou como uma **Pré-Sprint (Sprint 0)**. O time foi induzido a um planejamento prévio após o gestor João Frota sinalizar que o projeto estava "do zero", o que levou à estruturação de pesquisas de campo antes da abertura do documento oficial de estudos guiados.

Ficou acordado por unanimidade que nenhum trabalho foi desperdiçado: as pesquisas de campo, o formulário de alunos e a topologia levantada forneceram a base de requisitos reais necessária para iniciar a **Sprint 1 oficial na terça-feira (13/10/2026)** com total clareza do escopo pedagógico da Trilha 04 do LTD.

---

## 3. Síntese dos Eixos Temáticos Discutidos

### Eixo 1: Mapeamento Espacial de Parangaba (Yuri Andrade)

- **Atividade realizada:** Yuri realizou visita técnica presencial na quinta-feira ao campus Parangaba para registrar e fotografar os pontos-chave.
- **Modelo no Google Earth:** Demonstração compartilhada em tela contendo os vértices macro:
  - Blocos H, F, E, D e C.
  - Coordenação dos cursos e praça de convivência (mesas de estudo).
  - Sala de matrícula e Hub de Carreiras.
  - Portaria/Entrada principal, Biblioteca e Auditório.
- **Inclusão do Estacionamento:** Deliberado que o estacionamento será incorporado ao grafo, pois é um dos pontos com maior volume de fluxo inicial de alunos e visitantes.
- **Limitação Identificada:** O modelo de satélite é estritamente externo. A navegação interna dos blocos (térreo, 1º e 2º pavimentos) precisará de modelagem vetorial em 2D.

### Eixo 2: Diagnóstico do Formulário de Requisitos (Victor Valentim)

- **Amostragem inicial:** 3 retornos tabulados na planilha de respostas compartilhada por Victor.
- **Principal ponto de dor:** O setor de **Laboratórios** foi destacado como o local de maior desorientação, devido à grande quantidade de salas e acessos segregados em pavimentos inferiores.
- **Diretriz de modelagem:** Os laboratórios receberão prioridade máxima de catalogação de nós e nomes amigáveis no JSON de rotas.

### Eixo 3: Restrição de Conectividade do Campus (Isabelle Lara & Paulo Henrique)

- **Alerta de campo trazido por Isabelle:** A rede Wi-Fi e os dados móveis no campus da Estácio apresentam instabilidade crônica ("internet de padaria"), com perda total de sinal em corredores internos e subsolos.
- **Solução proposta por Isabelle:**
  - Criação de um web app instalável no celular (PWA).
  - Pesquisa sobre Leaflet e OpenStreetMap com rotas traçadas por linha vermelha simples na planta.
  - **Modo de Emergência em Texto Puro:** Para conexões críticas, o escaneamento do QR Code poderá exibir imediatamente uma instrução textual simples (ex: _"Próximo à cantina, à esquerda, salas 101 a 106"_), que consome menos de 2 KB de dados e abre instantaneamente.
- **Diretriz aprovada:** A aplicação terá duas camadas: navegação interativa em mapa 2D e visualização direta em texto/imagem compactada para contingência.

### Eixo 4: Análise e Descarte Definitivo de GPS Indoor (Paulo Henrique & Yuri Andrade)

- **Discussão técnica:** Questionou-se a possibilidade de usar a API de geolocalização do navegador (como no Google Maps).
- **Decisão:** O uso de GPS foi **terminantemente descartado**.
- **Fundamentação técnica:**
  1. Margem de erro de 30 a 50 metros em receptores comerciais comuns, inaceitável para distinção de salas contíguas.
  2. Atenuação e bloqueio de ondas eletromagnéticas causados pelas lajes de concreto e paredes de alvenaria.
  3. Incapacidade do sinal GPS convencional de diferenciar altitude/pavimentos (térreo vs. 1º andar).
- **Solução Homologada:** A leitura de **placas físicas de QR Code** em pontos estratégicos atuará como âncora posicional exata, injetando a coordenada de origem diretamente na URL.

### Eixo 5: Modelo Visual — Decisão entre 2D e 3D (Paulo, Victor e Yuri)

- **Avaliação de conceito 3D:** Victor apresentou uma imagem conceitual de renderização 3D.
- **Contraponto técnico:**
  - Modelos 3D exigem bibliotecas pesadas (Three.js/WebGL), aumentando o tempo de carregamento em redes lentas.
  - Dificuldade de acessibilidade para aparelhos celulares de entrada.
  - Necessidade de modelador 3D profissional, perfil não disponível no time.
- **Decisão homologada:** O MVP (V1) será **estritamente em 2D leve (vetor SVG/planta esquemática)** com seletor de andares (Térreo, 1º e 2º). A renderização 3D fica arquivada para a V2/V3.

### Eixo 6: Triagem de Iniciativa Paralela em React Native (Ítalo e Victor)

- **Fato relatado:** O aluno Fábio (Estácio) mencionou em formulário e no Discord ter desenvolvido uma base mobile.
- **Alinhamento:** Ítalo tentará contato presencial com ele na quarta-feira para avaliar o projeto.
- **Diretriz de prudência:** A equipe do LTD manterá o foco integral na entrega da Trilha 04 em Web pura estática (exigência curricular da Sprint 1 do Prof. Abraão), avaliando o código de Fábio apenas para reaproveitamento eventual de dados ou topologia.

### Eixo 7: Gestão do Repositório via GitHub Projects (Paulo Henrique)

- **Demonstração em tela:** Paulo apresentou o quadro Kanban configurado no repositório da organização:
  - Colunas: _Backlog_ (todas as ideias brutas), _Ready_ (demandas aprovadas para a sprint), _In Progress_ (em execução) e _Done_ (entregues).
  - Uso de Milestones por Sprint semanal e assignees diretos.
- **Adesão unânime:** Victor destacou que a centralização no GitHub supera o Trello, pois unifica código, issues e visibilidade para a gestão do LTD em um único ecossistema.
- **Fluxo Git:** Desenvolvimento através de branches secundárias com abertura de Pull Requests revisados antes do merge na branch `main`.

### Eixo 8: Pessoas, Nivelamento e Uso de Inteligência Artificial (Paulo, Isabelle e Ítalo)

- **Acolhimento da integrante Isabelle:** Por ser aluna em estágio inicial e estreante no Git/desenvolvimento web, Paulo e Ítalo acordaram suporte próximo, pareamento e ritmo inclusivo para que ninguém fique para trás.
- **Uso consciente de IA:** Paulo incentivou o uso de inteligência artificial como tutoria e auxílio de desenvolvimento, reforçando boas práticas de prompt e compreensão conceitual do código gerado.

---

## 4. Matriz de Decisões Homologadas na Reunião

|   #    | Decisão Homologada                                        | Racional Técnico / Pedagógico                                                        | Responsável           |
| :----: | :-------------------------------------------------------- | :----------------------------------------------------------------------------------- | :-------------------- |
| **D1** | Encerramento da Pré-Sprint e largada da Sprint 1 em 13/10 | Formalização do ciclo de pesquisa e início do desenvolvimento da Trilha 04.          | Toda a equipe         |
| **D2** | Descarte absoluto de GPS para navegação indoor            | Margem de erro de 30 a 50m e bloqueio por concreto. Localização ancorada em QR Code. | Paulo Henrique        |
| **D3** | Arquitetura Web ultraleve sem frameworks pesados          | Superar a lentidão crônica da internet do campus ("internet de padaria").            | Paulo / Isabelle      |
| **D4** | Criação de modo de rotas em texto de emergência           | Garantir que o usuário chegue à sala mesmo com falha no download de mapas.           | Isabelle Lara         |
| **D5** | Visualização em 2D leve (SVG) na V1; 3D adiado            | Priorizar performance em celulares simples e foco no algoritmo de menor caminho.     | Paulo / Victor / Yuri |
| **D6** | Adoção oficial do GitHub Projects (Kanban)                | Centralização de código, issues e supervisão da gestão sem ferramentas externas.     | Paulo Henrique        |
| **D7** | Inclusão do Estacionamento no grafo de Parangaba          | Ponto de partida crítico com alto volume de circulação de veículos e alunos.         | Yuri Andrade          |

---

## 5. Rituais e Cadência Semanal Fixada

- **Terça-feira (~11h00, imediatamente pós-reunião geral do LTD):**
  - _Objetivo:_ Reunião rápida de planejamento (< 30 min) para definição das issues da Sprint no GitHub Projects e atribuição conforme afinidades técnicas.
- **Sábado (16h00):**
  - _Objetivo:_ Reunião de fechamento da semana (< 45 min) para verificação de entregas, desbloqueio de impedimentos e fechamento do relatório semanal.
- **Dailies Assíncronas:** Acompanhamento contínuo no canal de texto do Discord da equipe.

---

## 6. Próximos Passos Imediatos Acordados

1. **Até Segunda-feira (12/10):**
   - Integrantes enviarem no Discord suas áreas de maior afinidade e tecnologias conhecidas (front-end, back-end, dados, usabilidade).
   - Paulo finalizar a estruturação da documentação e pastas no repositório GitHub.
2. **Terça-feira (13/10):**
   - Realização da reunião de largada da Sprint 1 após o alinhamento geral com o Prof. Abraão.
   - Criação do arquivo de dados `parangaba.json` e início do algoritmo de Dijkstra.
3. **Quarta-feira (14/10):**
   - Ítalo realizar contato com o aluno Fábio no campus para avaliar o projeto em React Native.
