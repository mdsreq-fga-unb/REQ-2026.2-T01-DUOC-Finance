# Rastreabilidade dos Requisitos e Matrizes

Este documento consolida a **rastreabilidade vertical e horizontal** dos requisitos de software do sistema ***DUOC Finance***, formalizando as inter-relações entre os direcionadores estratégicos do negócio, os objetivos táticos, as capacidades do produto e os artefatos de verificação e teste.

<a id="matriz-sintese-geral-de-rastreabilidade"></a>
## Métricas de Cobertura e Rastreabilidade

<div class="grid cards" markdown>

-   :material-bullseye-arrow: **Objetivos Específicos (OE)**

    ---
    **4 OEs Estratégicos** (100% de cobertura)  
    Direcionadores táticos da parceria DUOC plenamente desdobrados.

-   :material-view-grid-plus-outline: **Características do Produto (CAR)**

    ---
    **10 CARs Arquiteturais** (100% mapeadas)  
    Capacidades de software estruturadas nos 4 módulos de domínio.

-   :material-format-list-checks: **Requisitos Funcionais (RF)**

    ---
    **40 Requisitos Funcionais** (31 no MVP; 9 no pós-MVP) — [Linha de corte e mapeamento 1:1 entre 40 RFs e 40 USs](priorizacao.md#linha-de-corte-do-mvp).

-   :material-shield-check-outline: **Requisitos Não Funcionais (RNF)**

    ---
    **20 Requisitos de Qualidade**  
    Atributos de segurança, desempenho, disponibilidade e conformidade CLT/LGPD.

</div>

---

<a id="rastreabilidade-estrategica-e-diagramas-visuais"></a>
## Pirâmide de Abstração Interativa (Rastreabilidade Vertical e Horizontal)

A **Pirâmide de Abstração** sintetiza o desdobramento hierárquico completo da solução: parte do **Objetivo Geral (OG)** da DUOC Arquitetura e Engenharia, desdobra-se nos quatro **Objetivos Específicos (OE1 a OE4)** táticos, ramifica-se nas **10 Características do Produto (CAR-01 a CAR-10)** e deriva diretamente nos **40 Requisitos Funcionais (RF01 a RF40)**, indexando suas respectivas **Regras de Negócio (RNs)**, **Requisitos Não Funcionais (RNFs)** e **Casos de Teste (CTs)**.

Utilize a **barra de pesquisa interativa** abaixo para informar o código ou nome de qualquer requisito (ex.: `RF04`, `07`, `CAR-02`, `RN06`, `apontamento`, `reembolso`, `login`) ou clique diretamente sobre qualquer card da pirâmide: o painel **pintará automaticamente as linhas de conexão** da Característica, do Objetivo Específico e do Objetivo Geral correspondentes e **aplicará zoom automático** na cadeia selecionada.

<div id="duoc-interactive-pyramid"></div>

<p align="center" style="margin-top: 10px;">
  <a href="../../assets/images/requisitos/piramide_abstracao.jpg" target="_blank" rel="noopener noreferrer" class="md-button">Ver Versão Estática em JPG ↗</a> &nbsp;
  <a href="../../assets/images/piramide_abstracao_vetorizada.svg" target="_blank" rel="noopener noreferrer" download="piramide_abstracao_vetorizada.svg" class="md-button">Baixar Vetor SVG ↗</a>
</p>

---

## Reconciliação entre Catálogo e Evidências de Implementação

Em atendimento à [Issue #193](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/193), esta seção esclarece as divergências entre os identificadores registrados historicamente no [PR #172](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172) e o catálogo vigente de requisitos.

### Correspondência dos Identificadores

| Referência histórica no PR #172 | Funcionalidade ou atributo descrito | Correspondência no catálogo vigente |
| :--- | :--- | :--- |
| RN15 | Segregação de funções e matriz de autorização | [RN16](index.md#rn16) e [RNF14](index.md#rnf14). |
| RN16 | Revogação de sessões ativas | [RF18](index.md#rf18), no contexto de encerramento manual e invalidação imediata da sessão. |
| RNF01 | Arquitetura REST com JWT | [RN15](index.md#rn15) e [RNF13](index.md#rnf13), quanto à autenticação e à expiração dos tokens. Não corresponde ao [RNF01](index.md#rnf01) vigente, referente à operação offline. |
| RNF13 | Criptografia forte com bcrypt e HTTPS | Evidência complementar de segurança relacionada ao [RNF03](index.md#rnf03), sem comprovação integral de seus critérios de criptografia em repouso e em trânsito. |
| RNF14 | Princípio do menor privilégio | [RN16](index.md#rn16) e [RNF14](index.md#rnf14), quanto à segregação de funções e à autorização de acesso. |

As correspondências acima são estabelecidas pelo conteúdo das funcionalidades e das evidências, e não pela simples igualdade dos identificadores. A existência de uma evidência de implementação não implica, isoladamente, o atendimento integral de todos os critérios de aceitação ou métricas de qualidade do requisito associado.

### Reconciliação Complementar da Issue #181 e do PR #185

A [Issue #181](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/181) e o [PR #185](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/185), referentes à evolução do controle de acesso, também apresentam identificadores históricos divergentes do catálogo vigente.

| Referência histórica | Funcionalidade ou evidência registrada | Correspondência no catálogo vigente |
| :--- | :--- | :--- |
| RF25 | Gerenciamento e edição de perfis de acesso | [RF14](index.md#rf14) — Gerenciar perfis de acesso. O RF25 vigente trata do tipo de contratação do colaborador. |
| RNF07 | Segurança e controle de acesso baseado em papéis | [RN16](index.md#rn16) e [RNF14](index.md#rnf14). O RNF07 vigente trata da segurança no processamento e armazenamento de comprovantes. |
| RNF01 | Medição de latência do endpoint de consulta de usuários | Evidência complementar de desempenho da API, sem equivalência direta com o RNF01 vigente, referente à operação offline. |

A medição de latência registrada no PR #185 (p95 de 16,40 ms em 30 requisições sequenciais locais) não comprova integralmente a métrica do RNF14, que exige a medição específica do processamento da autorização sob condições controladas de carga.

Esses esclarecimentos preservam as evidências históricas e não modificam os critérios de aceitação, os status de verificação ou o escopo dos requisitos vigentes.


### Consolidação dos Papéis Canônicos de Acesso

O [PR #185](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/185) consolidou os quatro papéis definidos na [Matriz Canônica de RBAC](governanca-conformidade.md#61-matriz-canonica-de-papeis-rbac), cuja correspondência com a implementação foi confirmada nos seguintes artefatos:

- [Enum de papéis do backend](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/develop/backend/src/auth/role.enum.ts);
- [Schema Prisma](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/develop/backend/prisma/schema.prisma);
- [Permissões do frontend](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/develop/frontend/src/auth/permissoes.ts).

Os papéis `GESTOR_OPERACIONAL` e `AUDITOR_EXTERNO` mencionados no PR #172 são referências históricas. O tratamento desses papéis legados está documentado na matriz de governança vigente.

---

## Reconciliação do escopo e da execução no PC4

A [linha de corte consolidada](priorizacao.md#linha-de-corte-do-mvp) preserva **31 RFs no MVP e 9 no pós-MVP**, com correspondência 1:1 entre os 40 requisitos funcionais e as histórias de usuário. A release [#232](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/232) consolidou os incrementos que incluem os itens abaixo, originalmente previstos no pós-MVP. A execução antecipada não constitui alteração formal do escopo acordado nem comprova o aceite da versão final.

| RF / característica | Evidência de implementação | Limites e situação |
| :--- | :--- | :--- |
| [RF15](index.md#rf15) / CAR-08 | [PR #223](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/223): trilha de auditoria e consulta por filtros. | Pós-MVP antecipado; a faixa de valor financeiro não está comprovada no serviço consultado. |
| [RF16](index.md#rf16) / CAR-08 | [PR #223](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/223): exportação CSV/JSON. | Pós-MVP antecipado; a especificação prevê PDF/CSV, não havendo exportação PDF no serviço consultado. |
| [RF21](index.md#rf21) / CAR-03 | [PR #227](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/227) e integração [#229](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/229): estorno auditável e preservação do histórico. | Pós-MVP antecipado; não substitui a decisão registrada na [Ata 05](../governanca/atas/reuniao-05.md#decisao-d2-rf21). Fluxo com abatimentos e validação com a cliente ainda pendentes. |

Os identificadores utilizados na [Issue #213](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/213) também exigem leitura conforme o catálogo vigente: RNF01 refere-se à operação offline e RNF02 ao tempo de resposta da consulta cadastral; os rótulos históricos de carga/regressão da issue não alteram essas definições. A evidência de desempenho ou responsividade deve ser vinculada ao critério específico efetivamente medido.

O [PR #233](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/233) acrescentou medições de latência de sete endpoints. Essas medições não comprovam o modo offline do RNF01 nem, isoladamente, a execução do cálculo financeiro sob a carga nominal definida pelo RNF05.

O [PR #234](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/234) acrescentou evidências de integração dos requisitos RF01, RF02, RF03, RF04, RF32 e RF35 (CAR-01 e CAR-02). A incorporação técnica não implica homologação integral nem altera a linha de corte planejada do MVP.

O [Catálogo](index.md) distingue escopo de execução; o [DoD](../mvp/dod.md#consolidacao-da-release-e-limites-de-verificacao-pc4) concentra as evidências e limites técnicos. Não houve UAT final nem formalização do Termo de Aceite no fechamento acadêmico.

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `4.1` | 30/10/2026 | Desacoplamento da Pirâmide de Abstração e Matriz-Síntese em documento próprio de Rastreabilidade. | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
| `4.2` | 02/11/2026 | Implementação da Pirâmide de Abstração Interativa nativa (com busca em tempo real, pintura de conexões RF → CAR → OE → OG, zoom automático e paleta de cores dos cards do catálogo), remoção do embed externo do Miro e organização da Matriz-Síntese em abas por Módulo/OE. | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
| `4.3` | 10/11/2026 | Recálculo da coluna de Requisitos Não Funcionais da Matriz-Síntese (visão geral e módulos) a partir dos vínculos reconciliados dos cards de RF, incluindo os RNFs dos requisitos de integração e exportação (CAR-09 e CAR-10) e padronizando um rótulo por RNF (RNF20 passa a "Validação de payload"); vínculos de RNs e RNFs da Pirâmide Interativa sincronizados com o catálogo. | Paulo Nery | — |
| `4.4` | 27/11/2026 | Atendimento à Issue #193: reconciliação dos identificadores históricos dos PRs #172 e #185 e da Issue #181 com o catálogo vigente, registro da consolidação dos papéis canônicos e esclarecimento dos limites das evidências de verificação. | Gustavo Bonifácio | — |
| `4.5` | 30/11/2026 | Reconciliação do escopo de 31 RFs com as funcionalidades pós-MVP antecipadas e os limites das evidências do PC4. | Gustavo Bonifácio | — |
| `4.6` | 30/11/2026 | Reconciliação das evidências adicionais e dos critérios canônicos de desempenho. | Gustavo Bonifácio | — |
