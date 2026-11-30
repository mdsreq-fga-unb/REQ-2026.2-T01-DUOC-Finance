# Definition of Done (DoD) — Acordos e Resultados por Incremento

O **DoD** é o portão de saída que confirma que um incremento está funcional, integrado, verificado por testes automatizados, revisado por pares e documentado. Para evitar ambiguidades entre commits técnicos e entregas de valor, a equipe distingue o **DoD Técnico por Pull Request** da **Homologação Sociotécnica por Incremento RAD Consolidado**.

> Para consultar os critérios de entrada e prontidão, acesse [Definition of Ready (DoR)](dor.md).

---

## 1. Checklist Operacional de Conclusão (Critérios Oficiais)

| Dimensão | Critério de Conclusão | Evidência Esperada |
| :--- | :--- | :--- |
| **Incremento funcional** | Fluxo operável ponta a ponta no ambiente de demonstração (Docker/Staging), integrando interface, API e persistência. | Containers ativos ou ambiente Staging + links dos PRs. |
| **Critérios de aceitação** | **100%** dos critérios aplicáveis ao requisito verificados sem pendências ocultas. | Saída de testes automatizados / checklist ligado à Issue ou PR. |
| **Código e inspeção por pares** | Código tipado e formatado conforme padrões do repositório; checks de CI (`lint`, `tsc`, `build`) aprovados e revisão por revisor diferente do autor. | Checklist preenchido no PR, aprovação de revisor e CI verde. |
| **Testes automatizados** | Suítes de testes unitários e de integração pertinentes executadas e aprovadas. | Relatório/print da suíte Vitest no PR e CI. |
| **Requisitos não funcionais** | RNFs aplicáveis ao incremento e ao ambiente vigente verificados por testes ou medições; RNFs exclusivos de produção (ex.: SLA 99,5% e backup produtivo) avaliados no *Cutover*. | Resultados de testes de segurança/RBAC/payload e medições de latência. |
| **Documentação — Docs as Code** | Documentação e catálogo atualizados sem avisos em `mkdocs build --strict`. | Commits documentais e saída limpa do build MkDocs. |
| **Homologação sociotécnica** | Ao fechamento de cada **incremento RAD consolidado**, o fluxo é demonstrado à cliente em sessão UAT com dados sintéticos, registrando aceite ou ajustes. | Ata de validação do incremento / sessão UAT com Maria Beatryz. |

### Procedimento de Inspeção por Pares (Pull Request)
1. **Preparação:** O autor abre o PR usando `.github/PULL_REQUEST_TEMPLATE.md`, vincula a Issue e lista os critérios atendidos.
2. **Inspeção:** Um revisor distinto do autor verifica regras de negócio, tratamento de erros, segurança/RNFs, testes e documentação.
3. **Aprovação e CI:** Todos os apontamentos são resolvidos e o workflow `.github/workflows/ci.yml` deve estar verde antes do *merge* em `develop` ou `main`.

---

<a id="incremento-1"></a>
<a id="registro-da-aplicacao-do-dod-incremento-1-atualizado-em-16112026"></a>
<a id="2-resultados-do-dod-incremento-1-concluido-tecnicamente"></a>
## 2. Resultados do DoD — Incremento 1 (Registro do PC3 e revisão de evidências)

