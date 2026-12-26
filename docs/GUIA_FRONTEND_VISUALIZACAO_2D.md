# Guia de Integração — Visualização 2D (Salas, Corredores e Obstáculos)

> **Para:** Front-end (`Victor Valentim`)  
> **Origem dos dados:** Frente GeoLibre v4 (`Yuri Lima`) + Pipeline PostGIS (`Paulo Henrique`)  
> **Pré-requisito já entregue nesta branch:** `10_areas_salas.geojson` (**93 salas**, 0 sobreposições), `ingest.js`, `export.js`, `layers.js`, `gerar_areas_salas.js` e `apps/web/public/data/campus_parangaba_p0/p1/p2.geojson` exportados pelo PostGIS.

---

## 1. O que já vem pronto nos dados (`/data/`)

Os GeoJSONs offline em `apps/web/public/data/campus_parangaba_p0/p1/p2.geojson` já trazem a camada **`areas_salas`** por pavimento (**40** no Térreo, **28** no 1º Andar e **25** no 2º Andar), sem alterar nenhum nó nem nenhum eixo de corredor (`grafo_parangaba_completo.json`).

Cada polígono de sala possui:

```json
{
  "type": "Feature",
  "id": "PAR-T-D01-AREA",
  "geometry": { "type": "Polygon", "coordinates": [...] },
  "properties": {
    "id": "PAR-T-D01-AREA",
    "nome": "D01 — Laboratório de Informática",
    "rotulo": "D01",
    "camada": "areas_salas",
    "bloco": "D",
    "pavimento": 0,
    "tipo": "laboratorio",
    "subtipo": "laboratorio",
    "andares": 1,
    "acessivel_pcd": true,
    "porta_id": "PAR-T-D01"
  }
}
```

> **Semântica rota vs. obstáculo:**
>
> - **Obstáculos (cômodos fechados):** `camada === 'areas_salas'` (ou `porta_id != null`) + `area_verde`.
> - **Circulação livre:** linhas `corredores`, envoltória dos blocos (`estruturas`), `patio_coberto` e `rampa`.

---

## 2. Os 4 ajustes pontuais de Front-end (`apps/web/src/styles.js` e `main.js`)

Hoje `apps/web/src/styles.js` pinta todo `Polygon` de branco/azul-escuro uniforme. Para ativar a visualização 2D completa das salas mantendo seu design e acessibilidade:

### Ajuste A — Hierarquia de `zIndex` e cores por tipo (`apps/web/src/styles.js`)

No bloco `if (geomType === 'Polygon' || geomType === 'MultiPolygon')`, aplicar `zIndex` e cores por categoria (preservando os temas claro, escuro e alto contraste):

| Camada / Subtipo                       | `zIndex` | Preenchimento (Claro)    | Borda (Claro)         | Preenchimento (Escuro) | Borda (Escuro) |
| :------------------------------------- | :------: | :----------------------- | :-------------------- | :--------------------- | :------------- |
| `perimetro_campus`                     |   `0`    | `rgba(241,245,249,0.88)` | `#94a3b8` (tracejada) | `rgba(10,20,38,0.85)`  | `#334155`      |
| `estacionamento`                       |   `1`    | `rgba(226,232,240,0.85)` | `#94a3b8`             | `rgba(22,34,53,0.92)`  | `#334155`      |
| `bloco_edificacao` _(laje)_            |   `2`    | `rgba(243,246,250,0.98)` | `#475569`             | `rgba(16,29,52,0.96)`  | `#2b4b7e`      |
| `area_verde`                           |   `2`    | `rgba(220,252,231,0.95)` | `#86efac`             | `rgba(20,54,36,0.92)`  | `#22c55e`      |
| `patio_coberto` _(Praça/Mesas)_        |   `2`    | `rgba(254,243,199,0.88)` | `#fcd34d`             | `rgba(46,36,18,0.90)`  | `#ca8a04`      |
| **Corredores (`LineString`)**          | **`3`**  | _(Ajuste B)_             | —                     | _(Ajuste B)_           | —              |
| **Salas (`areas_salas` / `porta_id`)** | **`4`**  | _(paleta abaixo)_        | `1.3px`               | _(paleta abaixo)_      | `1.3px`        |
| `rampa` _(Rampa PCD)_                  |   `5`    | `rgba(204,251,241,0.95)` | `#0d9488`             | `rgba(15,60,58,0.95)`  | `#2dd4bf`      |

**Paleta recomendada por `subtipo` da sala:**

- `laboratorio`: claro `#dbeafe` / `#3b82f6` · escuro `#1e3a5f` / `#60a5fa`
- `sala`: claro `#e8eef6` / `#64748b` · escuro `#1c3154` / `#4b6fa5`
- `banheiro` / `banheiro_pcd`: claro `#e0f2fe` / `#0284c7` · escuro `#163b50` / `#38bdf8`
- `alimentacao`: claro `#ffedd5` / `#ea580c` · escuro `#432814` / `#fb923c`
- `atendimento` / `coordenacao`: claro `#ede9fe` / `#7c3aed` · escuro `#2e254e` / `#a78bfa`
- `auditorio` / `biblioteca`: claro `#d1fae5` / `#059669` · escuro `#143d32` / `#34d399`
- `servico`: claro `#f1f5f9` / `#64748b` · escuro `#1e293b` / `#94a3b8`

> Identificar polígono de sala por `camada === 'areas_salas' || Boolean(feature.get('porta_id'))`.

### Ajuste B — Corredores destacados em 3 camadas (`apps/web/src/styles.js`)

Renderizar os `LineString` em `zIndex: 3` (abaixo das salas `zIndex: 4`, recortando visualmente os ramais nas portas) com borda externa, faixa central clara/escura e eixo tracejado.

### Ajuste C — Rótulo dentro do cômodo e remoção de pontos duplicados (`apps/web/src/styles.js`)

1. No estilo do polígono `areas_salas`, exibir `text` centralizado (`overflow: true`, contando com `declutter: true` da camada): `rotulo` no zoom médio e `formatarNomeSala(nome, false)` no zoom próximo.
2. Nos `Point`, manter bolinha apenas para pontos sem polígono próprio (`slug_qrcode` preenchido, `escada`, `elevador`, `rampa`, `rampa_elevador`, `banheiro_pcd`, `passagem_inferior`, `convivencia`, `estacionamento` e `bebedouro`).
3. Em `estiloRotulosBlocos`, ocultar/suavizar rótulos grandes dos blocos quando `resolution < 0.21`.

### Ajuste D — Clique direto no polígono da sala (`apps/web/src/main.js`)

No handler `map.on('singleclick', ...)`, aceitar polígonos com `camada === 'areas_salas'` ou `porta_id`, resolvendo o identificador do nó pela porta:

```js
const geomType = feature.getGeometry()?.getType();
const ehPoligonoSala =
  (geomType === 'Polygon' || geomType === 'MultiPolygon') &&
  (String(feature.get('camada') || '').toLowerCase() === 'areas_salas' ||
    Boolean(feature.get('porta_id')));

if (geomType !== 'Point' && !ehPoligonoSala) {
  return false;
}
const featId = String(
  (ehPoligonoSala ? feature.get('porta_id') : '') || feature.get('id') || feature.get('ID') || ''
).trim();
```

---

## 3. Como regenerar caso haja alteração futura nas salas

```bash
bun packages/data/scripts/gerar_areas_salas.js
bun run db:ingest
bun run db:export
bun run format
bun run check
```
