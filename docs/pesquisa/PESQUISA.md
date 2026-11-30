# 📐 Documento de Pesquisa, Requisitos e Modelagem Geoespacial

> **Projeto:** Tour Virtual pelo Campus — Navegação e Orientação nos Polos  
> **Laboratório:** Laboratório de Transformação Digital (LTD) — Estácio Ceará  
> **Trilha:** Trilha 04 — Wayfinding Indoor, Cartografia 2D & Acessibilidade  
> **Status:** Protótipo Web Ativo (`apps/web`: Vite + OpenLayers) | Expansão Multi-Campus em Andamento

---

## 1. Visão Geral: Por que este projeto existe?

Transitar por um campus universitário pela primeira vez pode ser confuso e desgastante. No início de cada semestre letivo, calouros, visitantes de eventos e até veteranos enfrentam dificuldades para localizar laboratórios específicos, coordenações de curso, secretarias, biblioteca e sanitários acessíveis.

Para pessoas com deficiência (PCD) ou mobilidade reduzida, o desafio é ainda maior: muitas vezes o trajeto mais curto possui escadas, enquanto a alternativa por rampa ou elevador não está claramente sinalizada.

O objetivo do **Tour Virtual pelo Campus** é oferecer uma **solução web de navegação indoor** acessível direto pelo navegador do celular, sem exigir instalação de aplicativo, ancorada por **QR Codes físicos** e capaz de calcular rotas acessíveis entre blocos e pavimentos.

---

## 2. Estratégia de Evolução do Produto

| Etapa                                         | Escopo & Foco                                                                                                                                              |  Estado Atual   |
| :-------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------: |
| **Etapa 1 — Pré-Sprint**                      | Levantamento de campo, formulário com alunos, descarte de GPS indoor e escolha de QR Codes + mapa 2D.                                                      |  🟢 Concluída   |
| **Etapa 2 — Fundação & Protótipo**            | Exportação GeoJSON (Cenário B), renderização vetorial no **OpenLayers** (`apps/web`), seleção de andares (Térreo, 1º, 2º) e roteamento com filtro **PCD**. |  🟢 Concluída   |
| **Etapa 3 — Expansão de Polos & Refinamento** | Construção esquelética dos polos, mapeamento completo de **Parangaba** e **Via Corpvs**, instruções passo a passo e PWA offline-first.                     | 🟡 Em Andamento |

---

## 3. Achados da Pesquisa de Campo

O levantamento inicial com a comunidade acadêmica evidenciou três requisitos centrais:

1. **Pontos Críticos de Localização:** Laboratórios de informática e saúde (frequentemente em andares superiores ou blocos afastados), coordenações, secretarias e banheiros acessíveis concentram a maior taxa de desorientação.
2. **Adoção Zero-Atrito (Sem App Nativo):** Os alunos não desejam instalar aplicativos para encontrar uma sala. A aplicação deve abrir instantaneamente no navegador após a leitura do QR Code.
3. **Limitação da Sinalização Estática:** Placas físicas não acompanham mudanças semestrais de salas nem orientam trajetos complexos que cruzam múltiplos blocos e pavimentos.

---

## 4. Vertentes de Acessibilidade

A acessibilidade é requisito estrutural do sistema desde o primeiro protótipo:

- **Acessibilidade Motora (Rotas sem Escadas):** O usuário pode ativar o filtro **PCD**, fazendo com que o algoritmo ignore escadas e priorize exclusivamente elevadores e rampas, mesmo quando o percurso for mais longo.
- **Acessibilidade Visual:** Alto contraste, rótulos legíveis por bloco/sala e adaptação responsiva para leitura em telas móveis sob iluminação intensa.
- **Acessibilidade Cognitiva e Leitores de Tela:** Estrutura HTML semântica e preparação para instruções textuais diretas e compatíveis com TalkBack/VoiceOver.

---

## 5. Desafios Operacionais & Mitigações