No PC3, o Incremento 1 foi registrado como concluído tecnicamente. A revisão posterior das evidências explicita lacunas que impedem afirmar o atendimento integral do DoD. Este quadro abrange os **10 Requisitos Funcionais do Incremento 1** ([`RF01`](../requisitos/index.md#rf01)–[`RF04`](../requisitos/index.md#rf04), [`RF13`](../requisitos/index.md#rf13), [`RF17`](../requisitos/index.md#rf17)–[`RF19`](../requisitos/index.md#rf19), [`RF22`](../requisitos/index.md#rf22), [`RF23`](../requisitos/index.md#rf23)) e os RNFs avaliados no incremento (`RNF02`, `RNF03`, `RNF04`, `RNF07`, `RNF13`, `RNF14`, `RNF20`).

| Critério do DoD | Situação | Evidência Comprobatória (PRs &amp; Registros) |
| :--- | :---: | :--- |
| **Incremento funcional (Docker / Staging)** | **Atendido** | PostgreSQL (`5432`), API NestJS (`3000`) e Frontend React (`5173`) operacionais; fluxos integrados nos PRs [#167](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/167), [#170](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/170) e [#172](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172). |
| **Testes automatizados (Backend e Frontend)** | **Atendido** | **107/107 testes backend** aprovados em 15 suítes Vitest + **18/18 testes frontend** aprovados em 3 suítes ([PR #172](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172) e [PR #168](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/168)). |
| **Código, tipagem e inspeção por pares (CI/CD)** | **Atendido com desvio de processo** | Checks `lint`, `tsc --noEmit` e `npm run build` aprovados em `.github/workflows/ci.yml` ([PR #168](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/168)) e checklist preenchido nos PRs. **Desvio assumido:** no [PR #172](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172) (`Feat/155 rbac seguranca sessao`), o *merge* ocorreu sem aprovação formal de revisor registrada no GitHub, descumprindo o portão pré-merge do DoD; não há revisão posterior formalizada no PR, permanecendo o desvio documentado em [Estratégias de ESW](../metodologia/estrategias-esw.md#conciliacao-das-praticas-de-esw-com-as-evidencias-por-incremento). |
| **RNF02 — desempenho da consulta cadastral** | **Pendente de verificação específica** | Os registros existentes divergem: informam `0,020s` e `0,337s` em `/api/health`, além de `0,011s` e `0,055s` em `/api/rvt/contratos-ativos`. Esses endpoints não correspondem à consulta cadastral de colaboradores e não comprovam o limite de `2,0s`. Falta medir essa consulta e registrar ambiente, volume de dados, número de requisições e método. |
| **RNF03 — proteção de dados em repouso e em trânsito** | **Parcialmente verificado** | O teste de `bcrypt` com custo `>= 10` comprova o hash das senhas. Não comprova a criptografia em repouso dos demais dados pessoais e cadastrais nem a proteção do tráfego. A descrição do PR #172 menciona HTTPS, mas não apresenta evidência da verificação de TLS. |
| **RNF04 — usabilidade no preenchimento de apontamentos** | **Pendente de verificação** | A Ata 06 registra a aprovação guiada do protótipo, mas não um teste da tarefa com usuários em primeiro uso. Os registros consultados não informam número de passos nem taxa de conclusão. Falta comprovar os critérios mensuráveis do RNF04. |
| **Outros RNFs avaliados no incremento** | **Parcialmente verificados** | `RNF07`, `RNF13`, `RNF14` e `RNF20` possuem evidências de comportamentos específicos, mas não de atendimento integral aos critérios vigentes. Ver [rastreabilidade dos testes aos critérios de aceitação](#rastreabilidade-dos-testes-aos-criterios-de-aceitacao). |
| **Documentação — Docs as Code** | **Atendido** | Catálogo atualizado com evidências visuais ([PR #174](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/174)) e `mkdocs build --strict` sem erros nem links quebrados. |
| **Validação do protótipo** | **Realizada** | Aprovação das telas, campos e fluxos apresentados no Figma em 02/10/2026, conforme [Ata 06](../governanca/atas/reuniao-06.md). Não constitui aceite do sistema integrado. |
| **Homologação sociotécnica do incremento (posição no PC3)** | **Pendente de UAT** | No fechamento do PC3, a homologação permanecia pendente. A [Ata 07](../governanca/atas/reuniao-07.md) registrava a previsão de validação do corte final do MVP e testes UAT em 27/11/2026. Ver [registro posterior da homologação](#homologacao-incrementos-1-e-2). |

### Evidências Visuais Comprobatórias (DoD — Incremento 1)

??? info "1. Incremento Funcional — Containers Docker e Telas Integradas"
    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/containers.png" alt="Containers Docker ativos" loading="lazy">
        <span class="req-evidence-media-caption">Containers Docker ativos (db, backend, frontend)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/dashboard.png" alt="Dashboard autenticado" loading="lazy">
        <span class="req-evidence-media-caption">Dashboard autenticado (ADMIN_FINANCEIRO)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/apontamento.png" alt="Apontamentos RVT" loading="lazy">
        <span class="req-evidence-media-caption">Módulo de Apontamentos RVT em execução</span>
      </div>
    </div>

??? info "2. Testes Automatizados — Suítes Backend (107/107) e Frontend (18/18)"
    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/testes-backend.png" alt="Testes Backend Vitest 107/107" loading="lazy">
        <span class="req-evidence-media-caption">Backend Vitest: 15 suítes / 107 testes aprovados</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/testes-frontend.png" alt="Testes Frontend Vitest 18/18" loading="lazy">
        <span class="req-evidence-media-caption">Frontend Vitest: 3 suítes / 18 testes aprovados</span>
      </div>
    </div>

??? info "3. Inspeção por Pares, CI/CD, Latência de API e Build Docs as Code"
    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/actions.png" alt="GitHub Actions CI/CD" loading="lazy">
        <span class="req-evidence-media-caption">Pipelines GitHub Actions (CI e Deploy)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/estrutura-pr.png" alt="Estrutura e checklist do PR" loading="lazy">
        <span class="req-evidence-media-caption">Checklist e rastreabilidade no PR</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/teste-api.png" alt="Latência API e mkdocs build --strict" loading="lazy">
        <span class="req-evidence-media-caption">Latência 20ms / 11ms (HTTP 401 RBAC) e mkdocs --strict</span>
      </div>
    </div>

### Rastreabilidade dos testes aos critérios de aceitação

O quadro acima distingue o registro histórico do PC3 da revisão posterior das evidências; seus estados não equivalem à comprovação integral de cada requisito. O [PR #172](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172) registra a aprovação das suítes de backend e frontend indicadas acima. A matriz associa os comportamentos exercitados pelos testes da [versão histórica integrada](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/tree/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034) aos critérios do catálogo vigente. A aprovação é reportada por suíte; não foi realizada nova execução para esta revisão. Onde a evidência é parcial ou não foi localizada, a lacuna permanece explícita. Os identificadores históricos nos nomes dos testes não substituem os identificadores do catálogo.

| Requisito | Evidência histórica | Comportamento exercitado | Alcance e pendências |
| :---: | :--- | :--- | :--- |
| [RF01](../requisitos/index.md#rf01) | [`validators.test.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/frontend/src/utils/validators.test.ts) | Validação de CPF (dígitos verificadores, repetição e invalidade) e formato de e-mail. | Parcial: não comprova unicidade no banco, dados bancários/trabalhistas, persistência com identificador único ou envio de link de ativação. |
| [RF02](../requisitos/index.md#rf02) | — | Não localizado teste específico na suíte histórica. | Pendente: atualização atômica, histórico imutável e propagação aos módulos financeiros em menos de 500 ms. |
| [RF03](../requisitos/index.md#rf03) | [`auth.service.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/auth.service.spec.ts); [`jwt-auth.guard.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/jwt-auth.guard.spec.ts) | Rejeição de login e de acesso por usuário desativado. | Parcial: não comprova movimentações funcionais e revogação do acesso na mesma transação. |
| [RF04](../requisitos/index.md#rf04) | [`criar-rvt.dto.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/dto/criar-rvt.dto.spec.ts); [`rvt.service.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/rvt.service.spec.ts); [`rvt.controller.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/rvt.controller.spec.ts) | Validação de contrato, horas, data e escopo; gravação vinculada ao colaborador com status inicial PENDENTE. | Parcial: falta comprovar o fluxo integrado de submissão com anexos e disponibilização ao gestor responsável. |
| [RF13](../requisitos/index.md#rf13) | [`auth.service.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/auth.service.spec.ts); [`auth.controller.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/auth.controller.spec.ts) | Login válido emite JWT e perfil; credenciais inválidas recebem HTTP 401 com mensagem genérica. | Cobertura direta dos comportamentos de autenticação e rejeição; não é aceite do fluxo pela cliente. |
| [RF17](../requisitos/index.md#rf17) | — | Não localizado teste específico de primeiro acesso ou recuperação na suíte histórica. | Pendente: envio, uso único, validade de 30 minutos, não enumeração e definição de senha nos dois fluxos. |
| [RF18](../requisitos/index.md#rf18) | [`auth.service.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/auth.service.spec.ts); [`acesso.controller.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/acesso.controller.spec.ts); [`auth.service.test.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/frontend/src/services/auth.service.test.ts) | Logout revoga sessão; JWT revogado é rejeitado mesmo antes de expirar; limpeza da sessão local. | Parcial: redirecionamento à tela de login não comprovado pelos testes vinculados. |
| [RF19](../requisitos/index.md#rf19) | [`rvt.controller.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/rvt.controller.spec.ts); [`rvt.service.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/rvt.service.spec.ts) | Listagem restrita ao colaborador autenticado e ordenação cronológica decrescente. | Parcial: não comprova a apresentação de todos os campos/status e do histórico completo de pareceres. |
| [RF22](../requisitos/index.md#rf22) | [`rvt.controller.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/rvt.controller.spec.ts); [`rvt.service.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/rvt.service.spec.ts); [`arquivo-evidencia.util.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/evidencias/arquivo-evidencia.util.spec.ts) | Recepção multipart, vínculo do arquivo ao apontamento, validação de formato real e rejeição acima de 5 MB. | Parcial: limite histórico de 5 MB diverge dos 10 MB vigentes; geolocalização, ausência/recusa de GPS e remoção antes do envio não comprovadas. |
| [RF23](../requisitos/index.md#rf23) | [`auth.service.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/auth.service.spec.ts) | Bloqueio na quinta falha, rejeição durante o bloqueio e recuperação da autenticação após o prazo histórico de 15 minutos. | Parcial: prazo vigente é de 30 minutos após cinco falhas em até 15 minutos; falta comprovar esse comportamento completo. |
| [RNF02](../requisitos/index.md#rnf02) | Medições de API exibidas nas evidências visuais. | Latência de endpoints de saúde e contratos ativos. | Pendente: consulta cadastral em até 2 s no p95 sob a carga nominal do requisito não foi medida nessas evidências. |
| [RNF03](../requisitos/index.md#rnf03) | [`senha.util.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/senha.util.spec.ts) | Geração de hash bcrypt com custo mínimo 10, sem texto puro. | Evidência complementar: não comprova criptografia AES-256 dos dados cadastrais em repouso ou TLS 1.3 em trânsito. |
| [RNF04](../requisitos/index.md#rnf04) | — | Não localizado teste de usabilidade com a métrica do requisito. | Pendente: taxa de conclusão de pelo menos 90% em primeiro uso, sem treinamento e em até cinco passos/telas. |
| [RNF07](../requisitos/index.md#rnf07) | [`arquivo-evidencia.util.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/evidencias/arquivo-evidencia.util.spec.ts); [`rvt.service.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/rvt.service.spec.ts) | Identificação de JPEG/PNG/PDF por magic bytes, rejeição de formatos incompatíveis e sanitização de nomes; registro de hash. | Parcial: não comprova varredura contra ameaças, legibilidade após compressão e aplicação do critério ao fluxo de reembolsos. |
| [RNF13](../requisitos/index.md#rnf13) | [`auth.service.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/auth.service.spec.ts); [`jwt-auth.guard.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/jwt-auth.guard.spec.ts); [`jwt.util.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/jwt.util.spec.ts) | JWT com validade de 900 s e rejeição de token expirado. | Parcial: não comprova a exigência de nova autenticação ao término do período máximo do requisito. |
| [RNF14](../requisitos/index.md#rnf14) | [`roles.guard.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/roles.guard.spec.ts); [`acesso.controller.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/acesso.controller.spec.ts) | Decisão de autorização por papel e rejeição HTTP 403 nos cenários exercitados; HTTP 401 para ausência de autenticação. | Parcial: não comprova cobertura de 100% das rotas protegidas nem latência do guard inferior a 15 ms no p95 sob carga nominal. |
| [RNF20](../requisitos/index.md#rnf20) | [`criar-rvt.dto.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/dto/criar-rvt.dto.spec.ts); [`auth.controller.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/auth/auth.controller.spec.ts); [`rvt.controller.spec.ts`](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/e8ecfec498f5e3ac5609c9a0a3b2e19496dd2034/backend/src/rvt/rvt.controller.spec.ts) | Validação de campos, descarte de campos extras e retorno HTTP 400 para payloads inválidos exercitados. | Parcial: não comprova schema e sanitização contra injection em 100% das rotas de escrita. |

<a id="homologacao-incrementos-1-e-2"></a>
### Registro posterior — Homologação dos Incrementos 1 e 2

Em **22/11/2026**, a equipe realizou a sessão conjunta de homologação com a cliente. A [Ata 08](../governanca/atas/reuniao-08.md) registra, na decisão D2, o aceite das funcionalidades demonstradas, sem novos apontamentos naquele momento; as decisões D1 e D3 formalizam os quatro perfis de acesso e o início do Incremento 3. A apresentação complementar, a coleta de feedback e os encaminhamentos técnicos constam das ações futuras da própria ata.

**Versão e ambiente:** conforme confirmação posterior da equipe, foi apresentada a versão da branch `develop` disponível na data da sessão, em execução com API local. O commit exato não foi identificado. A Ata 08 registra que o acesso ao banco e o deploy em nuvem ainda exigiam ajustes. O aceite das funcionalidades apresentadas não comprova, por si só, a persistência integrada de todas as telas, o atendimento individual de todos os critérios de aceitação ou a conclusão do DoD técnico. Permanecem aplicáveis as lacunas de verificação registradas neste documento. A homologação é posterior ao fechamento do PC3 (17/11/2026) e não altera retroativamente sua situação.
**Resultado e encaminhamentos:** não foram registrados novos pedidos de alteração naquele momento. A equipe decidiu prosseguir com o desenvolvimento, mantendo a verificação da conformidade dos perfis, a apresentação complementar das funcionalidades e a possibilidade de coleta adicional de feedback. A sessão foi realizada, mas o aceite formal e integral dos critérios não está inequivocamente documentado; permanecem as pendências técnicas registradas neste DoD.

**Fonte:** [Ata da Reunião 08](../governanca/atas/reuniao-08.md) e transcrição da reunião de 22/11/2026 ([Issue #182](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182)).

---

<a id="incremento-2-e-3"></a>
## 3. Resultados do DoD — Incrementos 2, 3 e Pós-MVP (Não Concluídos)

O quadro registra as pendências técnicas documentadas por incremento, não o estado atual de implementação de todas as funcionalidades. A [homologação conjunta dos Incrementos 1 e 2](#homologacao-incrementos-1-e-2) não equivale à conclusão integral do DoD técnico.

| Conjunto de Requisitos | Situação do DoD | Pendências Objetivas para Conclusão |
| :--- | :---: | :--- |
| **Incremento 2 em Desenvolvimento (6 RFs):** [`RF07`](../requisitos/index.md#rf07), [`RF08`](../requisitos/index.md#rf08), [`RF28`](../requisitos/index.md#rf28), [`RF29`](../requisitos/index.md#rf29), [`RF32`](../requisitos/index.md#rf32), [`RF35`](../requisitos/index.md#rf35) | **DoD Pendente (Em Execução)** | Pendências técnicas registradas no PC3: integração das rotas e telas de deliberação/reembolsos, testes automatizados e revisão por PR. A homologação posterior abrange as funcionalidades demonstradas; permanece necessária a comprovação dos critérios técnicos aplicáveis. |
| **Prontos para Dev (12 RFs):** [`RF05`](../requisitos/index.md#rf05), [`RF06`](../requisitos/index.md#rf06), [`RF27`](../requisitos/index.md#rf27), [`RF09`](../requisitos/index.md#rf09)–[`RF11`](../requisitos/index.md#rf11), [`RF33`](../requisitos/index.md#rf33), [`RF34`](../requisitos/index.md#rf34), [`RF37`](../requisitos/index.md#rf37)–[`RF40`](../requisitos/index.md#rf40) | **DoD Não Iniciado** | Aguardando início da codificação nos próximos ciclos do Incremento 2/3. |
| **RF14 — Gerenciar perfis de acesso** | **Implementação parcial; DoD pendente** | [Issue #181](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/181) e [PR #185](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/185). O PR apresenta evidências parciais de gestão de papéis e proteção de telas, mas não lista RF14 entre os requisitos rastreados nem comprova o atendimento integral das rotas de API. A descrição também aponta telas provisórias de aprovação e reembolso, remapeamento de contas antigas e validação com a DUOC ainda pendentes. |
| **RF24 — Renovação periódica de senhas (Pós-MVP)** | **Implementação parcial; DoD pendente** | [PR #172](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172) registra expiração em 90 dias, troca obrigatória e revogação de sessões. Os testes apresentados não comprovam a restrição de reutilização das últimas cinco senhas. |
| **Demais RFs aguardando ciclo ou pós-MVP** | **DoD Não Iniciado** | Requisitos ainda fora do ciclo atual ou da Release 2 em andamento. RF14 e RF24 estão descritos separadamente acima por possuírem evidências parciais específicas. |
| **RNFs funcionais de ciclos futuros (`RNF01`, `RNF05`, `RNF06`, `RNF08`–`RNF12`)** | **DoD Não Iniciado** | Verificação nos ciclos que implementarem as funcionalidades correspondentes. |
| **RNF15 — auditoria transacional** | **Pendente** | Nos incrementos que incluírem mutações abrangidas, comprovar a gravação atômica do registro de auditoria e a métrica de latência definida no requisito. |
| **RNF16 — retenção de auditoria** | **Pendente para operação** | Prever e comprovar a política que impede a exclusão dos registros antes do prazo definido, antes da entrada em operação. |
| **RNF17 — backup e restauração** | **Pendente para Cutover** | Comprovar rotina diária de backup e testes de restauração quando a infraestrutura operacional estiver disponível. |
| **RNF18 — disponibilidade mensal** | **Pendente para produção** | Comprovar a meta de 99,5% por monitoramento contínuo em ambiente produtivo. |
| **RNF19 — acessibilidade das interfaces** | **Pendente de verificação por incremento** | Avaliar os critérios WCAG nas telas entregues em cada incremento; essa verificação não depende da entrada em produção. |

---

<a id="evidencias-automaticas-prs"></a>
## 4. Registro Automático de Evidências por PR

As evidências visuais (prints de interface, logs de testes e critérios marcados) anexadas nos Pull Requests mergeados na `develop` são coletadas automaticamente para `docs/assets/images/evidencias/pr-<numero>/` via GitHub Actions:

<!-- AUTO-EVIDENCIAS-PR:START -->

<!-- PR-231:START -->
??? info "PR #231 — Docs/197 complemento verificacao validacao (Gustavo2703 • 2026-11-30)"

    - **Pull Request:** [#231](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/231) • **Issues:** #197 • **Requisitos:** `CAR-01`, `CAR-02`, `CAR-07`, `RF01`, `RF02`, `RF03`, `RF04`, `RF13`, `RF17`, `RF18`, `RF19`, `RF22`, `RF23`, `RNF02`, `RNF03`, `RNF04`, `RNF07`, `RNF13`, `RNF14`, `RNF20`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 11 aceito(s), 3 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-231/01-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-231/01-image.png</code>)</span>
      </div>
    </div>

<!-- PR-231:END -->

<!-- PR-228:START -->
??? info "PR #228 — docs: correção de estrategias da ESW e consolidação de informações e … (EricAraujoBsB • 2026-11-30)"

    - **Pull Request:** [#228](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/228) • **Issues:** #191, #198 • **Requisitos:** `CAR-01`, `CAR-08`, `RF01`, `RF04`, `RF07`, `RF08`, `RF13`, `RF17`, `RF19`, `RF22`, `RF23`, `RF28`, `RF29`, `RF32`, `RF35`, `RNF02`, `RNF03`, `RNF04`, `RNF07`, `RNF13`, `RNF14`, `RNF20`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 8 aceito(s), 0 pendente(s)

    *Nenhuma imagem anexada na descrição ou comentários do autor deste PR.*

<!-- PR-228:END -->

<!-- PR-230:START -->
??? info "PR #230 — docs: relaciona protótipo Figma e frontend (#196) (Matheus-S-Camargo • 2026-11-30)"

    - **Pull Request:** [#230](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/230) • **Issues:** #196 • **Requisitos:** `CAR-01`, `CAR-05`, `CAR-06`, `CAR-07`, `RF01`, `RF02`, `RF03`, `RF10`, `RF11`, `RF14`, `RF25`, `RF26`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 4 aceito(s), 1 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-230/01-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-230/01-image.png</code>)</span>
      </div>
    </div>

<!-- PR-230:END -->

<!-- PR-229:START -->
??? info "PR #229 — Feat/210 integracao fechamento (Gustavo2703 • 2026-11-30)"

    - **Pull Request:** [#229](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/229) • **Issues:** #210 • **Requisitos:** `CAR-03`, `CAR-04`, `CAR-08`, `RF05`, `RF06`, `RF07`, `RF08`, `RF21`, `RF28`, `RF29`, `RNF06`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 2 aceito(s), 6 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/01-01-rn26-sem-alocacao.png" alt="01-rn26-sem-alocacao">
        <span class="req-evidence-media-caption">01-rn26-sem-alocacao (<code>pr-229/01-01-rn26-sem-alocacao.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/02-02-rn26-contrato-elegivel.png" alt="02-rn26-contrato-elegivel">
        <span class="req-evidence-media-caption">02-rn26-contrato-elegivel (<code>pr-229/02-02-rn26-contrato-elegivel.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/03-03-rn26-solicitacao-pendente.png" alt="03-rn26-solicitacao-pendente">
        <span class="req-evidence-media-caption">03-rn26-solicitacao-pendente (<code>pr-229/03-03-rn26-solicitacao-pendente.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/04-04-rn26-solicitacao-aprovada.png" alt="04-rn26-solicitacao-aprovada">
        <span class="req-evidence-media-caption">04-rn26-solicitacao-aprovada (<code>pr-229/04-04-rn26-solicitacao-aprovada.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/05-05-liberacao-administrativa.png" alt="05-liberacao-administrativa">
        <span class="req-evidence-media-caption">05-liberacao-administrativa (<code>pr-229/05-05-liberacao-administrativa.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/06-06-liberacao-historico-tecnico.png" alt="06-liberacao-historico-tecnico">
        <span class="req-evidence-media-caption">06-liberacao-historico-tecnico (<code>pr-229/06-06-liberacao-historico-tecnico.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/07-07-liberacao-auditoria.png" alt="07-liberacao-auditoria">
        <span class="req-evidence-media-caption">07-liberacao-auditoria (<code>pr-229/07-07-liberacao-auditoria.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/08-08-vinculo-abatimento.png" alt="08-vinculo-abatimento">
        <span class="req-evidence-media-caption">08-vinculo-abatimento (<code>pr-229/08-08-vinculo-abatimento.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/09-09-fechamento-previa.png" alt="09-fechamento-previa">
        <span class="req-evidence-media-caption">09-fechamento-previa (<code>pr-229/09-09-fechamento-previa.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/10-10-memoria-calculo.png" alt="10-memoria-calculo">
        <span class="req-evidence-media-caption">10-memoria-calculo (<code>pr-229/10-10-memoria-calculo.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/11-11-vinculo-postgresql.png" alt="11-vinculo-postgresql">
        <span class="req-evidence-media-caption">11-vinculo-postgresql (<code>pr-229/11-11-vinculo-postgresql.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/12-12-vinculo-auditoria-postgresql.png" alt="12-vinculo-auditoria-postgresql">
        <span class="req-evidence-media-caption">12-vinculo-auditoria-postgresql (<code>pr-229/12-12-vinculo-auditoria-postgresql.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-229/13-13-sem-duplicidade-previa.png" alt="13-sem-duplicidade-previa">
        <span class="req-evidence-media-caption">13-sem-duplicidade-previa (<code>pr-229/13-13-sem-duplicidade-previa.png</code>)</span>
      </div>
    </div>

<!-- PR-229:END -->

<!-- PR-227:START -->
??? info "PR #227 — Feat/fechamento quinzenal diarias (Pnery2004 • 2026-11-30)"

    - **Pull Request:** [#227](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/227) • **Issues:** #209 • **Requisitos:** `CAR-03`, `RF01`, `RF05`, `RF06`, `RF21`, `RF27`, `RNF06`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 3 aceito(s), 5 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-227/01-evidencia-01.png" alt="Evidência 01">
        <span class="req-evidence-media-caption">Evidência 01 (<code>pr-227/01-evidencia-01.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-227/02-evidencia-02.png" alt="Evidência 02">
        <span class="req-evidence-media-caption">Evidência 02 (<code>pr-227/02-evidencia-02.png</code>)</span>
      </div>
    </div>

<!-- PR-227:END -->

<!-- PR-226:START -->
??? info "PR #226 — docs: correção cronograma (EricAraujoBsB • 2026-11-30)"

    - **Pull Request:** [#226](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/226) • **Issues:** #182, #203 • **Requisitos:** `CAR-01`, `CAR-08`, `CAR-09`, `CAR-10`, `RF01`, `RF11`, `RF13`, `RF15`, `RF19`, `RF22`, `RF23`, `RF27`, `RF29`, `RF32`, `RF35`, `RF37`, `RF40`, `RNF01`, `RNF02`, `RNF07`, `RNF15`, `RNF16`
    - **CI / Verificações:** 1/3 check(s) aprovado(s) • **Critérios marcados:** 8 aceito(s), 0 pendente(s)

    *Nenhuma imagem anexada na descrição ou comentários do autor deste PR.*

<!-- PR-226:END -->

<!-- PR-222:START -->
??? info "PR #222 — Docs: Esclarece a rastreabilidade e a validação dos requisitos (#192) (Matheus-S-Camargo • 2026-11-30)"

    - **Pull Request:** [#222](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/222) • **Issues:** #192 • **Requisitos:** `RF01`, `RF02`, `RF04`, `RF11`, `RF25`, `RF32`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 4 aceito(s), 1 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-222/01-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-222/01-image.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-222/02-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-222/02-image.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-222/03-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-222/03-image.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-222/04-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-222/04-image.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-222/05-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-222/05-image.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-222/06-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-222/06-image.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-222/07-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-222/07-image.png</code>)</span>
      </div>
    </div>

<!-- PR-222:END -->

<!-- PR-219:START -->
??? info "PR #219 — Docs/197 verificacao validacao (Gustavo2703 • 2026-11-30)"

    - **Pull Request:** [#219](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/219) • **Issues:** #197 • **Requisitos:** `CAR-01`, `CAR-02`, `CAR-07`, `RF01`, `RF02`, `RF03`, `RF04`, `RF13`, `RF17`, `RF18`, `RF19`, `RF22`, `RF23`, `RNF02`, `RNF03`, `RNF04`, `RNF07`, `RNF13`, `RNF14`, `RNF20`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 4 aceito(s), 4 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-219/01-evidencias-da-entrega-3.png" alt="Evidências da Entrega 3">
        <span class="req-evidence-media-caption">Evidências da Entrega 3 (<code>pr-219/01-evidencias-da-entrega-3.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-219/02-rastreabilidade-dos-feedbacks.png" alt="Rastreabilidade dos feedbacks">
        <span class="req-evidence-media-caption">Rastreabilidade dos feedbacks (<code>pr-219/02-rastreabilidade-dos-feedbacks.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-219/03-registro-da-homologacao.png" alt="Registro da homologação">
        <span class="req-evidence-media-caption">Registro da homologação (<code>pr-219/03-registro-da-homologacao.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-219/04-rastreabilidade-dos-testes.png" alt="Rastreabilidade dos testes">
        <span class="req-evidence-media-caption">Rastreabilidade dos testes (<code>pr-219/04-rastreabilidade-dos-testes.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-219/05-registro-automatico-de-evidencias.png" alt="Registro automático de evidências">
        <span class="req-evidence-media-caption">Registro automático de evidências (<code>pr-219/05-registro-automatico-de-evidencias.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-219/06-evidencias-visuais-do-incremento-1.png" alt="Evidências visuais do Incremento 1">
        <span class="req-evidence-media-caption">Evidências visuais do Incremento 1 (<code>pr-219/06-evidencias-visuais-do-incremento-1.png</code>)</span>
      </div>
    </div>

<!-- PR-219:END -->

<!-- PR-218:START -->
??? info "PR #218 — Docs/resolver dependecias e esclarecimento (gih7915 • 2026-11-30)"

    - **Pull Request:** [#218](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/218) • **Issues:** #202 • **Requisitos:** `CAR-01`, `CAR-02`, `CAR-03`, `CAR-04`, `CAR-05`, `CAR-07`, `RF01`, `RF09`, `RF13`, `RF17`, `RF18`, `RF21`, `RF28`, `RF29`, `RF32`, `RF35`, `RNF01`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 5 aceito(s), 3 pendente(s)

    *Nenhuma imagem anexada na descrição ou comentários do autor deste PR.*

<!-- PR-218:END -->

<!-- PR-206:START -->
??? info "PR #206 — docs: esclarecer status de verificação dos RFs (#194) (Matheus-S-Camargo • 2026-11-30)"

    - **Pull Request:** [#206](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/206) • **Issues:** #181, #185, #194 • **Requisitos:** `CAR-01`, `CAR-02`, `CAR-07`, `RF02`, `RF03`, `RF04`, `RF13`, `RF14`, `RF24`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 5 aceito(s), 2 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-206/01-screenshot-39.png" alt="Evidência 01">
        <span class="req-evidence-media-caption">Evidência 01 (<code>pr-206/01-screenshot-39.png</code>)</span>
      </div>
    </div>

<!-- PR-206:END -->

<!-- PR-225:START -->
??? info "PR #225 — Feat/152 migration banco de dados (Pnery2004 • 2026-11-29)"

    - **Pull Request:** [#225](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/225) • **Issues:** #152 • **Requisitos:** `CAR-01`, `CAR-02`, `CAR-03`, `CAR-04`, `CAR-05`, `CAR-07`, `CAR-08`, `RF04`, `RF23`, `RF32`, `RF35`, `RNF06`, `RNF07`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 1 aceito(s), 7 pendente(s)

    *Nenhuma imagem anexada na descrição ou comentários do autor deste PR.*

<!-- PR-225:END -->

<!-- PR-223:START -->
??? info "PR #223 — Implementa Trilha de Auditoria e ajustes quanto a conexão das apis e estrutura visual da aplicação (Szervinsk • 2026-11-29)"

    - **Pull Request:** [#223](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/223) • **Issues:** #212 • **Requisitos:** `CAR-07`, `CAR-08`, `RF14`, `RF15`, `RF16`, `RF24`, `RNF07`, `RNF19`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 4 aceito(s), 4 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-223/01-tela-de-trilha-de-auditoria.png" alt="Tela de Trilha de Auditoria">
        <span class="req-evidence-media-caption">Tela de Trilha de Auditoria (<code>pr-223/01-tela-de-trilha-de-auditoria.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-223/02-filtros-e-exportacao-csv-json.png" alt="Filtros e exportação CSV/JSON">
        <span class="req-evidence-media-caption">Filtros e exportação CSV/JSON (<code>pr-223/02-filtros-e-exportacao-csv-json.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-223/03-bloqueio-rbac-403.png" alt="Bloqueio RBAC 403">
        <span class="req-evidence-media-caption">Bloqueio RBAC 403 (<code>pr-223/03-bloqueio-rbac-403.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-223/04-nova-organizacao-do-sidebar.png" alt="Nova organização do Sidebar">
        <span class="req-evidence-media-caption">Nova organização do Sidebar (<code>pr-223/04-nova-organizacao-do-sidebar.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-223/05-testes-frontend-lint.png" alt="Testes frontend lint">
        <span class="req-evidence-media-caption">Testes frontend lint (<code>pr-223/05-testes-frontend-lint.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-223/06-testes-backend-lint.png" alt="Testes backend lint">
        <span class="req-evidence-media-caption">Testes backend lint (<code>pr-223/06-testes-backend-lint.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-223/07-suites-de-testes-da-trilha-de-auditoria-e-rbac.png" alt="Suítes de testes da Trilha de Auditoria e RBAC">
        <span class="req-evidence-media-caption">Suítes de testes da Trilha de Auditoria e RBAC (<code>pr-223/07-suites-de-testes-da-trilha-de-auditoria-e-rbac.png</code>)</span>
      </div>
    </div>

<!-- PR-223:END -->

<!-- PR-221:START -->
??? info "PR #221 — Feat/210 adiantamentos operacionais (Gustavo2703 • 2026-11-29)"

    - **Pull Request:** [#221](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/221) • **Issues:** #210 • **Requisitos:** `CAR-03`, `CAR-04`, `RF07`, `RF08`, `RF28`, `RF29`, `RNF06`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 8 aceito(s), 8 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-221/01-01-adiantamento-pendente-postgresql.png" alt="01-adiantamento-pendente-postgresql">
        <span class="req-evidence-media-caption">01-adiantamento-pendente-postgresql (<code>pr-221/01-01-adiantamento-pendente-postgresql.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-221/02-02-gestao-adiantamentos.png" alt="02-gestao-adiantamentos">
        <span class="req-evidence-media-caption">02-gestao-adiantamentos (<code>pr-221/02-02-gestao-adiantamentos.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-221/03-03-deliberacoes-postgresql.png" alt="03-deliberacoes-postgresql">
        <span class="req-evidence-media-caption">03-deliberacoes-postgresql (<code>pr-221/03-03-deliberacoes-postgresql.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-221/04-04-leitura-notificacoes-adiantamentos-postgresql.png" alt="04-leitura-notificacoes-adiantamentos-postgresql">
        <span class="req-evidence-media-caption">04-leitura-notificacoes-adiantamentos-postgresql (<code>pr-221/04-04-leitura-notificacoes-adiantamentos-postgresql.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-221/05-05-notificacao-reembolso-nao-lida.png" alt="05-notificacao-reembolso-nao-lida">
        <span class="req-evidence-media-caption">05-notificacao-reembolso-nao-lida (<code>pr-221/05-05-notificacao-reembolso-nao-lida.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-221/06-06-notificacao-reembolso-lida.png" alt="06-notificacao-reembolso-lida">
        <span class="req-evidence-media-caption">06-notificacao-reembolso-lida (<code>pr-221/06-06-notificacao-reembolso-lida.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-221/07-07-leitura-notificacoes-reembolsos-postgresql.png" alt="07-leitura-notificacoes-reembolsos-postgresql">
        <span class="req-evidence-media-caption">07-leitura-notificacoes-reembolsos-postgresql (<code>pr-221/07-07-leitura-notificacoes-reembolsos-postgresql.png</code>)</span>
      </div>
    </div>

<!-- PR-221:END -->

<!-- PR-216:START -->
??? info "PR #216 — Docs/193 reconciliacao rastreabilidade (Gustavo2703 • 2026-11-29)"

    - **Pull Request:** [#216](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/216) • **Issues:** #181, #193 • **Requisitos:** `CAR-07`, `RF14`, `RF18`, `RF25`, `RNF01`, `RNF03`, `RNF07`, `RNF13`, `RNF14`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 5 aceito(s), 3 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-216/01-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-216/01-image.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-216/02-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-216/02-image.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-216/03-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-216/03-image.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-216/04-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-216/04-image.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-216/05-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-216/05-image.png</code>)</span>
      </div>
    </div>

<!-- PR-216:END -->

<!-- PR-207:START -->
??? info "PR #207 — docs: revisar evidências e status dos RNFs (#195) (Matheus-S-Camargo • 2026-11-29)"

    - **Pull Request:** [#207](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/207) • **Issues:** #195 • **Requisitos:** `CAR-01`, `CAR-02`, `CAR-07`, `RNF02`, `RNF03`, `RNF04`, `RNF15`, `RNF16`, `RNF17`, `RNF18`, `RNF19`
    - **CI / Verificações:** 1/3 check(s) aprovado(s) • **Critérios marcados:** 5 aceito(s), 3 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-207/01-screenshot-40.png" alt="Evidência 01">
        <span class="req-evidence-media-caption">Evidência 01 (<code>pr-207/01-screenshot-40.png</code>)</span>
      </div>
    </div>

<!-- PR-207:END -->

<!-- PR-214:START -->
??? info "PR #214 — alinha ambiguidades mvp (Pnery2004 • 2026-11-29)"

    - **Pull Request:** [#214](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/214) • **Issues:** #126, #190 • **Requisitos:** `CAR-02`, `CAR-03`, `CAR-05`, `CAR-06`, `RF05`, `RF06`, `RF09`, `RF20`, `RF21`, `RF33`, `RF34`, `RF35`, `RF37`, `RF40`, `RNF08`
    - **CI / Verificações:** 1/3 check(s) aprovado(s) • **Critérios marcados:** 7 aceito(s), 0 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-214/01-evidencia-01.png" alt="Evidência 01">
        <span class="req-evidence-media-caption">Evidência 01 (<code>pr-214/01-evidencia-01.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-214/02-evidencia-02.png" alt="Evidência 02">
        <span class="req-evidence-media-caption">Evidência 02 (<code>pr-214/02-evidencia-02.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-214/03-evidencia-03.png" alt="Evidência 03">
        <span class="req-evidence-media-caption">Evidência 03 (<code>pr-214/03-evidencia-03.png</code>)</span>
      </div>
    </div>

<!-- PR-214:END -->

<!-- PR-215:START -->
??? info "PR #215 — Docs/ordem execucao dependencias (Pnery2004 • 2026-11-29)"

    - **Pull Request:** [#215](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/215) • **Issues:** #201 • **Requisitos:** `CAR-02`, `CAR-03`, `CAR-04`, `CAR-05`, `CAR-06`, `RF04`, `RF05`, `RF06`, `RF09`, `RF22`, `RF25`, `RF26`, `RF27`, `RF32`, `RF33`, `RF34`, `RF39`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 7 aceito(s), 0 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-215/01-evidencia-01.png" alt="Evidência 01">
        <span class="req-evidence-media-caption">Evidência 01 (<code>pr-215/01-evidencia-01.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-215/02-evidencia-02.png" alt="Evidência 02">
        <span class="req-evidence-media-caption">Evidência 02 (<code>pr-215/02-evidencia-02.png</code>)</span>
      </div>
    </div>

<!-- PR-215:END -->

<!-- PR-220:START -->
??? info "PR #220 — Feat/rateio por contrato e custos (gih7915 • 2026-11-29)"

    - **Pull Request:** [#220](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/220) • **Issues:** #211 • **Requisitos:** `CAR-05`, `CAR-06`, `RF09`, `RF10`, `RF11`, `RF33`, `RF37`, `RF38`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 3 aceito(s), 5 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-220/01-evidencia-testes-backend.png" alt="evidencia-testes-backend">
        <span class="req-evidence-media-caption">evidencia-testes-backend (<code>pr-220/01-evidencia-testes-backend.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-220/02-evidencia-testes-frontend.png" alt="evidencia-testes-frontend">
        <span class="req-evidence-media-caption">evidencia-testes-frontend (<code>pr-220/02-evidencia-testes-frontend.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-220/03-evidencia-dashboard.png" alt="evidencia-dashboard">
        <span class="req-evidence-media-caption">evidencia-dashboard (<code>pr-220/03-evidencia-dashboard.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-220/04-evidencia-contratos-rateio.png" alt="evidencia-contratos-rateio">
        <span class="req-evidence-media-caption">evidencia-contratos-rateio (<code>pr-220/04-evidencia-contratos-rateio.png</code>)</span>
      </div>
    </div>

<!-- PR-220:END -->

<!-- PR-189:START -->
??? info "PR #189 — Feat/184 prestacao contas reembolsos (Gustavo2703 • 2026-11-21)"

    - **Pull Request:** [#189](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/189) • **Issues:** #184 • **Requisitos:** `CAR-04`, `CAR-05`, `RF07`, `RF08`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 7 aceito(s), 1 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/01-formulario-integrado-de-solicitacao-de-reembolso.png" alt="Formulário integrado de solicitação de reembolso">
        <span class="req-evidence-media-caption">Formulário integrado de solicitação de reembolso (<code>pr-189/01-formulario-integrado-de-solicitacao-de-reembolso.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/02-validacao-da-obrigatoriedade-do-comprovante-fisc.png" alt="Validação da obrigatoriedade do comprovante fiscal">
        <span class="req-evidence-media-caption">Validação da obrigatoriedade do comprovante fiscal (<code>pr-189/02-validacao-da-obrigatoriedade-do-comprovante-fisc.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/03-consulta-sql-da-solicitacao-pendente.png" alt="Consulta SQL da solicitação pendente">
        <span class="req-evidence-media-caption">Consulta SQL da solicitação pendente (<code>pr-189/03-consulta-sql-da-solicitacao-pendente.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/04-solicitacao-aprovada-e-parecer-consultavel-pelo-.png" alt="Solicitação aprovada e parecer consultável pelo técnico">
        <span class="req-evidence-media-caption">Solicitação aprovada e parecer consultável pelo técnico (<code>pr-189/04-solicitacao-aprovada-e-parecer-consultavel-pelo-.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/05-tela-de-acesso-nao-autorizado-para-tecnico.png" alt="Tela de acesso não autorizado para técnico">
        <span class="req-evidence-media-caption">Tela de acesso não autorizado para técnico (<code>pr-189/05-tela-de-acesso-nao-autorizado-para-tecnico.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/06-consulta-sql-da-aprovacao-financeira-e-parecer.png" alt="Consulta SQL da aprovação financeira e parecer">
        <span class="req-evidence-media-caption">Consulta SQL da aprovação financeira e parecer (<code>pr-189/06-consulta-sql-da-aprovacao-financeira-e-parecer.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/07-resultado-de-39-testes-do-frontend-aprovados.png" alt="Resultado de 39 testes do frontend aprovados">
        <span class="req-evidence-media-caption">Resultado de 39 testes do frontend aprovados (<code>pr-189/07-resultado-de-39-testes-do-frontend-aprovados.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/08-resultado-de-205-testes-do-backend-aprovados-ant.png" alt="Resultado de 205 testes do backend aprovados antes da integração com RVT">
        <span class="req-evidence-media-caption">Resultado de 205 testes do backend aprovados antes da integração com RVT (<code>pr-189/08-resultado-de-205-testes-do-backend-aprovados-ant.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/09-prototipo-do-historico-com-estados-pendente-apro.png" alt="Protótipo do histórico com estados pendente aprovado rejeitado">
        <span class="req-evidence-media-caption">Protótipo do histórico com estados pendente aprovado rejeitado (<code>pr-189/09-prototipo-do-historico-com-estados-pendente-apro.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/10-prototipo-de-estado-vazio-apos-filtrar.png" alt="Protótipo de estado vazio após filtrar">
        <span class="req-evidence-media-caption">Protótipo de estado vazio após filtrar (<code>pr-189/10-prototipo-de-estado-vazio-apos-filtrar.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/11-prototipo-do-painel-financeiro-de-reembolsos.png" alt="Protótipo do painel financeiro de reembolsos">
        <span class="req-evidence-media-caption">Protótipo do painel financeiro de reembolsos (<code>pr-189/11-prototipo-do-painel-financeiro-de-reembolsos.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/12-prototipo-da-aba-de-aprovados.png" alt="Protótipo da aba de aprovados">
        <span class="req-evidence-media-caption">Protótipo da aba de aprovados (<code>pr-189/12-prototipo-da-aba-de-aprovados.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/13-prototipo-da-busca-administrativa.png" alt="Protótipo da busca administrativa">
        <span class="req-evidence-media-caption">Protótipo da busca administrativa (<code>pr-189/13-prototipo-da-busca-administrativa.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/14-prototipo-da-validacao-de-parecer-obrigatorio.png" alt="Protótipo da validação de parecer obrigatório">
        <span class="req-evidence-media-caption">Protótipo da validação de parecer obrigatório (<code>pr-189/14-prototipo-da-validacao-de-parecer-obrigatorio.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-189/15-prototipo-da-revisao-de-aprovacao-financeira.png" alt="Protótipo da revisão de aprovação financeira">
        <span class="req-evidence-media-caption">Protótipo da revisão de aprovação financeira (<code>pr-189/15-prototipo-da-revisao-de-aprovacao-financeira.png</code>)</span>
      </div>
    </div>

<!-- PR-189:END -->

<!-- PR-185:START -->
??? info "PR #185 — Feat/181 rbac perfis protecao rotas (gih7915 • 2026-11-21)"

    - **Pull Request:** [#185](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/185) • **Issues:** #181 • **Requisitos:** `CAR-07`, `RF25`, `RNF01`, `RNF07`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 5 aceito(s), 3 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-185/01-gestao-de-acessos-dados-demonstrativos.png" alt="Gestão de Acessos — dados demonstrativos">
        <span class="req-evidence-media-caption">Gestão de Acessos — dados demonstrativos (<code>pr-185/01-gestao-de-acessos-dados-demonstrativos.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-185/02-historico-de-acesso-dados-demonstrativos.png" alt="Histórico de acesso — dados demonstrativos">
        <span class="req-evidence-media-caption">Histórico de acesso — dados demonstrativos (<code>pr-185/02-historico-de-acesso-dados-demonstrativos.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-185/03-menu-por-perfil-admin-financeiro.png" alt="Menu por perfil — ADMIN_FINANCEIRO">
        <span class="req-evidence-media-caption">Menu por perfil — ADMIN_FINANCEIRO (<code>pr-185/03-menu-por-perfil-admin-financeiro.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-185/04-menu-por-perfil-gestor-obras.png" alt="Menu por perfil — GESTOR_OBRAS">
        <span class="req-evidence-media-caption">Menu por perfil — GESTOR_OBRAS (<code>pr-185/04-menu-por-perfil-gestor-obras.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-185/05-menu-por-perfil-tecnico-campo.png" alt="Menu por perfil — TECNICO_CAMPO">
        <span class="req-evidence-media-caption">Menu por perfil — TECNICO_CAMPO (<code>pr-185/05-menu-por-perfil-tecnico-campo.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-185/06-403-perfil-sem-permissao-para-gestao-de-acessos.png" alt="403 — perfil sem permissão para Gestão de Acessos">
        <span class="req-evidence-media-caption">403 — perfil sem permissão para Gestão de Acessos (<code>pr-185/06-403-perfil-sem-permissao-para-gestao-de-acessos.png</code>)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-185/07-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-185/07-image.png</code>)</span>
      </div>
    </div>

<!-- PR-185:END -->

<!-- PR-188:START -->
??? info "PR #188 — feat(ci): sincronização automática de evidências de PR para o GitHub Pages (Szervinsk • 2026-11-21)"

    - **Pull Request:** [#188](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/188) • **Issues:** #178 • **Requisitos:** —
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 6 aceito(s), 0 pendente(s)

    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/pr-188/01-image.png" alt="image">
        <span class="req-evidence-media-caption">image (<code>pr-188/01-image.png</code>)</span>
      </div>
    </div>

<!-- PR-188:END -->

<!-- AUTO-EVIDENCIAS-PR:END -->

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `1.0` | 17/11/2026 | Desmembramento do DoD em documento próprio com evidências visuais em blocos expansíveis (largura total) e status explícito dos demais incrementos. | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
| `1.1` | 24/11/2026 | Revisão dos registros do DoD para distinguir RNFs verificados, parcialmente verificados e pendentes no Incremento 1. | Matheus Saraiva Camargo | Matheus Ribeiro Szervinsk |
| `1.2` | 29/11/2026 | Separação do estado parcial de RF14 e RF24 das verificações ainda pendentes para conclusão do DoD. | Matheus Saraiva | Matheus Ribeiro |
| `1.3` | 30/11/2026 | Atendimento à Issue #197 (PR #219 e complemento): rastreabilidade dos testes aos critérios de aceitação, reconciliação dos estados de verificação dos RNFs e registro da homologação posterior na Ata 08, com versão, ambiente e ressalvas. | Gustavo Bonifácio | — |
| `1.2` | 30/11/2026 | Restauração da separação entre validação do protótipo (Ata 06) e posição no PC3 (Pendente de UAT) no Incremento 1; registro explícito do desvio de revisão sem aprovação formal no PR #172 e vinculação direta à Ata 08 (`reuniao-08.md`) no registro posterior da homologação. | Eric Araújo | — |
