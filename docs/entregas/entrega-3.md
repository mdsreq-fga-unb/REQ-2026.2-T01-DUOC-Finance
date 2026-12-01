# Entrega 3 — Ponto de Controle 3 (Unidade 3)

!!! success "Ponto de Controle 3 — Consolidação dos Incrementos 1 e 2 e Organização do Backlog"
    * **Disciplina:** Requisitos de Software — Semestre 2026.2 (UnB - FGA)
    * **Equipe:** Cascata Ágil
    * **Projeto:** DUOC Finance (Gestão Financeira, Operacional e RH de Obras)
    * **Cliente Parceira:** Maria Beatryz Vieira de Sousa (Auxiliar Administrativa e Ponto Focal do Cliente na DUOC Arquitetura e Engenharia)
    * **Data de Fechamento do Marco:** 17 de Novembro de 2026 (publicação no GitHub Pages até as 08h; apresentações em 17 e 19/11/2026)
    * **Status da Entrega:** <span class="status-pill concluido">Concluído com homologação pendente</span>
    * **Fase do Ciclo RAD:** *Fase 3: Construção Rápida (Rapid Construction) — Incrementos 1 e 2*
    * **Gravação da Apresentação:** [Assistir à Apresentação da Entrega 3 no YouTube (youtu.be/U_35Or_Tm7M)](#3-video-da-apresentacao-da-entrega-3)

<div class="ciclo-debt-note" style="margin: 1rem 0;">
  <strong>Débito Técnico — Prorrogação da Validação com a Cliente (Sessão Realizada em 22/11/2026):</strong> na data de fechamento do Ponto de Controle 3 (<code>17/11/2026</code>), o marco foi entregue com a homologação formal junto à cliente pendente, tendo sido prorrogada para o dia <strong>22/11/2026</strong>. A sessão de demonstração conjunta dos Incrementos 1 e 2 foi realizada em 22/11/2026 com Maria Beatryz sem novos pedidos de alteração naquele momento (<a href="../../governanca/atas/reuniao-08/">Ata da Reunião 08</a>), permanecendo, contudo, as limitações de alcance e a ressalva de que o aceite formal e integral dos critérios ainda não está inequivocamente documentado, conforme registrado no <a href="../../mvp/dod/#homologacao-incrementos-1-e-2">DoD</a> e no <a href="../../metodologia/cronograma/#semana-10">Cronograma</a>.
</div>

---

## 1. O Que Foi Solicitado (Requisitos da Entrega 3)

Para o terceiro marco avaliativo (**Ponto de Controle 3 / Unidade 3**), além da evolução incremental do software em ambiente integrado, a entrega consolida as adequações solicitadas nas revisões docentes da Unidade 2 e as práticas de **Organização e Atualização do Backlog** (Capítulo 12):

* **Organização e Atualização Contínua do Escopo (Cap. 12 & DEEP):**
    * Centralização em **Fonte Única Canônica** (Catálogo Integrado sem listas paralelas ou divergentes).
    * Explicitação de refinamento progressivo (*Iceberg Backlog*), critérios DEEP, dependências e rotina de propagação de mudanças.
    * Boas práticas operacionais no GitHub (fluxo de branches `main`/`develop`, templates de Issue/PR, commits semânticos e CI/CD).
* **Rastreabilidade de Execução e Evidências Reais:**
    * Vinculação dos Requisitos Funcionais aos incrementos RAD, Issues e Pull Requests no GitHub, com status atualizado (`Concluído`, `Em Dev`, `Pronto DoR`, `Aguardando Ciclo`, `Pós-MVP`).
    * Evidências visuais das telas e fluxos funcionais executados em ambiente Docker/Staging.
* **Evolução do Produto (Incrementos 1 e 2):**
    * **Incremento 1 (Concluído):** Gestão de Colaboradores (`RF01`–`RF03`), Autenticação e Controle de Acesso RBAC (`RF13`, `RF17`, `RF18`) e Módulo Móvel de RVT em Campo (`RF04`, `RF19`, `RF22`).
    * **Incremento 2 (Em Desenvolvimento):** Deliberação e retificação de apontamentos (`RF32`, `RF35`) e submissão/deliberação de reembolsos e adiantamentos (`RF07`, `RF08`, `RF28`, `RF29`).
* **Apresentação e Vídeo Técnico:** Gravação audiovisual com demonstração do sistema em execução e participação distribuída dos 6 integrantes da equipe.

---

## 2. O Que Foi Desenvolvido e Entregue (Artefatos e Código)

A tabela abaixo consolida os principais artefatos de documentação, governança e engenharia entregues até o Ponto de Controle 3:

| Eixo | Artefato / Módulo | Síntese do Conteúdo Entregue | Link Direto |
| :--- | :--- | :--- | :---: |
| **Organização (Cap. 12)** | Organização & Atualização do Backlog | Fonte Única Canônica, anatomia dos cards, refinamento progressivo (DEEP / Iceberg), tratamento de dependências, propagação de mudanças e checklist de conformidade. | [Acessar Organização](../metodologia/planejamento.md#organizacao-e-atualizacao-dos-requisitos) |
| **Processo GitHub** | Boas Práticas no GitHub | Fluxo oficial de branches (`main`, `develop`, `feat/*`, `gh-pages`), templates em `.github/`, Conventional Commits, revisão de PRs e pipelines CI/CD. | [Acessar Boas Práticas](../metodologia/organizacao-e-boas-praticas.md) |
| **Requisitos** | Catálogo Integrado de Requisitos | 91 itens (`40 RFs`, `31 RNs`, `20 RNFs`) em cards compactos com status real por incremento, links para Issues/PRs, filtro *Execução (Ciclo)* e evidências visuais. | [Acessar Catálogo](../requisitos/index.md) |
| **Rastreabilidade** | Matrizes e Pirâmide Interativa | Rastreabilidade bidirecional (`OG ➔ OE ➔ CAR ➔ RF ➔ RN/RNF`) e matriz-síntese de cobertura do produto. | [Acessar Rastreabilidade](../requisitos/rastreabilidade.md) |
| **Priorização & MVP** | Priorização & Escopo do Produto | Abas metodológicas de Valor (`VB`) e Esforço (`EC`), fórmula corrigida, seletor dinâmico (*Características* vs *Matriz 4×4*), retificação assistida (`RF06 × RF21 × RF35`) e registro de validação. | [Acessar Priorização](../requisitos/priorizacao.md) |
| **Planejamento** | Cronograma e Detalhamento de Ciclos | Calendário semestral interativo desacoplado do calendário acadêmico, marco da gravação em `16/11/2026` e atualização do Ciclo 1 (*Concluído*) e Semana 11 (*Em Andamento*). | [Acessar Cronograma](../metodologia/cronograma.md) |
| **Código (Incr. 1)** | Gestão de Colaboradores, Auth/RBAC e RVT | Backend NestJS + Prisma/PostgreSQL (rotas `/api/auth`, `/api/rvt`, `/api/health`) e Frontend React/Vite com Docker Compose ([PR #167](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/167), [PR #170](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/170) e [PR #172](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172)). | [Repositório](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance) · [Reconciliação das evidências](../requisitos/rastreabilidade.md#reconciliacao-entre-catalogo-e-evidencias-de-implementacao) |
| **Governança** | Atas e Lições Aprendidas | Registro das decisões da equipe e gravação da apresentação da Entrega 3 na **Reunião 07 (16/11/2026)**. | [Acessar Atas](../governanca/atas/index.md) |

---

## 2.1. Jornada Demonstrável e Dependências da Unidade 3

O encadeamento abaixo descreve o recorte histórico da Unidade 3 e dos Incrementos 1 e 2, com referência à [release de 24/11/2026 (PR #205)](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/tree/049fd768f3b8c3fb0d271a50614e04bfdd3f83b0). Distingue a persistência no backend NestJS + PostgreSQL da persistência local no navegador. Essa referência técnica é posterior ao PC3 e à sessão de 22/11; não identifica o commit homologado nem representa o estado atual da `develop`.

1. **Login e RBAC (`RF13`, `RF14`, `RF17`, `RF18`, `RF23`):** integrados ao backend (`/api/auth/*` e `/api/auth/usuarios/*`, em `auth.service.ts` e `acessos.service.ts`), com acesso por contas sintéticas cadastradas no PostgreSQL (conta inicial via `criar-admin-inicial.ts`) e autorização de rotas por perfil.
2. **Cadastro de colaboradores (`RF01`–`RF03`):** demonstrável **apenas no frontend com persistência local (`localStorage`) e carga sintética inicial** (`frontend/src/services/colaboradores.service.ts`, chave `duoc_finance_colaboradores_v1` com 4 registros fictícios em `SEED_COLABORADORES`). Nessa versão de referência, `VITE_USE_REMOTE_API` é `false` por padrão (não definida no `docker-compose.yml`) e **não existem endpoint `/api/colaboradores` nem tabela de colaboradores no PostgreSQL** (`backend/src/app.module.ts` e `backend/prisma/schema.prisma`); mesmo com `VITE_USE_REMOTE_API=true`, o serviço recai no fallback local.
   * **Limites da persistência local/mock:** inclusão, edição e registro de afastamento/desligamento ficam restritos ao navegador local da demonstração, não persistem no PostgreSQL, não são compartilhados entre dispositivos ou sessões, perdem-se ao limpar o armazenamento do navegador e não criam vínculo relacional (chave estrangeira) com `usuarios`, `rvts` ou fluxos financeiros.
3. **RVT em campo (`RF04`, `RF19`, `RF22`), deliberação (`RF32`) e retificação (`RF35`):** o backend `/api/rvt/*` já está implementado em NestJS/PostgreSQL (`backend/src/rvt/rvt.controller.ts`), porém `frontend/src/services/rvt.service.ts` só consome a API remota quando `VITE_USE_REMOTE_API=true` (configuração não ativada por padrão no `docker-compose.yml`).
   * **Modo padrão (`VITE_USE_REMOTE_API` ausente ou `false`):** criação, histórico, retificação e homologação do gestor rodam em `localStorage` (`duoc_finance_rvt_v1` + `SEED_CONTRATOS`/`SEED_APONTAMENTOS`), salvando apenas metadados das fotos (a abertura do arquivo exige a API).
   * **Modo integrado (`VITE_USE_REMOTE_API=true`):** persiste apontamentos e anexos no backend/PostgreSQL com contratos sintéticos ativos e conectividade de rede. A fila administrativa (`/api/rvt/aprovacao` e `/api/rvt/:id/decisao`) consulta a API diretamente em ambos os modos.
4. **Reembolsos (`RF07`, `RF08`):** integrados ao backend (`/api/reembolsos/*`, via `reembolsos.service.ts`) para submissão com comprovante fiscal privado, consulta por titularidade e deliberação administrativa (`ADMIN_FINANCEIRO`), usando contas e contratos sintéticos no PostgreSQL. Adiantamentos (`RF28`, `RF29`) ainda não possuem rotas implementadas (exibem `"—"` no cartão da tela administrativa) e os cartões numéricos do Dashboard (`DashboardPage.tsx`) ainda exibem valores estáticos de protótipo.

O ambiente de demonstração deve ser iniciado antes da apresentação via `docker compose up --build` (PostgreSQL, backend e frontend), com contas e contratos sintéticos populados no banco — e com `VITE_USE_REMOTE_API=true` no frontend sempre que a demonstração exigir persistência real de RVT no PostgreSQL. Os nomes, documentos, contratos, despesas, comprovantes e contas exibidos não são dados reais da DUOC e devem ser apresentados exclusivamente como dados sintéticos de teste/homologação, distinguindo explicitamente as telas com persistência local/mock (`Colaboradores` e indicadores do `Dashboard`) dos fluxos integrados ao banco.

| RF / área | Situação registrada | Tratamento na demonstração |
| :--- | :--- | :--- |
| **RF01–RF03** — cadastro de colaboradores | Interface funcional no frontend com persistência local (`localStorage`/mock); **backend `/api/colaboradores` e tabela no PostgreSQL dependem do Ciclo 3** | Demonstrar cadastro, edição e afastamento exclusivamente com persistência local no navegador e dados fictícios, explicitando que não grava no banco nem compartilha estado entre sessões. |
| **RF32** — deliberação de apontamentos | Avançou no Incremento 2 (API `/api/rvt/*` e telas implementadas, em validação) | Demonstrar com `VITE_USE_REMOTE_API=true` para validar persistência no PostgreSQL (ou identificar explicitamente o modo `localStorage` no perfil gestor) e parecer obrigatório na rejeição. |
| **RF35** — retificação de apontamentos | Avançou no Incremento 2 (API `/api/rvt/*` e telas implementadas, em validação) | Demonstrar dentro da janela de 5 dias úteis (`RN02`) com justificativa/evidências sintéticas, informando se o ambiente está com `VITE_USE_REMOTE_API=true` (API) ou em modo local. |
| **RF07–RF08** e **RF28–RF29** — reembolsos e adiantamentos | Reembolsos (`RF07`, `RF08`) integrados à API `/api/reembolsos/*` no Incremento 2; adiantamentos (`RF28`, `RF29`) ainda pendentes | Demonstrar solicitação com comprovante privado e deliberação de reembolso no backend com dados sintéticos; não apresentar adiantamentos como concluídos. |
| **RF05** e **RF06** — fechamento financeiro | Dependem do Ciclo 3 | Não apresentar prévia ou homologação como concluídas nesta entrega; aguardam motor financeiro e registros fechados. |
| **RF09** — apropriação de custos | Depende do Ciclo 3 | Não apresentar apropriação por contrato como disponível; aguarda fechamento homologado e backend integrado. |
| Backend de colaboradores (`/api/colaboradores` + entidade Prisma) | **Não implementado nesta versão (dependência do Ciclo 3)** | Não apresentar como capacidade entregue; sua implementação no Ciclo 3 é pré-requisito para vincular colaboradores no PostgreSQL ao encadeamento de RVT, fechamento e apropriação. |

Quanto às decisões de escopo com a cliente parceira **Maria Beatryz Vieira de Sousa** (detalhadas na tabela canônica de [Priorização — Registro de Validação](../requisitos/priorizacao.md#evidencia-e-registro-da-validacao-do-mvp-com-o-cliente)):

* **Postergação do modo offline completo (`RNF01`) — confirmada em `24/09/2026` ([Ata 05, Decisão D4](../governanca/atas/reuniao-05.md#decisao-d4-rnf01), `00:33:36`):** sem ressalvas para a entrega web inicial (não aplicativo mobile nativo). **Efeito em campo:** o envio de apontamentos (`RF04`), evidências (`RF22`) e retificações (`RF35`) depende de conectividade de rede; o sistema preserva apenas rascunho local de formulário (`localStorage`) contra recarga ou queda momentânea de sinal, sem fila offline nem sincronização automática em 30 s, exigindo contingência manual em canteiros sem sinal até restabelecer a conexão.
* **Retirada do estorno automático em lote (`RF21`) e procedimento assistido pós-fechamento — retirada decidida pela própria cliente em `24/09/2026` ([Ata 05, Decisão D2](../governanca/atas/reuniao-05.md#decisao-d2-rf21), `00:24:26`; trava retroativa de 5 dias úteis validada em `00:05:06`):** Maria Beatryz explicou que a validação por sócios não ocorre na prática e que a responsabilidade recai internamente na rotina administrativa. **Ressalva e efeito após o fechamento financeiro:** lotes homologados permanecem imutáveis (*append-only*), sem edição direta nem estorno automático; ajustes seguem o [procedimento assistido](../requisitos/priorizacao.md#procedimento-operacional-de-retificacao-e-estorno-assistido-no-mvp) (pedido justificado com evidência, autorização formal do `ADMIN_FINANCEIRO`, reabertura controlada com trilha auditável, ajuste via `RF35` e nova prévia/re-homologação via `RF05`/`RF06` gerando extrato `v2`), cuja execução completa depende da entrega e validação em UAT de `RF05` e `RF06` no Ciclo 3.
* **Linha de corte do MVP (preliminar → `31 RFs`) — priorização e escopo preliminar (~21 RFs) aprovados com ressalvas em `24/09/2026` ([Ata 05, Decisão D5](../governanca/atas/reuniao-05.md#decisao-d5-mvp), `00:37:50`), seguidos pelo aceite do protótipo em `02/10/2026` ([Ata 06](../governanca/atas/reuniao-06.md)), pela consolidação técnica em `31 RFs` (`10/11/2026`, incorporando `RF32`–`RF35` e a decomposição `RF37`–`RF40` da issue `#126`) e pela sessão de homologação dos Incrementos 1 e 2 em `22/11/2026` ([Ata 08, decisão D2](../governanca/atas/reuniao-08.md#3-decisoes-tomadas), aceite das funcionalidades demonstradas, sem novos apontamentos naquele momento):** **ressalva e efeito no uso esperado:** a conferência documental final da lista expandida de `31 RFs` (encaminhada via documentação/formulário complementar em `22/11/2026`, `00:07:52`) e o aceite dos itens do Ciclo 3 permanecem vinculados ao UAT; o aceite parcial não considera concluídos requisitos do Ciclo 3 nem telas em persistência local/mock.

---

## 3. Vídeo da Apresentação da Entrega 3

A gravação oficial do Ponto de Controle 3 (realizada em **16/11/2026**) apresenta a reorganização documental do portal, o catálogo integrado de requisitos com rastreabilidade ao GitHub, a metodologia de priorização do MVP, o planejamento dos ciclos RAD e a demonstração prática do sistema em execução local via Docker.


### Gravação Oficial da Apresentação

<div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: 100%; border-radius: 8px; border: 1px solid var(--duoc-gold, #DAA520); margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.4);">
  <iframe 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    src="https://www.youtube-nocookie.com/embed/U_35Or_Tm7M?si=qBFOgzxUXoIFzxFE" 
    title="Vídeo de Apresentação — Entrega 3 (Unidade 3) — Equipe Cascata Ágil" 
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
    allowfullscreen>
  </iframe>
</div>

> Caso o player incorporado acima apresente restrições de rede ou dispositivo, utilize o acesso direto:
> **[Assistir à Apresentação da Entrega 3 no YouTube](https://youtu.be/U_35Or_Tm7M?si=qBFOgzxUXoIFzxFE)**


### Distribuição dos Temas por Integrante

| Integrante | Matrícula | Papel no Projeto | Tópico Apresentado no Vídeo (PC3) |
| :--- | :---: | :--- | :--- |
| **Matheus Ribeiro Szervinsk** | 231011749 | Scrum Master (SM), Co-PO e Engenheiro de Requisitos | Visão Geral do Produto, Navegação, Ciclos RAD e Matriz de Rastreabilidade. |
| **Gustavo Bonifácio** | 241025659 | Gestão de Qualidade (QA) e DoR/DoD | Organização do Backlog (Cap. 12) e Boas Práticas no GitHub. |
| **Matheus Saraiva Camargo** | 241011475 | Arquiteto de Software e Banco de Dados | Catálogo Interativo de Requisitos, Filtros, Evidências e Pirâmide/Rastreabilidade. |
| **Giovana Ferreira** | 231034707 | Engenheira Frontend e Designer UI/UX | Escopo do Produto, Avaliação de Valor (`VB`) e Esforço (`EC`), Matriz 4×4 e Validação. |
| **Eric Araújo** | 200064053 | Product Owner (PO) e Engenheiro de Requisitos | Cronograma, Desacoplamento Metodológico e Método de Atualização de Requisitos no RAD. |
| **Paulo Nery** | 221008740 | Engenheiro Backend | Demonstração do Incremento 1 entregue (Colaboradores, Auth/RBAC, RVT) e escopo do Incremento 2. |

### Evidências de Execução e Qualidade (Staging/Docker, Testes e CI/CD)

A [verificação dos requisitos por avaliação em pares](../requisitos/feedback.md) registra os achados, as deliberações e as alterações decorrentes. A [verificação técnica do Incremento 1](../mvp/dod.md#incremento-1) concentra as evidências de execução, a inspeção por PR e os testes associados aos critérios de aceitação. A aprovação das suítes não comprova, isoladamente, o atendimento integral dos requisitos.

A [validação do protótipo](../governanca/atas/reuniao-06.md) no Figma não equivale à homologação do sistema integrado, ainda pendente no fechamento do PC3. A [correspondência entre o protótipo e os incrementos implementados](../governanca/atas/reuniao-06.md#correspondencia-com-o-incremento-1-e-divergencias-prototipo-frontend) está detalhada na Ata 06, e a [sessão de homologação realizada em 22/11/2026](../mvp/dod.md#homologacao-incrementos-1-e-2) está registrada no DoD como evento posterior à entrega, com seus resultados e limitações.

As capturas de tela do sistema e os resultados das suítes de testes estão disponíveis nas [Evidências Visuais do Incremento 1](../mvp/dod.md#evidencias-visuais-comprobatorias-dod-incremento-1).

<div class="req-evidence-media-grid">
  <div class="req-evidence-media-card">
    <img src="../../assets/images/evidencias/actions2.png" alt="Execuções CI/CD no GitHub Actions" loading="lazy">
    <span class="req-evidence-media-caption">Workflows CI/CD e Deploy aprovados no GitHub Actions</span>
  </div>
</div>

---

## 4. Considerações e Próximos Passos

1. **Consolidação do Incremento 2:** Finalizar a integração e os testes das rotas de deliberação/retificação (`RF32`, `RF35`) e do fluxo de reembolsos e adiantamentos (`RF07`, `RF08`, `RF28`, `RF29`), distinguindo a homologação das funcionalidades demonstradas em 22/11 da comprovação integral dos critérios técnicos.
2. **Dependências do Ciclo 3:** Implementar e integrar o backend de colaboradores, o fechamento financeiro (`RF05`, `RF06`, `RF27`) e a apropriação de custos (`RF09`, além dos contratos e centros de custo associados), antes de apresentar o fechamento ponta a ponta.
3. **Fechamento da Validação e UAT com a Cliente:** Com a [Ata da Reunião 08](../governanca/atas/reuniao-08.md) (sessão de `22/11/2026`, issue `#182`) já publicada, concluir a conferência documental final da lista consolidada de `31 RFs` e validar em UAT do Ciclo 3 o procedimento assistido pós-fechamento (`RF05`/`RF06`/`RF35`), mantendo as decisões já confirmadas pela cliente na [Ata 05](../governanca/atas/reuniao-05.md) (`24/09/2026`) sobre a postergação do modo offline (`RNF01`) e a retirada do estorno automático em lote (`RF21`).
4. **Proteção da capacidade:** Reavaliar a margem nominal de `3,5 horas` (`266,5 h` de demanda para `270 h` de capacidade). Ela não é suficiente para absorver, isoladamente, integração, correções pós-UAT e validação dos itens ainda não concluídos; reservar horas para retrabalho ou reduzir formalmente o escopo quando necessário.

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `0.1` | 07/09/2026 | Criação da página com alerta de documento em desenvolvimento | Matheus Ribeiro | Eric Araújo |
| `1.0` | 16/11/2026 | Estruturação completa da Entrega 3 (PC3) com matriz de artefatos, espaço reservado para o vídeo oficial e distribuição dos temas por integrante. | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
| `1.1` | 27/11/2026 | Atendimento à Issue #193: inclusão do PR #172 e do vínculo para a reconciliação das evidências históricas de segurança e RBAC. | Gustavo Bonifácio | — |
| `1.2` | 27/11/2026 | Esclarecimento da jornada demonstrável, das dependências do Ciclo 3, das validações pendentes com a cliente e da margem insuficiente de 3,5 horas. | Giovana Ferreira | — |
| `1.3` | 29/11/2026 | Correção da §2.1 para refletir a persistência local (`localStorage`/mock) de colaboradores e seus limites, a condição `VITE_USE_REMOTE_API=true` do serviço de RVT e o estado real das rotas integradas no head da entrega. | Giovana Ferreira | — |
| `1.4` | 29/11/2026 | Registro das decisões validadas com a cliente na Ata 05 (`24/09/2026`), Ata 06 (`02/10/2026`) e sessão de `22/11/2026` (`#182`), detalhando data, ressalvas e efeitos sobre campo e correções pós-fechamento. | Giovana Ferreira | — |
| `1.5` | 30/11/2026 | Atendimento à Issue #197 (PR #219 e complemento): distinção entre verificação, avaliação do protótipo e homologação; centralização das evidências no DoD e atualização das referências à Ata 08 e à versão histórica analisada. | Gustavo Bonifácio | — |
| `1.5` | 30/11/2026 | Atualização do status da entrega para "Concluído com homologação pendente" (card verde), inclusão do aviso de débito técnico alinhado às ressalvas do DoD (`#homologacao-incrementos-1-e-2`), atualização da Seção 4 com a Ata 08 publicada e correção do link da gravação. | Eric Araújo | — |
