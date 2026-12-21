# Pacote de Transferência de Contexto Geral (`Transf/`)

> **Branch:** `chore/transf-contexto` (criada a partir da `main`)  
> **Finalidade:** Transferência de contexto geral e documentação externa relevante para acesso em outra máquina via Git. **Esta branch não deve ser mergeada na `main`.**

---

## Arquivos Incluídos

| Arquivo | Origem / Data | Conteúdo |
| :--- | :--- | :--- |
| `WORKSPACE.md` | Raiz externa (`12/11/2026`) | Visão geral, papéis, True North, identidade visual e restrições técnicas. |
| `LOGS.md` | Raiz externa (`28/11/2026`) | Diário cronológico completo de decisões e entregas até as PRs #16, #17 e #18. |
| `docs/ESPECIFICACAO_CONSOLIDADA_CAMPUS_PARANGABA_V3.md` | `docs/` (`12/11/2026`) | Spec consolidada v3: regras de numeração pura, matriz vertical PCD e 26 ambientes. |
| `docs/MAPEAMENTO_POSICOES_E_COORDENADAS_V3.md` | `docs/` (`14/11/2026`) | Projeção ortogonal `grid(t, s)` e catálogo de coordenadas por andar. |
| `docs/lista_de_salas.pdf` | `docs/` (`11/11/2026`) | Catálogo oficial de 26 laboratórios e setores do Campus Parangaba. |
| `docs/guia_consumo_frontend_v3.html` | `docs/` (`28/11/2026`) | Guia interativo de consumo (`layers.js`, `dijkstra.js`, `snapping.js` e 122 salas/acessos). |
| `docs/apresentacao_arquitetura_fluxo_e_mapeamento_v3.html` | `docs/` (`16/11/2026`) | Apresentação visual consolidada de arquitetura, fluxo e mapeamento v3. |
| `docs/alinhamento/previa_mapa_definitivo_parangaba.html` | `docs/alinhamento/` (`12/11/2026`) | Prévia visual interativa de 3 pavimentos + corte vertical PCD (validação 9/9). |
| `docs/referencia_estudo/GUIA_ESTUDOS_POSTGIS_E_DADOS_ESPACIAIS_LTD.md` | `docs/referencia_estudo/` (`30/10/2026`) | Guia técnico de estudos PostGIS + exportação GeoJSON (Cenário B). |
| `docs/reunioes/ATA_REUNIAO_2026-10-10.md` | `docs/reunioes/` (`10/10/2026`) | Ata formal de encerramento da Pré-Sprint. |
| `docs/reunioes/ATA_REUNIAO_2026-10-20.md` | `docs/` (`20/10/2026`) | Ata formal de reinício e realinhamento oficial da stack web pura. |
| `docs/reunioes/ATA_REUNIAO_2026-10-31.md` | `docs/` (`31/10/2026`) | Ata formal do 1º encontro semanal (cache offline e requisitos mínimos). |

---

## O que já está atualizado na própria `main` (omitido de `Transf/`)

Para evitar duplicidade e arquivos desatualizados, os itens abaixo **não** foram copiados porque a `main` (`28/11/2026`) já possui as versões mais recentes:

- `README.md`, `ROADMAP.md`, `CONTRIBUTING.md`, `docs/GOVERNANCA.md` e `docs/pesquisa/PESQUISA.md` (já atualizados na raiz e `docs/` do repositório).
- Camadas GeoLibre v4 (`00` a `09`, `PAR-T-DML`, `gerar_camadas.js` e `README.md`) já integradas em `packages/data/camadas-geolibre/`.
- GeoJSONs e grafos exportados para o front-end já disponíveis em `apps/web/public/data/` e `apps/web/public/geojson/`.

> Binários CAD/DWG (`PARANGABA - PDFeDWG/`), croquis de campo, `.docx`, transcrições brutas e artefatos do antigo `EstacioGo` também foram omitidos para manter a transferência leve (~530 KB).
