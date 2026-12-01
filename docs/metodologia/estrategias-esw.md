# Estratégias de Engenharia de Software

## Objetivo do Capítulo

Este capítulo documenta as escolhas de processo de engenharia e metodologia de desenvolvimento adotadas pela equipe Cascata Ágil. Ele detalha a filosofia de trabalho que rege a execução do projeto, harmonizando o rigor necessário para entregas acadêmicas com a flexibilidade operacional exigida por um ambiente corporativo real e dinâmico.

## Conjunto de Artefatos

A fundamentação metodológica está estruturada em:

*   **Estratégia Priorizada:** Detalhamento da abordagem híbrida, modelo de ciclo de vida e processo de desenvolvimento adotado.
*   **Quadro Comparativo de Processos:** Tabela analítica comparando o processo escolhido com processos de desenvolvimento alternativos.
*   **Justificativa Metodológica:** Definição conceitual baseada na natureza do produto, características dos usuários e contexto do projeto.

---

<a id="41-estrategia-priorizada"></a>
## Estratégia Priorizada

A partir das informações sobre o cenário atual da DUOC Arquitetura e Engenharia e da solução proposta para o sistema DUOC Finance, esta seção detalha as estratégias de engenharia de software escolhidas para orientar o desenvolvimento do projeto.

### O que Escolhemos

<div class="stats">
  <div class="stat">
    <span class="label">Abordagem</span>
    <div class="val">Híbrida</div>
  </div>
  <div class="stat">
    <span class="label">Ciclo de Vida</span>
    <div class="val">Iterativo e Incremental</div>
  </div>
  <div class="stat">
    <span class="label">Processo de Software</span>
    <div class="val">RAD (UI-First)</div>
  </div>
</div>

### Por Que Essa Combinação?

<div class="cards">
  <div class="card">
    <span class="dot">1</span>
    <h3>Estabilidade e Flexibilidade (Abordagem Híbrida)</h3>
    <p>O fechamento quinzenal de diárias técnicas e comissões contratuais simplificadas exige regras estáveis e homologadas com a cliente antes da codificação (dirigido por plano). A folha CLT e os encargos (INSS, FGTS, IRRF, 13º e férias) não são calculados pelo DUOC Finance: permanecem no escritório contábil externo (<a href="../../requisitos/feedback/#qualidade-dos-requisitos-papeis-e-conformidade-legal-ciclo-2-de-refinamento">FB-19</a>). Em contrapartida, as interfaces de lançamento de horas de campo (RVT) e relatórios operacionais demandam validação ágil e experimentação visual contínua.</p>
  </div>
  <div class="card">
    <span class="dot">2</span>
    <h3>Fatias Verticais Funcionais (Ciclo Iterativo & Incremental)</h3>
    <p>O produto é construído em ciclos progressivos de evolução. Cada incremento adiciona fatias funcionais completas de ponta a ponta (interface, regras de negócio e banco de dados), permitindo que o sistema integre regras complexas de forma modular e homologada.</p>
  </div>
  <div class="card">
    <span class="dot">3</span>
    <h3>Prototipagem Ativa e Dados Sólidos (Processo RAD)</h3>
    <p>O processo RAD enfatiza o planejamento conciso de requisitos seguido por modelagem de dados consistente (PostgreSQL/Supabase) e intensa prototipagem de interfaces (Figma e React SPA), alinhando a solução com a cliente parceira antes da codificação extensiva.</p>
  </div>
</div>

