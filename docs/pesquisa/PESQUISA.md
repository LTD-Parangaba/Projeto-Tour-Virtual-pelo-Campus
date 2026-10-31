# Documento de Pesquisa, Levantamento de Requisitos e Visão de Futuro

**Projeto:** Tour Virtual pelo Campus — Navegação e Orientação nos Polos  
**Laboratório:** Laboratório de Transformação Digital (LTD) — Estácio Ceará  
**Trilha de Origem:** Trilha 04 — Tour Virtual pelo Campus (Sprint 1)  
**Status do Projeto:** Fase Atual: Sprint 1 Oficial — Fundação Geoespacial & Estudos Guiados (Alinhamento Homologado em 27/10/2026) | Trava de Código: Quality Gate Ativo

---

## 1. Visão Geral: Por que este projeto existe?

Andar por uma faculdade grande pela primeira vez pode ser uma experiência confusa e estressante. No início de cada semestre, centenas de alunos novos (calouros), visitantes de eventos e até veteranos se perdem pelos corredores procurando salas de aula, laboratórios específicos, biblioteca e coordenações.

Para pessoas com deficiência ou mobilidade reduzida (cadeirantes, pessoas de muletas ou com carrinhos de bebê), a situação é ainda mais complicada: muitas vezes a rota mais óbvia tem escadas, e o caminho com rampa ou elevador não está sinalizado com clareza.

O objetivo deste projeto não é apenas criar uma página web simples para cumprir uma tarefa de aula. A proposta é construir uma **solução real de navegação indoor (dentro do campus)** que funcione direto no celular do aluno, sem precisar baixar aplicativo pesado, lendo um QR Code na parede e recebendo na hora o melhor caminho até o seu destino.

---

## 2. A Estratégia de Prosseguimento: Da Pré-Sprint à Sprint 2

Para que o projeto tenha sucesso prático e a equipe não se perca no processo, estabelecemos uma esteira contínua de trabalho dividida em três etapas:

```
[Etapa 1: Pré-Sprint (Ativa)] ──► [Etapa 2: Sprint 1 (A Iniciar)] ──► [Etapa 3: Sprint 2 (Evolução)]
• Pesquisa com alunos           • Código simples e limpo            • Interface rica (Design System)
• Formulário de feedbacks       • Grafo + Dijkstra no GitHub        • Mapa visual interativo (SVG)
• Mapeamento dos polos          • Documentação fácil e nivelada     • Aplicação das stacks oficiais
• Imersão na regra de negócio   • Apresentação do Dia 7             • Uso contínuo dos feedbacks
```

### Etapa 1: Pré-Sprint (Iniciativa de Liderança / Pesquisa e Levantamento de Campo) — Fase Atual em Andamento

- Coleta de opiniões através do formulário de feedback aplicado com a comunidade acadêmica.
- Mapeamento dos pontos onde as pessoas mais se perdem nos dois polos da Estácio (Parangaba e Centro).
- Identificação de locais sem acessibilidade (onde só há escadas e onde estão os elevadores/rampas).
- Essa etapa garante que a equipe não programe "no escuro", mas sim resolva dores reais dos alunos.

### Etapa 2: Sprint 1 Oficial do PDF (Estudos Guiados / Base Funcional) — A Iniciar Conforme o Cronograma

- Foco total nos fundamentos exigidos pelo Professor Abraão Henrique no documento do LTD.
- Criação de uma versão inicial simples, mas 100% funcional, no GitHub:
  - Uma página web que lê a origem pelo QR Code (parâmetro da URL).
  - Um grafo conectando alguns pontos principais do campus.
  - O algoritmo de Dijkstra calculando o menor caminho entre dois pontos.
- **Documentação Imersiva:** Criar explicações tão claras que qualquer membro da equipe, mesmo quem está começando na programação agora, consiga entender a regra do sistema e defender o código na apresentação do Dia 7.

### Etapa 3: Sprint 2 (Aplicação de Stacks e Continuidade dos Feedbacks)

- Com a base de grafos e rotas dominada pela equipe, abrimos espaço para a evolução:
  - Continuar analisando os feedbacks recebidos para priorizar novas salas e serviços.
  - Substituir a lista de texto por um mapa visual 2D (vetor SVG) interativo.
  - Escolher e aplicar as tecnologias definitivas (frameworks de frontend e estilização moderna).
  - Expandir a base de dados para cobrir integralmente ambos os polos da instituição.

---

## 3. O que a Pesquisa de Campo e o Formulário Revelaram