| Desafio                               | Risco                                                                            | Solução Adotada                                                                                                                                          |
| :------------------------------------ | :------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Oscilação de Sinal nos Corredores** | Queda de 4G/5G ou Wi-Fi em áreas fechadas impede consultas a servidores.         | **Cenário B (GeoJSON estático):** todos os dados cartográficos são carregados localmente no front-end, preparando o terreno para cache completo via PWA. |
| **Mudanças Semestrais de Salas**      | Alterações de numeração ou alocação de salas exigirem mexer na lógica de código. | **Separação Dados × Lógica:** plantas, salas e rótulos residem em arquivos GeoJSON e configurações declarativas (`campuses.js`).                         |
| **QR Code Ausente ou Danificado**     | Impossibilidade de ler a placa física quebra o início da jornada.                | **Seletor Manual de Origem:** a interface permite selecionar manualmente o ponto de partida (`#origin-select`) a qualquer momento.                       |

---

## 6. Modelagem Matemática Geoespacial & Contrato Canônico (OGC / PostGIS / GeoJSON)

A representação espacial do campus segue padrões abertos da indústria geográfica (OGC e RFC 7946):

### 6.1. Formalização do Grafo $G = (V, E, w)$

1. **Conjunto de Vértices ($V$ — Nós de Interesse e Decisão):**
   - Cada vértice $v \in V$ é representado como um **`Point`** com coordenadas projetadas no mapa (`EPSG:3857` em tempo de execução a partir de `EPSG:4326`), identificador, pavimento ($Z \in \{0, 1, 2\}$) e flag de acessibilidade (`acessivelPCD: boolean`).
   - Mapeiam portas de salas, entradas de blocos, cruzamentos de corredores, escadas e elevadores.
2. **Conjunto de Arestas ($E$ — Eixos Centrais de Corredores / Centerlines):**
   - Cada aresta $e = (u, v) \in E$ deriva de geometrias **`LineString`** que descrevem os eixos centrais percorríveis dos corredores físicos, evitando trajetos que atravessem paredes.
3. **Função de Ponderação ($w: E \to \mathbb{R}^+$):**
   - Na curadoria espacial em PostGIS, os comprimentos reais são obtidos via:
     $$w(e) = \text{ST\_Length}(\text{geom})$$
   - No motor de roteamento em JavaScript ([`apps/web/src/routing.js`](../../apps/web/src/routing.js)), os segmentos de corredor têm seus vértices unificados, junções em T divididas por projeção geométrica (`projetarNoSegmento`) e distâncias ponderadas entre nós e transições verticais.

### 6.2. Contrato de Dados Canônico: GeoJSON (RFC 7946) — Cenário B

O PostgreSQL + PostGIS atua na camada de curadoria de dados, exportando as plantas, rótulos e grafos em **`FeatureCollection` GeoJSON** e JSON armazenados em [`apps/web/public/data/`](../../apps/web/public/data/):

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "id": "PAR-T-S102",
      "geometry": {
        "type": "Point",
        "coordinates": [-38.5748, -3.7669]
      },
      "properties": {
        "nome": "Sala 102",
        "tipo": "sala",
        "pavimento": 0,
        "acessivel_pcd": true
      }
    }
  ]
}
```

### 6.3. Projeção Geométrica & Roteamento Multiandar no Cliente

No front-end (`apps/web/src/routing.js`), o motor de rotas realiza:

1. **Construção do Grafo por Pavimento:** Extração das linhas de corredor e divisão automática de interseções em T.
2. **Projeção / Ancoragem de Origem e Destino:** Conexão do ponto de origem e da sala de destino ao segmento de corredor mais próximo no respectivo andar.
3. **Conexão Vertical & Filtro PCD:** Ligação entre andares através das transições verticais cadastradas em `campuses.js`, filtrando automaticamente opções com `acessivelPCD: false` quando o modo acessível está ativo.
4. **Renderização Vetorial:** O OpenLayers exibe o trajeto resultante destacado sobre a planta do pavimento ativo.