!!! note "Fronteira dos cálculos do DUOC Finance"
    **O DUOC Finance calcula:** o fechamento quinzenal de diárias técnicas e comissões contratuais simplificadas, a partir de apontamentos de campo (RVT) homologados, e a apropriação desses valores e dos reembolsos aos contratos de obra ([RF05](../requisitos/index.md#rf05), [RF06](../requisitos/index.md#rf06) e [RF09](../requisitos/index.md#rf09)).

    **O DUOC Finance não calcula:** folha de pagamento CLT, encargos (INSS, FGTS, IRRF), 13º salário, férias e holerites. Essas rotinas permanecem no escritório contábil externo contratado pela DUOC, conforme a deliberação [FB-19](../requisitos/feedback.md#qualidade-dos-requisitos-papeis-e-conformidade-legal-ciclo-2-de-refinamento).

#### Adaptação do Processo RAD ao Contexto da DUOC

Para atender à necessidade de integração sistêmica e consistência técnica, o processo RAD foi customizado nas quatro fases a seguir, integrando a arquitetura da equipe (React SPA/Vite no frontend, NestJS no backend e PostgreSQL gerenciado via Supabase):

<div class="rad-flow">
  <div class="rad-step">
    <div class="rad-step-header">
      <span class="rad-step-num">Fase 1</span>
      <span class="rad-arrow">→</span>
    </div>
    <h4>Modelagem & Requisitos</h4>
    <p>Taxonomia de dados (obras, RVTs e diárias) e modelagem relacional inicial do banco.</p>
    <span class="rad-tag">PostgreSQL / Schema</span>
  </div>
  <div class="rad-step">
    <div class="rad-step-header">
      <span class="rad-step-num">Fase 2</span>
      <span class="rad-arrow">→</span>
    </div>
    <h4>Design do Usuário</h4>
    <p>Sessões conjuntas no Figma e validação das regras de fechamento quinzenal de diárias técnicas e comissões contratuais simplificadas.</p>
    <span class="rad-tag">Figma + Regras</span>
  </div>
  <div class="rad-step">
    <div class="rad-step-header">
      <span class="rad-step-num">Fase 3</span>
      <span class="rad-arrow">→</span>
    </div>
    <h4>Construção Iterativa</h4>
    <p>Implementação em fatias funcionais verticais de ponta a ponta (React SPA + NestJS).</p>
    <span class="rad-tag">Full-Stack Slices</span>
  </div>
  <div class="rad-step">
    <div class="rad-step-header">
      <span class="rad-step-num">Fase 4</span>
    </div>
    <h4>Cutover & Homologação</h4>
    <p>Transposição assistida para operação real com a cliente e refinamento de fechamentos.</p>
    <span class="rad-tag">Produção / Validação</span>
  </div>
</div>

#### Execução do Design do Usuário no Incremento 1

O primeiro ciclo de Design do Usuário do DUOC Finance foi executado sobre um protótipo de alta fidelidade no Figma e avaliado pela cliente em 02/10/2026. A tabela resume o ciclo, da prototipação ao próximo passo:

| Etapa do ciclo | O que aconteceu | Evidência |
| :--- | :--- | :--- |
| **Critérios de entrada (DoR) e escopo** | Validação dos requisitos, regras de negócio e critérios do DoR do Incremento 1 junto à cliente, com aprovação do escopo do MVP com ressalvas e encaminhamento da prototipação no Figma. | [Ata 05](../governanca/atas/reuniao-05.md) e [DoR — Incremento 1](../mvp/dor.md#incremento-1) |
| **Fluxos prototipados** | Telas de Colaboradores, Visão Geral, Análise de Custos e Perfis e Permissões, entre outras, em protótipo de alta fidelidade. | [Protótipo no Figma](https://www.figma.com/design/jJ5lOX1FJ52vpFGk8cimoM/DUOC-FINANCE?node-id=1-3&t=CHCrS3jVWsoutYCM-1) |
| **Quem prototipou** | Eric Araújo (Product Owner), após a configuração dos acessos da equipe ao Figma em 25/09/2026. | [Ata 05](../governanca/atas/reuniao-05.md#6-acoes-futuras-action-items) |
| **Quem avaliou e quando** | Maria Beatryz, cliente parceira, em sessão presencial conduzida por Eric Araújo em 02/10/2026. | [Ata 06](../governanca/atas/reuniao-06.md) |
| **Mudanças resultantes** | Na sessão do Incremento 1 (02/10/2026), a cliente não pediu alterações no protótipo Figma. Isso não confirma que o frontend posterior reproduziu todos os fluxos sem mudanças: a inspeção local posterior identificou diferenças registradas na [Ata 06](../governanca/atas/reuniao-06.md#3-telas-avaliadas-e-rastreabilidade), sem registro que explique sua origem ou comprove nova avaliação pela cliente. | [Ata 06, decisão D1](../governanca/atas/reuniao-06.md#4-decisoes-tomadas) |
| **Encaminhamento e próximo passo** | As telas aprovadas foram transpostas para o frontend navegável ([PR #167](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/167) e [PR #170](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/170)) e demonstradas em execução à cliente na sessão de **22/11/2026** (com ressalvas de alcance e aceite formal no DoR e no DoD). A equipe ainda precisa apresentar à cliente as diferenças do frontend que possam afetar o entendimento dos dados, custos ou permissões e registrar a decisão; a validação integral do frontend permanece pendente. | [Ata 06](../governanca/atas/reuniao-06.md#6-acoes-futuras-action-items), [Ata 08](../governanca/atas/reuniao-08.md), [DoR — Incremento 1](../mvp/dor.md#incremento-1) e [DoD — Registro posterior](../mvp/dod.md#homologacao-incrementos-1-e-2) |

**Desvio em relação ao processo planejado e encaminhamento:** o [Processo de Validação Sociotécnica](../metodologia/interacao-cliente.md#73-processo-de-validacao-sociotecnica-e-homologacao-com-a-cliente) prevê sessões por Google Meet em que a cliente navega no frontend antes da codificação de persistência. Na sessão presencial de 02/10/2026 (não gravada), o frontend navegável ainda não estava pronto; por isso, a cliente avaliou somente o protótipo no Figma ([Ata 06](../governanca/atas/reuniao-06.md)), após a validação dos critérios e do escopo do Incremento 1 na [Ata 05](../governanca/atas/reuniao-05.md). Em inspeção local posterior, foram observadas diferenças entre o protótipo e o frontend, registradas na [Ata 06](../governanca/atas/reuniao-06.md#3-telas-avaliadas-e-rastreabilidade), o que não configura validação com a cliente. Esse desvio é preservado como **exceção temporal ao DoR** ([DoR — Incremento 1](../mvp/dor.md#incremento-1)): a sessão conjunta de demonstração em **22/11/2026** ([Ata 08](../governanca/atas/reuniao-08.md) / [Issue #182](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182)) apresentou os fluxos `RF01`–`RF04`, `RF13`, `RF19`, `RF07`, `RF08` e `RF32` sem novos pedidos de alteração, mas **não constitui aprovação retroativa do DoR** nem comprova aceite formal e integral de todos os critérios ([DoD](../mvp/dod.md#homologacao-incrementos-1-e-2)), permanecendo pendente apresentar à cliente as diferenças do frontend que possam afetar dados, custos ou permissões e registrar a decisão.

#### Conciliação das Práticas de ESW com as Evidências por Incremento

Para garantir rastreabilidade entre o processo RAD UI-First declarado e o que foi efetivamente executado em cada ciclo, a tabela abaixo concilia as práticas de Engenharia de Software com as evidências registradas no [Detalhamento de Ciclos & Semanas](detalhamento-ciclos.md#visao-consolidada-dos-ciclos-rad):

| Ciclo / Incremento | Práticas de ESW Executadas | Evidências Registradas no Cronograma | Situação de Conformidade |
| :--- | :--- | :--- | :--- |
| **[Ciclo 0 — Organização & Estrutura](detalhamento-ciclos.md#ciclo-0)** *(03/11 – 09/11)* | Modelagem de dados (Fase 1 RAD), padronização Docker e base navegável do frontend. | [Modelagem BD / DER](../mvp/modelagem_bd.md), [PR #160](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/160) (Docker), [PR #154](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/154) e [PR #166](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/166) (base frontend). | **Concluído** (preparação para Incr. 1). |
| **[Ciclo 1 / Incremento 1](detalhamento-ciclos.md#semana-10)** *(10/11 – 16/11)* | Fatia vertical ponta a ponta (Cadastro, Auth JWT, RBAC e Postgres), testes unitários (107 backend / 18 frontend) e CI. | [PR #167](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/167), [PR #168](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/168), [PR #172](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172), [PR #185](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/185), [Ata 05](../governanca/atas/reuniao-05.md) (escopo/priorização), [Ata 06](../governanca/atas/reuniao-06.md) (Figma), [Ata 07](../governanca/atas/reuniao-07.md) (PC3) e [Ata 08](../governanca/atas/reuniao-08.md) (demonstração em 22/11). | **Concluído tecnicamente no PC3 com desvios assumidos** (exceção temporal ao DoR, merge do PR #172 sem review formal registrada e pendências de RNFs/aceite no [DoD](../mvp/dod.md#incremento-1)). |
| **[Ciclo 2 / Incremento 2](detalhamento-ciclos.md#semana-11)** *(16/11 – 22/11)* | Fatia vertical de RVT/apontamento, deliberação, reembolsos e adiantamentos; testes unitários e demonstração conjunta à cliente. | [PR #170](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/170), [PR #189](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/189), [PR #221](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/221), [Entrega 3 (PC3)](../entregas/entrega-3.md), [Ata 08](../governanca/atas/reuniao-08.md) (homologação em 22/11) e [DoD](../mvp/dod.md#incremento-2). | **Concluído Tecnicamente** (homologação registrada na Ata 08; verificação aritmética do motor concluída no Ciclo 3 via PR #227; aceite formal integral pendente no Cutover). |
| **[Ciclo 3 / Incremento 3](detalhamento-ciclos.md#semana-12)** *(22/11 – 29/11)* | Motor financeiro de diárias e comissões (CAR-03), reembolsos (CAR-04), rateio por contrato (CAR-05), auditoria *append-only* (CAR-08), testes automatizados e evidências visuais no DoR/DoD. | [PR #220](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/220) (rateio/contratos), [PR #221](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/221) (adiantamentos), [PR #223](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/223) (trilha de auditoria), [PR #227](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/227) (fechamento quinzenal), [PR #229](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/229) (notificações), [DoR](../mvp/dor.md#incremento-3) e [DoD](../mvp/dod.md#incremento-3). | **Concluído Tecnicamente** (PRs integrados, build/lint e suítes unitárias aprovadas; encaminhado ao Cutover para benchmark, regressão e UAT final). |
| **[Ciclo 4 / Cutover](detalhamento-ciclos.md#semana-13)** *(26/11 – 03/12)* | Regressão integral (`467` backend + `82` frontend), benchmark de latência (evidência complementar de desempenho), release de contenção, preparação de UAT, Manual Operacional, Termo de Aceite e PC4. | [Entrega 4 (PC4)](../entregas/entrega-4.md), [Rastreabilidade](../requisitos/rastreabilidade.md), [DoD Final](../mvp/dod.md#incremento-3) e [Cronograma](cronograma.md). | **Em Andamento — Reta Final** (regressão, benchmark e preparação de UAT executados; aguardando sessão final de UAT com a cliente e Termo de Aceite). |

<div class="ciclo-debt-note" style="margin: 1rem 0;">
  <strong>Débito Técnico / Desvio de Processo — Revisão por Pares e Pendências do PR #172:</strong> o <a href="../../mvp/dod/#procedimento-de-inspecao-por-pares-pull-request">DoD</a> exige aprovação formal por revisor distinto do autor antes do <em>merge</em>. No <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172">PR #172 (<code>Feat/155 rbac seguranca sessao</code>)</a>, houve solicitação de revisão, mas o <em>merge</em> foi realizado sem aprovação formal ou comentários de revisão registrados no GitHub (e não há evidência de revisão posterior formalizada no PR), caracterizando <strong>desvio assumido em relação ao portão pré-merge</strong>. Para evitar que a incorporação do PR seja interpretada automaticamente como cumprimento integral do processo, reconciliam-se abaixo as pendências listadas no próprio PR #172:
  <ul style="margin: 6px 0 0; padding-left: 18px;">
    <li><strong>Resolvido posteriormente:</strong> (i) <em>validação de rotas, menus e papéis canônicos (4 perfis):</em> consolidada no <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/185">PR #185 (<code>Feat/181 rbac perfis protecao rotas</code>)</a> (backend <code>role.enum.ts</code>, Prisma e frontend <code>permissoes.ts</code>), com reconciliação de identificadores históricos em <a href="../../requisitos/rastreabilidade/#reconciliacao-entre-catalogo-e-evidencias-de-implementacao">Rastreabilidade</a> (<a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/216">PR #216</a>); (ii) <em>vínculo usuário autenticado ↔ colaborador no RVT (backend/schema):</em> modelado em <code>Usuario.colaboradorId</code> (<code>id_colab</code>) com chave estrangeira para <code>Colaborador</code> (<a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/225">PR #225</a>) e aplicado no controlador de RVT (<code>rvt.controller.spec.ts</code> recusa acesso sem vínculo e ignora <code>colaboradorId</code> enviado no corpo); (iii) <em>módulo <code>/api/colaboradores</code> e vínculo ponta a ponta pela interface:</em> implementado no <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/234">PR #234 (<code>feat/208-integracao-RVT-banco</code>)</a>, integrando <code>ColaboradoresModule</code> no backend (<code>app.module.ts</code>) e <code>colaboradores.service.ts</code> no frontend ao PostgreSQL/Supabase; (iv) <em>demonstração à cliente:</em> login, quatro perfis e fluxo de RVT demonstrados em <strong>22/11/2026</strong> (<a href="../../governanca/atas/reuniao-08/">Ata 08</a>), sujeitos às ressalvas de aceite integral registradas no <a href="../../mvp/dod/#homologacao-incrementos-1-e-2">DoD</a>.</li>
    <li><strong>Permanece em aberto:</strong> (i) <em>aprovação formal por pares do PR #172:</em> permanece sem review registrada no GitHub (desvio de processo assumido); (ii) <em>verificações específicas de RNFs e critérios residuais:</em> medição dedicada de latência da consulta cadastral (<code>RNF02</code>), comprovação de criptografia em repouso/TLS além do hash <code>bcrypt</code> (<code>RNF03</code>), teste de usabilidade em primeiro uso (<code>RNF04</code>), completude de <code>RF14</code>/<code>RF24</code> e aceite formal integral dos critérios no UAT (<a href="../../mvp/dod/#incremento-1">DoD do Incremento 1</a>).</li>
  </ul>
</div>

---

<a id="42-quadro-comparativo-de-processos"></a>
## Quadro Comparativo de Processos

O quadro a seguir apresenta uma comparação analítica entre o processo **RAD** e o processo **XP (Extreme Programming)**, avaliando qual se adequa melhor à natureza do produto DUOC Finance.

| Características | RAD (Rapid Application Development) | XP (Extreme Programming) |
| :--- | :--- | :--- |
| **Foco Principal** | Aceleração do ciclo de entrega por meio de modelagem de dados antecipada, prototipagem visual e envolvimento do usuário no design das soluções. | Excelência técnica do código-fonte através de práticas rigorosas de engenharia e mudanças frequentes e incrementais baseadas em histórias de usuário. |
| **Natureza do Produto Ideal** | Sistemas de informação e gestão (como o DUOC Finance) com escopo que pode ser particionado (decomponível) em módulos de interface bem definidos e regras de banco de dados claras. | Sistemas com lógicas de negócio altamente complexas, voláteis ou desconhecidas, onde o maior risco reside na arquitetura de software em constante mutação. |
| **Envolvimento do Usuário** | Exige participação intensa e colaborativa durante a modelagem e o design de interfaces (JAD - *Joint Application Design*), focando em validar o fluxo operacional e relatórios. | Exige um cliente "on-site" em tempo integral, participando da escrita de testes de aceitação e guiando o direcionamento em níveis micro de desenvolvimento. |
| **Validação Funcional e Técnica** | A validação ocorre pela homologação das regras de dados e experimentação funcional dos protótipos em ciclos curtos de revisão. | A validação é centrada em Testes Automatizados (TDD), Desenvolvimento Orientado a Comportamento (BDD) e revisões contínuas de código (*Pair Programming*). |
| **Arquitetura de Software** | Estabelece um alicerce arquitetural (Modelo de Dados/Supabase e base de APIs em NestJS) cedo no processo, evoluindo a interface de forma rápida sobre essa fundação. | Considera que a arquitetura ideal "emerge" organicamente durante o desenvolvimento contínuo (Design Simples e Refatoração Constante). |

---

<a id="43-justificativa-metodologica"></a>
## Justificativa Metodológica

Com base nas características intrínsecas do produto DUOC Finance, na decomposição do escopo e no perfil dos usuários, o **RAD (Rapid Application Development)** foi selecionado como o processo de desenvolvimento ideal pelas seguintes razões:

1.  **Natureza Decomponível do Produto:** O DUOC Finance não é uma plataforma experimental de algoritmo obscuro, mas um sistema de gestão operacional e financeira de obras com um fluxo linear e claro (Apontamento de campo/RVT -> Homologação pela gestão -> Fechamento quinzenal de diárias técnicas e comissões contratuais simplificadas -> Apropriação de custos por contrato e relatórios). Esse fluxo não inclui o processamento da folha CLT nem o cálculo de encargos (INSS, FGTS, IRRF, 13º e férias), que permanecem no escritório contábil externo da DUOC, e não substitui o registro oficial de frequência, que segue no *FLIT* (FB-19). O RAD se adequa em projetos dessa natureza, pois permite particionar esses módulos verticais claramente. A equipe pode, por exemplo, prototipar e validar exaustivamente a interface de lançamento de RVT para os operários da obra, enquanto consolida, em paralelo, a modelagem de dados do motor de cálculos.
2.  **Alta Disponibilidade e Perfil dos Usuários:** O RAD exige e pressupõe um envolvimento intenso e direto do usuário final. A realidade do projeto da DUOC atende plenamente a este requisito, contando com a alta disponibilidade da representante da empresa (Maria Beatryz) para sessões frequentes de validação e refinamento de design. A interação constante elimina a necessidade de documentos prescritivos longos, reduzindo ambiguidades antes da construção das APIs no NestJS ou telas no React SPA.
3.  **Prototipagem em Duas Vias (Usabilidade e Regras de Negócio):** O gargalo administrativo da DUOC envolve não apenas a experiência do usuário de campo ao lançar horas no sistema, mas, crucialmente, a validade dos cálculos por trás da interface. No RAD, a "prototipagem" será aplicada de forma abrangente: a equipe validará a usabilidade fluida no cliente web (React SPA) para garantir adesão, e criará testes práticos no motor de cálculo (NestJS backend) para homologar a aderência matemática da apropriação de custos da obra e das regras de diárias e comissões com a cliente.
4.  **Evolução sobre Arquitetura Consistente:** Embora a solução exija evolução contínua, uma ferramenta financeira exige forte integridade relacional. Diferente do XP, que encoraja uma arquitetura estritamente emergente e evolutiva de baixo para cima, o RAD permite à equipe estabelecer antecipadamente a espinha dorsal dos dados (utilizando banco relacional PostgreSQL no Supabase) para suportar a LGPD e regras financeiras com firmeza, enquanto utiliza ciclos rápidos para adaptar interfaces e fluxos de trabalho gerenciais.

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `1.0` | 05/09/2026 | Definição da abordagem de ciclo de vida RAD, comparativo e justificativa de engenharia. | Eric Araújo | Matheus Ribeiro Szervinsk |
| `2.0` | 15/09/2026 | Unificação integral dos artefatos metodológicos em página contínua e alinhamento de stack. | Equipe Cascata Ágil | Matheus Ribeiro Szervinsk |
| `2.3` | 15/11/2026 | Registro da execução do Design do Usuário (Ata 06) e modernização com cards inteligentes das fases RAD. | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
| `2.4` | 25/11/2026 | Substituição de "cálculos de folha" e "fechamento de folha/comissões" por "fechamento quinzenal de diárias técnicas e comissões contratuais simplificadas"; inclusão da fronteira dos cálculos, explicitando que folha CLT e encargos (INSS, FGTS, IRRF, 13º e férias) permanecem no escritório contábil externo (FB-19). | Paulo Nery | — |
| `2.5` | 30/11/2026 | Distinção entre a avaliação do protótipo no Figma e a inspeção posterior do frontend, com registro das diferenças e da validação pendente com a cliente. | Matheus Saraiva | Matheus Ribeiro |
| `2.6` | 29/11/2026 | Conciliação das práticas de ESW com as evidências por incremento do Cronograma; vinculação dos critérios do DoR (Ata 05), Figma (Ata 06) e demonstração (Ata 08); inclusão do card de alerta de débito técnico sobre o PR #172. | Eric Araújo | — |
| `2.7` | 30/11/2026 | Ajustes da revisão do PR #228 e resolução de conflito com a `develop`: assunção explícita do desvio de revisão sem aprovação formal no PR #172, reconciliação integral das pendências do PR #172 (PR #185 e vínculo usuário↔colaborador no RVT), alinhamento do Ciclo 2 com o DoD não concluído, preservação das diferenças Figma × frontend (Ata 06) e links diretos para `reuniao-08.md`. | Eric Araújo | — |
| `2.8` | 30/11/2026 | Atualização da conciliação dos Ciclos RAD: registro da conclusão técnica do Ciclo 3 / Incremento 3 (PRs #220, #221, #223, #227 e #229) e do status em reta final do Ciclo 4 / Cutover (regressão, benchmark de latência e preparação para UAT final e PC4). | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
| `2.9` | 30/11/2026 | Atualização das atividades pendentes do Cutover. | Gustavo Bonifácio | — |
| `2.10` | 30/11/2026 | Alinhamento do alcance do benchmark e do status do aceite formal. | Gustavo Bonifácio | — |