A pesquisa inicial de campo e as perguntas aplicadas com os alunos trouxeram apontamentos essenciais:

1. **Os Maiores Desafios de Localização:**
   - Laboratórios específicos (especialmente de informática e saúde, que costumam ficar em andares superiores ou blocos mais distantes).
   - Coordenação de curso e secretarias (locais de atendimento burocrático com filas nos primeiros dias).
   - Banheiros com acessibilidade física e bebedouros funcionais.
2. **Ninguém Quer Baixar Aplicativo na Loja:**
   - Os alunos não têm interesse em gastar memória do celular baixando um app só para achar uma sala. A solução precisa abrir no navegador em menos de 3 segundos após apontar a câmera para o QR Code.
3. **Placas Físicas Atuais São Insuficientes:**
   - A sinalização estática nas paredes ajuda, mas não acompanha mudanças de salas nem orienta trajetos longos que passam por mais de um bloco ou andar.

---

## 4. As Vertentes de Acessibilidade: Pensando "Além" do Básico

Acessibilidade não pode ser um detalhe deixado para o final; ela é a coluna dorsal de uma navegação de qualidade:

- **Acessibilidade Motora (Rotas Livres de Barreiras):**
  - O sistema possui uma opção clara para o usuário: _"Preciso de uma rota acessível (sem escadas)"_.
  - Quando essa opção está ligada, o algoritmo automaticamente ignora qualquer lance de escada e procura caminhos por rampas e elevadores, mesmo que a distância total seja um pouco maior.
- **Acessibilidade para Baixa Visão e Uso ao Ar Livre:**
  - Cores contrastantes e fontes legíveis. Quem anda pelos corredores muitas vezes enfrenta claridade solar na tela do celular; por isso, a tela precisa ter alto contraste (padrão WCAG).
  - Opções de alternar entre modo Escuro e Claro, além de botão para aumentar o tamanho da letra.
- **Acessibilidade Cognitiva e Leitura de Tela:**
  - As instruções de rota devem ser simples e diretas: _"Siga em frente por 20 metros pelo corredor do Bloco A e vire à direita na porta da Biblioteca"_.
  - O texto é preparado para funcionar perfeitamente com leitores de tela de celular (TalkBack no Android e VoiceOver no iPhone).

---

## 5. Dificuldades Reais e Desafios a Enfrentar

Para liderar o projeto com responsabilidade, é necessário prever os obstáculos práticos antes que eles aconteçam:

### 1. Sinal de Internet nos Corredores e Subsolos

- **O Problema:** Em vários pontos fechados da faculdade, a rede móvel (4G/5G) e o Wi-Fi institucional oscilam ou caem.
- **A Solução:** O sistema deve ser muito leve. A partir da Sprint 3/4, deve salvar os dados do campus no próprio celular do aluno (tecnologia PWA / Cache), permitindo calcular rotas mesmo sem sinal de internet no meio do caminho.

### 2. Mudanças de Salas e Atualização dos Polos

- **O Problema:** A cada semestre, a faculdade pode mudar a numeração de salas ou trocar coordenações de lugar. Se as rotas estiverem fixas no código de programação, qualquer mudança exige alterar o código.
- **A Solução:** Os dados das salas e conexões devem ficar separados em arquivos de fácil edição (JSON). Mudar uma sala será tão simples quanto editar um texto com o nome do local.

### 3. Sinalização Física e Autorização da Instituição

- **O Problema:** O sistema depende de QR Codes impressos nas paredes para saber onde o aluno está. Se a placa for arrancada ou o local não tiver permissão para colagem, o fluxo quebra.
- **A Solução:** Incluir na tela um menu manual onde o usuário pode escolher "Onde você está agora?", caso não consiga ler o QR Code físico. Além disso, alinhar com a gestão do LTD e coordenação dos polos a fixação oficial das placas.

### 4. Diferenças de Conhecimento na Equipe

- **O Problema:** Alguns integrantes já programam, enquanto outros estão tendo o primeiro contato com desenvolvimento web nesta sprint.
- **A Solução:** Dividir as tarefas por afinidade (campo/pesquisa, lógica de rotas, visual da página e apresentação). Todos aprendem juntos na Sprint 1 com um código pequeno e bem explicado, sem código copiado da internet sem entender.

---

## 6. O que é Necessário para Prosseguir com Sucesso após a Sprint 1

Para fecharmos a Sprint 1 com nota máxima e entrarmos preparados na Sprint 2, os passos necessários são:

1. **Repositório Organizado no GitHub:** Subir o código com pastas limpas e um `README.md` completo seguindo o modelo do Professor Abraão Henrique (página 16 do PDF).
2. **Domínio Coletivo da Apresentação:** Garantir que todos os 4 ou 5 membros da equipe ensaiem a apresentação de 5 minutos, sabendo explicar o que cada linha básica do código faz.
3. **Consolidação dos Dados do Formulário:** Encerrar a primeira rodada do formulário de pesquisa, gerar um resumo dos locais mais votados e usar essa lista como a lista de salas oficiais para a Sprint 2.
4. **Escolha das Stacks para a Prototipação:** Decidir em equipe as ferramentas visuais da Sprint 2 (Figma para o protótipo de tela e bibliotecas de desenho vetorial SVG para o mapa 2D interativo).

---

## 7. Modelagem Matemática Geoespacial & Contrato Canônico de Dados (Padrão OGC, PostGIS & GeoLibre)

Com a consolidação da arquitetura geoespacial homologada em 27/10/2026, a abstração matemática do campus foi formalizada sob os padrões da indústria geográfica (OGC):

### 7.1. Formalização do Grafo $G = (V, E, w)$

1. **Conjunto de Vértices ($V$ - Nós de Interesse e Decisão):**
   - Cada vértice $v \in V$ é modelado espacialmente como um tipo geométrico **`POINT(X, Y)`** com projeção métrica (SRID 3857 ou Plano Cartesiano Métrico Local), complementado pelo identificador único (`local_id`: ex: `PAR-T-S102`), nível do pavimento ($Z \in \{0, 1, 2\}$) e atributo booleano de acessibilidade motora (`acessivel_pcd: boolean`).
   - Os nós mapeiam com exatidão as portas das salas, cantina, coordenação, bifurcações de corredores, rampas e escadas.

2. **Conjunto de Arestas ($E$ - Eixos Centrais de Corredores / Centerlines):**
   - Cada aresta $e = (u, v) \in E$ é modelada como um tipo geométrico **`LINESTRING`**, representando a linha central percorrível do corredor físico.
   - Isso elimina o problema histórico de trajetos que "atravessam paredes" herdados de plantas CAD sem portas.

3. **Função de Ponderação e Métricas Reais ($w: E \to \mathbb{R}^+$):**
   - O peso de cada aresta não é mais estimado empiricamente, mas calculado de forma determinística via função espacial do PostGIS:
     $$w(e) = \text{ST\_Length}(\text{geom})$$
   - O valor representa a distância física real em metros percorrida pelo estudante.

### 7.2. Modelagem Espacial em Camadas com GeoLibre

Conforme acordado pela equipe, a modelagem de entidades do campus utiliza o **GeoLibre** (sob responsabilidade de Yuri Lima) para estruturar o plano da estação em camadas independentes:

- **Camada de Estruturas & Paredes:** Delimitação física dos blocos e obstáculos.
- **Camada de Entradas & Acessos:** Nós de ancoragem física onde serão fixados os QR Codes.
- **Camada de Rótulos & Salas:** Nomenclatura, identificadores e tipologia dos ambientes.

### 7.3. Contrato de Dados Canônico: GeoJSON (RFC 7946) — Cenário B

O PostgreSQL + PostGIS opera como bancada de curadoria no ambiente do Tech Lead, exportando diretamente a malha do campus em um objeto padronizado **`FeatureCollection` GeoJSON**:

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "id": "PAR-T-S102",
      "geometry": {
        "type": "Point",
        "coordinates": [15.0, 8.0]
      },
      "properties": {
        "nome": "Sala 102 - Teoria & Prática",
        "tipo": "sala",
        "pavimento": 0,
        "acessivel_pcd": true
      }
    }
  ]
}
```

### 7.4. Interpolação Espacial e Snapping com a Biblioteca `geolib` (npm)

Para garantir que cliques do usuário na tela do mapa (via OpenLayers) ou leituras de posições relativas sejam ancorados instantaneamente no nó mais próximo do grafo antes do cálculo de rotas, utiliza-se a função trigonométrica otimizada `findNearest` da biblioteca **`geolib`**:

$$v_{\text{ancora}} = \arg\min_{v \in V} \text{Distância}(P_{\text{clique}}, v_{\text{geom}})$$

Após o snapping, o motor de Dijkstra em JavaScript puro calcula a rota sobre os nós adjacentes e o OpenLayers plota o traçado vetorial destacado na tela.
